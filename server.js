import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { orientSymptom } from "./src/lib/maintenanceEngine.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PUBLIC_DIR = path.join(__dirname, "src");
const PORT = Number(process.env.PORT || 3000);

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".webmanifest": "application/manifest+json; charset=utf-8",
};

function sendJson(res, status, data) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 100_000) {
        reject(new Error("Cuerpo demasiado grande"));
        req.destroy();
      }
    });
    req.on("end", () => resolve(raw));
    req.on("error", reject);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || "/", `http://localhost:${PORT}`);

  if (url.pathname === "/api/health" && req.method === "GET") {
    return sendJson(res, 200, {
      status: "ok",
      app: "MotoCarIA",
      mode: "mvp-local",
      timestamp: new Date().toISOString(),
    });
  }

  // Endpoint de orientacion preventiva. En produccion se conecta a proveedor LLM via backend;
  // en el MVP local responde con motor de reglas y advertencias de seguridad obligatorias.
  if (url.pathname === "/api/orientar" && req.method === "POST") {
    try {
      const raw = await readBody(req);
      const body = JSON.parse(raw || "{}");
      const result = orientSymptom(body.symptom || "", body.vehicleType || "auto");
      return sendJson(res, 200, result);
    } catch {
      return sendJson(res, 400, { error: "Solicitud invalida. Envia JSON con el campo 'symptom'." });
    }
  }

  let filePath = url.pathname === "/" ? "/index.html" : url.pathname;
  const safePath = path.normalize(filePath).replace(/^(\.\.[/\\])+/, "");
  const absolutePath = path.join(PUBLIC_DIR, safePath);

  if (!absolutePath.startsWith(PUBLIC_DIR)) {
    return sendJson(res, 403, { error: "Acceso denegado" });
  }

  fs.readFile(absolutePath, (err, content) => {
    if (err) {
      if (err.code === "ENOENT") {
        res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
        return res.end("Archivo no encontrado");
      }
      res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
      return res.end("Error interno del servidor");
    }
    const ext = path.extname(absolutePath).toLowerCase();
    res.writeHead(200, { "Content-Type": MIME_TYPES[ext] || "application/octet-stream" });
    res.end(content);
  });
});

server.listen(PORT, () => {
  console.log(`MotoCarIA MVP corriendo en http://localhost:${PORT}`);
});
