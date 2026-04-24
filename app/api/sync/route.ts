import { NextResponse } from 'next/server'
import { getValidAccessToken, fetchActivities } from '@/lib/strava'
import { getSupabaseAdmin } from '@/lib/supabase'

export async function POST() {
  try {
    const accessToken = await getValidAccessToken()

    // 最後に同期したアクティビティの日時を取得
    const { data: latest } = await getSupabaseAdmin()
      .from('activities')
      .select('start_date')
      .order('start_date', { ascending: false })
      .limit(1)
      .single()

    const after = latest
      ? Math.floor(new Date(latest.start_date).getTime() / 1000)
      : undefined

    const stravaActivities = await fetchActivities(accessToken, after)

    if (!stravaActivities.length) {
      return NextResponse.json({ synced: 0, fetched: 0, withPolyline: 0 })
    }

    // ポリラインがあるアクティビティのみ保存
    const activities = stravaActivities
      .filter((a: StravaActivity) => a.map?.summary_polyline)
      .map((a: StravaActivity) => ({
        strava_id: a.id,
        name: a.name,
        start_date: a.start_date,
        distance: a.distance,
        polyline: a.map.summary_polyline,
      }))

    if (!activities.length) {
      return NextResponse.json({ synced: 0, fetched: stravaActivities.length, withPolyline: 0 })
    }

    const { error } = await getSupabaseAdmin()
      .from('activities')
      .upsert(activities, { onConflict: 'strava_id' })

    if (error) throw error

    return NextResponse.json({ synced: activities.length, fetched: stravaActivities.length, withPolyline: activities.length })
  } catch (err) {
    const message = err instanceof Error ? err.message : '同期に失敗しました'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

type StravaActivity = {
  id: number
  name: string
  start_date: string
  distance: number
  map: { summary_polyline: string }
}
