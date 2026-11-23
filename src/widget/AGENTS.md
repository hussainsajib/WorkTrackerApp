# src/widget/

The floating pomodoro pill: a small frameless, always-on-top, non-focusable window (`BrowserWindow` created in `../../main.js`, `createWidgetWindow`). It shows the running timer while the main window is minimized or hidden to the tray.

- `widget.html`, `widget.css`, `widget.js` — display only. No timer logic lives here.
- `preload.js` — exposes `window.widgetApi` (`onState`, `toggle`, `open`).

How it works
- The main window's renderer owns the timer. `syncWidget` in `../renderer/modules/pomodoro/pomodoro.js` pushes `{ started, running, paused, mode, label, time }` over `pomodoro:widgetState` on every `renderPomodoroClock`.
- `main.js` caches the last state and shows or hides the pill in `updateWidget`: visible only when a phase is started AND the main window is minimized or hidden. It re-runs on the main window's `minimize`/`restore`/`show`/`hide` events.
- Pause/Resume: the pill calls `widget:toggle`; main forwards `pomodoro:toggleRequest` to the main renderer, which clicks its own Pause or Start button. Open calls `widget:open`.
- Dragging is manual: `widget.js` uses pointer capture and sends screen-space deltas (`widget:dragStart/dragMove/dragEnd`); main applies them with `setBounds`. The position is saved on drag end under the `pomodoroWidgetPos` setting and clamped onto a connected display when the pill is created.

Rules
- Do not use `-webkit-app-region: drag` here: on this non-focusable window it worked once and then stopped responding.
- Same CSP as the main window: no inline scripts, handlers or styles.
