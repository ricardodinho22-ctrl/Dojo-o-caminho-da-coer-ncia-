import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { dailyQuotes, getDailyQuote } from "../reflections.js";
import { validateBackup, normalizeCloudProfile, preserveLegacyFocusSessions } from "../backup.js";
import { createGoal, normalizeGoal, toggleGoalStep, toggleGoalCompletion, getGoalProgress } from "../goals.js";
import { createFocusSession, normalizeFocusSessions, summarizeFocusSessions } from "../focus.js";
import { buildTimeline, summarizePeriod } from "../timeline.js";
import { createDailyMission, addMissionCheckIn, investigateMission, adaptMission, closeDailyMission, getMissionForDate, putMissionForDate } from "../daily-mission.js";

const read = (path) => readFile(new URL(path, import.meta.url), "utf8");

test("the annual reflection collection has 366 unique entries", () => {
  assert.equal(dailyQuotes.length, 366);
  assert.equal(new Set(dailyQuotes.map((item) => item.id)).size, 366);
  assert.equal(new Set(dailyQuotes.map((item) => item.text)).size, 366);
  assert.deepEqual(dailyQuotes.map((item) => item.id), Array.from({ length: 366 }, (_, i) => i + 1));
  assert.ok(dailyQuotes.every((item) => item.text.trim().length > 30 && item.theme));
});

test("daily reflection is stable for the same date and changes on each following date", () => {
  const first = getDailyQuote("2026-12-14");
  assert.equal(getDailyQuote("2026-12-14").id, first.id);
  assert.notEqual(getDailyQuote("2026-12-15").id, first.id);
  assert.notEqual(getDailyQuote("2026-12-16").id, getDailyQuote("2026-12-15").id);
  assert.throws(() => getDailyQuote("2026-02-30"), /Data inválida/);
  assert.throws(() => getDailyQuote("14/12/2026"), /data válida/);
});

test("all static DOM IDs referenced by app.js exist in index.html", async () => {
  const [app, html] = await Promise.all([read("../app.js"), read("../index.html")]);
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
  assert.equal(new Set(ids).size, ids.length, "HTML must not contain duplicate IDs");
  const idSet = new Set(ids);
  const references = [...app.matchAll(/\$\(["']([^"']+)["']\)/g)].map((match) => match[1]);
  const dynamicIds = new Set(["dailyMissionCreate", "missionProgress", "missionComplete", "missionDifficulty", "missionAdaptForm", "missionCancelAdapt", "missionNewToday"]);
  const missing = [...new Set(references.filter((id) => !idSet.has(id) && !dynamicIds.has(id)))];
  assert.deepEqual(missing, []);
});

test("the service worker caches the app's required static modules and legal pages", async () => {
  const sw = await read("../sw.js");
  for (const path of ["./index.html", "./app.js", "./daily-mission.js", "./backup.js", "./goals.js", "./focus.js", "./timeline.js", "./reflections.js", "./plus.js", "./styles.css", "./privacy.html", "./terms.html"]) {
    assert.ok(sw.includes(path), `missing from service worker cache list: ${path}`);
  }
});

test("the database schema includes revision control, migration history and per-user RLS", async () => {
  const sql = await read("../schema.sql");
  assert.match(sql, /revision bigint not null default 1/i);
  assert.match(sql, /focus_sessions jsonb not null default '\[\]'::jsonb/i);
  assert.match(sql, /dojo_schema_migrations/i);
  assert.match(sql, /enable row level security/i);
  assert.match(sql, /auth\.uid\(\)\)?\s*=\s*user_id/i);
  assert.match(sql, /on delete cascade/i);
});


test("daily mission model creates a concrete, date-bound mission", async () => {
  const mission = createDailyMission({
    id: "mission-1",
    date: "2026-11-29",
    title: "Estudar guitarra",
    action: "Praticar escalas por 20 minutos",
    goalId: "goal-1",
    now: "2026-11-29T08:00:00.000Z"
  });
  assert.equal(mission.status, "planned");
  assert.equal(mission.action, "Praticar escalas por 20 minutos");
  assert.equal(mission.goalId, "goal-1");
  assert.deepEqual(mission.checkIns, []);
  assert.throws(() => createDailyMission({ id: "bad", date: "29/11/2026", title: "X", action: "Y" }), /data válida/);
  assert.throws(() => createDailyMission({ id: "bad", date: "2026-02-30", title: "X", action: "Y" }), /data válida/);
  assert.throws(() => createDailyMission({ id: "bad", date: "2026-11-29", title: "", action: "Y" }), /nome à missão/);
});

