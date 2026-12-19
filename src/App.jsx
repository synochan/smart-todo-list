import { useEffect, useState } from 'react';
import { createTask, PRIORITIES, EFFORTS } from './types.js';
import { groupByEffort, summarize, seedTasks, weeklySummary, applyOrder } from './logic.js';
import SuggestionsPanel from './Suggestions.jsx';

const load = (key, fallback) => {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback(); } catch { return fallback(); }
};
const tasksKey = (u) => `todo.tasks.${u}`;

function TaskForm({ userType, initial, onSave, onCancel }) {
  const [f, setF] = useState(initial || createTask());
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = (e) => { e.preventDefault(); if (!f.title.trim()) return; onSave({ ...f, title: f.title.trim(), dueDate: f.dueDate || null }); if (!initial) setF(createTask()); };
  return (
    <form className="task-form" onSubmit={submit}>
      <input aria-label="Title" placeholder="Task title" value={f.title} onChange={set('title')} required />
      <input aria-label="Notes" placeholder="Notes" value={f.notes} onChange={set('notes')} />
      {userType === 'planner' ? (<>
        <input aria-label="Due date" type="date" value={f.dueDate || ''} onChange={set('dueDate')} />
        <select aria-label="Priority" value={f.priority} onChange={set('priority')}>{PRIORITIES.map((p) => <option key={p}>{p}</option>)}</select>
        <input aria-label="Time slot" type="time" value={f.timeSlot} onChange={set('timeSlot')} />
      </>) : (
        <select aria-label="Effort" value={f.effort} onChange={set('effort')}>{EFFORTS.map((p) => <option key={p}>{p}</option>)}</select>
      )}
      <button type="submit" className="primary">{initial ? 'Save' : 'Add'}</button>
      {onCancel && <button type="button" onClick={onCancel}>Cancel</button>}
    </form>
  );
}

function TaskItem({ task, userType, actions }) {
  const [editing, setEditing] = useState(false);
  if (editing) return <li><TaskForm userType={userType} initial={task} onSave={(t) => { actions.save(t); setEditing(false); }} onCancel={() => setEditing(false)} /></li>;
  return (
    <li className={`task ${task.done ? 'done' : ''} ${task.focus && !task.done ? 'focus' : ''}`}>
      <input type="checkbox" aria-label={task.done ? 'Mark pending' : 'Mark complete'} checked={task.done} onChange={() => actions.toggle(task)} />
      <div className="body">
        <span className="title">{task.focus && !task.done && 'Focus: '}{task.title}</span>
        <div className="chips">
          {userType === 'planner' ? (<>
            <span className={`chip p-${task.priority}`}>{task.priority}</span>
            <span className="chip">{task.dueDate || 'no date'}{task.timeSlot && ` · ${task.timeSlot}`}</span>
          </>) : (<>
            <span className={`chip e-${task.effort}`}>{task.effort}</span>
            {task.skipCount > 0 && <span className="chip warn">skipped {task.skipCount}x</span>}
          </>)}
          {task.remindAt && !task.done && <span className="chip remind">remind {new Date(task.remindAt).toLocaleString()}</span>}
          {task.notes && <span className="meta">{task.notes}</span>}
        </div>
      </div>
      <div className="actions">
        {userType === 'flexible' && !task.done && <button onClick={() => actions.save({ ...task, skipCount: task.skipCount + 1 })}>Skip</button>}
        <button onClick={() => setEditing(true)}>Edit</button>
        <button className="danger" onClick={() => confirm(`Delete "${task.title}"?`) && actions.remove(task)}>Delete</button>
      </div>
    </li>
  );
}

function Summary({ userType, tasks }) {
  const s = summarize(tasks);
  return (
    <section className="panel" aria-label="Daily summary">
      <h2>Today</h2>
      <div className="stats">
        <div className="stat"><b>{s.completedToday}</b><span>Completed today</span></div>
        <div className="stat"><b>{s.pending}</b><span>Pending</span></div>
        {userType === 'planner'
          ? <div className={`stat ${s.overdue ? 'alert' : ''}`}><b>{s.overdue}</b><span>Overdue</span></div>
          : <div className="stat"><b className="small">{s.mostSkipped ? `${s.mostSkipped.title} (${s.mostSkipped.skipCount}x)` : 'none'}</b><span>Most skipped</span></div>}
      </div>
    </section>
  );
}

