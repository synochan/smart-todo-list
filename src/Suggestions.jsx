import { useState } from 'react';
import { getSuggestions } from './ai/index.js';

const toLocalInput = (iso) => { const d = new Date(iso); return isNaN(d) ? '' : new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16); };

// Drop suggestions that point at missing or completed tasks (the API can return unknown ids); runs every render.
const isValid = (s, ids) => {
  const p = s.payload || {};
  const refs = [p.taskId, ...(p.order || []), ...(p.taskIds || [])].filter((x) => x !== undefined);
  return refs.length > 0 && refs.every((id) => ids.has(id));
};

function Card({ s, tasks, ops, decide }) {
  const [mode, setMode] = useState(null); // null | 'modify' | 'split'
  const byId = (id) => tasks.find((t) => t.id === id);
  const p = s.payload;
  const task = byId(p.taskId);
  const [order, setOrder] = useState(p.order || []);
  const [when, setWhen] = useState(toLocalInput(p.remindAt));
  const pending = tasks.filter((t) => !t.done);
  const [pick, setPick] = useState(p.taskId);
  const [parts, setParts] = useState(task ? [1, 2, 3].map((n) => `${task.title} - part ${n}`) : []);
  const [splitAction, setSplitAction] = useState('accepted');

  const accept = () => {
    if (s.kind === 'priority') ops.setOrder(p.order);
    else if (s.kind === 'reminder') { if (!p.remindAt) return; ops.setRemind(p.taskId, p.remindAt); }
    else if (s.kind === 'doNow') ops.focus(p.taskId);
    else if (s.kind === 'stale') {
      if (p.action === 'breakDown') { setSplitAction('accepted'); return setMode('split'); }
      if (p.action === 'reschedule') ops.reschedule(p.taskId);
      else return; // unknown action: do nothing
    }
    decide(s, 'accepted');
  };
  const applyModified = (fn) => { fn(); decide(s, 'modified'); };
  const move = (i, d) => { const o = [...order]; [o[i], o[i + d]] = [o[i + d], o[i]]; setOrder(o); };

  return (
    <li className="card">
      <span className="badge">{s.source === 'claude' ? 'Claude' : 'Rules'}</span> {s.kind === 'priority' && mode === 'modify' ? `Your order: start with "${byId(order[0])?.title}"` : s.text}
      {mode === null && (
        <div className="row">
          <button className="primary" onClick={accept} disabled={s.kind === 'reminder' && !p.remindAt}>Accept</button>
          <button onClick={() => decide(s, 'rejected')}>Reject</button>
          <button onClick={() => setMode('modify')}>Modify</button>
        </div>
      )}
      {mode === 'modify' && s.kind === 'priority' && (
        <div>
          <ol>{order.map((id, i) => (
            <li key={id}>{byId(id)?.title}
              <button aria-label="Move up" disabled={i === 0} onClick={() => move(i, -1)}>↑</button>
              <button aria-label="Move down" disabled={i === order.length - 1} onClick={() => move(i, 1)}>↓</button>
            </li>))}</ol>
          <button onClick={() => applyModified(() => ops.setOrder(order))}>Apply order</button>
        </div>
      )}
      {mode === 'modify' && s.kind === 'reminder' && (
        <div className="row">
          <input type="datetime-local" aria-label="Remind at" value={when} onChange={(e) => setWhen(e.target.value)} />
          <button disabled={!when} onClick={() => applyModified(() => ops.setRemind(p.taskId, new Date(when).toISOString()))}>Set reminder</button>
        </div>
      )}
      {mode === 'modify' && s.kind === 'doNow' && (
        <div className="row">
          <select aria-label="Task to focus" value={pick} onChange={(e) => setPick(e.target.value)}>
            {pending.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}
          </select>
          <button onClick={() => applyModified(() => ops.focus(pick))}>Focus this</button>
        </div>
      )}
      {mode === 'modify' && s.kind === 'stale' && (
        <div className="row">
          <button onClick={() => { setSplitAction('modified'); setMode('split'); }}>Break into subtasks</button>
          <button onClick={() => applyModified(() => ops.reschedule(p.taskId))}>Reschedule</button>
          <button onClick={() => { if (confirm(`Delete "${task?.title}"?`)) { ops.drop(p.taskId); decide(s, 'dropped'); } }}>Drop task</button>
        </div>
      )}
      {mode === 'split' && (
        <div>
          {parts.map((title, i) => (
            <div key={i} className="row">
              <input aria-label={`Subtask ${i + 1}`} value={title} onChange={(e) => setParts(parts.map((x, j) => (j === i ? e.target.value : x)))} />
              {parts.length > 2 && <button aria-label="Remove subtask" onClick={() => setParts(parts.filter((_, j) => j !== i))}>×</button>}
            </div>))}
          {parts.length < 3 && <button onClick={() => setParts([...parts, ''])}>Add subtask</button>}
          <button disabled={parts.filter((x) => x.trim()).length < 2}
            onClick={() => { ops.split(p.taskId, parts.map((x) => x.trim()).filter(Boolean)); decide(s, splitAction); }}>Split task</button>
        </div>
      )}
      {mode && <button onClick={() => setMode(null)}>Back</button>}
    </li>
  );
}

export default function SuggestionsPanel({ userType, tasks, ops, decide }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [minutes, setMinutes] = useState('');
  const [energy, setEnergy] = useState('medium');

  const fetchIt = async () => {
    setLoading(true);
    const ctx = { now: new Date().toISOString(), ...(userType === 'flexible' && { energy, ...(minutes && { freeMinutes: Number(minutes) }) }) };
    const res = await getSuggestions(userType, tasks, ctx);
    setItems(res);
    setLoading(false);
  };
  const ids = new Set(tasks.filter((t) => !t.done).map((t) => t.id));
  const focused = new Set(tasks.filter((t) => t.focus).map((t) => t.id));
  const shown = items.filter((s) => isValid(s, ids) && !(s.kind === 'doNow' && focused.has(s.payload.taskId)));
  const sources = [...new Set(shown.map((s) => (s.source === 'claude' ? 'Claude' : 'Rules')))];

  return (
    <section className="panel" aria-label="Suggestions">
      <h2>Suggestions {sources.map((x) => <span key={x} className="badge">{x}</span>)}</h2>
      <div className="row">
        {userType === 'flexible' && (<>
          <label>I have <input type="number" min="1" style={{ width: '5em' }} value={minutes} onChange={(e) => setMinutes(e.target.value)} /> minutes</label>
          <label>Energy <select value={energy} onChange={(e) => setEnergy(e.target.value)}>{['low', 'medium', 'high'].map((x) => <option key={x}>{x}</option>)}</select></label>
        </>)}
        <button className="primary" onClick={fetchIt} disabled={loading}>{loading ? 'Thinking…' : 'Get suggestions'}</button>
      </div>
      {!loading && items.length > 0 && shown.length === 0 && <p className="meta">No suggestions left.</p>}
      <ul>{shown.map((s) => (
        <Card key={s.id} s={s} tasks={tasks} ops={ops} decide={(sug, action) => { decide(sug, action); setItems((xs) => xs.filter((x) => x.id !== sug.id)); }} />
      ))}</ul>
    </section>
  );
}
