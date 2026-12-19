# User Modeling Documentation: Smart To-Do List

Prepared by: Charmaine Opiso, Christian Dagcuta, Threcia Mae Cabuguason, Jiane Rackyle Sarting, Carmeli Jean Marie Gadrinab

Our group designed the app around two kinds of users. Both of them get the same basics. They can create, edit and delete tasks, see pending and completed tasks in separate lists, check a daily summary, and ask for AI suggestions. Every suggestion has Accept, Reject and Modify buttons, and nothing changes until the user clicks one of them.

When an API key is saved in Settings, the suggestions come from the Claude API. If there is no key, or the Claude call fails, the app uses our own built-in rules instead. Each card shows a "Claude" or "Rules" badge so the user can tell which one it was.

---

## 1. Structured Planner (`planner`)

### Goals and motivations
The planner wants to meet every deadline and never get caught off guard by a task they forgot. They like knowing ahead of time what the day and the week will look like. For this user, a clear plan is what keeps stress down.

### Task management habits
A planner writes a task down as soon as it comes up, and usually gives it a due date right away. They rank tasks as high, medium or low priority and block out time slots for them. Most of them look over their list every morning and again at the end of the week. A lot of their tasks repeat on the same weekday, like going to the gym on Monday or handing in a report every Friday.

### Preferences and interaction patterns
This user likes structure in the form: a date picker, a priority label and a time slot for each task. They tend to sort and scan the list instead of browsing it. They read the daily summary to see if they are on track. When the app suggests something, they want it to be specific, like a clear order for the day or an exact reminder time.

### Needs and potential difficulties
What the planner needs most is reminders they can count on. They also need a clear view of what is overdue and what is coming up, and a way to look back at how the week went.

The difficulties are a bit different. Planners can over-plan and end up with too many high-priority tasks at the same time. They get stressed when the plan falls apart. They also get annoyed if an app changes their plan without asking first.

### Preferred assistance and recommendations
- A suggested order for the tasks. Overdue tasks come first, then tasks sorted by due date, then by priority.
- Reminder suggestions for tasks due in the next 24 hours. The reminder is set one hour before the task's due date and time slot, in local time. If the task has no time slot, the app uses 23:59.
- A weekly overview showing tasks done per day, the completion rate, the busiest day and overdue tasks, so they can spot patterns on their own.
- The option to change a suggestion before accepting it (Modify), such as picking a different reminder time or a different order.

### Sample persona
Anna is 21 and studies engineering. Between lectures, a part-time job and group projects, her week is full. Every Sunday evening she plans the week ahead and puts every deadline in her list. She does not like apps that "decide for her," but a small nudge when two deadlines clash is welcome.

### How the app behaves differently for this user
The task form has fields for due date, priority and time slot. The pending list is sorted by due date and then priority. If Anna accepts a suggested order, the app keeps that order until she clicks Reset order.

She gets two kinds of AI suggestions. A `priority` suggestion gives a full order for today, and a `reminder` suggestion gives a time to be reminded. Once she accepts a reminder, a banner appears inside the app when the time comes, with a Dismiss button.

Her daily summary shows the tasks completed today, the pending tasks and the overdue tasks. There is also a separate Weekly summary panel. This one is not an AI suggestion. It shows how many tasks were completed on each of the last 7 days, the completion rate, the busiest day and any overdue tasks that are still unfinished.

---

## 2. Flexible Doer (`flexible`)

### Goals and motivations
The flexible doer wants to get useful things done whenever they have the time and energy, without following a strict schedule. They do not want to feel guilty when they look at a long list. Small wins matter a lot to them because that is what keeps them going.

### Task management habits
This user adds tasks quickly, often with only a title. They pick what to work on based on their mood and how much free time they have, not on dates. They also tend to put off the same tasks over and over.

### Preferences and interaction patterns
They want a fast, simple form where almost nothing is required. Instead of dates, they tag tasks by effort: quick, medium or deep. Usually they open the app already asking themselves something like "I have 20 minutes and I'm tired. What should I do?" Short and friendly suggestions work better for them than detailed plans.

### Needs and potential difficulties
The main need is help deciding what to do right now. They also need to notice which tasks keep getting skipped.

Their biggest problem is decision fatigue when they face a long list. They also procrastinate on big ("deep") tasks. Strict reminders and pressure tend to push them away rather than help.

### Preferred assistance and recommendations
- "Do now" suggestions that fit the number of minutes and the energy level they type in.
- A gentle flag on tasks they keep skipping, with a choice to break the task into smaller parts, move it back to the top, or drop it.
- No pushy reminders. They can reject any suggestion without any penalty, or modify it, for example by choosing a different task to focus on.

### Sample persona
Ben is 24 and works as a freelance designer. No two of his days look the same. He keeps a loose list on his phone and does whatever fits the moment. "Update portfolio" has sat on that list for a month because it always feels too big to start.

### How the app behaves differently for this user
The task form has an effort tag instead of date, priority and time slot. Only the title is required. Pending tasks are grouped by effort into quick, medium and deep.

There is an "I have N minutes" box and an energy choice of low, medium or high. These feed the `doNow` suggestions, which show up to three tasks that fit, with the biggest fitting task first. When Ben accepts one, it goes into a Focus section at the very top of his pending list.