function Weekly({ tasks }) {
  const w = weeklySummary(tasks);
  return (
    <section className="panel" aria-label="Weekly summary">
      <h2>Last 7 days</h2>
      <div className="bars" aria-label="Tasks completed per day">
        {w.days.map((d) => {
          const max = Math.max(1, ...w.days.map((x) => x.count));
          return <div key={d.date} className="bar" title={`${d.date}: ${d.count}`}>
            <span className="n">{d.count}</span><i style={{ height: `${(d.count / max) * 100}%` }} /><span className="d">{d.date.slice(5)}</span></div>;
        })}
      </div>
      <p className="meta">Completion rate: <b>{w.completionRate}%</b> · Busiest day: <b>{w.busiest ? `${w.busiest.date} (${w.busiest.count})` : 'none'}</b></p>
      <p className="meta">Overdue unfinished: {w.overdue.length ? w.overdue.map((t) => `${t.title} (${t.dueDate})`).join(', ') : 'none'}</p>
    </section>
  );
}

function DecisionLog({ log }) {
  const count = (a) => log.filter((e) => e.action === a).length;
  return (
    <section className="panel" aria-label="AI decisions">
      <h2>AI decisions</h2>
      <div className="pills">
        <span className="pill ok">Accepted {count('accepted')}</span><span className="pill no">Rejected {count('rejected')}</span>
        <span className="pill mod">Modified {count('modified')}</span><span className="pill">Dropped {count('dropped')}</span>
      </div>
      {log.length === 0 && <p className="meta">No decisions yet.</p>}
      <ul className="log">{log.slice(-5).reverse().map((e, i) => <li key={i} className="meta">{new Date(e.at).toLocaleTimeString()} {e.kind} ({e.source}): {e.action}</li>)}</ul>
    </section>
  );
}

function Settings() {
  const [key, setKey] = useState(() => localStorage.getItem('anthropicApiKey') || '');
  const save = (v) => { setKey(v); v ? localStorage.setItem('anthropicApiKey', v) : localStorage.removeItem('anthropicApiKey'); };
  return (
    <details className="panel">
      <summary>Settings</summary>
      <label>Anthropic API key <input type="password" autoComplete="off" value={key} onChange={(e) => save(e.target.value.trim())} /></label>
      <button onClick={() => save('')}>Clear</button>
      <p className="meta">Stored only in this browser (localStorage). Without a key, suggestions come from built-in rules.</p>
    </details>
  );
}

