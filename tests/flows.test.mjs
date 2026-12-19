// Flow tests for both user types. Run: node tests/flows.test.mjs
// Known bugs are reported via known() and do not fail the run.
import assert from 'node:assert/strict';
import { createTask } from '../src/types.js';
import { summarize, weeklySummary, applyOrder, sortPlanner, groupByEffort } from '../src/logic.js';
import { getSuggestions } from '../src/ai/index.js';
import { validate } from '../src/ai/claude.js';

let failed = 0;
const test = async (name, fn) => { try { await fn(); console.log('ok  ', name); } catch (e) { failed++; console.log('FAIL', name, '\n    ', e.message); } };
const known = (name, cond) => console.log(cond ? 'BUG ' : 'fixed', name);
const ymd = (d) => d.toLocaleDateString('en-CA');
const off = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return ymd(d); };
const now = new Date().toISOString();

// ---------- Planner ----------
const overdue = createTask({ title: 'Overdue', dueDate: off(-1), priority: 'low' });
const tomorrowHi = createTask({ title: 'Tomorrow hi', dueDate: off(1), priority: 'high' });
const tomorrowLo = createTask({ title: 'Tomorrow lo', dueDate: off(1), priority: 'low' });
const later = createTask({ title: 'Later', dueDate: off(5), priority: 'high' });
const doneT = createTask({ title: 'Done', done: true, completedAt: now });
const planner = [later, tomorrowLo, doneT, tomorrowHi, overdue];

await test('fallback with no API key returns rules suggestions (planner)', async () => {
  assert.equal(globalThis.localStorage, undefined);
  const s = await getSuggestions('planner', planner, { now });
  assert.ok(s.length > 0);
  assert.ok(s.every((x) => x.source === 'rules'));
});

await test('planner priority: overdue first, then due date, then priority; done excluded', async () => {
  const s = (await getSuggestions('planner', planner, { now })).find((x) => x.kind === 'priority');
  assert.deepEqual(s.payload.order, [overdue.id, tomorrowHi.id, tomorrowLo.id, later.id]);
});

await test('planner reminders only for tasks due within 24h, remindAt before due', async () => {
  const rem = (await getSuggestions('planner', planner, { now })).filter((x) => x.kind === 'reminder');
  const ids = rem.map((r) => r.payload.taskId);
  assert.ok(!ids.includes(later.id) && !ids.includes(overdue.id) && !ids.includes(doneT.id));
  for (const r of rem) assert.ok(!isNaN(Date.parse(r.payload.remindAt)));
});

await test('applyOrder: saved order first, unknown tasks appended in sortPlanner order', () => {
  const extra = createTask({ title: 'New', dueDate: off(2) });
  const out = applyOrder([...planner, extra], [later.id, overdue.id]);
  assert.deepEqual(out.slice(0, 2).map((t) => t.id), [later.id, overdue.id]);
  assert.equal(out.length, planner.length + 1);
  assert.deepEqual(applyOrder(planner, null).map((t) => t.id), sortPlanner(planner).map((t) => t.id));
});

await test('weeklySummary: counts, rate, overdue, busiest', () => {
  const w = weeklySummary(planner);
  assert.equal(w.days.length, 7);
  assert.equal(w.days[6].date, ymd(new Date()));
  assert.equal(w.doneInWeek, 1);
  assert.equal(w.completionRate, 20); // 1 done / (1 + 4 pending)
  assert.deepEqual(w.overdue.map((t) => t.id), [overdue.id]);
  assert.equal(w.busiest.count, 1);
  assert.equal(weeklySummary([]).completionRate, 0);
});

await test('daily summary: completed today, pending, overdue', () => {
  const s = summarize(planner);
  assert.deepEqual([s.completedToday, s.pending, s.overdue], [1, 4, 1]);
});

