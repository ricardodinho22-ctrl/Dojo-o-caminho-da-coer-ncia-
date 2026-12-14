// Linha do tempo e relatórios derivados dos dados já sincronizados pelo perfil.

const short = (value, max = 220) => String(value ?? "").trim().slice(0, max);
const validDate = value => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);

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
    const goalHistory = Array.isArray(goal.completionHistory) && goal.completionHistory.length
      ? goal.completionHistory
      : (goal.completedAt ? [{ completedAt: goal.completedAt }] : []);
    goalHistory.forEach((entry, index) => {
      const timestamp = entry.completedAt;
      add(String(timestamp || "").slice(0, 10), "goal", "Meta concluída", goal.title, timestamp, "goal-" + goal.id + "-" + index);
    });
    for (const step of Array.isArray(goal.steps) ? goal.steps : []) {
      const stepHistory = Array.isArray(step.completionHistory) && step.completionHistory.length
        ? step.completionHistory
        : (step.completedAt ? [{ completedAt: step.completedAt }] : []);
      stepHistory.forEach((entry, index) => {
        const timestamp = entry.completedAt;
        add(String(timestamp || "").slice(0, 10), "step", "Etapa concluída", step.title, timestamp, "step-" + goal.id + "-" + step.id + "-" + index);
      });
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

  for (const session of Array.isArray(data.focusSessions) ? data.focusSessions : []) {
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
  const goalsCompleted = (Array.isArray(data.goals) ? data.goals : []).reduce((total, goal) => {
    const history = Array.isArray(goal.completionHistory) && goal.completionHistory.length
      ? goal.completionHistory
      : (goal.completedAt ? [{ completedAt: goal.completedAt }] : []);
    return total + history.filter(entry => inRange(String(entry.completedAt || "").slice(0, 10))).length;
  }, 0);
  const focusSessions = (Array.isArray(data.focusSessions) ? data.focusSessions : []).filter(item => inRange(item.date));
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
