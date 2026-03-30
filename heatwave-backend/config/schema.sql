-- Run once to set up the database
-- psql -U postgres -d heatwave_db -f config/schema.sql

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ─── USERS ────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name       VARCHAR(100) NOT NULL,
  role       VARCHAR(20)  NOT NULL CHECK (role IN ('worker', 'supervisor')),
  phone      VARCHAR(20),
  lat        FLOAT,
  lng        FLOAT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- ─── RISK EVENTS ──────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS risk_events (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  risk_level  VARCHAR(10) NOT NULL CHECK (risk_level IN ('safe','caution','high','critical')),
  temperature FLOAT NOT NULL,
  humidity    FLOAT NOT NULL,
  heat_index  FLOAT NOT NULL,
  alert_sent  BOOLEAN DEFAULT FALSE,
  recorded_at TIMESTAMP DEFAULT NOW()
);

-- ─── EXPOSURE SESSIONS ────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS exposure_sessions (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id          UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  start_time       TIMESTAMP NOT NULL DEFAULT NOW(),
  end_time         TIMESTAMP,
  max_risk_level   VARCHAR(10) CHECK (max_risk_level IN ('safe','caution','high','critical')),
  duration_minutes INT
);

-- ─── COOLING SPOTS ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS cooling_spots (
  id      UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name    VARCHAR(150) NOT NULL,
  type    VARCHAR(30)  NOT NULL CHECK (type IN ('ac_shelter','water_point','shade','medical')),
  lat     FLOAT NOT NULL,
  lng     FLOAT NOT NULL,
  address VARCHAR(255)
);

-- ─── INDEXES ──────────────────────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_risk_events_user ON risk_events(user_id);
CREATE INDEX IF NOT EXISTS idx_risk_events_time ON risk_events(recorded_at DESC);
CREATE INDEX IF NOT EXISTS idx_exposure_user    ON exposure_sessions(user_id);

-- ─── SEED: USERS ──────────────────────────────────────────────────────────────
INSERT INTO users (name, role, phone, lat, lng) VALUES
  ('Ravi Kumar',    'worker',     '9876543210', 9.9252, 78.1198),
  ('Anbu Selvan',   'worker',     '9876543211', 9.9312, 78.1152),
  ('Murugan P.',    'worker',     '9876543212', 9.9195, 78.1193),
  ('Deepa R.',      'worker',     '9876543213', 9.9355, 78.1151),
  ('Selvam T.',     'worker',     '9876543214', 9.9085, 78.1020),
  ('Priya Lakshmi', 'worker',     '9876543215', 9.9262, 78.1290),
  ('Supervisor 1',  'supervisor', '9876500001', 9.9252, 78.1198)
ON CONFLICT DO NOTHING;

-- ─── SEED: COOLING SPOTS (Madurai) ───────────────────────────────────────────
INSERT INTO cooling_spots (name, type, lat, lng, address) VALUES
  ('Madurai Corporation Office',   'ac_shelter',  9.9252, 78.1198, 'Town Hall Rd, Madurai'),
  ('Government Rajaji Hospital',   'medical',     9.9312, 78.1152, 'Panagal Rd, Madurai'),
  ('Meenakshi Temple Shade Area',  'shade',       9.9195, 78.1193, 'Madurai Temple, Tamil Nadu'),
  ('Madurai Railway Station',      'ac_shelter',  9.9390, 78.1212, 'Railway Station Rd, Madurai'),
  ('Periyar Bus Stand Water Point','water_point', 9.9355, 78.1151, 'Periyar Bus Stand, Madurai'),
  ('KK Nagar Park Shade',          'shade',       9.9085, 78.1020, 'KK Nagar, Madurai'),
  ('Apollo Pharmacy Shelter',      'ac_shelter',  9.9262, 78.1290, 'Anna Nagar, Madurai')
ON CONFLICT DO NOTHING;