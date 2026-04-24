'use client'

import { useEffect } from 'react'
import { MapContainer, TileLayer, Polyline, useMap } from 'react-leaflet'
import polyline from '@mapbox/polyline'
import 'leaflet/dist/leaflet.css'
import { Activity } from '@/types'

type Props = {
  activities: Activity[]
}

// 全軌跡が収まるようにmapのビューを調整
function FitBounds({ activities }: Props) {
  const map = useMap()

  useEffect(() => {
    if (!activities.length) return

    const allPoints = activities.flatMap((a) =>
      polyline.decode(a.polyline).map(([lat, lng]) => [lat, lng] as [number, number])
    )
    if (allPoints.length > 0) {
      map.fitBounds(allPoints, { padding: [24, 24] })
    }
  }, [activities, map])

  return null
}

export default function MapClient({ activities }: Props) {
  const decodedTracks = activities
    .filter((a) => a.polyline)
    .map((a) => ({
      id: a.id,
      positions: polyline.decode(a.polyline).map(([lat, lng]) => [lat, lng] as [number, number]),
    }))

  return (
    <MapContainer
      center={[35.6762, 139.6503]}
      zoom={12}
      className="w-full h-full"
      zoomControl={true}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {decodedTracks.map((track) => (
        <Polyline
          key={track.id}
          positions={track.positions}
          pathOptions={{ color: '#ef4444', weight: 2, opacity: 0.75 }}
        />
      ))}
      {decodedTracks.length > 0 && <FitBounds activities={activities} />}
    </MapContainer>
  )
}