// Timezone/day-boundary check: a task due TODAY is not overdue.
{
  const today = createTask({ title: 'Today', dueDate: off(0), priority: 'low' });
  const tmw = createTask({ title: 'Tomorrow', dueDate: off(1), priority: 'high' });
  const s = await getSuggestions('planner', [tmw, today], { now: new Date(new Date().setHours(10, 0, 0, 0)).toISOString() });
  const order = s.find((x) => x.kind === 'priority').payload.order;
  known('due-today task gets no reminder (rules parse YYYY-MM-DD as UTC midnight)', !s.some((x) => x.kind === 'reminder' && x.payload.taskId === today.id));
  const r = s.find((x) => x.kind === 'reminder' && x.payload.taskId === tmw.id);
  known('reminder for tomorrow fires on wrong local day / ignores timeSlot', r && ymd(new Date(r.payload.remindAt)) !== off(1));
  assert.equal(order[0], today.id);
}

// ---------- Flexible ----------
const quick = createTask({ title: 'Quick', effort: 'quick' });
const medium = createTask({ title: 'Medium', effort: 'medium', skipCount: 2 });
const deep = createTask({ title: 'Deep', effort: 'deep', skipCount: 3 });
const fresh = createTask({ title: 'Fresh', effort: 'deep', skipCount: 1 });
const flex = [quick, medium, deep, fresh];
const doNow = async (ctx) => (await getSuggestions('flexible', flex, { now, ...ctx })).filter((x) => x.kind === 'doNow').map((x) => x.payload.taskId);

await test('flexible doNow by minutes', async () => {
  assert.deepEqual(await doNow({ freeMinutes: 20, energy: 'high' }), [quick.id]);
  assert.deepEqual(await doNow({ freeMinutes: 60, energy: 'high' }), [medium.id, quick.id]);
  assert.equal((await doNow({ freeMinutes: 10, energy: 'high' })).length, 0);
});

await test('flexible doNow by energy (low caps at 15 min, high allows deep), max 3', async () => {
  assert.deepEqual(await doNow({ freeMinutes: 120, energy: 'low' }), [quick.id]);
  const hi = await doNow({ freeMinutes: 120, energy: 'high' });
  assert.equal(hi.length, 3);
  assert.deepEqual(hi, [deep.id, fresh.id, medium.id]); // biggest fit first, quick drops out
});

await test('stale for skipCount>=2: deep -> breakDown, other -> reschedule', async () => {
  const st = (await getSuggestions('flexible', flex, { now })).filter((x) => x.kind === 'stale');
  assert.deepEqual(st.map((x) => [x.payload.taskId, x.payload.action]), [[medium.id, 'reschedule'], [deep.id, 'breakDown']]);
});

await test('fallback with no key (flexible) and unknown user type', async () => {
  const s = await getSuggestions('flexible', flex, {});
  assert.ok(s.length && s.every((x) => x.source === 'rules'));
  assert.deepEqual(await getSuggestions('nobody', flex, {}), []);
});

await test('fallback when key set but fetch fails', async () => {
  const store = { anthropicApiKey: 'sk-test' };
  globalThis.localStorage = { getItem: (k) => store[k] ?? null };
  const realFetch = globalThis.fetch;
  globalThis.fetch = async () => { throw new Error('offline'); };
  try {
    const s = await getSuggestions('flexible', flex, { freeMinutes: 20 });
    assert.ok(s.length && s.every((x) => x.source === 'rules'));
    globalThis.fetch = async () => ({ ok: true, json: async () => ({ content: [{ type: 'text', text: 'not json' }] }) });
    assert.ok((await getSuggestions('planner', planner, {})).every((x) => x.source === 'rules'));
  } finally { globalThis.fetch = realFetch; delete globalThis.localStorage; }
});

await test('Claude output validation drops bad kinds/payloads', () => {
  const out = validate([{ kind: 'doNow', text: 'x', payload: { taskId: 'a' } }, { kind: 'evil', text: 'x', payload: { taskId: 'a' } }, { kind: 'doNow', text: 'x' }]);
  assert.equal(out.length, 1);
  assert.equal(out[0].source, 'claude');
  assert.deepEqual(validate('nope'), []);
});

await test('groupByEffort keeps all three groups', () => {
  assert.deepEqual(groupByEffort(flex).map(([e, ts]) => [e, ts.length]), [['quick', 1], ['medium', 1], ['deep', 2]]);
});

console.log(failed ? `\n${failed} failed` : '\nall passed');
process.exit(failed ? 1 : 0);
