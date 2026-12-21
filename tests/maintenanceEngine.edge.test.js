import test from "node:test";
import assert from "node:assert/strict";
import {
  validateVehicle,
  evaluateReminder,
  summarizeExpenses,
  validateBackupPayload,
} from "../src/lib/maintenanceEngine.js";

test("validateVehicle rechaza placas con formato no permitido", () => {
  const result = validateVehicle({
    type: "auto", brand: "Kia", model: "Rio", year: 2020, km: 45000, plate: "123-XYZ",
  });
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((error) => /placa/i.test(error)));
});

test("evaluateReminder considera al día un recordatorio que vence hoy", () => {
  const result = evaluateReminder(
    { id: "today", title: "Revisión", dueDate: "2026-12-20" },
    1000,
    new Date("2026-12-20T12:00:00"),
  );
  assert.equal(result.status, "proximo");
  assert.equal(Math.abs(result.daysLeft), 0);
});

test("summarizeExpenses devuelve ceros cuando no existen gastos", () => {
  const result = summarizeExpenses([], "vehiculo-inexistente");
  assert.deepEqual(result, { count: 0, total: 0, average: 0, byCategory: {} });
});

test("validateBackupPayload rechaza respaldos sin colecciones obligatorias", () => {
  const result = validateBackupPayload({ vehicles: [] });
  assert.equal(result.valid, false);
  assert.match(result.error, /Faltan colecciones obligatorias/);
});

test("validateBackupPayload elimina IDs duplicados en las tres colecciones", () => {
  const result = validateBackupPayload({
    vehicles: [{ id: "v1" }, { id: "v1" }, { id: "v2" }],
    maintenance: [{ id: "m1" }, { id: "m1" }],
    reminders: [{ id: "r1" }, { id: "r1" }],
  });
  assert.equal(result.valid, true);
  assert.equal(result.data.vehicles.length, 2);
  assert.equal(result.data.maintenance.length, 1);
  assert.equal(result.data.reminders.length, 1);
});
