import { NextRequest, NextResponse } from 'next/server'
import { exchangeCodeForTokens } from '@/lib/strava'
import { getSupabaseAdmin } from '@/lib/supabase'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const code = searchParams.get('code')
  const error = searchParams.get('error')

  if (error || !code) {
    return NextResponse.redirect(new URL('/?error=auth_failed', request.url))
  }

  try {
    const data = await exchangeCodeForTokens(code)

    // tokensテーブルに保存（既存レコードがあれば更新）
    const { error: dbError } = await getSupabaseAdmin().from('tokens').upsert({
      access_token: data.access_token,
      refresh_token: data.refresh_token,
      expires_at: new Date(data.expires_at * 1000).toISOString(),
    })

    if (dbError) throw dbError

    return NextResponse.redirect(new URL('/?connected=true', request.url))
  } catch {
    return NextResponse.redirect(new URL('/?error=auth_failed', request.url))
  }
}
