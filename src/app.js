import {
  validateVehicle,
  evaluateReminder,
  summarizeExpenses,
  searchLibrary,
  orientSymptom,
  validateBackupPayload,
} from "./lib/maintenanceEngine.js";

const STORAGE_KEY = "motocaria_state_v1";

const DEFAULT_STATE = {
  schemaVersion: 1,
  activeVehicleId: "veh-demo-1",
  vehicles: [
    {
      id: "veh-demo-1",
      type: "auto",
      brand: "Chevrolet",
      model: "Sail",
      year: 2020,
      plate: "PBA-1234",
      km: 54800,
    },
    {
      id: "veh-demo-2",
      type: "moto",
      brand: "Honda",
      model: "CB190R",
      year: 2022,
      plate: "IA-482B",
      km: 18250,
    },
  ],
  maintenance: [
    {
      id: "mnt-1",
      vehicleId: "veh-demo-1",
      date: "2026-09-10",
      km: 50000,
      category: "Aceite",
      description: "Cambio de aceite 10W-30 semisintetico y filtro",
      workshop: "Lubricadora Norte (Ejemplo)",
      cost: 42.5,
    },
    {
      id: "mnt-2",
      vehicleId: "veh-demo-1",
      date: "2026-11-03",
      km: 53200,
      category: "Frenos",
      description: "Revision y limpieza de pastillas delanteras",
      workshop: "Taller Ejemplo Norte",
      cost: 28.0,
    },
    {
      id: "mnt-3",
      vehicleId: "veh-demo-2",
      date: "2026-10-18",
      km: 17000,
      category: "Cadena / Transmisión",
      description: "Tensado, limpieza y lubricacion de cadena + aceite",
      workshop: "MotoTaller Centro (Ejemplo)",
      cost: 19.5,
    },
  ],
  reminders: [
    {
      id: "rem-1",
      vehicleId: "veh-demo-1",
      title: "Cambio de aceite 55.000 km",
      dueKm: 55000,
      dueDate: "2026-12-28",
      warnKm: 500,
      warnDays: 15,
    },
    {
      id: "rem-2",
      vehicleId: "veh-demo-1",
      title: "Revision liquido de frenos",
      dueKm: 60000,
      dueDate: "2027-03-01",
      warnKm: 500,
      warnDays: 15,
    },
    {
      id: "rem-3",
      vehicleId: "veh-demo-2",
      title: "Lubricacion de cadena",
      dueKm: 18500,
      dueDate: "2026-12-19",
      warnKm: 250,
      warnDays: 7,
    },
  ],
};

let state = loadState();
let libraryEntries = [];
let workshops = [];

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    return parsed?.vehicles?.length ? parsed : structuredClone(DEFAULT_STATE);
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function getActiveVehicle() {
  return state.vehicles.find((v) => v.id === state.activeVehicleId) || state.vehicles[0] || null;
}

function formatMoney(num) {
  return `$${Number(num || 0).toFixed(2).replace(".", ",")}`;
}

function escapeHtml(str = "") {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function setupNavigation() {
  const titles = {
    dashboard: "Inicio y Vehículos",
    history: "Historial y Gastos",
    library: "Biblioteca Offline",
    assistant: "Asistente IA Preventivo",
    directory: "Talleres y Respaldo",
  };
  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.view;
      document.querySelectorAll(".nav-btn").forEach((b) => b.classList.toggle("active", b === btn));
      document.querySelectorAll(".view").forEach((v) => v.classList.toggle("active", v.id === `view-${target}`));
      document.getElementById("view-title").textContent = titles[target] || "MotoCarIA";
    });
  });
}

function setupConnectivity() {
  const dot = document.getElementById("conn-dot");
  const label = document.getElementById("conn-label");
  const refresh = () => {
    const on = navigator.onLine;
    dot.className = `dot ${on ? "online" : "offline"}`;
    label.textContent = on ? "Modo en línea" : "Sin conexión (local)";
  };
  window.addEventListener("online", refresh);
  window.addEventListener("offline", refresh);
  refresh();

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  }
}

