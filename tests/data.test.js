import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const library = JSON.parse(await readFile(new URL("../src/data/library.json", import.meta.url), "utf8"));
const workshops = JSON.parse(await readFile(new URL("../src/data/workshops.json", import.meta.url), "utf8"));

test("la biblioteca mecánica contiene registros completos e IDs únicos", () => {
  assert.ok(Array.isArray(library) && library.length > 0);
  const ids = library.map((entry) => entry.id);
  assert.equal(new Set(ids).size, ids.length, "No deben repetirse los IDs de biblioteca");
  for (const entry of library) {
    assert.ok(entry.title, "Cada guía debe tener título");
    assert.ok(entry.category, `Falta categoría en ${entry.id}`);
    assert.ok(["auto", "moto", "ambos"].includes(entry.vehicleType), `Tipo inválido en ${entry.id}`);
    assert.ok(entry.summary, `Falta resumen en ${entry.id}`);
    assert.ok(Array.isArray(entry.steps) && entry.steps.length > 0, `Faltan pasos en ${entry.id}`);
    assert.ok(Array.isArray(entry.keywords), `Faltan palabras clave en ${entry.id}`);
  }
});

test("el directorio de talleres contiene contactos identificables e IDs únicos", () => {
  assert.ok(Array.isArray(workshops) && workshops.length > 0);
  const ids = workshops.map((entry) => entry.id);
  assert.equal(new Set(ids).size, ids.length, "No deben repetirse los IDs de talleres");
  for (const workshop of workshops) {
    assert.ok(workshop.name, "Cada registro debe tener nombre");
    assert.ok(workshop.zone, `Falta zona en ${workshop.id}`);
    assert.ok(workshop.type, `Falta tipo en ${workshop.id}`);
    assert.ok(workshop.phone, `Falta teléfono en ${workshop.id}`);
  }
});