Every pending task has a Skip button, and the app keeps count of the skips (`skipCount`). Once a task has been skipped 2 or more times, a `stale` card appears for it. If the task is deep, Accept breaks it into 2 or 3 subtasks, and Ben can edit their titles first. For other tasks, Accept reschedules it, which sets the skip count back to 0 and moves the task to the top of its group. Modify lets him choose between breaking it down, rescheduling it, or dropping it. Dropping only happens after a confirm box.

His daily summary shows the tasks completed today, the pending tasks and the most skipped task. There is no overdue count because his tasks do not have dates.

---

## 3. Selected features and justification

The task instructions list six optional features. We picked only the ones that match a need in our two profiles:

| Optional feature in the instructions | Used for | Where |
|---|---|---|
| 1. Weekly summaries / unfinished activities | Planner | Last 7 days panel |
| 2. Suggest what to prioritize | Planner | Priority order suggestion |
| 3. Activities for available time | Flexible Doer | Do now by minutes and energy |
| 4. Personalized reminders | Planner | Reminder suggestion and banner |
| 5. Organize by urgency or preference | Both | Planner list sorted by urgency, Flexible list grouped by effort |
| 6. Recurring unfinished tasks | Flexible Doer | Skip count and stale task card |

### Required features

| Feature | Who it serves | Need it meets | What we built |
|---|---|---|---|
| Create, edit, delete tasks | Both | Keep the list up to date | An add form, an Edit button that opens the same form inline, and Delete with a confirm box. The planner form has due date, priority and time slot. The flexible form only has an effort tag. Only the title is required. |
| Pending / completed | Both | See what is left and what is done | A checkbox moves a task between the Pending and Completed lists and saves the time it was completed. |
| Daily summary | Both, with different content | A quick check of today | Both users see tasks completed today and pending tasks. The planner also sees overdue tasks. The flexible doer sees the most skipped task instead, since their tasks have no dates. |
| Two user models | Both | Help that fits each user's style | A switch at the top of the page. Each user type has its own saved task list, form, list layout and kinds of suggestions. |
| Accept / Reject / Modify | Both | Stay in control of the AI | Every suggestion card has these three buttons. See the last section. |

### Optional features we chose

#### For the planner
**Priority order.** When many tasks compete, the planner's question is "what do I do first?" The suggestion puts overdue tasks first, then sorts by due date, then by priority. Accept applies that order. Modify lets the user move tasks up and down before applying it. Reset order brings back the normal sort at any time. We picked this because planners already think in terms of order and priority.

**Reminders.** The planner never wants to forget a deadline. Any task due in the next 24 hours gets a reminder suggestion set one hour before its due date and time slot, in local time. If there is no time slot, we use 23:59. With Modify, the user can pick a different date and time. When the time comes, a banner shows inside the app with a Dismiss button. Reliable reminders were the planner's top need in our profile, so this one was an easy choice.

**Weekly summary and organising by urgency.** The planner wants to see how the week went and what is running late. We built a fixed panel for this, not an AI suggestion. It shows tasks completed on each of the last 7 days, the completion rate, the busiest day and overdue tasks that are still unfinished. Urgency also decides the default list sort, which is due date and then priority. We wanted the planner to be able to review the week and find patterns, but we did not want the AI guessing those patterns for her.

#### For the flexible doer
**Do now by time and energy.** This user gets stuck choosing from a long list. They type in how many free minutes they have and pick an energy level, and the app suggests up to three tasks that fit, with the biggest fit first. Accept puts the task in a Focus section at the very top of the pending list. Modify lets the user pick a different task. We chose this because "what can I do right now?" is how this user usually starts.

**Detecting stale tasks.** Some tasks keep getting pushed away. Each task has a Skip button that counts skips, and after 2 or more skips a stale card shows up. For a deep task, Accept breaks it into 2 or 3 subtasks, and the user can edit the titles first. For a smaller task, Accept reschedules it, which resets the skip count to 0 and moves it to the top of its group. Modify offers all three options: break it down, reschedule it, or drop it. Dropping always asks for confirmation first. Putting off big tasks was the main difficulty in this profile, so we felt this feature mattered most for this user.

**Grouping by effort.** This user browses by how much energy a task takes, not by date. Pending tasks are grouped into quick, medium and deep. It matches how they already think, and it does not need any dates.

### Optional features we left out or limited
- We did not add AI hints about weekly patterns (like "you add this every Friday"). A plain weekly summary was simpler and cannot make wrong guesses. The planner can spot the patterns herself.
- We did not build recurring tasks. Stale detection already covers the problem of tasks that keep coming back unfinished for the flexible user, and recurring rules would have added a lot of form fields.
- There are no real notifications by email, phone or browser push. Reminders only work while the app is open.
- Calendar sync, sharing and syncing across devices were left out. They need a backend and user accounts, which was too much for a prototype.
- We left reminders out for the flexible user on purpose, since the profile says this user does not like pressure.

---

## Shared principle: the user stays in control
For both users, the AI only gives suggestions, and only after the user clicks Get suggestions. Each card shows a short message and where it came from (Claude or Rules). The user can accept, reject or modify it, and every decision is counted in the AI decisions log. The app never changes a task by itself.
