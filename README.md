# Smart To-Do List

A prototype to-do app that changes how it helps you depending on what kind of user you are. It was made for the "Developing Smart To-Do List Prototype and User Autonomy" performance task.

**Group members:** Charmaine Opiso, Christian Dagcuta, Threcia Mae Cabuguason, Jiane Rackyle Sarting, Carmeli Jean Marie Gadrinab

## The two user types
| | Structured Planner | Flexible Doer |
|---|---|---|
| Task fields | Due date, priority, time slot | Effort tag (quick / medium / deep) |
| Task list | Sorted by urgency | Grouped by effort |
| Daily summary | Done today, pending, overdue | Done today, pending, most skipped |
| Extra panel | Last 7 days (weekly summary) | – |
| AI suggestions | Priority order, reminders | "Do now" by free minutes and energy, help with tasks you keep skipping |

Every suggestion has **Accept**, **Reject** and **Modify**. Nothing changes until the user clicks, and every decision is shown in the AI decisions panel.

Suggestions come from the Claude API when an API key is saved in Settings. Without a key, or if the call fails, built-in rules are used. Each card shows a "Claude" or "Rules" badge.

## How to run
You need [Node.js](https://nodejs.org) 18 or newer.

```
npm install
npm run dev
```

Then open http://localhost:5173. Use the buttons at the top to switch between Structured Planner and Flexible Doer. Each mode starts with a few sample tasks.

To use Claude suggestions, open **Settings** at the bottom and paste an Anthropic API key. The key is saved only in your browser.

## Tests
```
npm test
node src/ai/rules.test.mjs
node tests/flows.test.mjs
```

## Project structure
```
src/App.jsx          main screen, task lists, summaries, settings
src/Suggestions.jsx  suggestion cards with Accept / Reject / Modify
src/logic.js         sorting, grouping, daily and weekly summaries
src/ai/              suggestion engine (Claude API + rules fallback)
docs/                user modeling, reflection, test results, screenshots
```

## Documents
- [User Modeling Documentation](docs/USER_MODELING.md)
- [Group Reflection](docs/REFLECTION.md)
- [User Test Results](docs/USER_TEST_RESULTS.md)
