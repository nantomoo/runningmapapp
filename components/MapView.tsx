'use client'

import dynamic from 'next/dynamic'
import { Activity } from '@/types'

const MapClient = dynamic(() => import('./MapClient'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-gray-100">
      <p className="text-gray-500 text-sm">地図を読み込み中...</p>
    </div>
  ),
})

type Props = {
  activities: Activity[]
}

export default function MapView({ activities }: Props) {
  return <MapClient activities={activities} />
}
