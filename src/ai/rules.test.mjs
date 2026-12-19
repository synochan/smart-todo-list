import assert from 'node:assert/strict';
import { getRuleSuggestions } from './rules.js';
import { validate } from './claude.js';
import { getSuggestions } from './index.js';

const now = '2026-12-15T09:00:00Z';
const p = getRuleSuggestions('planner', [
  { id: 'a', title: 'later', dueDate: '2026-12-20T00:00:00Z', priority: 'high' },
  { id: 'b', title: 'overdue', dueDate: '2026-12-14T00:00:00Z', priority: 'low' },
  { id: 'c', title: 'soon', dueDate: '2026-12-15T12:00:00Z', priority: 'med' },
  { id: 'd', title: 'done', dueDate: '2026-12-15T10:00:00Z', done: true },
], { now });
assert.deepEqual(p.find((s) => s.kind === 'priority').payload.order, ['b', 'c', 'a']);
const r = p.filter((s) => s.kind === 'reminder');
assert.equal(r.length, 1);
assert.deepEqual(r[0].payload, { taskId: 'c', remindAt: '2026-12-15T11:00:00.000Z' });

const tasks = [
  { id: 'q', title: 'q', effort: 'quick' },
  { id: 'm', title: 'm', effort: 'medium', skipCount: 3 },
  { id: 'x', title: 'x', effort: 'deep', skipCount: 2 },
];
const f = getRuleSuggestions('flexible', tasks, { now, freeMinutes: 30, energy: 'high' });
assert.deepEqual(f.filter((s) => s.kind === 'doNow').map((s) => s.payload.taskId), ['q']);
assert.deepEqual(f.filter((s) => s.kind === 'stale').map((s) => s.payload), [{ taskId: 'm', action: 'reschedule' }, { taskId: 'x', action: 'breakDown' }]);
const low = getRuleSuggestions('flexible', tasks, { now, freeMinutes: 120, energy: 'low' });
assert.deepEqual(low.filter((s) => s.kind === 'doNow').map((s) => s.payload.taskId), ['q']);

const all = [...p, ...f, ...low];
assert.equal(new Set(all.map((s) => s.id)).size, all.length, 'ids unique');
assert.ok(all.every((s) => s.source === 'rules'));

const v = validate([{ kind: 'doNow', text: 'go', payload: { taskId: 'q' } }, { kind: 'bogus', text: 'x', payload: { taskId: 'q' } }, { kind: 'stale', text: 1, payload: {} }, null]);
assert.equal(v.length, 1);
assert.equal(v[0].source, 'claude');

// local-date parsing: due today at a later slot is not overdue and gets slot-1h reminder
const ln = new Date(2026, 11, 15, 9, 0).toISOString();
const lp = getRuleSuggestions('planner', [
  { id: 't', title: 't', dueDate: '2026-12-15', timeSlot: '13:00' },
  { id: 'y', title: 'y', dueDate: '2026-12-14' },
], { now: ln });
assert.deepEqual(lp.find((s) => s.kind === 'priority').payload.order, ['y', 't']);
assert.deepEqual(lp.filter((s) => s.kind === 'reminder').map((s) => s.payload), [{ taskId: 't', remindAt: new Date(2026, 11, 15, 12, 0).toISOString() }]);
const v2 = validate([
  { kind: 'stale', text: 's', payload: { taskId: 'a', action: 'drop' } },
  { kind: 'reminder', text: 'r', payload: { taskId: 'a' } },
  { kind: 'stale', text: 's', payload: { taskId: 'a', action: 'breakDown' } },
]);
assert.deepEqual(v2.map((s) => s.payload.action), ['breakDown']);

// no localStorage in node -> falls back to rules, never throws
assert.ok((await getSuggestions('planner', [{ id: 'z', title: 'z' }], { now })).every((s) => s.source === 'rules'));
assert.deepEqual(await getSuggestions('nobody', null, {}), []);
console.log('rules self-check: all passed');
