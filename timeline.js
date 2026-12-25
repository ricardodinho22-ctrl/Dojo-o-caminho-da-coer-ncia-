import { normalizeFocusSessions } from "./focus.js";

// Linha do tempo e relatórios derivados dos dados já sincronizados pelo perfil.

const short = (value, max = 220) => String(value ?? "").trim().slice(0, max);
const validDate = value => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day;
};

function eventDate(timestamp, fallback) {
  const parsed = Date.parse(timestamp || "");
  return Number.isFinite(parsed) ? new Date(parsed).toISOString() : fallback + "T12:00:00.000Z";
}

export function buildTimeline(data = {}, limit = 40) {
  const events = [];
  const habits = new Map((Array.isArray(data.habits) ? data.habits : []).map(item => [item.id, item.name]));

  const add = (date, type, title, detail, timestamp, id) => {
    if (!validDate(date)) return;
    events.push({
      id: id || type + "-" + date + "-" + events.length,
      date,
      timestamp: eventDate(timestamp, date),
      type,
      title: short(title, 100),
      detail: short(detail)
    });
  };

  for (const [date, checks] of Object.entries(data.checks || {})) {
    if (!validDate(date) || !checks || typeof checks !== "object" || Array.isArray(checks)) continue;
    for (const [habitId, checked] of Object.entries(checks)) {
      if (checked === true) add(date, "habit", "Compromisso cumprido", habits.get(habitId) || "Ação registrada", null, "habit-" + date + "-" + habitId);
    }
  }

  for (const entry of Array.isArray(data.journal) ? data.journal : []) {
    const detail = entry.v || entry.l || entry.o || "Uma reflexão foi registrada.";
    add(entry.date, "journal", "Reflexão no diário", detail, entry.createdAt, entry.id);
  }

  for (const review of Array.isArray(data.reviews) ? data.reviews : []) {
    add(review.date, "review", "Revisão registrada", review.f || review.a || "Revisão semanal", review.createdAt, review.id);
  }

  for (const goal of Array.isArray(data.goals) ? data.goals : []) {
    if (goal.completedAt) {
      const date = String(goal.completedAt).slice(0, 10);
      add(date, "goal", "Meta concluída", goal.title, goal.completedAt, "goal-" + goal.id);
    }
    for (const step of Array.isArray(goal.steps) ? goal.steps : []) {
      if (step.done && step.completedAt) {
        const date = String(step.completedAt).slice(0, 10);
        add(date, "step", "Etapa concluída", step.title, step.completedAt, "step-" + goal.id + "-" + step.id);
      }
    }
  }

  const seenMissions = new Set();
  for (const mission of Object.values(data.dailyMissions || {})) {
    if (!mission || typeof mission !== "object" || !mission.id || seenMissions.has(mission.id)) continue;
    seenMissions.add(mission.id);
    for (const adaptation of Array.isArray(mission.adaptations) ? mission.adaptations : []) {
      const date = String(adaptation.at || mission.date).slice(0, 10);
      add(date, "adaptation", "Estratégia ajustada", adaptation.action || mission.title, adaptation.at, "adapt-" + mission.id + "-" + adaptation.at);
    }
    if (mission.closing) {
      const closedAt = mission.closing.closedAt;
      const closedDate = String(closedAt || mission.date).slice(0, 10);
      add(closedDate, "mission", mission.closing.completed ? "Missão concluída" : "Missão encerrada com aprendizado",
        mission.closing.learning || mission.closing.nextStep || mission.title,
        closedAt, "mission-" + mission.id);
    }
  }

  for (const session of normalizeFocusSessions(data.focusSessions)) {
    add(session.date, "focus", "Sessão de foco concluída",
      Number(session.durationMinutes) + " minutos de atenção dedicada",
      session.completedAt, session.id);
  }

  return events
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp))
    .slice(0, Math.max(0, limit));
}

export function summarizePeriod(data = {}, days = 7, today) {
  if (!validDate(today) || !Number.isInteger(days) || days < 1 || days > 366) {
    throw new TypeError("Período inválido.");
  }
  const [year, month, day] = today.split("-").map(Number);
  const start = new Date(Date.UTC(year, month - 1, day - (days - 1)));
  const from = [start.getUTCFullYear(), String(start.getUTCMonth() + 1).padStart(2, "0"), String(start.getUTCDate()).padStart(2, "0")].join("-");
  const inRange = date => validDate(date) && date >= from && date <= today;

  let habitActions = 0;
  for (const [date, checks] of Object.entries(data.checks || {})) {
    if (inRange(date) && checks && typeof checks === "object") {
      habitActions += Object.values(checks).filter(value => value === true).length;
    }
  }

  const journalEntries = (Array.isArray(data.journal) ? data.journal : []).filter(item => inRange(item.date)).length;
  const reviews = (Array.isArray(data.reviews) ? data.reviews : []).filter(item => inRange(item.date)).length;
  const goalsCompleted = (Array.isArray(data.goals) ? data.goals : []).filter(goal =>
    goal.done && inRange(String(goal.completedAt || "").slice(0, 10))
  ).length;
  const focusSessions = normalizeFocusSessions(data.focusSessions).filter(item => inRange(item.date));
  const missionsCompleted = Object.values(data.dailyMissions || {}).filter(mission =>
    mission?.closing?.completed === true && inRange(mission.date)
  ).length;

  return {
    from,
    to: today,
    habitActions,
    journalEntries,
    reviews,
    goalsCompleted,
    missionsCompleted,
    focusSessions: focusSessions.length,
    focusMinutes: focusSessions.reduce((sum, item) => sum + Number(item.durationMinutes || 0), 0)
  };
}
