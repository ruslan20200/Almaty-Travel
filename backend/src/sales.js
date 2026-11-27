import { checkInquiry } from "./validation.js";
import { DatabaseSync } from "node:sqlite";
import { randomBytes } from "node:crypto";
const uuid = /^[a-f0-9-]{36}$/i;
const stages = ["received", "quoted", "booked", "lost"];
const sections = [
  "home",
  "routes",
  "agency",
  "contacts",
  "detail",
  "compare",
  "request",
];
const actions = [
  "page_view",
  "tour_view",
  "compare",
  "engaged",
  "whatsapp_click",
  "recommend",
];
export function salesStore(file) {
  const db = new DatabaseSync(file);
  db.exec(`PRAGMA journal_mode=WAL;
    CREATE TABLE IF NOT EXISTS visits (id TEXT PRIMARY KEY, source TEXT, started INTEGER);
    CREATE TABLE IF NOT EXISTS events (id TEXT PRIMARY KEY, visit TEXT, kind TEXT, section TEXT, tour TEXT, seconds INTEGER, stamp INTEGER);
    CREATE INDEX IF NOT EXISTS by_visit ON events(visit,stamp);
    CREATE TABLE IF NOT EXISTS leads (code TEXT PRIMARY KEY, tour TEXT, date TEXT, guests INTEGER, visit TEXT, status TEXT, stamp INTEGER);`);
  if (!db.prepare("PRAGMA table_info(leads)").all().some(row=>row.name==="request_id")) {
    db.exec("ALTER TABLE leads ADD COLUMN request_id TEXT");
  }
  if (!db.prepare("PRAGMA table_info(leads)").all().some(row=>row.name==="contact")) {
    db.exec("ALTER TABLE leads ADD COLUMN contact TEXT");
  }
  db.exec("CREATE UNIQUE INDEX IF NOT EXISTS leads_request ON leads(request_id)");
  return {
    close() {
      db.close();
    },
    log(data, tours) {
      if (
        !uuid.test(data.id) ||
        !uuid.test(data.visit) ||
        !actions.includes(data.kind) ||
        !sections.includes(data.section)
      )
        return false;
      if (data.tour && !tours.includes(data.tour)) return false;
      const seconds = data.kind === "engaged" ? data.seconds : 0;
      if (!Number.isInteger(seconds) || seconds < 0 || seconds > 30)
        return false;
      const source = ["Instagram", "Поиск", "Прямой", "Другая ссылка"].includes(
        data.source,
      )
        ? data.source
        : "Прямой";
      db.prepare("INSERT OR IGNORE INTO visits VALUES (?,?,unixepoch())").run(
        data.visit,
        source,
      );
      db.prepare(
        "INSERT OR IGNORE INTO events VALUES (?,?,?,?,?,?,unixepoch())",
      ).run(
        data.id,
        data.visit,
        data.kind,
        data.section,
        data.tour || "",
        seconds,
      );
      return true;
    },
    inquiry(data, tours) {
      if (!checkInquiry(data,tours)) return null;
      const contact = data.contact ? JSON.stringify({name:data.contact.name,phone:data.contact.phone,email:data.contact.email,note:data.contact.note}) : null;
      const existing = db.prepare("SELECT code,tour,date,guests,contact FROM leads WHERE request_id=?").get(data.requestId);
      if (existing) return existing.tour === data.tour && existing.date === data.date && existing.guests === data.guests && existing.contact === contact ? existing.code : null;
      const code = randomBytes(5).toString("hex").toUpperCase();
      db.prepare(
        "INSERT INTO leads(code,tour,date,guests,visit,status,stamp,request_id,contact) VALUES (?,?,?,?,?,?,unixepoch(),?,?)",
      ).run(
        code,
        data.tour,
        data.date,
        data.guests,
        data.visit || null, data.contact ? "received" : "prepared", data.requestId, contact,
      );
      return code;
    },
    update(code, status) {
      return (
        stages.includes(status) &&
        db.prepare("UPDATE leads SET status=? WHERE code=?").run(status, code)
          .changes === 1
      );
    },
    report(days=0) {
      const since = [7,30,90].includes(days) ? Math.floor(Date.now()/1000)-days*86400 : 0;
      const rows = sql => db.prepare(sql).all(since);
      return {
        visits: rows('SELECT count(*) AS n FROM visits WHERE started>=?')[0].n,
        sources: rows('SELECT source,count(*) n FROM visits WHERE started>=? GROUP BY source ORDER BY n DESC'),
        routes: rows("SELECT tour, count(DISTINCT CASE WHEN kind='tour_view' THEN visit END) views, count(DISTINCT CASE WHEN kind='whatsapp_click' THEN visit END) clicks FROM events WHERE stamp>=? AND tour<>'' GROUP BY tour"),
        outcomes: rows("SELECT tour, count(CASE WHEN status<>'prepared' THEN 1 END) confirmed, count(CASE WHEN status='booked' THEN 1 END) booked FROM leads WHERE stamp>=? GROUP BY tour"),
        sections: rows("SELECT section,sum(seconds) seconds FROM events WHERE stamp>=? AND kind='engaged' GROUP BY section ORDER BY seconds DESC"),
        exits: rows("SELECT section,count(*) n FROM events WHERE rowid IN (SELECT max(rowid) FROM events GROUP BY visit HAVING max(stamp)<unixepoch()-1800 AND max(stamp)>=?) GROUP BY section ORDER BY n DESC"),
        totals: rows("SELECT count(*) prepared,count(CASE WHEN status<>'prepared' THEN 1 END) confirmed,count(CASE WHEN status='booked' THEN 1 END) booked FROM leads WHERE stamp>=?")[0],
        leads: rows("SELECT code,tour,date,guests,status,contact FROM leads WHERE stamp>=? ORDER BY stamp DESC,rowid DESC LIMIT 100").map(row=>({...row,contact:row.contact ? JSON.parse(row.contact) : null}))
      };
    }
  };
}