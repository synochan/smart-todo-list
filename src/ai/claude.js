const PROMPTS = {
  planner: 'You help a structured planner. Suggest a priority order for today (kind "priority", payload {"order":[taskIds]}) and reminder times for tasks due soon (kind "reminder", payload {"taskId","remindAt": ISO time}).',
  flexible: 'You help a flexible doer. Suggest tasks that fit the given free minutes and energy (kind "doNow", payload {"taskId"}) and handle tasks skipped often (kind "stale", payload {"taskId","action":"breakDown"|"reschedule"}).',
};
const FORMAT = ' Reply with ONLY a JSON array of {"kind","text","payload"} objects. Use only task ids that exist. Keep text short.';

export function validate(items) {
  if (!Array.isArray(items)) return [];
  const hasId = (p) => typeof p.taskId === 'string' || typeof p.taskId === 'number';
  const ok = {
    priority: (p) => Array.isArray(p.order),
    reminder: (p) => hasId(p) && !Number.isNaN(Date.parse(p.remindAt)),
    doNow: hasId,
    stale: (p) => hasId(p) && ['breakDown', 'reschedule'].includes(p.action),
  };
  return items.filter((s) => s && typeof s.text === 'string' && s.payload && typeof s.payload === 'object' && ok[s.kind]?.(s.payload))
    .map((s, i) => ({ id: `claude-${s.kind}-${Date.now()}-${i}`, kind: s.kind, text: s.text, payload: s.payload, source: 'claude' }));
}

// Returns validated suggestions, or null on any failure (caller falls back to rules).
export async function getClaudeSuggestions(userType, tasks, context) {
  const key = globalThis.localStorage?.getItem('anthropicApiKey');
  if (!key || !PROMPTS[userType]) return null;
  try {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true', 'content-type': 'application/json' },
      body: JSON.stringify({
        model: 'claude-sonnet-5-5', max_tokens: 1024, system: PROMPTS[userType] + FORMAT,
        messages: [{ role: 'user', content: JSON.stringify({ context, tasks: tasks.filter((t) => !t.done) }) }],
      }),
    });
    if (!res.ok) return null;
    const text = (await res.json()).content?.find((b) => b.type === 'text')?.text ?? '';
    const json = text.slice(text.indexOf('['), text.lastIndexOf(']') + 1); // tolerate prose/code fences around the array
    const out = validate(JSON.parse(json));
    return out.length ? out : null;
  } catch {
    return null;
  }
}
