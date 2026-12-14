// Modelo de domínio para metas do DOJO, compatível com metas legadas da versão 2.0.

const PRIORITIES = new Set(["low", "normal", "high"]);
const clean = (value, max) => String(value ?? "").trim().slice(0, max);
const clone = value => structuredClone(value);
const stamp = value => value || new Date().toISOString();
const validTimestamp = value => typeof value === "string" && Number.isFinite(Date.parse(value));
const normalizeCompletionHistory = (history, legacyTimestamp) => {
  const entries = Array.isArray(history) ? history : [];
  const normalized = entries.filter(item => item && validTimestamp(item.completedAt)).map(item => ({ completedAt: item.completedAt }));
  if (!normalized.length && validTimestamp(legacyTimestamp)) normalized.push({ completedAt: legacyTimestamp });
  return normalized;
};

function validDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day;
}

export function normalizeGoal(goal) {
  if (!goal || typeof goal !== "object" || Array.isArray(goal)) {
    throw new TypeError("Meta inválida.");
  }
  const normalized = {
    ...goal,
    priority: PRIORITIES.has(goal.priority) ? goal.priority : "normal",
    dueDate: validDate(goal.dueDate) ? goal.dueDate : null,
    steps: Array.isArray(goal.steps) ? goal.steps.map(step => ({
      ...step,
      id: clean(step?.id, 120) || globalThis.crypto.randomUUID(),
      title: clean(step?.title, 240),
      done: step?.done === true,
      completedAt: step?.completedAt || null,
      completionHistory: normalizeCompletionHistory(step?.completionHistory, step?.completedAt)
    })).filter(step => step.title) : [],
    completionHistory: normalizeCompletionHistory(goal.completionHistory, goal.completedAt)
  };
  return normalized;
}

export function createGoal({ id, title, next, priority = "normal", dueDate = null, steps = [], now } = {}) {
  const safeTitle = clean(title, 200);
  const safeNext = clean(next, 1000);
  if (!safeTitle) throw new TypeError("Informe o nome da meta.");
  if (!safeNext) throw new TypeError("Defina a próxima ação concreta.");
  if (!PRIORITIES.has(priority)) throw new TypeError("Prioridade inválida.");
  if (dueDate !== null && !validDate(dueDate)) throw new TypeError("Informe um prazo válido.");
  if (!Array.isArray(steps) || steps.length > 100) throw new TypeError("A lista de etapas é inválida.");

  const normalizedSteps = steps.map((step, index) => {
    const title = clean(typeof step === "string" ? step : step?.title, 240);
    if (!title) throw new TypeError(`A etapa ${index + 1} está vazia.`);
    return {
      id: typeof step === "object" && step?.id ? clean(step.id, 120) : globalThis.crypto.randomUUID(),
      title,
      done: false,
      completedAt: null,
      completionHistory: []
    };
  });

  return {
    id: id || globalThis.crypto.randomUUID(),
    title: safeTitle,
    next: safeNext,
    done: false,
    priority,
    dueDate,
    steps: normalizedSteps,
    createdAt: stamp(now),
    updatedAt: stamp(now),
    completionHistory: []
  };
}

export function toggleGoalStep(goal, stepId, now) {
  const normalized = normalizeGoal(goal);
  const next = clone(normalized);
  const step = next.steps.find(item => item.id === stepId);
  if (!step) throw new TypeError("Etapa não encontrada.");
  step.done = !step.done;
  if (step.done) {
    step.completedAt = stamp(now);
    step.completionHistory = normalizeCompletionHistory(step.completionHistory, null);
    step.completionHistory.push({ completedAt: step.completedAt });
  }
  next.updatedAt = stamp(now);
  return next;
}

export function getGoalProgress(goal) {
  const normalized = normalizeGoal(goal);
  const total = normalized.steps.length;
  const completed = normalized.steps.filter(step => step.done).length;
  return { total, completed, percentage: total ? Math.round(completed / total * 100) : 0 };
}


export function toggleGoalCompletion(goal, now) {
  const next = normalizeGoal(goal);
  next.done = !next.done;
  if (next.done) {
    next.completedAt = stamp(now);
    next.completionHistory = normalizeCompletionHistory(next.completionHistory, null);
    next.completionHistory.push({ completedAt: next.completedAt });
  }
  next.updatedAt = stamp(now);
  return next;
}
