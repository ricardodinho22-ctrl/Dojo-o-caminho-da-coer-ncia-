import { createFocusSession } from "./focus.js";
import { normalizeGoal } from "./goals.js";
import { normalizePlusData } from "./plus.js";

// Validação e normalização de backups do DOJO.
// Este módulo não grava dados: valida tudo antes de a interface pedir confirmação.

const isRecord = value =>
  value !== null && typeof value === "object" && !Array.isArray(value);

const isDate = value => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day;
};

const isTime = value =>
  typeof value === "string" && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value);

const isTimestamp = value =>
  typeof value === "string" &&
  /^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d{1,3})?(?:Z|[+-](?:0\d|1\d|2[0-3]):[0-5]\d)$/.test(value) &&
  isDate(value.slice(0, 10)) &&
  Number.isFinite(Date.parse(value));

function validateOptionalTimestamp(value, label) {
  if (value === undefined || value === null) return;
  requireCondition(isTimestamp(value), `${label}: horário inválido.`);
}

function requireCondition(condition, message) {
  if (!condition) throw new TypeError(message);
}

function requireString(value, label, max, { empty = true } = {}) {
  requireCondition(typeof value === "string", `${label} precisa ser texto.`);
  requireCondition(value.length <= max, `${label} ultrapassa o limite de ${max} caracteres.`);
  if (!empty) requireCondition(value.trim().length > 0, `${label} não pode ficar vazio.`);
}

function requireId(value, label) {
  requireString(value, label, 120, { empty: false });
}

function validateDatedRecord(item, label) {
  requireCondition(isRecord(item), `${label} inválido.`);
  requireId(item.id, `${label}: identificador`);
  requireCondition(isDate(item.date), `${label}: data inválida.`);
}

function validateMission(mission, key) {
  requireCondition(isRecord(mission), `Missão ${key} inválida.`);
  requireId(mission.id, `Missão ${key}: identificador`);
  requireCondition(isDate(mission.date), `Missão ${key}: data inválida.`);
  requireString(mission.title, `Missão ${key}: título`, 100, { empty: false });
  requireString(mission.action, `Missão ${key}: ação`, 240, { empty: false });
  requireCondition(
    ["planned", "in_progress", "blocked", "adapted", "rescheduled", "completed", "not_completed"].includes(mission.status),
    `Missão ${key}: estado inválido.`
  );
  for (const field of ["checkIns", "obstacles", "adaptations"]) {
    requireCondition(Array.isArray(mission[field]), `Missão ${key}: histórico ${field} inválido.`);
    requireCondition(mission[field].length <= 5000, `Missão ${key}: histórico ${field} muito grande.`);
    for (const entry of mission[field]) {
      requireCondition(isRecord(entry), `Missão ${key}: evento inválido.`);
    }
  }
  if (mission.closing !== undefined && mission.closing !== null) {
    requireCondition(isRecord(mission.closing), `Missão ${key}: fechamento inválido.`);
    requireCondition(typeof mission.closing.completed === "boolean", `Missão ${key}: conclusão inválida.`);
  }
}

/**
 * Persists a fully validated backup before mutating live application state.
 * If the data write fails, the pending-sync marker is restored and state is untouched.
 */
export function commitBackupSnapshot({ storage, dataKey, pendingKey, snapshot, state }) {
  requireCondition(storage && typeof storage.setItem === "function", "Armazenamento local indisponível.");
  requireCondition(typeof dataKey === "string" && dataKey.length > 0, "Chave de dados inválida.");
  requireCondition(isRecord(snapshot) && isRecord(state), "Snapshot de restauração inválido.");

  const previousPending = pendingKey ? storage.getItem(pendingKey) : null;
  try {
    if (pendingKey) storage.setItem(pendingKey, "1");
    storage.setItem(dataKey, JSON.stringify(snapshot));
  } catch (error) {
    if (pendingKey) {
      try {
        if (previousPending === null) storage.removeItem(pendingKey);
        else storage.setItem(pendingKey, previousPending);
      } catch {}
    }
    throw error;
  }

  Object.assign(state, snapshot);
  return true;
}

