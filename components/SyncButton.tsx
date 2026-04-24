'use client'

import { useState, useEffect } from 'react'

const LAST_SYNC_KEY = 'runningmap_last_sync'

type Props = {
  onSynced: () => void
}

export default function SyncButton({ onSynced }: Props) {
  const [status, setStatus] = useState<'idle' | 'loading' | 'done' | 'error'>('idle')
  const [message, setMessage] = useState('')
  const [lastSync, setLastSync] = useState<string | null>(null)

  useEffect(() => {
    setLastSync(localStorage.getItem(LAST_SYNC_KEY))
  }, [])

  async function handleSync() {
    setStatus('loading')
    setMessage('')
    try {
      const res = await fetch('/api/sync', { method: 'POST' })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? '同期に失敗しました')

      const now = new Date().toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' })
      localStorage.setItem(LAST_SYNC_KEY, now)
      setLastSync(now)

      setMessage(data.synced > 0 ? `${data.synced}件追加` : '新しい軌跡なし')
      setStatus('done')
      onSynced()
    } catch (err) {
      setMessage(err instanceof Error ? err.message : '同期に失敗しました')
      setStatus('error')
    }
  }

  return (
    <div className="flex items-center gap-2">
      {message && (
        <span className={`text-xs ${status === 'error' ? 'text-red-500' : 'text-gray-500'}`}>
          {message}
        </span>
      )}
      {!message && lastSync && (
        <span className="text-xs text-gray-400 hidden sm:inline">最終同期 {lastSync}</span>
      )}
      <button
        onClick={handleSync}
        disabled={status === 'loading'}
        className="flex items-center gap-2 px-4 py-2 bg-orange-500 hover:bg-orange-600 disabled:bg-orange-300 text-white text-sm font-medium rounded-lg transition-colors"
      >
        {status === 'loading' ? (
          <>
            <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
            </svg>
            同期中...
          </>
        ) : (
          <>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            同期する
          </>
        )}
      </button>
    </div>
  )
}
