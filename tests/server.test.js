import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";

const port = 31000 + Math.floor(Math.random() * 10000);
const baseUrl = `http://127.0.0.1:${port}`;
let serverProcess;

async function waitForServer() {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    try {
      const response = await fetch(`${baseUrl}/api/health`);
      if (response.ok) return;
    } catch {
      // El servidor todavía está iniciando.
    }
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  throw new Error("MotoCarIA no inició dentro del tiempo esperado.");
}

before(async () => {
  serverProcess = spawn(process.execPath, ["server.js"], {
    cwd: process.cwd(),
    env: { ...process.env, PORT: String(port) },
    stdio: "ignore",
  });
  await waitForServer();
});

after(() => {
  if (serverProcess && !serverProcess.killed) serverProcess.kill();
});

test("GET /api/health devuelve el estado del servicio", async () => {
  const response = await fetch(`${baseUrl}/api/health`);
  const body = await response.json();
  assert.equal(response.status, 200);
  assert.equal(body.status, "ok");
  assert.equal(body.app, "MotoCarIA");
});

test("GET / entrega la página principal", async () => {
  const response = await fetch(`${baseUrl}/`);
  const html = await response.text();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type"), /text\/html/);
  assert.match(html, /MotoCarIA/);
});

test("POST /api/orientar devuelve orientación preventiva y advertencia", async () => {
  const response = await fetch(`${baseUrl}/api/orientar`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ symptom: "El pedal está blando y el carro no frena bien", vehicleType: "auto" }),
  });
  const body = await response.json();
  assert.equal(response.status, 200);
  assert.equal(body.matchedTopic, "frenos");
  assert.match(body.warning, /RIESGO ALTO/);
});

test("POST /api/orientar rechaza JSON mal formado", async () => {
  const response = await fetch(`${baseUrl}/api/orientar`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: "{json-invalido",
  });
  const body = await response.json();
  assert.equal(response.status, 400);
  assert.match(body.error, /Solicitud invalida/);
});
