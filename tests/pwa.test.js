import test from "node:test";
import assert from "node:assert/strict";
import { readFile, access } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const src = path.join(root, "src");
const manifest = JSON.parse(await readFile(path.join(src, "manifest.webmanifest"), "utf8"));
const serviceWorker = await readFile(path.join(src, "sw.js"), "utf8");
const app = await readFile(path.join(src, "app.js"), "utf8");
const html = await readFile(path.join(src, "index.html"), "utf8");

test("el manifiesto PWA declara nombre, inicio y modo de visualización", () => {
  assert.equal(manifest.name, "MotoCarIA - Mantenimiento Vehicular");
  assert.equal(manifest.short_name, "MotoCarIA");
  assert.equal(manifest.start_url, "/");
  assert.equal(manifest.display, "standalone");
});

test("la página enlaza el manifiesto y registra el Service Worker", () => {
  assert.match(html, /manifest\.webmanifest/);
  assert.match(app, /serviceWorker\.register\("\/sw\.js"\)/);
});

test("todos los recursos declarados en la caché offline existen", async () => {
  const match = serviceWorker.match(/const STATIC_ASSETS = \[([\s\S]*?)\];/);
  assert.ok(match, "No se encontró STATIC_ASSETS en sw.js");
  const assets = [...match[1].matchAll(/["']([^"']+)["']/g)].map((item) => item[1]);
  assert.ok(assets.length > 0, "La caché offline no debe estar vacía");

  for (const asset of assets) {
    const relativePath = asset === "/" ? "index.html" : asset.replace(/^\//, "");
    await assert.doesNotReject(
      access(path.join(src, relativePath)),
      `El recurso ${asset} está declarado en caché pero no existe en src/`,
    );
  }
});
