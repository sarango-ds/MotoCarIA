/**
 * Logica de dominio pura de MotoCarIA (compartida entre navegador y pruebas Node).
 * Incluye validaciones, recordatorios por km/fecha, resumen de gastos, busqueda offline,
 * orientacion preventiva con advertencias de seguridad y validacion de respaldos.
 */

export function normalizeText(text = "") {
  return String(text)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

export function validateVehicle(input = {}) {
  const errors = [];
  const type = input.type === "moto" ? "moto" : input.type === "auto" ? "auto" : "";
  const brand = String(input.brand || "").trim();
  const model = String(input.model || "").trim();
  const year = Number(input.year);
  const km = Number(input.km);
  const plate = String(input.plate || "").trim().toUpperCase();

  if (!type) errors.push("Selecciona el tipo de vehiculo (auto o moto).");
  if (brand.length < 2) errors.push("La marca debe tener al menos 2 caracteres.");
  if (model.length < 1) errors.push("El modelo es obligatorio.");
  if (!Number.isInteger(year) || year < 1970 || year > 2027) {
    errors.push("El anio debe estar entre 1970 y 2027.");
  }
  if (!Number.isFinite(km) || km < 0 || km > 2_000_000) {
    errors.push("El kilometraje debe ser un numero valido mayor o igual a 0.");
  }
  if (plate && !/^[A-Z]{2,3}-?\d{3,4}[A-Z]?$/.test(plate)) {
    errors.push("Formato de placa ecuatoriana invalido (ej. PBA-1234 o IA-123A).");
  }

  return {
    valid: errors.length === 0,
    errors,
    vehicle: errors.length === 0
      ? {
          id: input.id || `veh-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          type,
          brand,
          model,
          year,
          plate,
          km: Math.round(km),
          updatedAt: new Date().toISOString(),
        }
      : null,
  };
}

/**
 * Evalua un recordatorio preventivo por kilometraje y/o fecha.
 * Estados posibles: "vencido", "proximo", "al_dia".
 */
export function evaluateReminder(reminder, currentKm = 0, referenceDate = new Date()) {
  const refTime = new Date(referenceDate).getTime();
  const kmLeft = typeof reminder.dueKm === "number" ? reminder.dueKm - currentKm : null;
  const daysLeft = reminder.dueDate
    ? Math.ceil((new Date(`${reminder.dueDate}T00:00:00`).getTime() - refTime) / 86_400_000)
    : null;

  const isOverdueByKm = kmLeft !== null && kmLeft <= 0;
  const isOverdueByDate = daysLeft !== null && daysLeft < 0;
  const isSoonByKm = kmLeft !== null && kmLeft > 0 && kmLeft <= (reminder.warnKm ?? 500);
  const isSoonByDate = daysLeft !== null && daysLeft >= 0 && daysLeft <= (reminder.warnDays ?? 15);

  let status = "al_dia";
  if (isOverdueByKm || isOverdueByDate) status = "vencido";
  else if (isSoonByKm || isSoonByDate) status = "proximo";

  return {
    id: reminder.id,
    title: reminder.title,
    status,
    kmLeft,
    daysLeft,
  };
}

export function summarizeExpenses(records = [], vehicleId = null) {
  const filtered = vehicleId ? records.filter((r) => r.vehicleId === vehicleId) : records;
  const total = filtered.reduce((acc, item) => acc + (Number(item.cost) || 0), 0);
  const byCategory = {};
  for (const item of filtered) {
    const cat = item.category || "Otro";
    byCategory[cat] = Number(((byCategory[cat] || 0) + (Number(item.cost) || 0)).toFixed(2));
  }
  return {
    count: filtered.length,
    total: Number(total.toFixed(2)),
    average: filtered.length ? Number((total / filtered.length).toFixed(2)) : 0,
    byCategory,
  };
}

export function searchLibrary(entries = [], query = "", vehicleFilter = "todos") {
  const q = normalizeText(query);
  return entries.filter((entry) => {
    const matchesVehicle =
      vehicleFilter === "todos" ||
      entry.vehicleType === "ambos" ||
      entry.vehicleType === vehicleFilter;
    if (!matchesVehicle) return false;
    if (!q) return true;
    const haystack = normalizeText(
      [entry.title, entry.category, entry.summary, ...(entry.keywords || [])].join(" ")
    );
    return q.split(/\s+/).every((token) => haystack.includes(token));
  });
}

const SAFETY_DISCLAIMER =
  "Aviso importante: esta orientacion es preventiva y referencial; NO reemplaza el diagnostico de un mecanico certificado.";

const SYMPTOM_RULES = [
  {
    id: "frenos",
    severity: "critica",
    keywords: ["freno", "frenos", "chirrido", "no frena", "pedal blando", "esponjoso", "liquido de frenos"],
    causes: [
      "Pastillas o zapatas desgastadas.",
      "Nivel bajo o aire en el liquido de frenos.",
      "Discos o tambores cristalizados o con humedad.",
    ],
    actions: [
      "Evita conducir a velocidad o por pendientes fuertes hasta revisar el sistema.",
      "Verifica visualmente el nivel del liquido de frenos sin abrir con el motor caliente.",
      "Acude de inmediato a un taller de frenos de confianza.",
    ],
  },
  {
    id: "sobrecalentamiento",
    severity: "critica",
    keywords: ["calienta", "sobrecalentamiento", "temperatura", "vapor", "refrigerante", "radiador", "hierve"],
    causes: [
      "Bajo nivel de refrigerante o fuga en mangueras.",
      "Termostato trabado o electroventilador sin encender.",
      "En Quito, la altitud reduce el punto de ebullicion si se usa agua comun en lugar de refrigerante.",
    ],
    actions: [
      "Deten el vehiculo en un lugar seguro y apaga el motor.",
      "NUNCA abras la tapa del radiador mientras este caliente (riesgo de quemadura).",
      "Espera al menos 30 minutos antes de inspeccionar niveles o solicita grua.",
    ],
  },
  {
    id: "combustible",
    severity: "critica",
    keywords: ["olor a gasolina", "fuga gasolina", "combustible", "gotea gasolina", "chispa"],
    causes: [
      "Manguera o abrazadera reseca o floja.",
      "Tapa de tanque mal sellada o empaque deteriorado.",
    ],
    actions: [
      "No enciendas el vehiculo ni fumes cerca.",
      "Aleja el vehiculo de fuentes de calor si es seguro hacerlo.",
      "Si el derrame es continuo, llama al ECU 911 o asistencia vial.",
    ],
  },
  {
    id: "bateria",
    severity: "media",
    keywords: ["no enciende", "no prende", "bateria", "clic", "arranque", "descargada", "luces tenues"],
    causes: [
      "Bateria descargada o al final de su vida util (2 a 3 anios).",
      "Bornes sulfatados o flojos.",
      "Falla en el alternador o regulador (especialmente en motos).",
    ],
    actions: [
      "Comprueba que las luces interiores y tablero enciendan con normalidad.",
      "Revisa visualmente que los bornes no tengan polvo blanco ni esten sueltos.",
      "Si necesitas pasar corriente, sigue el orden correcto de cables o pide asistencia.",
    ],
  },
  {
    id: "humo",
    severity: "alta",
    keywords: ["humo", "humo azul", "humo blanco", "humo negro", "escape", "olor a quemado"],
    causes: [
      "Humo azulado: posible consumo de aceite.",
      "Humo negro: mezcla rica de combustible o filtro de aire sucio (frecuente en altura).",
      "Humo blanco espeso persistente: posible paso de refrigerante a la camara.",
    ],
    actions: [
      "Revisa nivel de aceite y refrigerante con el motor frio.",
      "Si el humo es intenso o hay olor a quemado, no sigas circulando.",
      "Agenda una revision mecanica indicando color del humo y cuando ocurre.",
    ],
  },
  {
    id: "vibracion",
    severity: "media",
    keywords: ["vibra", "vibracion", "llanta", "direccion", "tiembla", "golpe", "suspension", "cadena"],
    causes: [
      "Presion desigual de neumaticos o desbalanceo.",
      "Desgaste en terminales, rotulas o amortiguadores por baches.",
      "En motos: cadena floja, seca o kit de arrastre gastado.",
    ],
    actions: [
      "Mide la presion de las llantas en frio con la recomendacion del fabricante.",
      "Inspecciona si hay cortes, deformaciones o holguras visibles.",
      "Solicita alineacion y balanceo si vibra a partir de 60-80 km/h.",
    ],
  },
];

export function orientSymptom(rawSymptom = "", vehicleType = "auto") {
  const clean = normalizeText(rawSymptom);
  if (clean.length < 6) {
    return {
      ok: false,
      severity: "baja",
      needsClarification: true,
      vehicleType,
      matchedTopic: null,
      possibleCauses: [],
      recommendedSteps: [
        "Describe que escuchas, ves o hueles (ej. 'chirrido al frenar' o 'no enciende en la maniana').",
        "Indica si pasa en frio, al acelerar o en movimiento.",
      ],
      warning: SAFETY_DISCLAIMER,
      source: "reglas-locales-mvp",
    };
  }

  let bestRule = null;
  let bestScore = 0;
  for (const rule of SYMPTOM_RULES) {
    const score = rule.keywords.reduce((acc, kw) => acc + (clean.includes(normalizeText(kw)) ? 1 : 0), 0);
    if (score > bestScore) {
      bestScore = score;
      bestRule = rule;
    }
  }

  if (!bestRule) {
    return {
      ok: true,
      severity: "baja",
      needsClarification: true,
      vehicleType,
      matchedTopic: "consulta_general",
      possibleCauses: [
        "El sintoma descrito no coincide claramente con las categorias rapidas de riesgo.",
        "Puede tratarse de un ruido normal de uso o de una falla progresiva que requiere revision.",
      ],
      recommendedSteps: [
        "Anota cuando ocurre el problema (kilometraje, velocidad, clima, si se encendio algun testigo).",
        "Consulta la biblioteca offline para revisiones basicas antes de salir a ruta.",
        "Si notas perdida de potencia, olores extranos o testigos rojos, acude a un taller.",
      ],
      warning: SAFETY_DISCLAIMER,
      source: "reglas-locales-mvp",
    };
  }

  return {
    ok: true,
    severity: bestRule.severity,
    needsClarification: false,
    vehicleType,
    matchedTopic: bestRule.id,
    possibleCauses: bestRule.causes,
    recommendedSteps: bestRule.actions,
    warning:
      bestRule.severity === "critica"
        ? `RIESGO ALTO (${bestRule.id.toUpperCase()}): Prioriza tu seguridad y acude a un mecanico. ${SAFETY_DISCLAIMER}`
        : SAFETY_DISCLAIMER,
    source: "reglas-locales-mvp",
  };
}

/**
 * Valida y limpia un respaldo JSON antes de importarlo para evitar duplicados o corrupcion.
 */
export function validateBackupPayload(payload) {
  if (!payload || typeof payload !== "object") {
    return { valid: false, error: "El archivo no contiene un objeto JSON valido." };
  }
  if (!Array.isArray(payload.vehicles) || !Array.isArray(payload.maintenance) || !Array.isArray(payload.reminders)) {
    return { valid: false, error: "Faltan colecciones obligatorias (vehicles, maintenance, reminders)." };
  }

  const dedupeById = (arr) => {
    const seen = new Set();
    return arr.filter((item) => {
      if (!item || !item.id || seen.has(item.id)) return false;
      seen.add(item.id);
      return true;
    });
  };

  return {
    valid: true,
    data: {
      schemaVersion: payload.schemaVersion || 1,
      exportedAt: payload.exportedAt || new Date().toISOString(),
      vehicles: dedupeById(payload.vehicles),
      maintenance: dedupeById(payload.maintenance),
      reminders: dedupeById(payload.reminders),
    },
  };
}

