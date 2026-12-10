# src/widget/

The floating pomodoro pill: a small frameless, always-on-top, non-focusable window (`BrowserWindow` created in `../../main.js`, `createWidgetWindow`). It shows the running timer while the main window is minimized or hidden to the tray.

- `widget.html`, `widget.css`, `widget.js` — display only. No timer logic lives here.
- `preload.js` — exposes `window.widgetApi` (`onState`, `toggle`, `open`).

How it works
- The main window's renderer owns the timer. `syncWidget` in `../renderer/modules/pomodoro/pomodoro.js` pushes `{ started, running, paused, mode, label, time }` over `pomodoro:widgetState` on every `renderPomodoroClock`.
- `main.js` caches the last state and shows the pill in `updateWidget`: visible only when a phase is started AND the main window is minimized or hidden. It re-runs on the main window's `minimize`/`restore`/`show`/`hide` events. The pill window is destroyed when it should hide and recreated (shown on `did-finish-load`) when it should show again. Do not go back to `hide()`/`showInactive()`: on Windows a transparent non-focusable window can stop receiving mouse input after a hide/show cycle, so drag and the buttons worked only sometimes.
- Open uses `showMainWindow()` in `main.js`, which toggles always-on-top around `focus()`. A click on the non-focusable pill gives the app no foreground rights, so a plain `focus()` can be ignored by Windows.
- Pause/Resume: the pill calls `widget:toggle`; main forwards `pomodoro:toggleRequest` to the main renderer, which clicks its own Pause or Start button. Open calls `widget:open`.
- Dragging is manual: `widget.js` uses pointer capture and sends `widget:dragStart/dragMove/dragEnd` events; main ignores the pointer coordinates and moves the window by the change in `screen.getCursorScreenPoint()` with `setBounds`. The position is saved on drag end under the `pomodoroWidgetPos` setting and clamped onto a connected display when the pill is created.

Rules
- Do not use `-webkit-app-region: drag` here: on this non-focusable window it worked once and then stopped responding.
- Same CSP as the main window: no inline scripts, handlers or styles.
