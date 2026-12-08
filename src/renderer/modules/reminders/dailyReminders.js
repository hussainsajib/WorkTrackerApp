import { TRASH_ICON_SVG } from '../core/icons.js';

export async function renderReminders() {
  const list = document.getElementById('reminder-list');
  const items = await window.api.reminders.list();
  list.innerHTML = '';
  if (items.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'hint';
    empty.textContent = 'No reminders set yet.';
    list.appendChild(empty);
    return;
  }
  items.forEach((r) => {
    const row = document.createElement('div');
    row.className = 'reminder-row';

    const time = document.createElement('span');
    time.className = 'reminder-time';
    time.textContent = r.time;
    row.appendChild(time);

    // A checkbox styled as a round radio dot (still click-to-toggle, which a
    // real radio input can't do). No text; state is in the tooltip.
    const toggle = document.createElement('input');
    toggle.type = 'checkbox';
    toggle.className = 'reminder-toggle';
    toggle.checked = !!r.enabled;
    const setTitle = () => { toggle.title = toggle.checked ? 'Enabled (click to disable)' : 'Disabled (click to enable)'; };
    setTitle();
    toggle.addEventListener('change', async () => {
      setTitle();
      row.classList.toggle('disabled', !toggle.checked);
      await window.api.reminders.setEnabled(r.id, toggle.checked);
    });
    row.classList.toggle('disabled', !r.enabled);
    row.appendChild(toggle);

    const remove = document.createElement('button');
    remove.className = 'remove-btn';
    remove.title = 'Remove reminder';
    remove.setAttribute('aria-label', 'Remove reminder');
    remove.innerHTML = TRASH_ICON_SVG;
    remove.addEventListener('click', async () => {
      await window.api.reminders.remove(r.id);
      renderReminders();
    });
    row.appendChild(remove);

    list.appendChild(row);
  });
}

export function setupReminders() {
  document.getElementById('reminder-add-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const input = document.getElementById('reminder-time-input');
    if (!input.value) return;
    await window.api.reminders.add(input.value);
    input.value = '';
    renderReminders();
  });
}
