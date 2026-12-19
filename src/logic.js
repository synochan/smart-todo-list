import { PRIORITIES, EFFORTS, createTask } from './types.js';

export const today = () => new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD local
const dayOffset = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toLocaleDateString('en-CA'); };

export const sortPlanner = (tasks) => [...tasks].sort((a, b) =>
  (a.dueDate || '9999').localeCompare(b.dueDate || '9999') ||
  PRIORITIES.indexOf(a.priority) - PRIORITIES.indexOf(b.priority));

export const groupByEffort = (tasks) =>
  EFFORTS.map((effort) => [effort, tasks.filter((t) => t.effort === effort)]);

export const summarize = (tasks, now = today()) => {
  const pending = tasks.filter((t) => !t.done);
  const mostSkipped = pending.reduce((m, t) => (t.skipCount > (m?.skipCount ?? 0) ? t : m), null);
  return {
    completedToday: tasks.filter((t) => t.done && t.completedAt && new Date(t.completedAt).toLocaleDateString('en-CA') === now).length,
    pending: pending.length,
    overdue: pending.filter((t) => t.dueDate && t.dueDate < now).length,
    mostSkipped,
  };
};

export const seedTasks = (userType) => userType === 'planner'
  ? [
      createTask({ title: 'Submit quarterly report', dueDate: dayOffset(-1), priority: 'high', timeSlot: '09:00' }),
      createTask({ title: 'Team sync prep', dueDate: today(), priority: 'med', timeSlot: '13:00' }),
      createTask({ title: 'Book dentist', dueDate: dayOffset(3), priority: 'low', timeSlot: '17:30' }),
    ]
  : [
      createTask({ title: 'Reply to Sam', effort: 'quick', skipCount: 1 }),
      createTask({ title: 'Clean up downloads folder', effort: 'medium', skipCount: 3 }),
      createTask({ title: 'Draft blog post', effort: 'deep' }),
    ];

// Last 7 days ending `now` (YYYY-MM-DD). Rate = done in window / (done in window + still pending).
export const weeklySummary = (tasks, now = today()) => {
  const base = new Date(`${now}T12:00:00`);
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(base); d.setDate(d.getDate() - 6 + i); return { date: d.toLocaleDateString('en-CA'), count: 0 };
  });
  for (const t of tasks) {
    if (!t.done || !t.completedAt) continue;
    const day = days.find((d) => d.date === new Date(t.completedAt).toLocaleDateString('en-CA'));
    if (day) day.count++;
  }
  const doneInWeek = days.reduce((n, d) => n + d.count, 0);
  const pending = tasks.filter((t) => !t.done);
  const busiest = days.reduce((m, d) => (d.count > (m?.count ?? 0) ? d : m), null);
  return {
    days, doneInWeek,
    completionRate: doneInWeek + pending.length ? Math.round((100 * doneInWeek) / (doneInWeek + pending.length)) : 0,
    overdue: pending.filter((t) => t.dueDate && t.dueDate < now),
    busiest,
  };
};

// Applies a saved manual order; tasks not in the order keep sortPlanner order at the end.
export const applyOrder = (tasks, order) => {
  if (!order?.length) return sortPlanner(tasks);
  const pos = (t) => { const i = order.indexOf(t.id); return i < 0 ? Infinity : i; };
  return sortPlanner(tasks).sort((a, b) => pos(a) - pos(b));
};
