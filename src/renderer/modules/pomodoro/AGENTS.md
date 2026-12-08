# modules/pomodoro/

- `pomodoro.js` — the timer state machine (`pomodoro` object), controls, settings, and the quick-start button used on task rows.
- `sound.js` — `playBuzzSound`, a Web Audio buzzer (no sound asset).

Behaviour to preserve
- The countdown is computed from a wall-clock target (`endAt`), not by counting ticks, because renderer timers can be delayed or coalesced while the window is hidden.
- Phases never auto-start. Every focus or break needs an explicit Start.
- `focusCount` is display-only and seeded from the database (`syncTodayFocusCount`), so it survives restarts. `cyclePosition` is separate and drives the short/long break alternation; both a completion and a Skip advance it. Skipping a *started* focus stage (running, or paused part-way, with a task selected) counts as a completed session: it bumps `focusCount` and calls `recordSession` with the full planned duration. Skipping an untouched focus stage or a break logs nothing.
- Starting a focus session marks the task "In progress" (`CONFIG.inProgressStatus`).
- `renderPomodoroClock` also calls `syncWidget`, which pushes the timer state to the floating pill (see `src/widget/AGENTS.md`) over `pomodoro:widgetState`. Any new code path that changes timer state must go through `renderPomodoroClock`. The pill's Pause/Resume arrives via `onToggleRequest` and just clicks the Pause/Start buttons.
- `checkDayResetForFocus` runs on tab activation, on Start, and every 60s. Once the configured daily reset time has passed since `modeSetAt` (and nothing is running) it zeroes `cyclePosition` and snaps an unstarted break back to Focus. A focus stage is left alone. After an app restart the cycle is re-seeded from today's calendar-day session count, not the reset time.
- `cyclePosition` is initialised once in `init()` (`../../app.js`); do not reset it on later tab activations.

Settings (durations, cycle length, reset time) are saved under the `pomodoro` key via `window.api.settings`.
