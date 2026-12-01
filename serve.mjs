import { createServer } from "node:http";
import { readFile } from "node:fs/promises";

const html = ["index.html", "text/html; charset=utf-8"];
const files = new Map([
  ["/", html],
  ["/index.html", html],
  ["/assets/app.css", ["assets/app.css", "text/css; charset=utf-8"]],
  ["/assets/locale.js", ["assets/locale.js", "text/javascript; charset=utf-8"]],
  ["/assets/demo.js", ["assets/demo.js", "text/javascript; charset=utf-8"]],
  ["/assets/app.js", ["assets/app.js", "text/javascript; charset=utf-8"]]
]);

const port = Number(process.env.HAUNTED_CUT_PORT ?? 4173);
if (!Number.isInteger(port) || port < 0 || port > 65535) {
  throw new Error("HAUNTED_CUT_PORT must be an integer between 0 and 65535");
}

const server = createServer(async (request, response) => {
  const path = (request.url ?? "/").split("?")[0];
  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405, { Allow: "GET, HEAD" });
    response.end("Method not allowed");
    return;
  }
  const asset = files.get(path);
  if (!asset) {
    response.writeHead(404);
    response.end("Not found");
    return;
  }
  const [file, contentType] = asset;
  try {
    const body = await readFile(new URL("./dist/" + file, import.meta.url));
    response.writeHead(200, {
      "Content-Type": contentType,
      "Content-Length": body.length,
      "Cache-Control": "no-store"
    });
    response.end(request.method === "HEAD" ? undefined : body);
  } catch {
    response.writeHead(500);
    response.end("Could not load this file");
  }
});

server.listen(port, "127.0.0.1", () => {
  console.log("Local: http://127.0.0.1:" + server.address().port);
});
