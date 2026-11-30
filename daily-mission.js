// Núcleo independente das missões diárias do DOJO 2.1.
// Mantém as transições puras para facilitar testes e evitar regras espalhadas pela interface.

export const MISSION_REASONS = Object.freeze([
  "lack_of_time",
  "low_energy",
  "procrastination",
  "difficulty_starting",
  "poor_planning",
  "unexpected_event",
  "changed_priority",
  "other"
]);

const STATUS = new Set(["planned", "in_progress", "blocked", "adapted", "rescheduled", "completed", "not_completed"]);
const REASON_SET = new Set(MISSION_REASONS);

const clean = (value, max) => String(value ?? "").trim().slice(0, max);
const stamp = (value) => value || new Date().toISOString();
const clone = (value) => structuredClone(value);
const validDate = (value) => {\n  if (!/^\\d{4}-\\d{2}-\\d{2}$/.test(value)) return false;\n  const [year, month, day] = value.split("-").map(Number);\n  const date = new Date(Date.UTC(year, month - 1, day));\n  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;\n};

function requireMission(mission) {
  if (!mission || typeof mission !== "object" || !mission.id || !STATUS.has(mission.status)) {
    throw new TypeError("Missão inválida.");
  }
}

function event(type, details, at) {
  return { type, at: stamp(at), ...details };
}

export function createDailyMission({ id, date, title, action, goalId = null, now } = {}) {
  const safeDate = clean(date, 10);
  const safeTitle = clean(title, 100);
  const safeAction = clean(action, 240);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(safeDate)) throw new TypeError("Informe uma data válida para a missão.");
  if (!safeTitle) throw new TypeError("Dê um nome à missão.");
  if (!safeAction) throw new TypeError("Descreva uma ação concreta.");
  return {
    id: id || globalThis.crypto.randomUUID(),
    date: safeDate,
    title: safeTitle,
    action: safeAction,
    goalId: goalId || null,
    status: "planned",
    checkIns: [],
    obstacles: [],
    adaptations: [],
    closing: null,
    createdAt: stamp(now),
    updatedAt: stamp(now)
  };
}

export function addMissionCheckIn(mission, { kind = "progress", note = "", now } = {}) {
  requireMission(mission);
  if (!["started", "progress", "blocked", "completed"].includes(kind)) throw new TypeError("Tipo de check-in inválido.");
  const next = clone(mission);
  next.checkIns.push(event("check_in", { kind, note: clean(note, 500) }, now));
  if (kind === "started" || kind === "progress") next.status = "in_progress";
  if (kind === "blocked") next.status = "blocked";
  if (kind === "completed") next.status = "completed";
  next.updatedAt = stamp(now);
  return next;
}

export function investigateMission(mission, { reason, details = "", now } = {}) {
  requireMission(mission);
  if (!REASON_SET.has(reason)) throw new TypeError("Selecione um motivo válido para a dificuldade.");
  const next = clone(mission);
  next.obstacles.push(event("obstacle", { reason, details: clean(details, 1000) }, now));
  next.status = "blocked";
  next.updatedAt = stamp(now);
  return next;
}

export function adaptMission(mission, { action, date, now } = {}) {
  requireMission(mission);
  const safeAction = clean(action, 240);
  const safeDate = clean(date || mission.date, 10);
  if (!safeAction) throw new TypeError("Defina um próximo passo possível.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(safeDate)) throw new TypeError("Informe uma data válida.");
  const next = clone(mission);
  const previous = { action: next.action, date: next.date };
  next.adaptations.push(event("adaptation", { previous, action: safeAction, date: safeDate }, now));
  next.action = safeAction;
  next.date = safeDate;
  next.status = safeDate === mission.date ? "adapted" : "rescheduled";
  next.updatedAt = stamp(now);
  return next;
}

export function closeDailyMission(mission, { completed, result = "", learning = "", nextStep = "", now } = {}) {
  requireMission(mission);
  if (typeof completed !== "boolean") throw new TypeError("Informe se a missão foi concluída.");
  const next = clone(mission);
  next.closing = {
    completed,
    result: clean(result, 1000),
    learning: clean(learning, 1000),
    nextStep: clean(nextStep, 500),
    closedAt: stamp(now)
  };
  next.status = completed ? "completed" : "not_completed";
  next.updatedAt = stamp(now);
  return next;
}

export function getMissionForDate(missions, date) {
  if (!missions || typeof missions !== "object" || Array.isArray(missions)) return null;
  return missions[date] || null;
}

export function putMissionForDate(missions, mission) {
  requireMission(mission);
  const next = { ...(missions && typeof missions === "object" && !Array.isArray(missions) ? missions : {}) };\n  for (const [date, existing] of Object.entries(next)) {\n    if (existing?.id === mission.id && date !== mission.date) delete next[date];\n  }\n  next[mission.date] = clone(mission);\n  return next;
}
