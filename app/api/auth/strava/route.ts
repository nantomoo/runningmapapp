import { redirect } from 'next/navigation'
import { getStravaAuthUrl } from '@/lib/strava'
import { getSupabaseAdmin } from '@/lib/supabase'
import { NextResponse } from 'next/server'

export async function GET() {
  redirect(getStravaAuthUrl())
}

export async function DELETE() {
  const supabase = getSupabaseAdmin()
  await supabase.from('tokens').delete().neq('id', '00000000-0000-0000-0000-000000000000')
  return NextResponse.json({ ok: true })
}