function renderVehicleSelector() {
  const sel = document.getElementById("active-vehicle-select");
  sel.innerHTML = state.vehicles
    .map((v) => `<option value="${v.id}" ${v.id === state.activeVehicleId ? "selected" : ""}>${escapeHtml(v.brand)} ${escapeHtml(v.model)} (${v.type})</option>`)
    .join("");
}

function renderDashboard() {
  const active = getActiveVehicle();
  const vehicleReminders = state.reminders.filter((r) => !active || r.vehicleId === active.id);
  const evaluated = vehicleReminders.map((r) => evaluateReminder(r, active?.km || 0));
  const alertCount = evaluated.filter((r) => r.status !== "al_dia").length;
  const expenses = summarizeExpenses(state.maintenance, active?.id || null);

  document.getElementById("kpi-vehicles").textContent = state.vehicles.length;
  document.getElementById("kpi-total-cost").textContent = formatMoney(expenses.total);
  document.getElementById("kpi-alerts").textContent = alertCount;
  document.getElementById("kpi-km").textContent = `${(active?.km || 0).toLocaleString("es-EC")} km`;

  const vList = document.getElementById("vehicle-list");
  vList.innerHTML = state.vehicles
    .map(
      (v) => `
      <div class="item-row ${active?.id === v.id ? "selected" : ""}">
        <div>
          <strong>${escapeHtml(v.brand)} ${escapeHtml(v.model)}</strong> (${v.year})
          <div class="item-meta">${v.type === "moto" ? "Motocicleta" : "Automóvil"} · ${escapeHtml(v.plate || "Sin placa")} · ${v.km.toLocaleString("es-EC")} km</div>
        </div>
        <button class="btn secondary" data-select-veh="${v.id}">Usar</button>
      </div>`
    )
    .join("");

  vList.querySelectorAll("[data-select-veh]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.activeVehicleId = btn.dataset.selectVeh;
      saveState();
      renderAll();
    });
  });

  const rList = document.getElementById("reminder-list");
  if (!evaluated.length) {
    rList.innerHTML = `<p class="hint">No hay recordatorios para este vehículo todavía.</p>`;
    return;
  }
  rList.innerHTML = evaluated
    .map((r) => {
      const details = [];
      if (r.kmLeft !== null) details.push(r.kmLeft <= 0 ? `Vencido hace ${Math.abs(r.kmLeft)} km` : `Faltan ${r.kmLeft} km`);
      if (r.daysLeft !== null) details.push(r.daysLeft < 0 ? `Vencido hace ${Math.abs(r.daysLeft)} días` : `Faltan ${r.daysLeft} días`);
      const label = r.status === "al_dia" ? "Al día" : r.status === "proximo" ? "Próximo" : "Vencido";
      return `
        <div class="item-row">
          <div>
            <strong>${escapeHtml(r.title)}</strong>
            <div class="item-meta">${details.join(" · ") || "Sin límite"}</div>
          </div>
          <span class="badge ${r.status}">${label}</span>
        </div>`;
    })
    .join("");
}

function renderHistory() {
  const active = getActiveVehicle();
  const rows = state.maintenance
    .filter((m) => !active || m.vehicleId === active.id)
    .sort((a, b) => (b.date || "").localeCompare(a.date || ""));

  document.getElementById("history-tbody").innerHTML = rows.length
    ? rows
        .map(
          (m) => `
          <tr>
            <td>${escapeHtml(m.date)}</td>
            <td>${Number(m.km).toLocaleString("es-EC")}</td>
            <td>${escapeHtml(m.category)}</td>
            <td>${escapeHtml(m.description)}</td>
            <td>${escapeHtml(m.workshop || "-")}</td>
            <td><strong>${formatMoney(m.cost)}</strong></td>
          </tr>`
        )
        .join("")
    : `<tr><td colspan="6" class="hint">Sin mantenimientos registrados aún.</td></tr>`;

  const summary = summarizeExpenses(state.maintenance, active?.id || null);
  const bars = document.getElementById("expense-summary");
  const entries = Object.entries(summary.byCategory);
  if (!entries.length) {
    bars.innerHTML = `<p class="hint">Agrega registros para ver la distribución por categoría.</p>`;
    return;
  }
  bars.innerHTML = entries
    .map(([cat, amount]) => {
      const pct = summary.total ? Math.round((amount / summary.total) * 100) : 0;
      return `
        <div class="bar-row">
          <div style="display:flex;justify-content:space-between;"><span>${escapeHtml(cat)}</span><strong>${formatMoney(amount)} (${pct}%)</strong></div>
          <div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div>
        </div>`;
    })
    .join("");
}