test("daily mission supports check-ins, investigation, adaptation and closure", () => {
  const initial = createDailyMission({ id: "mission-2", date: "2026-11-29", title: "Estudar", action: "Estudar 30 minutos" });
  const started = addMissionCheckIn(initial, { kind: "started", note: "Comecei", now: "2026-11-29T09:00:00.000Z" });
  assert.equal(started.status, "in_progress");
  assert.equal(initial.checkIns.length, 0, "transitions must not mutate the original mission");

  const blocked = investigateMission(started, { reason: "lack_of_time", details: "O trabalho se estendeu." });
  assert.equal(blocked.status, "blocked");
  assert.equal(blocked.obstacles[0].reason, "lack_of_time");

  const adapted = adaptMission(blocked, { action: "Praticar por 10 minutos", date: "2026-11-29" });
  assert.equal(adapted.status, "adapted");
  assert.equal(adapted.action, "Praticar por 10 minutos");
  assert.equal(adapted.adaptations.length, 1);

  const rescheduled = adaptMission(adapted, { action: "Praticar por 15 minutos", date: "2026-11-30" });
  assert.equal(rescheduled.status, "rescheduled");
  assert.equal(rescheduled.date, "2026-11-30");

  const closed = closeDailyMission(rescheduled, { completed: false, result: "Não consegui", learning: "Preciso proteger o horário", nextStep: "Praticar após o café" });
  assert.equal(closed.status, "not_completed");
  assert.equal(closed.closing.nextStep, "Praticar após o café");
});

test("daily mission map preserves separate dates and returns the selected mission", () => {
  const mission = createDailyMission({ id: "mission-3", date: "2026-11-29", title: "Caminhar", action: "Caminhar 15 minutos" });
  const map = putMissionForDate({}, mission);
  assert.equal(getMissionForDate(map, "2026-11-29").id, "mission-3");
  assert.equal(getMissionForDate(map, "2026-11-30"), null);
  const moved = adaptMission(mission, { action: "Caminhar 20 minutos", date: "2026-11-30" });
  const movedMap = putMissionForDate(map, moved);
  assert.equal(getMissionForDate(movedMap, "2026-11-29"), null, "rescheduling must not leave a duplicate on the old date");
  assert.equal(getMissionForDate(movedMap, "2026-11-30").id, "mission-3");
});

test("daily mission UI is present and exposes the investigate-and-adapt flow", async () => {
  const html = await read("../index.html");
  const app = await read("../app.js");
  assert.match(html, /id="dailyMissionPanel"/);
  for (const copy of ["MISSÃO DO DIA", "Não consegui como planejei", "Vamos entender, não julgar.", "Qual é um próximo passo possível?", "PRÓXIMA MISSÃO AGENDADA", "Criar outra missão"]) {
    assert.ok(app.includes(copy), "missing mission experience copy: " + copy);
  }
  assert.match(app, /S\.dailyMissions\[archiveKey\]=mission/);
  assert.match(app, /delete S\.dailyMissions\[mission\.date\]/);
  assert.match(app, /dailyMissions:S\.dailyMissions/);
  assert.match(app, /daily_missions:dailyMissions/);
});

test("schema persists daily missions and preserves per-user access policies", async () => {
  const sql = await read("../schema.sql");
  assert.match(sql, /daily_missions jsonb not null default '\{\}'::jsonb/i);
  assert.match(sql, /add column if not exists daily_missions/i);
  assert.match(sql, /on delete cascade/i);
  assert.match(sql, /auth\.uid\(\)\)?\s*=\s*user_id/i);
});

