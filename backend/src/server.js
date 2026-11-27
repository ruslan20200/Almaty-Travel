import { defaults, normalizeSettings, whatsappLink } from "./whatsapp.js";
import { createServer } from "node:http";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { salesStore } from "./sales.js";
import { openStore } from "./store.js";

const listingInfo = JSON.parse(readFileSync(new URL("./catalogue.json", import.meta.url), "utf8"));
const cataloguePhotos = new Set(JSON.parse(readFileSync(new URL("./seed.json", import.meta.url), "utf8")).map(item => item.photo));
async function readPayload(req) {
  if (req.headers["content-type"]?.split(";")[0] !== "application/json")
    throw new Error("Ожидается JSON");
  const chunks = [];
  let bytes = 0;
  for await (const chunk of req) {
    bytes += chunk.length;
    if (bytes > 49152) throw new Error("Слишком большой запрос");
    chunks.push(chunk);
  }
  const body = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  if (!body || typeof body !== "object" || Array.isArray(body))
    throw new Error("Требуется версия");
  return body;
}

export function startApi({
  port = 4310,
  repositories,
  dataDir = fileURLToPath(new URL("../data/", import.meta.url)),
} = {}) {
  let key = process.env.ALMATY_EDITOR_KEY?.trim();
  if (
    process.env.NODE_ENV === "production" &&
    (!key || key.length < 32 || !repositories)
  )
    throw new Error(
      "Configure DATABASE_URL and ALMATY_EDITOR_KEY (32+ characters) for production.",
    );
  if (!key || !repositories) mkdirSync(dataDir, { recursive: true });
  if (!key) {
    const keyFile = join(dataDir, "editor-key.txt");
    try {
      writeFileSync(keyFile, randomBytes(32).toString("hex"), {
        flag: "wx",
        mode: 0o600,
      });
    } catch (e) {
      if (e.code !== "EEXIST") throw e;
    }
    key = readFileSync(keyFile, "utf8").trim();
  }
  if (!key) throw new Error("Empty editor key");
  const store =
    repositories?.store ?? openStore(join(dataDir, "content.sqlite"));
  const sales =
    repositories?.sales ?? salesStore(join(dataDir, "sales.sqlite"));
  const server = createServer(async (req, res) => {
    function send(status, data) {
      res.writeHead(status, {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
      });
      res.end(JSON.stringify(data));
    }
    const url = req.url.split("?")[0];
    try {
      if (url === "/api/settings" && req.method === "GET")
        return send(200, (await store.settings()) || defaults);
      if (url === "/api/whatsapp" && req.method === "GET") {
        const params = new URL(req.url, "http://localhost").searchParams;
        const lang = params.get("lang") === "en" ? "en" : "ru";
        const id = params.get("tour");
        const tour = id ? (await store.publicContent()).find(t=>t.id===id && t.id!=="home") : null;
        if (id && !tour) return send(404,{error:"Маршрут недоступен"});
        const settings = (await store.settings()) || defaults;
        const text = lang === "en" ? {...tour,...tour?.en} : tour;
        const listing = listingInfo[id];
        const price = text?.rate || (listing?.amount ? listing.amount+" USD" : lang === "en" ? "on request" : "по запросу");
        const note = String(params.get("note") || "").trim().slice(0, 400);
        let locationHref = whatsappLink(settings,{tour:text?.title || (lang==="en"?"a trip from Almaty":"поездка из Алматы"),places:text?.places || "Almaty",price},lang);
        if (note) locationHref += encodeURIComponent("\n" + note);
        res.writeHead(302, {Location:locationHref,"Cache-Control":"no-store"});
        return res.end();
      }
      if (url === "/api/content" && req.method === "GET")
        return send(200, (await store.publicContent()).map(row => ({...row, listing: listingInfo[row.id] || null})));
      async function payload() {
        try {
          return await readPayload(req);
        } catch {
          return {};
        }
      }
      const tourIds = async () =>
        (await store.publicContent())
          .map((r) => r.id)
          .filter((id) => id !== "home");
      if (url === "/api/event" && req.method === "POST")
        return send(
          (await sales.log(await payload(), await tourIds())) ? 200 : 400,
          {},
        );
      if (url === "/api/inquiry" && req.method === "POST") {
        const code = await sales.inquiry(await payload(), await tourIds());
        return code
          ? send(201, { code })
          : send(400, { error: "Проверь дату, маршрут, число гостей и контактные данные" });
      }
      if (!url.startsWith("/api/editor/"))
        return send(404, { error: "Раздел не найден" });
      if (req.headers.authorization !== "Bearer " + key)
        return send(401, { error: "Проверь ключ редактора" });
      if (url === "/api/editor/settings") {
        if (req.method === "GET") return send(200,(await store.settings()) || defaults);
        if (req.method !== "PUT") return send(405,{error:"Метод недоступен"});
        const value=normalizeSettings(await payload());
        if (!value) return send(400,{error:"Проверь номер и оба шаблона (до 2000 символов)"});
        await store.saveSettings(value);
        return send(200,value);
      }
      if (url === "/api/editor/content" && req.method === "GET")
        return send(200, await store.drafts());
      if (url === "/api/editor/sales" && req.method === "GET")
        return send(
          200,
          await sales.report(
            Number(
              new URL(req.url, "http://localhost").searchParams.get("days"),
            ),
          ),
        );
      if (url === "/api/editor/lead" && req.method === "PUT") {
        const body = await payload();
        return (await sales.update(body.code, body.status))
          ? send(200, { ok: true })
          : send(400, { error: "Неизвестная заявка или статус" });
      }
      if (url === "/api/editor/create" && req.method === "POST") {
        const id = "tour-" + randomBytes(4).toString("hex");
        await store.add(id, {
          title: "Новая программа",
          description: "Добавьте описание маршрута.",
          days: 1,
          places: "Алматы",
          photo: "kaindy.webp",
          program: "Заполните программу поездки.",
        });
        return send(201, { id });
      }
      const route = url.match(
        /^\/api\/editor\/content\/([a-z0-9-]+)(\/(?:publish|archive))?$/,
      );
      if (!route || req.method !== (route[2] ? "POST" : "PUT"))
        return send(404, { error: "Раздел не найден" });
      let data;
      try {
        data = await readPayload(req);
      } catch {
        return send(400, { error: "Некорректный запрос или версия" });
      }
      if (!Number.isSafeInteger(data.version))
        return send(400, { error: "Нужна версия записи" });
      let changed;
      if (route[2] === "/archive")
        changed = await store.archive(route[1], data.version);
      else if (route[2]) changed = await store.publish(route[1], data.version);
      else {
        const { title, description } = data;
        if (
          typeof title !== "string" ||
          !title.trim() ||
          title.length > 140 ||
          typeof description !== "string" ||
          !description.trim() ||
          description.length > 1600
        )
          return send(400, {
            error: "Проверь заголовок (1–140) и описание (1–1600)",
          });
        const current = (await store.drafts()).find(
          (row) => row.id === route[1],
        );
        if (!current) return send(404, { error: "Запись не найдена" });
        const {
          photo = current.photo,
          places = current.places,
          days = current.days,
          program = current.program,
        } = data;
        if (
          ![
            "charyn-shuttle-passenger.webp",
            "charyn-hiking-view.webp",
            "kolsai-sunset.webp",
            "charyn-trip-yurt-interior.webp",
            "kaindy.webp",
            "charyn-river-panorama.webp",
            "charyn-valley-of-castles.webp",
            "charyn-group-overlook.webp",
            "joy-friends.jpg",
            "joy-snowboarder.jpg",
            "joy-snow-laugh.jpg",
            "joy-pilot.webp",
            "joy-horse-girl.webp",
            "charyn-eagle-handler.webp",
            "charyn-travellers.webp",
            "dune.jpg",
          ].includes(photo) && !cataloguePhotos.has(photo)
        )
          return send(400, { error: "Выбери фотографию из альбома" });
        const fields = {
          title: title.trim(),
          description: description.trim(),
          photo,
        };
        const english = data.en ?? current.en ?? {};
        if (!english || typeof english !== "object" || Array.isArray(english))
          return send(400, { error: "Проверь английский перевод" });
        fields.en = {};
        for (const [name, max] of Object.entries({ title: 140, description: 1600, places: 180, program: 4000, rate: 240 })) {
          const value = english[name];
          if (value == null || value === "") continue;
          if (typeof value !== "string" || value.length > max)
            return send(400, { error: "Проверь английский перевод" });
          fields.en[name] = value.trim();
        }
        if (current.id !== "home") {
          if (
            !Number.isInteger(days) ||
            days < 0 ||
            days > 14 ||
            typeof places !== "string" ||
            !places.trim() ||
            places.length > 180 ||
            typeof program !== "string" ||
            !program.trim() ||
            program.length > 4000
          )
            return send(400, {
              error: "Проверь длительность, места и программу",
            });
          const rate=data.rate ?? current.rate ?? "";
          if (typeof rate !== "string" || rate.length>240) return send(400,{error:"Проверь поле цены"});
          fields.rate=rate.trim();
          const priority =
            data.priority ?? current.priority ?? current.position * 10;
          if (!Number.isInteger(priority) || priority < 0 || priority > 9999)
            return send(400, { error: "Порядок должен быть от 0 до 9999" });
          Object.assign(fields, {
            days,
            places: places.trim(),
            program: program.trim(),
            priority,
          });
        }
        changed = await store.save(route[1], data.version, fields);
      }
      if (!changed)
        return send(409, {
          error: "Версия устарела. Загрузи актуальную запись.",
        });
      send(200, { ok: true });
    } catch (error) {
      console.error(error.message);
      send(500, { error: "Ошибка сохранения данных" });
    }
  });
  server.on("close", () => {
    store.close();
    sales.close();
  });
  server.listen(port, "127.0.0.1");
  return server;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  startApi({
    repositories: process.env.DATABASE_URL
      ? await (
          await import("./postgres.js")
        ).connectDatabase(process.env.DATABASE_URL)
      : undefined,
  });
