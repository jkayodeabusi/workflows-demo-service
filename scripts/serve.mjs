// Local preview of dist/ on http://127.0.0.1:8080 (run npm run build first).
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";

const types = { ".html": "text/html", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json" };
createServer(async (req, res) => {
  const path = normalize(new URL(req.url, "http://x").pathname).replace(/^([/\\])+/, "") || "index.html";
  try {
    const body = await readFile(join("dist", path));
    res.writeHead(200, { "content-type": types[extname(path)] ?? "application/octet-stream" }).end(body);
  } catch { res.writeHead(404).end("not found"); }
}).listen(8080, "127.0.0.1", () => console.log("http://127.0.0.1:8080"));
