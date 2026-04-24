'use client'

import { useEffect, useMemo } from 'react'
import { MapContainer, TileLayer, Polyline, useMap } from 'react-leaflet'
import polyline from '@mapbox/polyline'
import 'leaflet/dist/leaflet.css'
import { Activity } from '@/types'

const YEAR_COLORS = [
  '#ef4444',
  '#3b82f6',
  '#22c55e',
  '#f59e0b',
  '#8b5cf6',
  '#ec4899',
  '#06b6d4',
  '#f97316',
]

type Props = {
  activities: Activity[]
}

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

function Legend({ years, yearColors }: { years: number[]; yearColors: Map<number, string> }) {
  return (
    <div className="absolute bottom-8 right-2 z-[1000] bg-white/90 backdrop-blur-sm rounded-lg shadow-md px-3 py-2 text-xs pointer-events-none">
      {years.map((year) => (
        <div key={year} className="flex items-center gap-2 py-0.5">
          <span
            className="w-5 h-1.5 rounded-full inline-block flex-shrink-0"
            style={{ backgroundColor: yearColors.get(year) }}
          />
          <span className="text-gray-700">{year}年</span>
        </div>
      ))}
    </div>
  )
}

export default function MapClient({ activities }: Props) {
  const { decodedTracks, years, yearColors } = useMemo(() => {
    const allYears = [
      ...new Set(activities.map((a) => new Date(a.start_date).getFullYear())),
    ].sort((a, b) => b - a)

    const colors = new Map(
      allYears.map((y, i) => [y, YEAR_COLORS[i % YEAR_COLORS.length]])
    )

    const tracks = activities
      .filter((a) => a.polyline)
      .map((a) => ({
        id: a.id,
        positions: polyline
          .decode(a.polyline)
          .map(([lat, lng]) => [lat, lng] as [number, number]),
        color: colors.get(new Date(a.start_date).getFullYear()) ?? YEAR_COLORS[0],
      }))

    return { decodedTracks: tracks, years: allYears, yearColors: colors }
  }, [activities])

  return (
    <div className="relative w-full h-full">
      <MapContainer
        center={[35.6762, 139.6503]}
        zoom={12}
        className="w-full h-full"
        zoomControl={true}
        preferCanvas={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {decodedTracks.map((track) => (
          <Polyline
            key={track.id}
            positions={track.positions}
            pathOptions={{ color: track.color, weight: 2, opacity: 0.75 }}
          />
        ))}
        {decodedTracks.length > 0 && <FitBounds activities={activities} />}
      </MapContainer>
      {years.length > 1 && <Legend years={years} yearColors={yearColors} />}
    </div>
  )
}
