CREATE SCHEMA IF NOT EXISTS almaty_travel;
REVOKE ALL ON SCHEMA almaty_travel FROM PUBLIC;
CREATE TABLE IF NOT EXISTS almaty_travel.content (
  id text PRIMARY KEY, position integer NOT NULL, draft jsonb NOT NULL,
  published jsonb NOT NULL, version integer NOT NULL DEFAULT 1, visible boolean NOT NULL DEFAULT true
);
CREATE TABLE IF NOT EXISTS almaty_travel.visits (
  id uuid PRIMARY KEY, source text NOT NULL, started bigint NOT NULL
);
CREATE TABLE IF NOT EXISTS almaty_travel.events (
  seq bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, id uuid UNIQUE NOT NULL,
  visit uuid NOT NULL REFERENCES almaty_travel.visits, kind text NOT NULL,
  section text NOT NULL, tour text NOT NULL, seconds integer NOT NULL, stamp bigint NOT NULL
);
CREATE INDEX IF NOT EXISTS events_visit_time ON almaty_travel.events (visit,stamp);
CREATE TABLE IF NOT EXISTS almaty_travel.leads (
  code text PRIMARY KEY, tour text NOT NULL, date text NOT NULL, guests integer NOT NULL,
  visit uuid, status text NOT NULL, stamp bigint NOT NULL, request_id uuid NOT NULL UNIQUE
);
ALTER TABLE almaty_travel.leads ADD COLUMN IF NOT EXISTS contact jsonb;

CREATE TABLE IF NOT EXISTS almaty_travel.settings (id text PRIMARY KEY, value jsonb NOT NULL);
