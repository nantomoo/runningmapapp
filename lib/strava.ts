import { getSupabaseAdmin } from './supabase'
import { Token } from '@/types'

const STRAVA_TOKEN_URL = 'https://www.strava.com/oauth/token'
const STRAVA_API_BASE = 'https://www.strava.com/api/v3'

export function getStravaAuthUrl() {
  const params = new URLSearchParams({
    client_id: process.env.STRAVA_CLIENT_ID!,
    redirect_uri: `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/callback`,
    response_type: 'code',
    scope: 'activity:read_all',
  })
  return `https://www.strava.com/oauth/authorize?${params}`
}

export async function exchangeCodeForTokens(code: string) {
  const res = await fetch(STRAVA_TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      client_id: process.env.STRAVA_CLIENT_ID,
      client_secret: process.env.STRAVA_CLIENT_SECRET,
      code,
      grant_type: 'authorization_code',
    }),
  })
  if (!res.ok) throw new Error('トークン取得に失敗しました')
  return res.json()
}

export async function getValidAccessToken(): Promise<string> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase.from('tokens').select('*').single()

  if (error || !data) throw new Error('トークンが見つかりません。Stravaと接続してください')

  const token = data as Token
  const expiresAt = new Date(token.expires_at).getTime()
  const now = Date.now()

  if (expiresAt - now < 10 * 60 * 1000) {
    return refreshAccessToken(token.refresh_token)
  }

  return token.access_token
}

async function refreshAccessToken(refreshToken: string): Promise<string> {
  const res = await fetch(STRAVA_TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      client_id: process.env.STRAVA_CLIENT_ID,
      client_secret: process.env.STRAVA_CLIENT_SECRET,
      refresh_token: refreshToken,
      grant_type: 'refresh_token',
    }),
  })
  if (!res.ok) throw new Error('トークンのリフレッシュに失敗しました')
  const data = await res.json()

  const supabase = getSupabaseAdmin()
  await supabase.from('tokens').update({
    access_token: data.access_token,
    refresh_token: data.refresh_token,
    expires_at: new Date(data.expires_at * 1000).toISOString(),
  }).neq('id', '00000000-0000-0000-0000-000000000000')

  return data.access_token
}

export async function fetchActivities(accessToken: string, after?: number) {
  const params = new URLSearchParams({
    per_page: '200',
    ...(after ? { after: String(after) } : {}),
  })
  const res = await fetch(`${STRAVA_API_BASE}/athlete/activities?${params}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  })
  if (!res.ok) throw new Error('アクティビティの取得に失敗しました')
  return res.json()
}