export function validateBackup(input) {
  requireCondition(isRecord(input), "O arquivo não contém um objeto JSON válido.");
  requireCondition(
    [undefined, 1, 2, 3, 4, 5].includes(input.formatVersion),
    "Versão de backup não reconhecida."
  );

  requireCondition(Array.isArray(input.habits), "Lista de hábitos inválida.");
  requireCondition(input.habits.length <= 500, "O backup contém hábitos demais.");
  for (const [index, habit] of input.habits.entries()) {
    requireCondition(isRecord(habit), `Hábito ${index + 1} inválido.`);
    requireId(habit.id, `Hábito ${index + 1}: identificador`);
    requireString(habit.name, `Hábito ${index + 1}: nome`, 70, { empty: false });
    requireCondition(typeof habit.custom === "boolean", `Hábito ${index + 1}: tipo inválido.`);
  }

  requireCondition(isRecord(input.checks), "Marcações diárias inválidas.");
  const checkDates = Object.keys(input.checks);
  requireCondition(checkDates.length <= 3660, "O backup contém datas de hábitos demais.");
  for (const date of checkDates) {
    requireCondition(isDate(date), `Data de marcação inválida: ${date}.`);
    const dayChecks = input.checks[date];
    requireCondition(isRecord(dayChecks), `Marcações de ${date} inválidas.`);
    requireCondition(Object.keys(dayChecks).length <= 500, `Há marcações demais em ${date}.`);
    for (const value of Object.values(dayChecks)) {
      requireCondition(typeof value === "boolean", `Marcação de hábito inválida em ${date}.`);
    }
  }

  requireCondition(Array.isArray(input.journal), "Registros do diário inválidos.");
  requireCondition(input.journal.length <= 10000, "O backup contém registros de diário demais.");
  for (const [index, entry] of input.journal.entries()) {
    validateDatedRecord(entry, `Diário ${index + 1}`);
    for (const field of ["v", "o", "l"]) {
      requireString(entry[field], `Diário ${index + 1}: ${field}`, 10000);
    }
  }

  requireCondition(Array.isArray(input.goals), "Lista de metas inválida.");
  requireCondition(input.goals.length <= 2000, "O backup contém metas demais.");
  for (const [index, goal] of input.goals.entries()) {
    requireCondition(isRecord(goal), `Meta ${index + 1} inválida.`);
    requireId(goal.id, `Meta ${index + 1}: identificador`);
    requireString(goal.title, `Meta ${index + 1}: título`, 200, { empty: false });
    requireString(goal.next, `Meta ${index + 1}: próxima ação`, 1000);
    requireCondition(typeof goal.done === "boolean", `Meta ${index + 1}: estado inválido.`);
    for (const field of ["createdAt", "updatedAt", "completedAt"]) {
      validateOptionalTimestamp(goal[field], `Meta ${index + 1}: ${field}`);
    }
    if (goal.priority !== undefined) {
      requireCondition(["low", "normal", "high"].includes(goal.priority), `Meta ${index + 1}: prioridade inválida.`);
    }
    if (goal.dueDate !== undefined && goal.dueDate !== null) {
      requireCondition(isDate(goal.dueDate), `Meta ${index + 1}: prazo inválido.`);
    }
    if (goal.steps !== undefined) {
      requireCondition(Array.isArray(goal.steps) && goal.steps.length <= 100, `Meta ${index + 1}: etapas inválidas.`);
      for (const [stepIndex, step] of goal.steps.entries()) {
        requireCondition(isRecord(step), `Meta ${index + 1}: etapa ${stepIndex + 1} inválida.`);
        requireString(step.title, `Meta ${index + 1}: etapa ${stepIndex + 1}`, 240, { empty: false });
        requireCondition(typeof step.done === "boolean", `Meta ${index + 1}: estado da etapa inválido.`);
        validateOptionalTimestamp(step.completedAt, `Meta ${index + 1}: horário da etapa`);
        if (step.id !== undefined) requireId(step.id, `Meta ${index + 1}: ID da etapa`);
      }
    }
  }

  requireCondition(Array.isArray(input.reviews), "Lista de revisões inválida.");
  requireCondition(input.reviews.length <= 2000, "O backup contém revisões demais.");
  for (const [index, review] of input.reviews.entries()) {
    validateDatedRecord(review, `Revisão ${index + 1}`);
    for (const field of ["a", "b", "c", "d", "e", "f"]) {
      requireString(review[field], `Revisão ${index + 1}: ${field}`, 10000);
    }
  }

  const dailyMissions = input.dailyMissions === undefined ? {} : input.dailyMissions;
  requireCondition(isRecord(dailyMissions), "Lista de missões diárias inválida.");
  requireCondition(Object.keys(dailyMissions).length <= 10000, "O backup contém missões demais.");
  for (const [key, mission] of Object.entries(dailyMissions)) {
    const isArchivedMissionKey = /^\d{4}-\d{2}-\d{2}#[^#]{1,120}$/.test(key) && isDate(key.slice(0, 10));
    requireCondition(
      isDate(key) || isArchivedMissionKey,
      `Chave de missão inválida: ${key}.`
    );
    validateMission(mission, key);
  }

  const focusSessions = input.focusSessions === undefined ? [] : input.focusSessions;
  requireCondition(Array.isArray(focusSessions) && focusSessions.length <= 20000, "Histórico de foco inválido ou muito grande.");
  const normalizedFocusSessions = focusSessions.map(session => createFocusSession(session));

  const customQuotes = input.customQuotes === undefined ? ["", ""] : input.customQuotes;
  requireCondition(Array.isArray(customQuotes) && customQuotes.length <= 2, "Frases pessoais inválidas.");
  for (const [index, quote] of customQuotes.entries()) {
    requireString(quote, `Frase pessoal ${index + 1}`, 180);
  }

  const plusData = normalizePlusData(input.plusData);

  const reminders = input.reminders === undefined
    ? { enabled: false, morning: "07:00", night: "21:00" }
    : input.reminders;
  requireCondition(isRecord(reminders), "Configuração de lembretes inválida.");
  requireCondition(typeof reminders.enabled === "boolean", "Estado dos lembretes inválido.");
  requireCondition(isTime(reminders.morning), "Horário do lembrete da manhã inválido.");
  requireCondition(isTime(reminders.night), "Horário do lembrete noturno inválido.");

  return {
    ...input,
    goals: input.goals.map(normalizeGoal),
    dailyMissions,
    focusSessions: normalizedFocusSessions,
    customQuotes: [customQuotes[0] || "", customQuotes[1] || ""],
    reminders,
    plusData
  };
}

