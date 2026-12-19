# Group Reflection: User Autonomy in the Smart To-Do List

Prepared by: Charmaine Opiso, Christian Dagcuta, Threcia Mae Cabuguason, Jiane Rackyle Sarting, Carmeli Jean Marie Gadrinab

## 1. How did our application demonstrate user modeling and personalization for the two user types?

We built the app around two users who handle tasks in almost opposite ways. The Structured Planner works with deadlines, priorities and time slots. The Flexible Doer goes by free time, mood and energy, and finds dates and pressure stressful. We picked opposites on purpose. If the app had only changed a name or a color, it would not count as user modeling, so we made the user type change what the app actually does.

The difference starts with the form. The planner adds a due date, a priority and a time slot. The flexible doer only types a title and picks an effort tag (quick, medium or deep). The task list follows the same idea. The planner's list is sorted by urgency, while the flexible doer's list is grouped by effort, because that is how this user decides what to pick.

The daily summary is different too. Both users see what they finished today and what is still pending. The planner also sees overdue tasks, and the flexible doer sees the task they skip the most, since their tasks have no dates. Only the planner gets the Last 7 days panel, because reviewing the week is part of how a planner works.

The biggest difference is in the AI suggestions. The planner gets a suggested priority order and reminders for tasks due within 24 hours. The flexible doer never gets reminders. Instead they type how many minutes they have and how much energy, and the app suggests tasks that fit. When a task has been skipped two or more times, it suggests breaking it down, rescheduling it, or dropping it. Each user type also keeps its own task list, so switching modes really feels like using a different app.

## 2. Did the AI-assisted features help users accomplish their tasks?

What we designed each feature to do:
- **Priority order (planner):** puts overdue work first so the planner knows where to start when several deadlines compete.
- **Reminders (planner):** set one hour before the task's due time, so a deadline is not forgotten.
- **Do now (flexible doer):** cuts a long list down to at most three tasks that fit the time and energy the user has right now, which is meant to fight decision fatigue.
- **Stale task card (flexible doer):** points out a task that keeps getting skipped and offers to split it into smaller steps.

In our testing, all five of us used both modes. The clearest help came from the Flexible Doer mode. With 30 minutes and medium energy, the app suggested only one task to do now, "Reply to Sam". It was accepted, moved to the Focus section (photo F-3), and was already completed by the end of the session (photo F-5). The app also pointed out that "Clean up downloads folder" had been skipped three times, and that task ended up split into three smaller parts.

In the Structured Planner mode, the app put the overdue report first and offered a reminder for a task due the next day (photo P-suggestions). These were relevant, but the suggested order was not simply followed. It was changed using Modify (photos P-3 and P-4).

Each of us gave an overall rating for each mode. Flexible Doer averaged 4.8 out of 5 and Structured Planner averaged 3.8. Nobody rated the planner higher than the flexible mode. We did not record the reasons, so we can only say that the flexible mode was received better. One possible explanation, based on the design and not on tester comments, is that the flexible mode asks for less: a task needs only a title and an effort tag, and there are no due dates or overdue warnings. The planner mode has more fields to fill in. We would need to ask testers directly to confirm this. Our answer is yes, the AI features helped, but more clearly in the flexible mode. The full results are in `USER_TEST_RESULTS.md`.

![The accepted "Do now" task in the Focus section](evidence/F-3.png)
*Photo F-3: The accepted "Do now" task in the Focus section*

![Priority and reminder suggestions in the planner mode](evidence/P-suggestions.png)
*Photo P-suggestions: Priority and reminder suggestions in the planner mode*

## 3. Were users able to make independent decisions, or did the application influence their choices?

By design, the app can only suggest. Suggestions appear only after the user presses Get suggestions, and no task changes until the user presses Accept or finishes a Modify action. Reject removes the card and leaves the tasks exactly as they were. Modify lets the user change a suggestion before applying it: reorder the list, pick another reminder time, choose a different task to focus on, or choose between splitting, rescheduling and dropping a task.

We also know a suggestion can still influence people even when it is optional. Showing a task first or saying "do now" may make users follow it without thinking. That is why we show where every suggestion came from (Claude or Rules), and why the AI decisions panel counts how often the user accepted, rejected, modified or dropped suggestions.

