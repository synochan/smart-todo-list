/** @typedef {'planner'|'flexible'} UserType */
/**
 * @typedef {Object} Task
 * @property {string} id
 * @property {string} title
 * @property {string} notes
 * @property {boolean} done
 * @property {string} createdAt ISO
 * @property {string|null} completedAt ISO
 * @property {string|null} dueDate YYYY-MM-DD (planner)
 * @property {'high'|'med'|'low'} priority (planner)
 * @property {string} timeSlot e.g. "09:00" (planner)
 * @property {'quick'|'medium'|'deep'} effort (flexible)
 * @property {number} skipCount (flexible)
 * @property {string} [remindAt] ISO (planner, set by accepted reminder)
 * @property {boolean} [focus] chosen do-now task (flexible)
 * @property {number} [pinnedAt] ms timestamp (Date.now()), set by reschedule (flexible)
 */
/**
 * @typedef {Object} Suggestion
 * @property {string} id
 * @property {'priority'|'reminder'|'doNow'|'stale'} kind
 * @property {string} text
 * @property {*} payload
 * @property {'claude'|'rules'} source
 */
/** @typedef {{suggestionId: string, kind: string, source: 'claude'|'rules', mode: 'planner'|'flexible', action: 'accepted'|'rejected'|'modified'|'dropped', at: string}} SuggestionDecision */

export const PRIORITIES = ['high', 'med', 'low'];
export const EFFORTS = ['quick', 'medium', 'deep'];

const newId = () => crypto.randomUUID();

/** @returns {Task} */
export const createTask = (fields = {}) => ({
  id: newId(), title: '', notes: '', done: false,
  createdAt: new Date().toISOString(), completedAt: null,
  dueDate: null, priority: 'med', timeSlot: '',
  effort: 'medium', skipCount: 0,
  ...fields,
});

/** @returns {Suggestion} */
export const createSuggestion = (fields = {}) => ({
  id: newId(), kind: 'doNow', text: '', payload: null, source: 'rules', ...fields,
});
