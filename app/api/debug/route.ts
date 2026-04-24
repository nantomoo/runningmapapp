import { NextResponse } from 'next/server'
import { getValidAccessToken } from '@/lib/strava'

export async function GET() {
  try {
    const accessToken = await getValidAccessToken()

    const [athleteRes, activitiesRes] = await Promise.all([
      fetch('https://www.strava.com/api/v3/athlete', {
        headers: { Authorization: `Bearer ${accessToken}` },
      }),
      fetch('https://www.strava.com/api/v3/athlete/activities?per_page=5', {
        headers: { Authorization: `Bearer ${accessToken}` },
      }),
    ])

    const athlete = await athleteRes.json()
    const activities = await activitiesRes.json()

    return NextResponse.json({
      athlete_id: athlete.id,
      athlete_name: `${athlete.firstname} ${athlete.lastname}`,
      activities_count: Array.isArray(activities) ? activities.length : 'error',
      activities_sample: Array.isArray(activities)
        ? activities.map((a: { id: number; name: string; type: string; start_date: string; map?: { summary_polyline?: string } }) => ({
            id: a.id,
            name: a.name,
            type: a.type,
            start_date: a.start_date,
            has_polyline: !!a.map?.summary_polyline,
          }))
        : activities,
    })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : '不明なエラー' },
      { status: 500 }
    )
  }
}
