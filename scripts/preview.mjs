import http from "node:http";
import fs from "node:fs/promises";
import path from "node:path";
const root = path.resolve("dist");
async function readHeaders() {
  return (await fs.readFile("dist/_headers", "utf8"))
    .split("\n")
    .filter((x) => x.startsWith("  "))
    .map((x) => {
      const i = x.indexOf(":");
      return [x.slice(2, i), x.slice(i + 1).trim()];
    });
}
http
  .createServer(async (req, res) => {
    try {
      const url = new URL(req.url, "http://localhost");
      const f = path.resolve(
        root,
        "." + (url.pathname === "/" ? "/index.html" : url.pathname),
      );
      if (!f.startsWith(root + path.sep)) {
        res.writeHead(403).end();
        return;
      }
      const content = await fs.readFile(f);
      for (const [k, v] of await readHeaders()) res.setHeader(k, v);
      res.setHeader(
        "Content-Type",
        f.endsWith(".html")
          ? "text/html; charset=utf-8"
          : "text/plain; charset=utf-8",
      );
      res.end(content);
    } catch (e) {
      res.writeHead(404).end("Not found");
    }
  })
  .listen(4179, "127.0.0.1", () =>
    console.log("Sevenfold preview: http://127.0.0.1:4179"),
  );
