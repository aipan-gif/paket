// Liten lokal webbserver. Behövs för att moduler inte fungerar direkt från en fil.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { exec } from "node:child_process";
import { join, extname } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL(".", import.meta.url));
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".webp": "image/webp" };

const url = "http://localhost:3000";
// --open: öppna spelet i webbläsaren (används av Starta.bat på Windows).
const openBrowser = () => {
  if (process.argv.includes("--open") && process.platform === "win32") exec(`start "" ${url}`);
};

createServer(async (request, response) => {
  const path = new URL(request.url, "http://localhost").pathname;
  const file = join(root, path === "/" ? "index.html" : path);
  try {
    if (!file.startsWith(root)) throw new Error("utanför projektet");
    const body = await readFile(file);
    response.writeHead(200, { "Content-Type": (types[extname(file)] || "text/plain") + "; charset=utf-8" });
    response.end(body);
  } catch {
    response.writeHead(404).end("Hittades inte");
  }
})
  .on("error", error => {
    if (error.code !== "EADDRINUSE") throw error;
    console.log("Spelet körs redan på " + url);
    openBrowser();
  })
  .listen(3000, "127.0.0.1", () => {
    console.log(url);
    openBrowser();
  });
