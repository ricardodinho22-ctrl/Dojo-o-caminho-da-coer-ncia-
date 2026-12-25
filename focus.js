// Regras de domínio para sessões de foco concluídas do DOJO.

export const FOCUS_DURATIONS = Object.freeze([5, 10, 15, 25]);

const isDate = value => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day;
};

export function createFocusSession({ id, date, durationMinutes, startedAt, completedAt } = {}) {
  if (!isDate(date)) throw new TypeError("Data da sessão de foco inválida.");
  if (!FOCUS_DURATIONS.includes(Number(durationMinutes))) {
    throw new TypeError("Duração de foco inválida.");
  }
  const start = Date.parse(startedAt);
  const end = Date.parse(completedAt);
  if (!Number.isFinite(start) || !Number.isFinite(end) || end < start) {
    throw new TypeError("Horários da sessão de foco inválidos.");
  }
  return {
    id: id || globalThis.crypto.randomUUID(),
    date,
    durationMinutes: Number(durationMinutes),
    startedAt: new Date(start).toISOString(),
    completedAt: new Date(end).toISOString()
  };
}

export function normalizeFocusSessions(sessions = []) {
  if (!Array.isArray(sessions)) return [];
  return sessions.flatMap(session => {
    try {
      return [createFocusSession(session)];
    } catch {
      return [];
    }
  });
}

export function summarizeFocusSessions(sessions = []) {
  const valid = normalizeFocusSessions(sessions);
  const minutes = valid.reduce((total, session) => total + session.durationMinutes, 0);
  return {
    count: valid.length,
    minutes,
    byDuration: Object.fromEntries(FOCUS_DURATIONS.map(duration => [
      duration,
      valid.filter(session => session.durationMinutes === duration).length
    ]))
  };
}