/**
 * Keeps the local focus history when the local snapshot knows this field.
 * Legacy snapshots without the field inherit the remote history instead.
 */

/**
 * Converts a cloud profile row into a fully validated local snapshot.
 * No caller should mutate live state until this function has completed.
 */
export function normalizeCloudProfile(profile, defaultHabits = [], localPlusData) {
  requireCondition(isRecord(profile), "Perfil remoto inválido.");
  const habits = profile.habits === undefined || profile.habits === null
    ? defaultHabits
    : profile.habits;
  const snapshot = validateBackup({
    formatVersion: 4,
    habits,
    checks: profile.checks ?? {},
    journal: profile.journal ?? [],
    goals: profile.goals ?? [],
    reviews: profile.reviews ?? [],
    dailyMissions: profile.daily_missions ?? {},
    focusSessions: profile.focus_sessions ?? [],
    customQuotes: profile.custom_quotes ?? ["", ""],
    reminders: profile.reminders ?? { enabled: false, morning: "07:00", night: "21:00" },
    plusData: localPlusData
  });
  return {
    habits: snapshot.habits,
    checks: snapshot.checks,
    journal: snapshot.journal,
    goals: snapshot.goals,
    reviews: snapshot.reviews,
    dailyMissions: snapshot.dailyMissions,
    focusSessions: snapshot.focusSessions,
    focusSessionsPresent: true,
    customQuotes: snapshot.customQuotes,
    reminders: snapshot.reminders,
    plusData: snapshot.plusData
  };
}

export function preserveLegacyFocusSessions(localSessions, hasLocalField, remoteSessions) {
  if (hasLocalField && Array.isArray(localSessions)) return localSessions;
  const merged = [
    ...(Array.isArray(remoteSessions) ? remoteSessions : []),
    ...(Array.isArray(localSessions) ? localSessions : [])
  ];
  const seen = new Set();
  return merged.filter(session => {
    const id = session?.id;
    if (id && seen.has(id)) return false;
    if (id) seen.add(id);
    return true;
  });
}
