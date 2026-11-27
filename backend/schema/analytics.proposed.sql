-- Proposed sales analytics schema. Times are UTC Unix seconds.
PRAGMA foreign_keys=ON;
CREATE TABLE visits (
  id TEXT PRIMARY KEY,
  started_at INTEGER NOT NULL,
  source TEXT NOT NULL,
  campaign TEXT
);
CREATE TABLE events (
  id TEXT PRIMARY KEY,
  visit_id TEXT NOT NULL REFERENCES visits(id),
  occurred_at INTEGER NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('page_view','tour_view','compare','engaged','whatsapp_click','form_accepted')),
  page_key TEXT NOT NULL,
  tour_id TEXT,
  section_key TEXT,
  visible_seconds INTEGER CHECK (visible_seconds BETWEEN 1 AND 30),
  CHECK ((kind='engaged') = (visible_seconds IS NOT NULL))
);
CREATE INDEX events_by_visit ON events(visit_id, occurred_at);
CREATE INDEX events_by_tour ON events(tour_id, kind);
CREATE TABLE leads (
  id TEXT PRIMARY KEY,
  visit_id TEXT REFERENCES visits(id),
  tour_id TEXT,
  opened_at INTEGER NOT NULL,
  channel TEXT NOT NULL CHECK (channel IN ('form','whatsapp')),
  status TEXT NOT NULL CHECK (status IN ('received','quoted','booked','lost'))
);
