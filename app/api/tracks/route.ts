import { NextResponse } from 'next/server'
import { getSupabaseAdmin } from '@/lib/supabase'

export async function GET() {
  try {
    const supabase = getSupabaseAdmin()

    const { data: token } = await supabase
      .from('tokens')
      .select('id')
      .single()

    if (!token) {
      return NextResponse.json({ error: 'not_connected' }, { status: 401 })
    }

    const { data, error } = await supabase
      .from('activities')
      .select('id, strava_id, name, start_date, distance, polyline')
      .order('start_date', { ascending: false })

    if (error) throw error

    return NextResponse.json(data ?? [])
  } catch (err) {
    const message = err instanceof Error ? err.message : 'データ取得に失敗しました'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
