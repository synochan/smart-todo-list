import assert from 'node:assert';
import { sortPlanner, groupByEffort, summarize, weeklySummary, applyOrder } from './logic.js';
import { createTask } from './types.js';
const a = createTask({ title: 'a', dueDate: '2026-01-02', priority: 'low' });
const b = createTask({ title: 'b', dueDate: '2026-01-01', priority: 'low' });
const c = createTask({ title: 'c', dueDate: '2026-01-01', priority: 'high' });
const d = createTask({ title: 'd', dueDate: null });
assert.deepEqual(sortPlanner([d, a, b, c]).map((t) => t.title), ['c', 'b', 'a', 'd']);
assert.equal(groupByEffort([createTask({ effort: 'deep' })])[2][1].length, 1);
const s = summarize([a, createTask({ skipCount: 2 }), createTask({ done: true, completedAt: new Date().toISOString() })], '2026-01-05');
assert.equal(s.overdue, 1); assert.equal(s.pending, 2); assert.equal(s.mostSkipped.skipCount, 2);
const w = weeklySummary([
  createTask({ done: true, completedAt: '2026-01-05T10:00:00' }), createTask({ done: true, completedAt: '2026-01-05T11:00:00' }),
  createTask({ done: true, completedAt: '2026-01-03T10:00:00' }), createTask({ done: true, completedAt: '2025-12-01T10:00:00' }), a, d], '2026-01-05');
assert.equal(w.doneInWeek, 3); assert.equal(w.busiest.date, '2026-01-05'); assert.equal(w.completionRate, 60); assert.equal(w.overdue.length, 1);
assert.deepEqual(applyOrder([a, b, c], [a.id]).map((t) => t.title), ['a', 'c', 'b']);
console.log('ok');