function renderLibrary() {
  const query = document.getElementById("library-search").value;
  const filter = document.getElementById("library-filter").value;
  const filtered = searchLibrary(libraryEntries, query, filter);
  const grid = document.getElementById("library-grid");

  if (!filtered.length) {
    grid.innerHTML = `<div class="card"><p class="hint">No encontramos guías para "${escapeHtml(query)}".</p></div>`;
    return;
  }
  grid.innerHTML = filtered
    .map(
      (item) => `
      <article class="card lib-card">
        <span class="badge baja">${escapeHtml(item.category)} · ${escapeHtml(item.vehicleType)}</span>
        <h4>${escapeHtml(item.title)}</h4>
        <div class="item-meta">Intervalo sugerido: ${escapeHtml(item.interval)}</div>
        <p style="font-size:0.88rem;margin:8px 0 0;">${escapeHtml(item.summary)}</p>
        <ul>${(item.steps || []).map((s) => `<li>${escapeHtml(s)}</li>`).join("")}</ul>
      </article>`
    )
    .join("");
}

function renderWorkshops() {
  const wrap = document.getElementById("workshop-list");
  wrap.innerHTML = workshops
    .map(
      (w) => `
      <article class="card">
        <span class="badge ${w.type === "Emergencia" ? "critica" : "media"}">${escapeHtml(w.type)}</span>
        <h4 style="margin:8px 0 4px;">${escapeHtml(w.name)}</h4>
        <div class="item-meta">${escapeHtml(w.zone)} · ${escapeHtml(w.hours)}</div>
        <p style="margin:8px 0 4px;font-weight:700;">Tel: ${escapeHtml(w.phone)}</p>
        <p class="hint" style="margin:0;">${escapeHtml(w.note)}</p>
      </article>`
    )
    .join("");
}

