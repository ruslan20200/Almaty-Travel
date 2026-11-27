import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";

export function openStore(filename) {
  const db = new DatabaseSync(filename);
  db.exec(`PRAGMA journal_mode=WAL;
    CREATE TABLE IF NOT EXISTS content (
      id TEXT PRIMARY KEY, position INTEGER NOT NULL, draft TEXT NOT NULL,
      published TEXT NOT NULL, version INTEGER NOT NULL DEFAULT 1
    )`);
  db.exec("CREATE TABLE IF NOT EXISTS settings (id TEXT PRIMARY KEY, value TEXT NOT NULL)");
  const columns = db
    .prepare("PRAGMA table_info(content)")
    .all()
    .map((col) => col.name);
  if (!columns.includes("visible"))
    db.exec(
      "ALTER TABLE content ADD COLUMN visible INTEGER NOT NULL DEFAULT 1",
    );
  const seed = JSON.parse(
    readFileSync(new URL("./seed.json", import.meta.url), "utf8"),
  );
  const insert = db.prepare(
    "INSERT OR IGNORE INTO content(id, position, draft, published) VALUES (?, ?, ?, ?)",
  );
  const upgrade = db.prepare(
    "UPDATE content SET draft=?, published=?, version=version+1 WHERE id=? AND version=1 AND draft=published AND json_type(draft, '$.en') IS NULL",
  );
  seed.forEach(({ id, ...fields }, position) => {
    const value = JSON.stringify(fields);
    insert.run(id, position, value, value);
    upgrade.run(value, value, id);
  });
  const defaults = Object.fromEntries(
    seed.map(({ id, ...fields }) => [id, fields]),
  );
  return {
    async settings() { const row=db.prepare("SELECT value FROM settings WHERE id=?").get("whatsapp"); return row ? JSON.parse(row.value) : null; },
    async saveSettings(value) { db.prepare("INSERT INTO settings VALUES (?,?) ON CONFLICT(id) DO UPDATE SET value=excluded.value").run("whatsapp",JSON.stringify(value)); },
    async aiConfig() { const row=db.prepare("SELECT value FROM settings WHERE id=?").get("ai"); return row ? JSON.parse(row.value) : null; },
    async saveAiConfig(value) { db.prepare("INSERT INTO settings VALUES (?,?) ON CONFLICT(id) DO UPDATE SET value=excluded.value").run("ai",JSON.stringify(value)); },
    publicContent() {
      return db
        .prepare(
          "SELECT id, published FROM content WHERE visible=1 ORDER BY coalesce(json_extract(published, '$.priority'),position*10),position,id",
        )
        .all()
        .map((row) => ({
          id: row.id,
          ...defaults[row.id],
          en: undefined,
          ...JSON.parse(row.published),
        }));
    },
    drafts() {
      return db
        .prepare("SELECT * FROM content ORDER BY position,id")
        .all()
        .map((row) => ({
          id: row.id,
          ...defaults[row.id],
          ...JSON.parse(row.draft),
          version: row.version,
          changed: !row.visible || row.draft !== row.published,
          visible: !!row.visible,
          position: row.position,
        }));
    },
    save(id, version, fields) {
      return db
        .prepare(
          "UPDATE content SET draft=?, version=version+1 WHERE id=? AND version=?",
        )
        .run(JSON.stringify(fields), id, version).changes;
    },
    publish(id, version) {
      return db
        .prepare(
          "UPDATE content SET published=draft, visible=1, version=version+1 WHERE id=? AND version=?",
        )
        .run(id, version).changes;
    },
    add(id, fields) {
      const value = JSON.stringify(fields);
      db.prepare(
        "INSERT INTO content(id,position,draft,published,visible) SELECT ?,COALESCE(MAX(position),0)+1,?,?,0 FROM content",
      ).run(id, value, value);
    },
    archive(id, version) {
      return db
        .prepare(
          "UPDATE content SET visible=0, version=version+1 WHERE id=? AND version=? AND id<>?",
        )
        .run(id, version, "home").changes;
    },
    close() {
      db.close();
    },
  };
}
