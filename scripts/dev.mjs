// Serve the live demo for development or the built site with --site for browser tests. Port 7150 is this package's own (7150 to 7174);
// PORT overrides it, and a worktree or a test server takes 7153 and up. `pnpm dev` builds first.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { familyCssPath } from "@johnmorrisdotca/kazoku-ui/family-style";

import { backgroundsModule, renderBuilder, renderEmbed, renderIndex, renderJudogi, renderUniforms } from "./page.mjs";

const root = join(fileURLToPath(import.meta.url), "..", "..");
const port = Number(process.env.PORT ?? 7150);
const built = process.argv.includes("--site");
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".svg": "image/svg+xml", ".json": "application/json", ".webp": "image/webp", ".png": "image/png" };
const render = new Map([
  ["index.html", renderIndex],
  ["judogi.html", renderJudogi],
  ["uniforms.html", renderUniforms],
  ["builder.html", renderBuilder],
  ["embed.html", renderEmbed],
  ["family-backgrounds.js", backgroundsModule],
]);

createServer(async (request, response) => {
  const path = decodeURIComponent(new URL(request.url ?? "/", "http://localhost").pathname);
  const rel = normalize(path.endsWith("/") ? `${path}index.html` : path).replace(/^([/\\])+/, "");
  const base = built ? join(root, "site") : rel.startsWith("dist/") ? root : join(root, "demo");
  const file = !built && rel.startsWith("kazoku-ui/") ? join(root, "node_modules", "@johnmorrisdotca", "kazoku-ui", "dist", rel.slice("kazoku-ui/".length)) : join(base, rel);
  if (!file.startsWith(root)) { response.writeHead(403).end("no"); return; }
  try {
    const renderPage = built ? undefined : render.get(rel);
    const body = renderPage ? renderPage() : await readFile(!built && rel === "family.css" ? familyCssPath() : file);
    response.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream", "cache-control": "no-store" }).end(body);
  } catch {
    response.writeHead(404, { "content-type": "text/plain" }).end("not found");
  }
}).listen(port, "127.0.0.1", () => console.log(`Senshu demo on http://127.0.0.1:${port}/`));
