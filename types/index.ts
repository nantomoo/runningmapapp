export type Activity = {
  id: string
  strava_id: number
  name: string
  start_date: string
  distance: number
  polyline: string
  synced_at: string
}

export type Token = {
  id: string
  access_token: string
  refresh_token: string
  expires_at: string
}
