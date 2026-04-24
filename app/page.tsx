'use client'

import { useEffect, useState, useCallback } from 'react'
import MapView from '@/components/MapView'
import SyncButton from '@/components/SyncButton'
import { Activity } from '@/types'

export default function Home() {
  const [activities, setActivities] = useState<Activity[]>([])
  const [connected, setConnected] = useState<boolean | null>(null)
  const [loading, setLoading] = useState(true)
  const [disconnecting, setDisconnecting] = useState(false)

  const fetchTracks = useCallback(async () => {
    try {
      const res = await fetch('/api/tracks')
      if (res.status === 401) {
        setConnected(false)
        return
      }
      if (res.ok) {
        const data = await res.json()
        setActivities(Array.isArray(data) ? data : [])
        setConnected(true)
      } else {
        setConnected(false)
      }
    } catch {
      setConnected(false)
    } finally {
      setLoading(false)
    }
  }, [])

  const handleDisconnect = useCallback(async () => {
    if (!confirm('Stravaとの接続を解除しますか？')) return
    setDisconnecting(true)
    await fetch('/api/auth/strava', { method: 'DELETE' })
    setActivities([])
    setConnected(false)
    setDisconnecting(false)
  }, [])

  useEffect(() => {
    fetchTracks()
  }, [fetchTracks])

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-50">
        <p className="text-gray-400 text-sm">読み込み中...</p>
      </div>
    )
  }

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      <header className="shrink-0 flex items-center justify-between px-4 py-3 bg-white border-b border-gray-200 shadow-sm">
        <div className="flex items-center gap-2">
          <span className="text-lg font-semibold text-gray-800">ランニングマップ</span>
          {connected && activities.length > 0 && (
            <span className="text-xs text-gray-400">{activities.length}件</span>
          )}
        </div>
        {connected && (
          <div className="flex items-center gap-2">
            <SyncButton onSynced={fetchTracks} />
            <button
              onClick={handleDisconnect}
              disabled={disconnecting}
              className="px-3 py-2 text-sm text-gray-500 hover:text-red-500 hover:bg-red-50 disabled:opacity-50 rounded-lg transition-colors"
            >
              接続解除
            </button>
          </div>
        )}
      </header>

      <main className="flex-1 relative overflow-hidden">
        {!connected ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-6 bg-gray-50">
            <div className="text-center">
              <h2 className="text-xl font-semibold text-gray-800 mb-2">Stravaと接続する</h2>
              <p className="text-sm text-gray-500">走行軌跡を地図上で表示するにはStravaとの接続が必要です</p>
            </div>
            <a
              href="/api/auth/strava"
              className="flex items-center gap-2 px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white font-medium rounded-lg transition-colors shadow-sm"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M15.387 17.944l-2.089-4.116h-3.065L15.387 24l5.15-10.172h-3.066m-7.008-5.599l2.836 5.598h4.172L10.463 0l-7 13.828h4.169" />
              </svg>
              Stravaで接続
            </a>
          </div>
        ) : activities.length === 0 ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-gray-50">
            <p className="text-gray-500 text-sm">軌跡データがありません</p>
            <p className="text-gray-400 text-xs">「同期する」ボタンを押してStravaからデータを取得してください</p>
          </div>
        ) : (
          <MapView activities={activities} />
        )}
      </main>
    </div>
  )
}
