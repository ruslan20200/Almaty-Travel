import { defaults, normalizeSettings, whatsappLink } from "./whatsapp.js";
import { askGeminiConcierge } from "./ai.js";
import { createServer } from "node:http";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { salesStore } from "./sales.js";
import { openStore } from "./store.js";

const listingInfo = JSON.parse(
  readFileSync(new URL("./catalogue.json", import.meta.url), "utf8"),
);
const seedRows = JSON.parse(
  readFileSync(new URL("./seed.json", import.meta.url), "utf8"),
);
const cataloguePhotos = new Set(seedRows.map((item) => item.photo));

function safeEqual(a, b) {
  const bufA = Buffer.from(String(a));
  const bufB = Buffer.from(String(b));
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

function signSession(secret, username) {
  const exp = Math.floor(Date.now() / 1000) + 86400 * 7;
  const payload = Buffer.from(JSON.stringify({ u: username, exp })).toString(
    "base64url",
  );
  const sig = createHmac("sha256", secret).update(payload).digest("base64url");
  return `s1.${payload}.${sig}`;
}

function verifySession(secret, token) {
  if (!token || typeof token !== "string") return false;
  if (safeEqual(token, secret)) return true; // Legacy key compatibility
  const parts = token.split(".");
  if (parts.length !== 3 || parts[0] !== "s1") return false;
  const expected = createHmac("sha256", secret)
    .update(parts[1])
    .digest("base64url");
  if (!safeEqual(parts[2], expected)) return false;
  try {
    const data = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8"));
    return Number.isFinite(data.exp) && data.exp > Math.floor(Date.now() / 1000);
  } catch {
    return false;
  }
}

async function readPayload(req) {
  if (req.headers["content-type"]?.split(";")[0] !== "application/json")
    throw new Error("Ожидается JSON");
  const chunks = [];
  let bytes = 0;
  for await (const chunk of req) {
    bytes += chunk.length;
    if (bytes > 420000) throw new Error("Слишком большой запрос");
    chunks.push(chunk);
  }
  const body = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  if (!body || typeof body !== "object" || Array.isArray(body))
    throw new Error("Требуется корректный объект");
  return body;
}

export function startApi({
  port = 4310,
  repositories,
  repositoriesPromise,
  dataDir = fileURLToPath(new URL("../data/", import.meta.url)),
} = {}) {
  let key = process.env.ALMATY_EDITOR_KEY?.trim();
  const adminUser = (process.env.ALMATY_ADMIN_USER || "admin").trim();
  const adminPassword = (
    process.env.ALMATY_ADMIN_PASSWORD || "almaty2026"
  ).trim();

  if (
    process.env.NODE_ENV === "production" &&
    (!key || key.length < 32 || (!repositories && !repositoriesPromise))
  )
    throw new Error(
      "Configure DATABASE_URL and ALMATY_EDITOR_KEY (32+ characters) for production.",
    );

  if (!key || (!repositories && !repositoriesPromise))
    mkdirSync(dataDir, { recursive: true });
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

  let store =
    repositories?.store ??
    (repositoriesPromise ? null : openStore(join(dataDir, "content.sqlite")));
  let sales =
    repositories?.sales ??
    (repositoriesPromise ? null : salesStore(join(dataDir, "sales.sqlite")));

  // In-memory cache for sub-millisecond responses even over remote DB poolers
  let contentCache = null;
  let contentCacheAt = 0;
  let settingsCache = null;
  let settingsCacheAt = 0;

  if (repositoriesPromise) {
    repositoriesPromise
      .then((repos) => {
        store = repos.store;
        sales = repos.sales;
        contentCache = null;
        settingsCache = null;
      })
      .catch((err) => {
        console.error("Database connection error, falling back to local SQLite:", err.message);
        mkdirSync(dataDir, { recursive: true });
        store = openStore(join(dataDir, "content.sqlite"));
        sales = salesStore(join(dataDir, "sales.sqlite"));
      });
  }

  async function getPublicContent() {
    const now = Date.now();
    if (contentCache && now - contentCacheAt < 30000) return contentCache;
    if (!store) {
      return seedRows.map((row) => ({
        ...row,
        listing: listingInfo[row.id] || null,
      }));
    }
    const rows = (await store.publicContent()).map((row) => ({
      ...row,
      listing: listingInfo[row.id] || null,
    }));
    contentCache = rows;
    contentCacheAt = now;
    return rows;
  }

  async function getSettings() {
    const now = Date.now();
    if (settingsCache && now - settingsCacheAt < 30000) return settingsCache;
    if (!store) return defaults;
    settingsCache = (await store.settings()) || defaults;
    settingsCacheAt = now;
    return settingsCache;
  }

  async function ensureRepos() {
    if (store && sales) return;
    if (repositoriesPromise) {
      const repos = await repositoriesPromise;
      store = repos.store;
      sales = repos.sales;
    }
  }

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
        return send(200, await getSettings());

      if (url === "/api/whatsapp" && req.method === "GET") {
        const params = new URL(req.url, "http://localhost").searchParams;
        const lang = params.get("lang") === "en" ? "en" : "ru";
        const id = params.get("tour");
        const list = await getPublicContent();
        const tour = id
          ? list.find((t) => t.id === id && t.id !== "home")
          : null;
        if (id && !tour) return send(404, { error: "Маршрут недоступен" });
        const settings = await getSettings();
        const text = lang === "en" ? { ...tour, ...tour?.en } : tour;
        const listing = listingInfo[id];
        const price =
          text?.rate ||
          (listing?.amount
            ? listing.amount + " USD"
            : lang === "en"
              ? "on request"
              : "по запросу");
        const note = String(params.get("note") || "")
          .trim()
          .slice(0, 400);
        let locationHref = whatsappLink(
          settings,
          {
            tour:
              text?.title ||
              (lang === "en" ? "a trip from Almaty" : "поездка из Алматы"),
            places: text?.places || "Almaty",
            price,
          },
          lang,
        );
        if (note) locationHref += encodeURIComponent("\n" + note);
        res.writeHead(302, {
          Location: locationHref,
          "Cache-Control": "no-store",
        });
        return res.end();
      }

      if (url === "/api/content" && req.method === "GET")
        return send(200, await getPublicContent());

      async function payload() {
        try {
          return await readPayload(req);
        } catch {
          return {};
        }
      }

      const tourIds = async () =>
        (await getPublicContent())
          .map((r) => r.id)
          .filter((id) => id !== "home");

      if (url === "/api/event" && req.method === "POST") {
        await ensureRepos();
        return send(
          (await sales.log(await payload(), await tourIds())) ? 200 : 400,
          {},
        );
      }

      if (url === "/api/inquiry" && req.method === "POST") {
        await ensureRepos();
        const code = await sales.inquiry(await payload(), await tourIds());
        return code
          ? send(201, { code })
          : send(400, {
              error:
                "Проверьте дату, маршрут, число гостей и контактные данные",
            });
      }

      if (url === "/api/ai-match" && req.method === "POST") {
        const body = await payload();
        const query = String(body.query || "").trim();
        const lang = body.lang === "en" ? "en" : "ru";
        if (query.length < 2 || query.length > 500)
          return send(400, { error: "Опишите пожелания (2–500 символов)" });
        const list = (await getPublicContent()).filter((t) => t.id !== "home");
        let apiKey = (process.env.GEMINI_API_KEY || "").trim();
        if (!apiKey && store?.aiConfig) {
          const cfg = await store.aiConfig().catch(() => null);
          if (cfg?.geminiKey) apiKey = String(cfg.geminiKey).trim();
        }
        const aiResult = await askGeminiConcierge({
          query,
          lang,
          tours: list,
          apiKey,
        });
        if (!aiResult) return send(200, { fallback: true });
        return send(200, aiResult);
      }

      if (url === "/api/editor/login" && req.method === "POST") {
        const body = await payload();
        const username = String(body.username || "").trim();
        const password = String(body.password || "");
        if (
          safeEqual(username.toLowerCase(), adminUser.toLowerCase()) &&
          (safeEqual(password, adminPassword) || safeEqual(password, key))
        ) {
          return send(200, {
            token: signSession(key, adminUser),
            user: adminUser,
          });
        }
        return send(401, { error: "Неверный логин или пароль" });
      }

      if (!url.startsWith("/api/editor/"))
        return send(404, { error: "Раздел не найден" });

      const bearer = (req.headers.authorization || "").replace(/^Bearer\s+/i, "");
      if (!verifySession(key, bearer))
        return send(401, { error: "Сессия истекла — войдите снова" });

      await ensureRepos();

      if (url === "/api/editor/settings") {
        if (req.method === "GET")
          return send(200, (await store.settings()) || defaults);
        if (req.method !== "PUT")
          return send(405, { error: "Метод недоступен" });
        const value = normalizeSettings(await payload());
        if (!value)
          return send(400, {
            error: "Проверьте номер и оба шаблона (до 2000 символов)",
          });
        await store.saveSettings(value);
        settingsCache = value;
        settingsCacheAt = Date.now();
        return send(200, value);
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
        contentCache = null;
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
      if (route[2] === "/archive") {
        changed = await store.archive(route[1], data.version);
        contentCache = null;
      } else if (route[2]) {
        changed = await store.publish(route[1], data.version);
        contentCache = null;
      } else {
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
            error: "Проверьте заголовок (1–140) и описание (1–1600)",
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
        const isUploadedDataPhoto =
          typeof photo === "string" &&
          /^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(photo) &&
          photo.length <= 340000;
        if (
          !isUploadedDataPhoto &&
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
          ].includes(photo) &&
          !cataloguePhotos.has(photo)
        )
          return send(400, { error: "Выберите фотографию из альбома или загрузите свою" });
        const fields = {
          title: title.trim(),
          description: description.trim(),
          photo,
        };
        const english = data.en ?? current.en ?? {};
        if (
          !english ||
          typeof english !== "object" ||
          Array.isArray(english) ||
          typeof (english.title ?? "") !== "string" ||
          typeof (english.description ?? "") !== "string" ||
          typeof (english.places ?? "") !== "string" ||
          typeof (english.program ?? "") !== "string" ||
          typeof (english.rate ?? "") !== "string" ||
          (english.rate ?? "").length > 240 ||
          (english.title ?? "").length > 140 ||
          (english.description ?? "").length > 1600 ||
          (english.places ?? "").length > 180 ||
          (english.program ?? "").length > 4000
        )
          return send(400, { error: "Проверьте английский перевод" });
        const cleanEn = Object.fromEntries(
          ["title", "description", "places", "program", "rate"]
            .map((k) => [k, String(english[k] ?? "").trim()])
            .filter(([, v]) => v),
        );
        if (Object.keys(cleanEn).length) fields.en = cleanEn;
        if (current.id !== "home") {
          const rate = String(data.rate ?? current.rate ?? "").trim();
          if (rate.length > 240)
            return send(400, {
              error: "Цена должна быть не длиннее 240 символов",
            });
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
              error: "Проверьте длительность, места и программу",
            });
          const priority = data.priority ?? current.priority ?? current.position * 10;
          if (!Number.isInteger(priority) || priority < 0 || priority > 9999)
            return send(400, { error: "Порядок должен быть от 0 до 9999" });
          Object.assign(fields, {
            days,
            places: places.trim(),
            program: program.trim(),
            priority,
            ...(rate ? { rate } : {}),
          });
        }
        changed = await store.save(route[1], data.version, fields);
      }
      if (!changed)
        return send(409, {
          error: "Запись уже изменилась — обновите список",
        });
      send(200, { ok: true });
    } catch {
      send(500, { error: "Внутренняя ошибка сервера" });
    }
  });
  server.on("close", () => {
    store?.close?.();
    sales?.close?.();
  });
  return server.listen(port, "127.0.0.1");
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  startApi({ port: Number(process.env.PORT || 4310) });
}
