import test from "node:test";
import assert from "node:assert/strict";
import { commitBackupSnapshot } from "./backup.js";

function createStorage({ failOnKey = null } = {}) {
  const values = new Map();
  return {
    values,
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) {
      if (key === failOnKey) throw new Error("quota exceeded");
      values.set(key, String(value));
    },
    removeItem(key) { values.delete(key); }
  };
}

const snapshot = {
  habits: [{ id: "h1", name: "Hábito restaurado", custom: false }],
  checks: {},
  journal: [],
  goals: [],
  reviews: [],
  dailyMissions: {},
  focusSessions: [],
  focusSessionsPresent: true,
  customQuotes: ["", ""],
  reminders: { enabled: false, morning: "07:00", night: "21:00" }
};

test("backup restore persists before applying the in-memory snapshot", () => {
  const storage = createStorage();
  const state = { habits: [{ id: "old", name: "Estado anterior", custom: true }] };

  assert.equal(commitBackupSnapshot({
    storage, dataKey: "dojo-data", pendingKey: "dojo-pending",
    snapshot, state
  }), true);

  assert.deepEqual(JSON.parse(storage.getItem("dojo-data")), snapshot);
  assert.equal(storage.getItem("dojo-pending"), "1");
  assert.deepEqual(state, snapshot);
});

test("backup restore leaves live state untouched when persistence fails", () => {
  const storage = createStorage({ failOnKey: "dojo-data" });
  storage.setItem("dojo-pending", "previous");
  const originalState = { habits: [{ id: "old", name: "Estado anterior", custom: true }] };
  const state = structuredClone(originalState);

  assert.throws(() => commitBackupSnapshot({
    storage, dataKey: "dojo-data", pendingKey: "dojo-pending",
    snapshot, state
  }), /quota exceeded/);

  assert.deepEqual(state, originalState);
  assert.equal(storage.getItem("dojo-data"), null);
  assert.equal(storage.getItem("dojo-pending"), "previous");
});

test("backup restore removes a newly created pending marker after a failed write", () => {
  const storage = createStorage({ failOnKey: "dojo-data" });
  const state = { habits: [] };

  assert.throws(() => commitBackupSnapshot({
    storage, dataKey: "dojo-data", pendingKey: "dojo-pending",
    snapshot, state
  }), /quota exceeded/);

  assert.equal(storage.getItem("dojo-pending"), null);
  assert.deepEqual(state, { habits: [] });
});