function setupForms() {
  document.getElementById("active-vehicle-select").addEventListener("change", (e) => {
    state.activeVehicleId = e.target.value;
    saveState();
    renderAll();
  });

  document.getElementById("vehicle-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const res = validateVehicle(Object.fromEntries(fd.entries()));
    const msg = document.getElementById("vehicle-msg");
    if (!res.valid) {
      msg.className = "feedback err";
      msg.textContent = res.errors.join(" ");
      return;
    }
    state.vehicles.push(res.vehicle);
    state.activeVehicleId = res.vehicle.id;
    saveState();
    e.target.reset();
    msg.className = "feedback ok";
    msg.textContent = "Vehículo guardado correctamente.";
    renderAll();
  });

  document.getElementById("maintenance-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const active = getActiveVehicle();
    if (!active) return;
    const fd = new FormData(e.target);
    const entry = {
      id: `mnt-${Date.now()}`,
      vehicleId: active.id,
      date: fd.get("date"),
      km: Number(fd.get("km")),
      category: fd.get("category"),
      description: String(fd.get("description") || "").trim(),
      workshop: String(fd.get("workshop") || "").trim(),
      cost: Number(fd.get("cost")),
    };
    state.maintenance.push(entry);
    if (entry.km > active.km) active.km = entry.km;
    saveState();
    e.target.reset();
    const msg = document.getElementById("maintenance-msg");
    msg.className = "feedback ok";
    msg.textContent = "Registro agregado al historial.";
    renderAll();
  });

  document.getElementById("reminder-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const active = getActiveVehicle();
    if (!active) return;
    const fd = new FormData(e.target);
    const dueKmRaw = fd.get("dueKm");
    const dueDateRaw = fd.get("dueDate");
    const msg = document.getElementById("reminder-msg");
    if (!dueKmRaw && !dueDateRaw) {
      msg.className = "feedback err";
      msg.textContent = "Ingresa al menos un kilometraje o una fecha objetivo.";
      return;
    }
    state.reminders.push({
      id: `rem-${Date.now()}`,
      vehicleId: active.id,
      title: String(fd.get("title") || "").trim(),
      dueKm: dueKmRaw ? Number(dueKmRaw) : undefined,
      dueDate: dueDateRaw || undefined,
      warnKm: 500,
      warnDays: 15,
    });
    saveState();
    e.target.reset();
    msg.className = "feedback ok";
    msg.textContent = "Recordatorio guardado.";
    renderAll();
  });

  document.getElementById("library-search").addEventListener("input", renderLibrary);
  document.getElementById("library-filter").addEventListener("change", renderLibrary);

  document.getElementById("assistant-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const symptom = String(fd.get("symptom") || "");
    const vehicleType = String(fd.get("vehicleType") || "auto");
    let result;
    try {
      const resp = await fetch("/api/orientar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ symptom, vehicleType }),
      });
      result = resp.ok ? await resp.json() : orientSymptom(symptom, vehicleType);
    } catch {
      result = orientSymptom(symptom, vehicleType);
    }
    const box = document.getElementById("assistant-result");
    box.classList.remove("hidden");
    box.innerHTML = `
      <span class="badge ${result.severity}">Severidad: ${escapeHtml(result.severity)}</span>
      <p class="alert-banner mt-sm">${escapeHtml(result.warning)}</p>
      ${result.possibleCauses.length ? `<h4>Posibles causas</h4><ul>${result.possibleCauses.map((c) => `<li>${escapeHtml(c)}</li>`).join("")}</ul>` : ""}
      <h4>Pasos recomendados</h4>
      <ul>${result.recommendedSteps.map((s) => `<li>${escapeHtml(s)}</li>`).join("")}</ul>
      <p class="hint">Fuente: ${escapeHtml(result.source)} · Vehículo: ${escapeHtml(result.vehicleType)}</p>
    `;
  });

  document.getElementById("export-btn").addEventListener("click", () => {
    const payload = {
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      vehicles: state.vehicles,
      maintenance: state.maintenance,
      reminders: state.reminders,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `motocaria-respaldo-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  });

  document.getElementById("import-input").addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    const msg = document.getElementById("backup-msg");
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const check = validateBackupPayload(parsed);
      if (!check.valid) {
        msg.className = "feedback err";
        msg.textContent = check.error;
        return;
      }
      state = {
        ...state,
        ...check.data,
        activeVehicleId: check.data.vehicles[0]?.id || state.activeVehicleId,
      };
      saveState();
      renderAll();
      msg.className = "feedback ok";
      msg.textContent = `Respaldo restaurado (${check.data.vehicles.length} vehículos, ${check.data.maintenance.length} registros).`;
    } catch {
      msg.className = "feedback err";
      msg.textContent = "El archivo seleccionado no es un JSON válido.";
    }
  });
}

function renderAll() {
  renderVehicleSelector();
  renderDashboard();
  renderHistory();
  renderLibrary();
  renderWorkshops();
}

async function init() {
  setupNavigation();
  setupConnectivity();
  setupForms();
  try {
    const [libRes, wsRes] = await Promise.all([
      fetch("/data/library.json"),
      fetch("/data/workshops.json"),
    ]);
    if (libRes.ok) libraryEntries = await libRes.json();
    if (wsRes.ok) workshops = await wsRes.json();
  } catch {
    libraryEntries = [];
    workshops = [];
  }
  renderAll();
}

init();