export default function App() {
  const [userType, setUserType] = useState(() => localStorage.getItem('todo.userType') || 'planner');
  const [tasks, setTasks] = useState(() => load(tasksKey(userType), () => seedTasks(userType)));

  const [order, setOrder] = useState(() => load('todo.order.planner', () => null));
  const [log, setLog] = useState(() => load('todo.log', () => []));
  const [now, setNow] = useState(Date.now());

  useEffect(() => { localStorage.setItem(tasksKey(userType), JSON.stringify(tasks)); }, [tasks, userType]);
  useEffect(() => { localStorage.setItem('todo.order.planner', JSON.stringify(order)); }, [order]);
  useEffect(() => { localStorage.setItem('todo.log', JSON.stringify(log)); }, [log]);
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), 30000); return () => clearInterval(id); }, []);

  const switchUser = (u) => {
    localStorage.setItem('todo.userType', u);
    setUserType(u);
    setTasks(load(tasksKey(u), () => seedTasks(u)));
  };

  const actions = {
    save: (t) => setTasks((ts) => ts.some((x) => x.id === t.id) ? ts.map((x) => (x.id === t.id ? t : x)) : [...ts, t]),
    toggle: (t) => actions.save({ ...t, done: !t.done, completedAt: t.done ? null : new Date().toISOString() }),
    remove: (t) => setTasks((ts) => ts.filter((x) => x.id !== t.id)),
  };
  const patch = (id, f) => setTasks((ts) => ts.map((x) => (x.id === id ? { ...x, ...f } : x)));
  const ops = {
    setOrder,
    setRemind: (id, remindAt) => patch(id, { remindAt }),
    focus: (id) => setTasks((ts) => ts.map((x) => ({ ...x, focus: x.id === id }))),
    reschedule: (id) => patch(id, { skipCount: 0, pinnedAt: Date.now() }),
    drop: (id) => setTasks((ts) => ts.filter((x) => x.id !== id)),
    split: (id, titles) => setTasks((ts) => {
      const orig = ts.find((x) => x.id === id);
      const subs = titles.map((title) => createTask({ title, effort: 'quick', notes: `from: ${orig.title}`, pinnedAt: Date.now() }));
      return [...ts.filter((x) => x.id !== id), ...subs];
    }),
  };
  const decide = (s, action) => setLog((l) => [...l, { suggestionId: s.id, mode: userType, kind: s.kind, source: s.source, action, at: new Date().toISOString() }]);
  const due = tasks.filter((t) => !t.done && t.remindAt && Date.parse(t.remindAt) <= now);
  // focus first, then recently rescheduled/split (pinnedAt), then normal order
  const top = (items) => [...items].sort((a, b) => (b.focus ? 1 : 0) - (a.focus ? 1 : 0) || (b.pinnedAt || 0) - (a.pinnedAt || 0));

  const pending = tasks.filter((t) => !t.done);
  const completed = tasks.filter((t) => t.done);
  const list = (items) => <ul>{items.map((t) => <TaskItem key={t.id} task={t} userType={userType} actions={actions} />)}</ul>;

  return (
    <main className="app" data-mode={userType}>
      <header>
        <div>
          <h1>Smart To-Do</h1>
          <p className="tagline">{userType === 'planner' ? 'Plan by deadlines, priority and time slots.' : 'Pick tasks by your free time and energy.'}</p>
        </div>
        <div role="group" aria-label="User type" className="switch">
          {[['planner', 'Structured Planner'], ['flexible', 'Flexible Doer']].map(([u, label]) => (
            <button key={u} aria-pressed={userType === u} onClick={() => switchUser(u)}>{label}</button>
          ))}
        </div>
      </header>
      {due.map((t) => (
        <div key={t.id} className="banner" role="alert"><span>⏰ Reminder: {t.title}</span>
          <button onClick={() => patch(t.id, { remindAt: null })}>Dismiss</button></div>
      ))}
      <div className="layout">
      <div className="main-col">
      <section className="panel">
        <h2>Add a task</h2>
        <TaskForm key={`form-${userType}`} userType={userType} onSave={actions.save} />
      </section>
      <section className="panel">
        <h2>Pending <span className="count">{pending.length}</span></h2>
        {userType === 'planner' && order && <p className="meta">AI order applied <button onClick={() => setOrder(null)}>Reset order</button></p>}
        {pending.length === 0 && <p className="meta">All clear. Nothing pending.</p>}
        {userType === 'planner' ? list(top(applyOrder(pending, order)))
          : <>{pending.some((t) => t.focus) && <div><h3>Focus</h3>{list(pending.filter((t) => t.focus))}</div>}
            {groupByEffort(pending.filter((t) => !t.focus)).filter(([, items]) => items.length).map(([effort, items]) => <div key={effort}><h3>{effort}</h3>{list(top(items))}</div>)}</>}
      </section>
      <section className="panel">
        <h2>Completed <span className="count">{completed.length}</span></h2>
        {completed.length ? list(completed) : <p className="meta">Nothing completed yet.</p>}
      </section>
      </div>
      <aside className="side-col">
        <Summary userType={userType} tasks={tasks} />
        <SuggestionsPanel key={`sug-${userType}`} userType={userType} tasks={tasks} ops={ops} decide={decide} />
        {userType === 'planner' && <Weekly tasks={tasks} />}
        <DecisionLog log={log.filter((e) => e.mode === userType)} />
        <Settings />
      </aside>
      </div>
    </main>
  );
}
