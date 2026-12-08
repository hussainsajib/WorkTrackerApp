# modules/settings/

One file per block on the Settings tab. Each has a `setup*` function called from `init()` in `../../app.js`.

- `theme.js` — System/Light/Dark. Sets `data-theme` on `<html>` (removed for System) and saves the `theme` setting. The matching CSS lives in `../../styles.css`.
- `loginItem.js` — launch at Windows login. The main process must register `PORTABLE_EXECUTABLE_FILE || process.execPath`; don't try to work out the path here.
- `configLists.js` — user-editable task types and priorities (`CONFIG` in `../core/state.js`), plus `loadConfig()`. Each row has a drag grip (HTML5 drag and drop; the row is only `draggable` while the grip is pressed so the color picker and rename box still work), a color picker and remove. Double-click the name to rename it in place (borderless input with the text selected; Enter or blur saves, Escape cancels). Every change goes through `reloadConfig()`, which re-reads `config:getAll` (lists and `CONFIG.colors`) and redraws. Renaming runs in the main process (`ConfigStore.renameItem`) and also rewrites the `type`/`priority` column on every task, soft-deleted ones included. Statuses are not editable here.
- `dbLocation.js` — shows the database path and triggers move / use existing / use default. Each choice restarts the app via the main process (`dbLocation:*` IPC; logic in `../../../dbLocation.js`).
- `dataActions.js` — export to JSON and reset the database.

Styling: all Settings-page styling is scoped under `#tab-settings` in `../../styles.css` (section headers, toggle switch on `#login-item-toggle`, divided list rows, `.danger-zone` on the Data block). Keep new rules scoped the same way so other tabs are unaffected.

Adding a setting
1. Add the markup in `../../index.html` (`#tab-settings`).
2. Persist with `window.api.settings.get(key, fallback)` / `.set(key, value)`.
3. Add a `setup*` here and call it from `init()`.