test("backup v4 includes missions and focus sessions while accepting previous formats", async () => {
  const app = await read("../app.js");
  assert.match(app, /formatVersion:5/);
  assert.match(app, /dailyMissions:S\.dailyMissions/);
  const backup = await read("../backup.js");
  assert.match(backup, /\[undefined, 1, 2, 3, 4, 5\]/);
});


test("the Supabase browser SDK is pinned to an exact version", async () => {
  const app = await read("../app.js");
  assert.match(app, /@supabase\/supabase-js@2\.120\.0\/\+esm/);
  assert.doesNotMatch(app, /@supabase\/supabase-js@2\/\+esm/);
});

test("the service worker never caches cross-origin or non-static API responses", async () => {
  const sw = await read("../sw.js");
  assert.match(sw, /url\.origin !== self\.location\.origin/);
  assert.match(sw, /APP_URLS\.has\(url\.href\)/);
  assert.match(sw, /key\.startsWith\("dojo-cache-"/);
  assert.match(sw, /request\.mode === "navigate"/);
  assert.doesNotMatch(sw, /caches\.match\(event\.request\)/);
});

test("account deletion endpoint restricts browser origins and verifies the user token", async () => {
  const fn = await read("../supabase/functions/delete-account/index.ts");
  assert.match(fn, /ALLOWED_ORIGINS/);
  assert.match(fn, /https:\/\/ricardodinho22-ctrl\.github\.io/);
  assert.doesNotMatch(fn, /Access-Control-Allow-Origin["']?\s*:\s*["']\*["']/);
  assert.match(fn, /auth\.getUser\(accessToken\)/);
  assert.match(fn, /auth\.admin\.deleteUser\(user\.id\)/);
});


test("backup validation accepts legacy formats and fills missing optional fields", () => {
  const legacy = validateBackup({
    formatVersion: 1,
    habits: [{ id: "h0", name: "Hábito", custom: false }],
    checks: {},
    journal: [],
    goals: [],
    reviews: []
  });
  assert.deepEqual(legacy.dailyMissions, {});
  assert.deepEqual(legacy.customQuotes, ["", ""]);
  assert.deepEqual(legacy.reminders, { enabled: false, morning: "07:00", night: "21:00" });
});

test("backup validation accepts current missions and preserves archive entries", () => {
  const mission = {
    id: "mission-1",
    date: "2026-12-14",
    title: "Estudar",
    action: "Praticar por 20 minutos",
    status: "planned",
    checkIns: [],
    obstacles: [],
    adaptations: [],
    closing: null
  };
  const restored = validateBackup({
    formatVersion: 3,
    habits: [{ id: "h0", name: "Hábito", custom: false }],
    checks: { "2026-12-14": { h0: true } },
    journal: [],
    goals: [],
    reviews: [],
    dailyMissions: {
      "2026-12-14": mission,
      "2026-12-13#mission-old": { ...mission, id: "mission-old", date: "2026-12-13" }
    },
    customQuotes: ["Minha frase", ""],
    reminders: { enabled: true, morning: "07:15", night: "21:30" }
  });
  assert.equal(restored.dailyMissions["2026-12-14"].id, "mission-1");
  assert.equal(restored.dailyMissions["2026-12-13#mission-old"].id, "mission-old");
  assert.equal(restored.customQuotes[0], "Minha frase");
});

test("backup validation rejects malformed dates, types, missions and oversized content", () => {
  const base = {
    formatVersion: 3,
    habits: [{ id: "h0", name: "Hábito", custom: false }],
    checks: {},
    journal: [],
    goals: [],
    reviews: []
  };
  assert.throws(() => validateBackup(null), /objeto JSON/);
  assert.throws(() => validateBackup({ ...base, formatVersion: 99 }), /Versão de backup/);
  assert.throws(() => validateBackup({ ...base, checks: { "2026-02-30": {} } }), /Data de marcação inválida/);
  assert.throws(() => validateBackup({ ...base, checks: { "2026-12-14": { h0: "sim" } } }), /Marcação de hábito inválida/);
  assert.throws(() => validateBackup({ ...base, journal: [{ id: "j1", date: "14/12/2026", v: "", o: "", l: "" }] }), /data inválida/);
  assert.throws(() => validateBackup({ ...base, dailyMissions: { "2026-12-14": { id: "m1", date: "2026-12-14", title: "Missão", action: "Agir", status: "unknown", checkIns: [], obstacles: [], adaptations: [], closing: null } } }), /estado inválido/);
  assert.throws(() => validateBackup({ ...base, customQuotes: ["x".repeat(181)] }), /ultrapassa o limite/);
});


test("structured goals support priorities, deadlines, steps and progress without mutating history", () => {
  const goal = createGoal({
    id: "goal-1",
    title: "Aprender um repertório",
    next: "Escolher três músicas",
    priority: "high",
    dueDate: "2027-01-31",
    steps: ["Escolher músicas", "Praticar diariamente"],
    now: "2026-12-14T12:00:00.000Z"
  });
  assert.equal(goal.priority, "high");
  assert.equal(goal.dueDate, "2027-01-31");
  assert.equal(getGoalProgress(goal).percentage, 0);

  const updated = toggleGoalStep(goal, goal.steps[0].id, "2026-12-15T12:00:00.000Z");
  assert.equal(updated.steps[0].done, true);
  assert.equal(goal.steps[0].done, false, "step updates must not mutate the original goal");
  assert.deepEqual(getGoalProgress(updated), { total: 2, completed: 1, percentage: 50 });
  assert.throws(() => createGoal({ title: "Meta", next: "Agir", priority: "urgent" }), /Prioridade inválida/);
  assert.throws(() => createGoal({ title: "Meta", next: "Agir", dueDate: "2026-02-30" }), /prazo válido/);
});

test("legacy goals are normalized without losing their original fields", () => {
  const legacy = normalizeGoal({ id: "old-goal", title: "Meta antiga", next: "Continuar", done: false });
  assert.equal(legacy.priority, "normal");
  assert.equal(legacy.dueDate, null);
  assert.deepEqual(legacy.steps, []);
  assert.equal(legacy.title, "Meta antiga");
});


test("focus sessions accept supported durations and summarize completed work", () => {
  const session = createFocusSession({
    id: "focus-1",
    date: "2026-12-14",
    durationMinutes: 25,
    startedAt: "2026-12-14T10:00:00.000Z",
    completedAt: "2026-12-14T10:25:00.000Z"
  });
  assert.equal(session.durationMinutes, 25);
  assert.deepEqual(summarizeFocusSessions([session]), {
    count: 1,
    minutes: 25,
    byDuration: { 5: 0, 10: 0, 15: 0, 25: 1 }
  });
  assert.throws(() => createFocusSession({
    date: "2026-12-14",
    durationMinutes: 20,
    startedAt: "2026-12-14T10:00:00.000Z",
    completedAt: "2026-12-14T10:20:00.000Z"
  }), /Duração de foco inválida/);
  assert.throws(() => createFocusSession({
    date: "2026-02-30",
    durationMinutes: 5,
    startedAt: "2026-12-14T10:00:00.000Z",
    completedAt: "2026-12-14T10:05:00.000Z"
  }), /Data da sessão/);
});

test("backup v4 validates and preserves focus session history", () => {
  const session = {
    id: "focus-2",
    date: "2026-12-14",
    durationMinutes: 10,
    startedAt: "2026-12-14T10:00:00.000Z",
    completedAt: "2026-12-14T10:10:00.000Z"
  };
  const base = {
    formatVersion: 4,
    habits: [{ id: "h0", name: "Hábito", custom: false }],
    checks: {},
    journal: [],
    goals: [],
    reviews: [],
    focusSessions: [session]
  };
  assert.equal(validateBackup(base).focusSessions[0].durationMinutes, 10);
  assert.throws(() => validateBackup({
    ...base,
    focusSessions: [{ ...session, durationMinutes: 45 }]
  }), /Duração de foco inválida/);
});


test("goal completion and step completion record timestamps for the evolution timeline", () => {
  const goal = createGoal({
    id: "goal-time",
    title: "Meta com histórico",
    next: "Dar o primeiro passo",
    steps: ["Primeira etapa"],
    now: "2026-12-14T08:00:00.000Z"
  });
  const stepDone = toggleGoalStep(goal, goal.steps[0].id, "2026-12-14T09:00:00.000Z");
  assert.equal(stepDone.steps[0].completedAt, "2026-12-14T09:00:00.000Z");
  const completed = toggleGoalCompletion(stepDone, "2026-12-14T10:00:00.000Z");
  assert.equal(completed.completedAt, "2026-12-14T10:00:00.000Z");
  assert.equal(goal.done, false);
});

test("personal timeline combines activity and period summaries without comparing users", () => {
  const data = {
    habits: [{ id: "h0", name: "Estudar" }],
    checks: { "2026-12-14": { h0: true } },
    journal: [{ id: "j1", date: "2026-12-14", v: "Consegui estudar", o: "", l: "" }],
    reviews: [{ id: "r1", date: "2026-12-14", a: "Compromissos", f: "Prioridade" }],
    goals: [{ id: "g1", title: "Meta", done: true, completedAt: "2026-12-14T10:00:00.000Z", steps: [] }],
    dailyMissions: {
      "2026-12-14": {
        id: "m1", date: "2026-12-14", title: "Missão",
        closing: { completed: true, closedAt: "2026-12-14T11:00:00.000Z", learning: "Aprendi" },
        adaptations: []
      }
    },
    focusSessions: [{
      id: "f1", date: "2026-12-14", durationMinutes: 25,
      startedAt: "2026-12-14T12:00:00.000Z", completedAt: "2026-12-14T12:25:00.000Z"
    }]
  };
  const events = buildTimeline(data, 20);
  assert.ok(events.some(item => item.type === "habit"));
  assert.ok(events.some(item => item.type === "journal"));
  assert.ok(events.some(item => item.type === "goal"));
  assert.ok(events.some(item => item.type === "mission"));
  assert.ok(events.some(item => item.type === "focus"));
  const summary = summarizePeriod(data, 7, "2026-12-14");
  assert.equal(summary.habitActions, 1);
  assert.equal(summary.journalEntries, 1);
  assert.equal(summary.reviews, 1);
  assert.equal(summary.goalsCompleted, 1);
  assert.equal(summary.missionsCompleted, 1);
  assert.equal(summary.focusSessions, 1);
  assert.equal(summary.focusMinutes, 25);
});

test("legacy pending local sync preserves focus sessions already stored in the cloud", async () => {
  const app = await read("../app.js");
  assert.match(app, /focusSessionsPresent/);
  assert.match(app, /if\(!S\.focusSessionsPresent\)\{/);
  assert.match(app, /S\.focusSessions=preserveLegacyFocusSessions\(/);
  assert.ok(app.indexOf("S.focusSessions=preserveLegacyFocusSessions(") < app.indexOf("cloudSave();", app.indexOf("if(!S.focusSessionsPresent)")));
});

test("legacy local data inherits cloud focus history without overwriting known local history", () => {
  const cloudHistory = [{ id: "cloud-1", durationMinutes: 25 }];
  const localHistory = [{ id: "local-1", durationMinutes: 10 }];
  assert.deepEqual(preserveLegacyFocusSessions([], false, cloudHistory), cloudHistory);
  assert.deepEqual(preserveLegacyFocusSessions(localHistory, true, cloudHistory), localHistory);
  assert.deepEqual(
    preserveLegacyFocusSessions([{ id: "new-during-load", durationMinutes: 5 }], false, cloudHistory),
    [...cloudHistory, { id: "new-during-load", durationMinutes: 5 }]
  );
  assert.deepEqual(
    preserveLegacyFocusSessions([{ id: "cloud-1", durationMinutes: 25 }], false, cloudHistory),
    cloudHistory
  );
  assert.deepEqual(preserveLegacyFocusSessions([], false, null), []);
});

test("backup rejects malformed goal and step completion timestamps", () => {
  const base = {
    formatVersion: 4,
    habits: [{ id: "h0", name: "Hábito", custom: false }],
    checks: {},
    journal: [],
    goals: [{
      id: "g1", title: "Meta", next: "Agir", done: true,
      completedAt: "2026-12-14T10:00:00.000Z",
      steps: [{ id: "s1", title: "Etapa", done: true, completedAt: "2026-12-14T09:00:00.000Z" }]
    }],
    reviews: []
  };
  assert.doesNotThrow(() => validateBackup(base));
  assert.throws(() => validateBackup({
    ...base, goals: [{ ...base.goals[0], completedAt: "ontem" }]
  }), /completedAt: horário inválido/);
  assert.throws(() => validateBackup({
    ...base, goals: [{ ...base.goals[0], completedAt: "2026-02-31T10:00:00.000Z" }]
  }), /completedAt: horário inválido/);
  assert.throws(() => validateBackup({
    ...base, goals: [{ ...base.goals[0], steps: [{ ...base.goals[0].steps[0], completedAt: "ontem" }] }]
  }), /horário da etapa: horário inválido/);
});

test("cloud writes wait until the initial profile hydration is complete", async () => {
  const app = await read("../app.js");
  assert.match(app, /if\(!S\.sb\|\|!S\.user\|\|!S\.cloudReady\|\|S\.cloudConflict\)return/);
  assert.match(app, /async function loadCloud\(\)\{\s*S\.cloudReady=false/);
  assert.match(app, /S\.cloudReady=true;\s*render\(\);\s*cloudSave\(\);/);
});

test("cloud hydration distinguishes pre-existing offline changes from edits made while loading", async () => {
  const app = await read("../app.js");
  assert.match(app, /const hadPendingSyncAtStart=Boolean\(syncKeyAtStart&&localStorage\.getItem\(syncKeyAtStart\)==="1"\)/);
  assert.match(app, /const initialLocalSnapshot=JSON\.parse\(JSON\.stringify\(getData\(\)\)\)/);
  assert.match(app, /hasNewLocalEditsDuringHydration/);
  assert.match(app, /showSyncConflict\(JSON\.parse\(JSON\.stringify\(getData\(\)\)\),data\)/);
  assert.match(app, /localStorage\.removeItem\(syncKeyAtStart\)/);
});


test("timeline and period summaries reject impossible calendar dates", () => {
  const data = {
    habits: [{ id: "h1", name: "Estudar" }],
    checks: { "2026-02-30": { h1: true } },
    journal: [{ id: "j-invalid", date: "2026-02-30", v: "Registro inválido", o: "", l: "" }]
  };
  assert.deepEqual(buildTimeline(data, 10), []);
  assert.throws(() => summarizePeriod({}, 7, "2026-02-30"), /Período inválido/);
  assert.throws(() => summarizePeriod({}, 7, "2026-13-01"), /Período inválido/);
});


test("sync conflict resolution aborts when the account or client changes during async work", async () => {
  const app = await read("../app.js");
  const start = app.indexOf("async function resolveSyncConflict(choice){");
  const end = app.indexOf('\n\n$("keepLocalVersion")', start);
  assert.ok(start >= 0 && end > start, "conflict resolver should remain isolated");
  const resolver = app.slice(start, end);
  assert.match(resolver, /S\.user\.id===userId&&S\.sb===client&&S\.cloudConflict/);
  assert.equal((resolver.match(/if\(!isCurrentSession\(\)\)return/g) || []).length, 4);
});


test("focus history ignores malformed cloud records before rendering or reporting", async () => {
  const valid = {
    id: "focus-valid", date: "2026-12-14", durationMinutes: 25,
    startedAt: "2026-12-14T12:00:00.000Z", completedAt: "2026-12-14T12:25:00.000Z"
  };
  const malformed = [
    { ...valid, id: "focus-xss", durationMinutes: '<img src=x onerror=alert(1)>' },
    { ...valid, id: "focus-date", date: "2026-02-31" },
    { ...valid, id: "focus-time", completedAt: "not-a-date" }
  ];
  assert.deepEqual(normalizeFocusSessions([valid, ...malformed]), [createFocusSession(valid)]);
  assert.deepEqual(summarizeFocusSessions([valid, ...malformed]), {
    count: 1, minutes: 25, byDuration: { 5: 0, 10: 0, 15: 0, 25: 1 }
  });
  const app = await read("../app.js");
  const renderer = app.slice(app.indexOf("function renderFocusSessions()"), app.indexOf("function renderTimeline()"));
  assert.match(renderer, /normalizeFocusSessions\(S\.focusSessions\)/);
  assert.doesNotMatch(renderer, /S\.focusSessions\.slice\(-10\)/);
});



test("cloud save ignores delayed conflict reads and errors after account or client changes", async () => {
  const app = await read("../app.js");
  const start = app.indexOf("async function cloudSave(){");
  const end = app.indexOf("async function resolveSyncConflict", start);
  assert.ok(start >= 0 && end > start, "cloud save should remain isolated");
  const saver = app.slice(start, end);
  const fetchCall = "const remote=await fetchLatestProfile(client,userId);";
  const sessionGuard = "if(!S.user||S.user.id!==userId||S.sb!==client)return;";
  assert.equal(saver.split(fetchCall).length - 1, 2);
  assert.equal(saver.split(sessionGuard).length - 1, 3);
  assert.ok(saver.includes('if(S.user?.id===userId&&S.sb===client)status("Falha na sincronização:'));
  assert.ok(saver.includes('if(S.user?.id===userId&&S.sb===client)status("Fila de sincronização:'));
});


test("backup accepts legacy mission closings and rejects impossible archive dates", () => {
  const mission = {
    id: "mission-legacy",
    date: "2026-12-14",
    title: "Estudar",
    action: "Praticar por 20 minutos",
    status: "planned",
    checkIns: [],
    obstacles: [],
    adaptations: []
  };
  const base = {
    formatVersion: 4,
    habits: [{ id: "h0", name: "Hábito", custom: false }],
    checks: {},
    journal: [],
    goals: [],
    reviews: [],
    dailyMissions: { "2026-12-14": mission }
  };
  assert.doesNotThrow(() => validateBackup(base));
  assert.throws(() => validateBackup({
    ...base,
    dailyMissions: { "2026-02-31#mission-legacy": mission }
  }), /Chave de missão inválida/);
});


test("cloud profile normalization validates every field before returning a snapshot", () => {
  const remote = {
    habits: [{ id: "h1", name: "Estudar", custom: false }],
    checks: { "2026-12-14": { h1: true } },
    journal: [{ id: "j1", date: "2026-12-14", v: "Registro", o: "", l: "" }],
    goals: [{
      id: "g1", title: "Meta", next: "Agir", done: false,
      steps: [{ id: "s1", title: "Etapa", done: false }]
    }],
    reviews: [{ id: "r1", date: "2026-12-14", a: "", b: "", c: "", d: "", e: "", f: "" }],
    daily_missions: {},
    focus_sessions: [{
      id: "f1", date: "2026-12-14", durationMinutes: 25,
      startedAt: "2026-12-14T12:00:00.000Z", completedAt: "2026-12-14T12:25:00.000Z"
    }],
    custom_quotes: ["Frase", ""],
    reminders: { enabled: true, morning: "07:00", night: "21:00" }
  };
  const localPlusData = { version: 1, routines: [{ id: "local-routine", name: "Treino local", exercises: [{ id: "ex1", name: "Flexão", sets: 2, target: 8, unit: "reps" }] }], workouts: [], practices: [], projects: [] };
  const normalized = normalizeCloudProfile(remote, undefined, localPlusData);
  assert.equal(normalized.habits[0].id, "h1");
  assert.equal(normalized.goals[0].steps[0].title, "Etapa");
  assert.equal(normalized.focusSessions[0].durationMinutes, 25);
  assert.equal(normalized.focusSessionsPresent, true);
  assert.deepEqual(normalized.plusData, localPlusData, "cloud hydration must preserve local-only Plus data");
  assert.throws(() => normalizeCloudProfile({
    ...remote,
    goals: [{ ...remote.goals[0], title: null }]
  }), /título precisa ser texto/);
  assert.throws(() => normalizeCloudProfile({
    ...remote,
    checks: { "2026-02-31": { h1: true } }
  }), /Data de marcação inválida/);
  assert.throws(() => normalizeCloudProfile({
    ...remote,
    reminders: { enabled: true, morning: "99:99", night: "21:00" }
  }), /Horário do lembrete da manhã inválido/);
});

test("cloud hydration validates and persists a complete snapshot before applying live state", async () => {
  const app = await read("../app.js");
  assert.match(app, /function applyProfileSnapshot\(snapshot\)/);
  assert.match(app, /plusData:snapshot\.plusData/);
  assert.match(app, /localStorage\.setItem\(dataKey\(\),serialized\);\s*Object\.assign\(S,snapshot\);/);
  const load = app.slice(app.indexOf("async function loadCloud()"), app.indexOf("function handleSignedOut()"));
  assert.ok(load.includes("normalizeCloudProfile(data,defaults.map((name,i)=>({id:\"h\"+i,name,custom:false})),S.plusData)"));
  assert.ok(load.indexOf("normalizeCloudProfile(data") < load.indexOf("S.cloudExists=true"));
  assert.ok(load.indexOf("applyProfileSnapshot(remoteSnapshot)") >= 0);
  const applied=load.indexOf("applyProfileSnapshot(remoteSnapshot)");
  const ready=load.indexOf("S.cloudReady=true;",applied);
  const rendered=load.indexOf("render();",ready);
  assert.ok(applied>=0&&ready>applied&&rendered>ready);
  const resolver = app.slice(app.indexOf("async function resolveSyncConflict(choice)"), app.indexOf(' $("keepLocalVersion")'));
  assert.ok(resolver.includes("normalizeCloudProfile(remote,defaults.map((name,i)=>({id:\"h\"+i,name,custom:false})),S.plusData)"));
  assert.ok(resolver.indexOf("normalizeCloudProfile(remote") < resolver.indexOf("applyProfileSnapshot(remoteSnapshot)"));
});

test("Plus workspace is wired to the UI, local snapshot and versioned backup", async () => {
  const [html,app,backup,sql,migration] = await Promise.all([
    read("../index.html"),read("../app.js"),read("../backup.js"),
    read("../schema.sql"),read("../supabase/migrations/20261225090000_dojo_plus_data.sql")
  ]);
  for(const id of ["plusRoutineForm","plusPracticeForm","plusProjectForm","plusReport"]) assert.ok(html.includes('id="'+id+'"'));
  assert.match(app,/plusData:S\.plusData/);
  assert.match(app,/plusData:imported\.plusData/);
  assert.match(app,/plusData\s*,\.\.\.profileData/);
  assert.match(backup,/normalizePlusData\(input\.plusData\)/);
  assert.match(sql,/plus_data jsonb not null/i);
  assert.match(migration,/add column if not exists plus_data jsonb/i);
  assert.match(migration,/version, description\)\s*values \(7/i);
});


test("Plus UI mutations require transactional persistence before success", async () => {
  const app = await read("../app.js");
  const renderer = app.slice(app.indexOf("function renderPlus()"), app.indexOf("function renderPlusReport(days)"));
  assert.equal((renderer.match(/commitPlusData\(/g) || []).length, 5);
  assert.doesNotMatch(renderer, /S\.plusData\.(?:routines|workouts|projects)\s*=/);
  const forms = app.slice(app.indexOf('$("plusRoutineForm")'), app.indexOf('document.querySelectorAll("[data-plus-period]")'));
  assert.equal((forms.match(/commitPlusData\(/g) || []).length, 3);
  assert.doesNotMatch(forms, /S\.plusData\.(?:routines|practices|projects)\.push/);
  const helper = app.slice(app.indexOf("function commitPlusData("), app.indexOf("function renderPlus()"));
  assert.match(helper, /commitPlusMutation\(S,nextData,save\)/);
  assert.match(helper, /if\(!commitPlusMutation\(S,nextData,save\)\)\{render\(\);return false;\}/);
});


test("local save writes the pending marker before data and restores it on failure", async () => {
  const app = await read("../app.js");
  const save = app.slice(app.indexOf("function save()"), app.indexOf("function commitPlusData("));
  assert.ok(save.indexOf('localStorage.setItem(syncKey,"1")') < save.indexOf("localStorage.setItem(dataKey(),JSON.stringify(getData()))"));
  assert.match(save, /if\(previousPending===null\)localStorage\.removeItem\(syncKey\)/);
  assert.match(save, /else localStorage\.setItem\(syncKey,previousPending\)/);
  assert.match(save, /return false;/);
});
