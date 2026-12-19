const HOUR = 3600e3;
const PRI = { high: 0, med: 1, low: 2 };
const EFFORT_MIN = { quick: 15, medium: 45, deep: 90 }; // deep = >45, assume 90
const ENERGY_MAX = { low: 15, medium: 45, high: Infinity };
let seq = 0;
const make = (kind, text, payload) => ({ id: `rules-${kind}-${Date.now()}-${++seq}`, kind, text, payload, source: 'rules' });
// 'YYYY-MM-DD' (+ optional 'HH:MM' timeSlot) is local time; Date.parse would read it as UTC midnight.
const due = (t) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(t.dueDate ?? '');
  if (!m) return t.dueDate ? Date.parse(t.dueDate) : Infinity;
  const [hh, mm] = /^\d{1,2}:\d{2}$/.test(t.timeSlot ?? '') ? t.timeSlot.split(':').map(Number) : [23, 59];
  return new Date(+m[1], m[2] - 1, +m[3], hh, mm).getTime();
};

export function getRuleSuggestions(userType, tasks = [], context = {}) {
  const now = Date.parse(context.now) || Date.now();
  const open = tasks.filter((t) => t && !t.done);
  const out = [];
  if (userType === 'planner') {
    const order = [...open].sort((a, b) =>
      (due(a) < now ? 0 : 1) - (due(b) < now ? 0 : 1) || due(a) - due(b) || (PRI[a.priority] ?? 1) - (PRI[b.priority] ?? 1));
    if (order.length) out.push(make('priority', `Start with "${order[0].title}"`, { order: order.map((t) => t.id) }));
    for (const t of open) {
      const d = due(t);
      if (d > now && d - now <= 24 * HOUR) {
        const remindAt = new Date(Math.max(now, d - HOUR)).toISOString();
        out.push(make('reminder', `Reminder for "${t.title}"`, { taskId: t.id, remindAt }));
      }
    }
  } else if (userType === 'flexible') {
    const limit = Math.min(context.freeMinutes ?? Infinity, ENERGY_MAX[context.energy] ?? Infinity);
    const fits = open.filter((t) => (EFFORT_MIN[t.effort] ?? 45) <= limit)
      .sort((a, b) => (EFFORT_MIN[b.effort] ?? 45) - (EFFORT_MIN[a.effort] ?? 45)); // use the time well: biggest fit first
    for (const t of fits.slice(0, 3)) out.push(make('doNow', `Do now: "${t.title}"`, { taskId: t.id }));
    for (const t of open.filter((t) => (t.skipCount ?? 0) >= 2)) {
      const action = t.effort === 'deep' ? 'breakDown' : 'reschedule';
      out.push(make('stale', `"${t.title}" was skipped ${t.skipCount} times: ${action === 'breakDown' ? 'break it down' : 'reschedule it'}?`, { taskId: t.id, action }));
    }
  }
  return out;
}
