import { connectDatabase } from "../backend/src/postgres.js";
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { once } from "node:events";
import { startApi } from "../backend/src/server.js";

const root = fileURLToPath(new URL("../frontend/dist/", import.meta.url));
// Start HTTP server immediately without waiting for remote DB handshake!
const repositoriesPromise = process.env.DATABASE_URL
  ? connectDatabase(process.env.DATABASE_URL)
  : undefined;

const api = startApi({
  repositoriesPromise,
  port: 0,
  dataDir: process.env.ALMATY_DATA,
});
await once(api, "listening");

const mime = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "text/javascript",
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
};

const port = Number(process.env.PORT || process.env.ALMATY_WEB_PORT || 5173);
const site = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://127.0.0.1");
    if (url.pathname.startsWith("/api/")) {
      const headers = {};
      for (const name of ["authorization", "content-type"])
        if (req.headers[name]) headers[name] = req.headers[name];
      const response = await fetch(
        "http://127.0.0.1:" + api.address().port + url.pathname + url.search,
        {
          method: req.method,
          headers,
          redirect: "manual",
          ...(["POST", "PUT"].includes(req.method)
            ? { body: req, duplex: "half" }
            : {}),
        },
      );
      res.writeHead(response.status, {
        "Content-Type": "application/json; charset=utf-8",
        ...(response.headers.get("location")
          ? { Location: response.headers.get("location") }
          : {}),
        "Cache-Control": "no-store",
      });
      return res.end(Buffer.from(await response.arrayBuffer()));
    }
    if (!["GET", "HEAD"].includes(req.method)) {
      res.writeHead(405);
      return res.end();
    }
    let route = decodeURIComponent(url.pathname);
    if (["/", "/editor", "/editor/"].includes(route)) route = "/index.html";
    const target = resolve(root, "." + route);
    const ext = extname(target);
    if (
      !target.startsWith(resolve(root) + sep) ||
      !mime[ext] ||
      !(await stat(target)).isFile()
    ) {
      res.writeHead(404);
      return res.end();
    }
    const cacheHeader =
      ext === ".html"
        ? "no-cache"
        : route.startsWith("/assets/")
          ? "public, max-age=31536000, immutable"
          : "public, max-age=86400";
    res.writeHead(200, {
      "Content-Type": mime[ext],
      "Cache-Control": cacheHeader,
      "X-Content-Type-Options": "nosniff",
    });
    res.end(req.method === "HEAD" ? undefined : await readFile(target));
  } catch {
    if (!res.headersSent) res.writeHead(404);
    res.end();
  }
});
site.on("error", (error) => {
  console.error(error.message);
  api.close();
  process.exitCode = 1;
});
site.listen(port, process.env.HOST || "127.0.0.1", () =>
  console.log(
    "Almaty Travel: http://127.0.0.1:" + port + "/  |  Editor: /editor",
  ),
);
