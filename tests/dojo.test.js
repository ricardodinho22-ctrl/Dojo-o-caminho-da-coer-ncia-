import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { dailyQuotes } from "../reflections.js";

const read = (path) => readFile(new URL(path, import.meta.url), "utf8");

test("the annual reflection collection has 366 unique entries", () => {
  assert.equal(dailyQuotes.length, 366);
  assert.equal(new Set(dailyQuotes.map((item) => item.id)).size, 366);
  assert.equal(new Set(dailyQuotes.map((item) => item.text)).size, 366);
  assert.deepEqual(dailyQuotes.map((item) => item.id), Array.from({ length: 366 }, (_, i) => i + 1));
  assert.ok(dailyQuotes.every((item) => item.text.trim().length > 30 && item.theme));
});

test("all static DOM IDs referenced by app.js exist in index.html", async () => {
  const [app, html] = await Promise.all([read("../app.js"), read("../index.html")]);
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
  assert.equal(new Set(ids).size, ids.length, "HTML must not contain duplicate IDs");
  const idSet = new Set(ids);
  const references = [...app.matchAll(/\$\(["']([^"']+)["']\)/g)].map((match) => match[1]);
  const missing = [...new Set(references.filter((id) => !idSet.has(id)))];
  assert.deepEqual(missing, []);
});

test("the service worker caches the app's required static modules and legal pages", async () => {
  const sw = await read("../sw.js");
  for (const path of ["./index.html", "./app.js", "./reflections.js", "./styles.css", "./privacy.html", "./terms.html"]) {
    assert.ok(sw.includes(path), `missing from service worker cache list: ${path}`);
  }
});

test("the database schema includes revision control, migration history and per-user RLS", async () => {
  const sql = await read("../schema.sql");
  assert.match(sql, /revision bigint not null default 1/i);
  assert.match(sql, /dojo_schema_migrations/i);
  assert.match(sql, /enable row level security/i);
  assert.match(sql, /auth\\.uid\\(\\)\\)?\\s*=\\s*user_id/i);
  assert.match(sql, /on delete cascade/i);
});