Our testing showed both independence and influence. In the planner mode, the app suggested starting with "Submit quarterly report", but Modify was used to try "Book dentist" first (photo P-3). In the final list, "Book dentist" was still above "Lab report", even though the lab report was more urgent (photo P-4). The app accepted this without a warning. In the flexible mode, the app suggested rescheduling a skipped task. That was rejected, and later the task was split instead (photo F-5). By the end, the decision log showed one accepted, one rejected and one modified suggestion in each mode.

The app still had some influence. It decided which tasks appeared on the cards, and the "Do now" task was accepted as it was. We think this is a fair kind of influence, because the suggestion was visible and could be refused. The final decisions were made by the user. When asked how in control they felt, one tester gave 4 out of 5. We only recorded one answer to this question, so it does not speak for the whole group.

![Changing the suggested order with Modify before applying it](evidence/P-3.png)
*Photo P-3: Changing the suggested order with Modify before applying it*

![The final planner list and the decision log](evidence/P-4.png)
*Photo P-4: The final planner list and the decision log*

## 4. What features or design decisions supported or limited user autonomy?

**Supported autonomy:**
- Nothing changes without a click. The app never applies a suggestion on its own.
- Every suggestion has Accept, Reject and Modify, and Modify lets the user adjust it first.
- Reset order brings the planner's list back to normal after accepting an AI order.
- Deleting a task, or dropping it from a stale card, always asks for confirmation.
- The Claude or Rules badge shows where each suggestion came from.
- The AI decisions panel lets users see their own pattern of choices.
- The flexible doer gets no reminders at all, because their profile says pressure pushes them away.

**Limited autonomy (known from our design):**
- The planner does not get a way to move tasks up or down by hand. They can only change the order through the AI's priority card.
- The rules behind the suggestions are fixed. A user cannot say "never suggest this task" or change how the time and energy limits work.
- Reminders only work while the app is open, so the user cannot fully rely on them.

**What we saw in testing:**
- Supported: the user placed a low priority task above more urgent ones, and the app followed that order (photos P-3 and P-4).
- Supported: the user was not stuck with the app's idea for a skipped task and chose to split it instead (photo F-5).
- Limited: after a suggestion was rejected, the same one came back the next time we pressed Get suggestions (photo F-5). The app does not remember a "no", so the user has to refuse again. This is the first thing we would improve.

![The skipped task split into three parts, with the decision log](evidence/F-5.png)
*Photo F-5: The skipped task split into three parts, with the decision log*

## 5. Why is user autonomy important in today's intelligent and personalized digital environment?

Our position is that user autonomy still matters, maybe even more now that AI can give good recommendations. Building this app showed us why.

First, an AI only knows what it is given. Our app sees due dates, priorities, effort tags and skip counts. It does not know that the "high priority" report can wait because the teacher moved the deadline, or that a quick task is the one the user dreads most. The user always has context the system does not, so the user should make the final call.

Second, people are different, and even a well-modeled user changes from day to day. Our two user types are useful, but real people mix both styles. A planner has flexible days, and a flexible doer sometimes needs a hard deadline. If the AI applied its choices automatically, it would lock people into a model of themselves that is only partly true. Accept, Reject and Modify let the user correct the model every time.

Third, responsibility. If the app silently reorders tasks or deletes a skipped task and something important gets missed, the user loses trust and also loses track of their own work. When the user decides, they stay responsible for their plans and they learn how they really work. A to-do list is supposed to help people manage themselves, not manage them.

This does not mean AI help is bad. The suggestions save time, especially for the flexible doer facing a long list. But the right role for AI is an assistant that proposes, explains where its advice came from, and steps back when the user says no.

Our testing supports this position. The user's choice was different from the app's suggestion in both modes, and in both cases the app followed the user. Our test was small and all the testers were group members, so we would want to repeat it with people outside our group.

## Known limits of our prototype
- Reminders only work inside the app. The app checks about every 30 seconds while the page is open.
- There is no backend. Tasks, the custom order and the decision log are saved in the browser's localStorage, so they do not sync between devices and are lost if the browser data is cleared.
- The API key is stored in the browser, and the browser calls the Anthropic API directly. That is fine for a prototype, but a real product should keep the key on a server.
- What Claude suggests can vary between requests. The app hides invalid suggestions, but we did not measure the quality of Claude's advice.
