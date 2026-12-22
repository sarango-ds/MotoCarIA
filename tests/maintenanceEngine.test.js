import test from "node:test";
import assert from "node:assert/strict";
import {
  validateVehicle,
  evaluateReminder,
  summarizeExpenses,
  searchLibrary,
  orientSymptom,
  validateBackupPayload,
} from "../src/lib/maintenanceEngine.js";

test("validateVehicle acepta un automovil valido con placa ecuatoriana", () => {
  const res = validateVehicle({
    type: "auto",
    brand: "Chevrolet",
    model: "Sail",
    year: 2020,
    plate: "pba-1234",
    km: 54200,
  });
  assert.equal(res.valid, true);
  assert.equal(res.vehicle.plate, "PBA-1234");
  assert.equal(res.vehicle.km, 54200);
});

test("validateVehicle rechaza anio fuera de rango y kilometraje negativo", () => {
  const res = validateVehicle({
    type: "moto",
    brand: "Honda",
    model: "CB190R",
    year: 1960,
    km: -50,
  });
  assert.equal(res.valid, false);
  assert.ok(res.errors.length >= 2);
});

// Caso usado como evidencia TDD en el informe (rojo -> verde):
// Antes de considerar dueDate vencido, evaluateReminder solo miraba kilometraje.
test("evaluateReminder marca como vencido si la fecha ya paso aunque falte kilometraje", () => {
  const res = evaluateReminder(
    { id: "r1", title: "Cambio de aceite", dueKm: 60000, dueDate: "2026-12-01", warnKm: 500, warnDays: 15 },
    55000,
    new Date("2026-12-21T12:00:00")
  );
  assert.equal(res.status, "vencido");
  assert.equal(res.kmLeft, 5000);
  assert.ok(res.daysLeft < 0);
});

test("evaluateReminder marca proximo cuando faltan 400 km", () => {
  const res = evaluateReminder(
    { id: "r2", title: "Revision frenos", dueKm: 20400, warnKm: 500 },
    20000,
    new Date("2026-12-21")
  );
  assert.equal(res.status, "proximo");
});

test("summarizeExpenses agrupa gastos por categoria y filtra por vehiculo", () => {
  const records = [
    { id: "m1", vehicleId: "v1", category: "Aceite", cost: 35.5 },
    { id: "m2", vehicleId: "v1", category: "Frenos", cost: 44.5 },
    { id: "m3", vehicleId: "v2", category: "Aceite", cost: 18 },
  ];
  const summary = summarizeExpenses(records, "v1");
  assert.equal(summary.count, 2);
  assert.equal(summary.total, 80);
  assert.equal(summary.average, 40);
  assert.equal(summary.byCategory.Aceite, 35.5);
});

test("searchLibrary funciona sin tildes y filtra por tipo de vehiculo", () => {
  const entries = [
    { title: "Lubricación de cadena", category: "Transmision", summary: "Cada 500 km", vehicleType: "moto", keywords: ["arrastre"] },
    { title: "Líquido refrigerante", category: "Motor", summary: "Revisar nivel en frio", vehicleType: "auto", keywords: ["radiador"] },
  ];
  const found = searchLibrary(entries, "lubricacion cadena", "moto");
  assert.equal(found.length, 1);
  assert.equal(found[0].title, "Lubricación de cadena");
});

test("orientSymptom detecta riesgo critico en frenos e incluye advertencia obligatoria", () => {
  const res = orientSymptom("Escucho un chirrido fuerte y el pedal blando al frenar", "auto");
  assert.equal(res.ok, true);
  assert.equal(res.severity, "critica");
  assert.equal(res.matchedTopic, "frenos");
  assert.match(res.warning, /RIESGO ALTO/);
  assert.match(res.warning, /mecanico certificado/i);
});

test("orientSymptom pide aclaracion cuando el texto es demasiado corto", () => {
  const res = orientSymptom("ruido", "moto");
  assert.equal(res.ok, false);
  assert.equal(res.needsClarification, true);
});

test("validateBackupPayload elimina IDs duplicados al restaurar respaldo", () => {
  const res = validateBackupPayload({
    vehicles: [{ id: "v1", brand: "Kia" }, { id: "v1", brand: "Kia duplicado" }],
    maintenance: [{ id: "m1", cost: 20 }],
    reminders: [],
  });
  assert.equal(res.valid, true);
  assert.equal(res.data.vehicles.length, 1);
  assert.equal(res.data.vehicles[0].brand, "Kia");
});

