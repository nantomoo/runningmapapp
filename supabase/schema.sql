-- 軌跡データ
CREATE TABLE activities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  strava_id bigint UNIQUE NOT NULL,
  name text,
  start_date timestamptz,
  distance float,
  polyline text,
  synced_at timestamptz DEFAULT now()
);

-- OAuthトークン（1レコードのみ）
CREATE TABLE tokens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  access_token text NOT NULL,
  refresh_token text NOT NULL,
  expires_at timestamptz NOT NULL,
  updated_at timestamptz DEFAULT now()
);
