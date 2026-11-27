import { connectDatabase } from "../backend/src/postgres.js";
import { createServer } from "vite";
import { fileURLToPath } from "node:url";
import { once } from "node:events";
import { startApi } from "../backend/src/server.js";

const apiPort = Number(process.env.ALMATY_API_PORT || 4310);
const api = startApi({
  repositories: process.env.DATABASE_URL
    ? await connectDatabase(process.env.DATABASE_URL)
    : undefined,
  port: apiPort,
  dataDir: process.env.ALMATY_DATA,
});
await once(api, "listening");
const root = fileURLToPath(new URL("../frontend/", import.meta.url));
const web = await createServer({
  root,
  server: {
    host: "127.0.0.1",
    port: Number(process.env.ALMATY_WEB_PORT || 5173),
    strictPort: true,
    fs: {
      allow: [
        root,
        fileURLToPath(new URL("../node_modules/", import.meta.url)),
      ],
    },
    proxy: { "/api": "http://127.0.0.1:" + apiPort },
  },
});
await web.listen();
web.printUrls();
