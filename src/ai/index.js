import { getClaudeSuggestions } from './claude.js';
import { getRuleSuggestions } from './rules.js';

// Never throws: Claude first, rules on no key / offline / bad response.
export async function getSuggestions(userType, tasks = [], context = {}) {
  try {
    return (await getClaudeSuggestions(userType, tasks, context)) ?? getRuleSuggestions(userType, tasks, context);
  } catch {
    try { return getRuleSuggestions(userType, tasks, context); } catch { return []; }
  }
}
