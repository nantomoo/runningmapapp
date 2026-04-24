'use client'

import { useEffect, useMemo, useState } from 'react'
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

const UNIFIED_COLOR = '#f97316'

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

type YearFilterProps = {
  years: number[]
  yearColors: Map<number, string>
  selectedYears: number[] | null
  onToggleAll: () => void
  onToggleYear: (year: number) => void
}

function YearFilter({ years, yearColors, selectedYears, onToggleAll, onToggleYear }: YearFilterProps) {
  const isAll = selectedYears === null
  return (
    <div className="absolute top-2 right-2 z-[1000] flex flex-wrap gap-1.5 justify-end max-w-[calc(100%-3rem)]">
      <button
        onClick={onToggleAll}
        className={`px-3 py-1.5 text-xs rounded-full border font-medium transition-colors shadow-sm ${
          isAll
            ? 'bg-gray-600 text-white border-gray-600'
            : 'bg-white/90 text-gray-600 border-gray-300 hover:bg-gray-50'
        }`}
      >
        全て
      </button>
      {years.map((year) => {
        const isSelected = !isAll && selectedYears.includes(year)
        const color = yearColors.get(year)
        return (
          <button
            key={year}
            onClick={() => onToggleYear(year)}
            className={`px-3 py-1.5 text-xs rounded-full border font-medium transition-colors shadow-sm ${
              isSelected
                ? 'text-white border-transparent'
                : 'bg-white/90 text-gray-600 border-gray-300 hover:bg-gray-50'
            }`}
            style={isSelected ? { backgroundColor: color, borderColor: color } : {}}
          >
            {year}
          </button>
        )
      })}
    </div>
  )
}

export default function MapClient({ activities }: Props) {
  const [selectedYears, setSelectedYears] = useState<number[] | null>(null)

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
        year: new Date(a.start_date).getFullYear(),
        positions: polyline
          .decode(a.polyline)
          .map(([lat, lng]) => [lat, lng] as [number, number]),
        color: colors.get(new Date(a.start_date).getFullYear()) ?? YEAR_COLORS[0],
      }))

    return { decodedTracks: tracks, years: allYears, yearColors: colors }
  }, [activities])

  const visibleTracks = useMemo(() => {
    if (selectedYears === null) {
      return decodedTracks.map((t) => ({ ...t, displayColor: UNIFIED_COLOR }))
    }
    return decodedTracks
      .filter((t) => selectedYears.includes(t.year))
      .map((t) => ({ ...t, displayColor: t.color }))
  }, [decodedTracks, selectedYears])

  function toggleAllYears() {
    setSelectedYears(null)
  }

  function toggleYear(year: number) {
    if (selectedYears === null) {
      setSelectedYears([year])
    } else if (selectedYears.includes(year)) {
      const next = selectedYears.filter((y) => y !== year)
      setSelectedYears(next.length === 0 ? null : next)
    } else {
      setSelectedYears([...selectedYears, year])
    }
  }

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
        {visibleTracks.map((track) => (
          <Polyline
            key={track.id}
            positions={track.positions}
            pathOptions={{ color: track.displayColor, weight: 2, opacity: 0.75 }}
          />
        ))}
        {decodedTracks.length > 0 && <FitBounds activities={activities} />}
      </MapContainer>
      {years.length > 1 && (
        <YearFilter
          years={years}
          yearColors={yearColors}
          selectedYears={selectedYears}
          onToggleAll={toggleAllYears}
          onToggleYear={toggleYear}
        />
      )}
    </div>
  )
}
