import { readFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { checkEvent, checkInquiry, stages } from "./validation.js";

export async function initialize(client) {
  await client.query("BEGIN");
  try {
    await client.query("SELECT pg_advisory_xact_lock(28377412)");
    await client.query(
      readFileSync(new URL("../schema/postgres.sql", import.meta.url), "utf8"),
    );
    const seed = JSON.parse(
      readFileSync(new URL("./seed.json", import.meta.url), "utf8"),
    );
    const existingCount = (
      await client.query("SELECT count(*)::int AS c FROM almaty_travel.content")
    ).rows[0].c;
    if (existingCount < seed.length) {
      for (const [i, { id, ...body }] of seed.entries()) {
        await client.query(
          "INSERT INTO almaty_travel.content(id,position,draft,published) VALUES ($1,$2,$3,$3) ON CONFLICT(id) DO NOTHING",
          [id, i, body],
        );
      }
    }
    await client.query("COMMIT");
  } catch (e) {
    await client.query("ROLLBACK");
    throw e;
  }
}

export function repositories(pool) {
  const rows = async (sql, args = []) => (await pool.query(sql, args)).rows;
  const count = async (sql, args) => (await pool.query(sql, args)).rowCount;
  const store = {
    async settings() {
      return (
        (
          await rows("SELECT value FROM almaty_travel.settings WHERE id=$1", [
            "whatsapp",
          ])
        )[0]?.value || null
      );
    },
    async saveSettings(value) {
      await pool.query(
        "INSERT INTO almaty_travel.settings(id,value) VALUES($1,$2) ON CONFLICT(id) DO UPDATE SET value=excluded.value",
        ["whatsapp", value],
      );
    },
    async aiConfig() {
      return (
        (
          await rows("SELECT value FROM almaty_travel.settings WHERE id=$1", [
            "ai",
          ])
        )[0]?.value || null
      );
    },
    async saveAiConfig(value) {
      await pool.query(
        "INSERT INTO almaty_travel.settings(id,value) VALUES($1,$2) ON CONFLICT(id) DO UPDATE SET value=excluded.value",
        ["ai", value],
      );
    },
    async publicContent() {
      return (
        await rows(
          "SELECT id,published FROM almaty_travel.content WHERE visible ORDER BY coalesce((published->>'priority')::int,position*10),position,id",
        )
      ).map((r) => ({ id: r.id, ...r.published }));
    },
    async drafts() {
      return (
        await rows(
          "SELECT *, (NOT visible OR draft<>published) AS changed FROM almaty_travel.content ORDER BY coalesce((draft->>'priority')::int,position*10),position,id",
        )
      ).map(({ id, position, draft, version, visible, changed }) => ({
        id,
        position,
        ...draft,
        version,
        visible,
        changed,
      }));
    },
    save: (id, v, body) =>
      count(
        "UPDATE almaty_travel.content SET draft=$3,version=version+1 WHERE id=$1 AND version=$2",
        [id, v, body],
      ),
    publish: (id, v) =>
      count(
        "UPDATE almaty_travel.content SET published=draft,visible=true,version=version+1 WHERE id=$1 AND version=$2",
        [id, v],
      ),
    archive: (id, v) =>
      count(
        "UPDATE almaty_travel.content SET visible=false,version=version+1 WHERE id=$1 AND version=$2 AND id<>'home'",
        [id, v],
      ),
    add: (id, body) =>
      count(
        "INSERT INTO almaty_travel.content(id,position,draft,published,visible) SELECT $1,coalesce(max(position),0)+1,$2,$2,false FROM almaty_travel.content",
        [id, body],
      ),
    close: () => pool.end(),
  };

  const sales = {
    async log(data, tours) {
      const event = checkEvent(data, tours);
      if (!event) return false;
      const now = Math.floor(Date.now() / 1000);
      await pool.query(
        "INSERT INTO almaty_travel.visits VALUES($1,$2,$3) ON CONFLICT DO NOTHING",
        [data.visit, event.source, now],
      );
      await pool.query(
        "INSERT INTO almaty_travel.events(id,visit,kind,section,tour,seconds,stamp) VALUES($1,$2,$3,$4,$5,$6,$7) ON CONFLICT(id) DO NOTHING",
        [
          data.id,
          data.visit,
          data.kind,
          data.section,
          data.tour || "",
          event.seconds,
          now,
        ],
      );
      return true;
    },
    async inquiry(data, tours) {
      if (!checkInquiry(data, tours)) return null;
      const result = await rows(
        `INSERT INTO almaty_travel.leads AS old(code,tour,date,guests,visit,status,stamp,request_id,contact) VALUES($1,$2,$3,$4,$5,$8,$6,$7,$9)
       ON CONFLICT(request_id) DO UPDATE SET request_id=excluded.request_id WHERE old.tour=excluded.tour AND old.date=excluded.date AND old.guests=excluded.guests AND old.contact IS NOT DISTINCT FROM excluded.contact RETURNING code`,
        [
          randomBytes(5).toString("hex").toUpperCase(),
          data.tour,
          data.date,
          data.guests,
          data.visit || null,
          Math.floor(Date.now() / 1000),
          data.requestId,
          data.contact ? "received" : "prepared",
          data.contact || null,
        ],
      );
      return result[0]?.code || null;
    },
    async update(code, status) {
      return (
        stages.includes(status) &&
        (await count("UPDATE almaty_travel.leads SET status=$1 WHERE code=$2", [
          status,
          code,
        ])) === 1
      );
    },
    async report(days) {
      const since = [7, 30, 90].includes(days)
        ? Math.floor(Date.now() / 1000) - days * 86400
        : 0;
      // Single round-trip JSON aggregation for fast WAN response!
      const single = await rows(
        `SELECT json_build_object(
          'visits', (SELECT count(*)::int FROM almaty_travel.visits WHERE started >= $1),
          'sources', coalesce((SELECT json_agg(t) FROM (SELECT source, count(*)::int AS n FROM almaty_travel.visits WHERE started >= $1 GROUP BY source ORDER BY n DESC) t), '[]'::json),
          'routes', coalesce((SELECT json_agg(t) FROM (SELECT tour, (count(DISTINCT visit) FILTER(WHERE kind='tour_view'))::int AS views, (count(DISTINCT visit) FILTER(WHERE kind='whatsapp_click'))::int AS clicks FROM almaty_travel.events WHERE stamp >= $1 AND tour<>'' GROUP BY tour) t), '[]'::json),
          'outcomes', coalesce((SELECT json_agg(t) FROM (SELECT tour, (count(*) FILTER(WHERE status<>'prepared'))::int AS confirmed, (count(*) FILTER(WHERE status='booked'))::int AS booked FROM almaty_travel.leads WHERE stamp >= $1 GROUP BY tour) t), '[]'::json),
          'sections', coalesce((SELECT json_agg(t) FROM (SELECT section, coalesce(sum(seconds),0)::int AS seconds FROM almaty_travel.events WHERE stamp >= $1 AND kind='engaged' GROUP BY section ORDER BY seconds DESC) t), '[]'::json),
          'exits', coalesce((SELECT json_agg(t) FROM (SELECT section, count(*)::int AS n FROM (SELECT DISTINCT ON (visit) section, stamp FROM almaty_travel.events ORDER BY visit, stamp DESC, seq DESC) x WHERE stamp >= $1 GROUP BY section ORDER BY n DESC) t), '[]'::json),
          'totals', (SELECT json_build_object('prepared', count(*)::int, 'confirmed', (count(*) FILTER(WHERE status<>'prepared'))::int, 'booked', (count(*) FILTER(WHERE status='booked'))::int) FROM almaty_travel.leads WHERE stamp >= $1),
          'leads', coalesce((SELECT json_agg(t) FROM (SELECT code, tour, date, guests, status, contact FROM almaty_travel.leads WHERE stamp >= $1 ORDER BY stamp DESC, code LIMIT 100) t), '[]'::json)
        ) AS doc`,
        [since],
      );
      return single[0].doc;
    },
    close() {},
  };
  return { store, sales };
}

export async function connectDatabase(connectionString) {
  const { Pool } = await import("pg");
  const host = new URL(connectionString).hostname;
  const ca = /\.supabase\.(com|co)$/.test(host)
    ? readFileSync(new URL("../certs/prod-ca-2021.crt", import.meta.url), "utf8")
    : undefined;
  const pool = new Pool({
    connectionString,
    ssl: { rejectUnauthorized: true, ca },
    max: 3,
    connectionTimeoutMillis: 12000,
  });
  const client = await pool.connect();
  try {
    await initialize(client);
  } catch (e) {
    client.release();
    await pool.end();
    throw e;
  }
  client.release();
  return repositories(pool);
}
