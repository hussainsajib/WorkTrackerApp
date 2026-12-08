import { populateSelectSticky } from '../core/dom.js';
import { colorFor } from '../core/colors.js';
import { GRIP_ICON_SVG, TRASH_ICON_SVG } from '../core/icons.js';
import { CONFIG } from '../core/state.js';
import { refreshPomodoroTaskOptions } from '../pomodoro/pomodoro.js';
import { renderTasks } from '../tasks/allTasks.js';
import { renderTodo } from '../tasks/todo.js';

const CONFIG_SETTERS = {
  taskTypes: (list) => window.api.config.setTaskTypes(list),
  priorities: (list) => window.api.config.setPriorities(list),
};

// Drag-and-drop reordering. A row is only draggable while its grip is held
// (see the mousedown above); dropping on the top or bottom half of another
// row in the same list inserts before or after it.
let drag = null; // { key, idx } of the row being dragged

function clearDropMarks(row) {
  const list = row.parentElement;
  if (list) list.querySelectorAll('.drop-before, .drop-after').forEach((r) => r.classList.remove('drop-before', 'drop-after'));
}

function setupRowDrag(key, idx, row) {
  row.addEventListener('dragstart', (e) => {
    drag = { key, idx };
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', String(idx));
    row.classList.add('dragging');
  });
  row.addEventListener('dragend', () => {
    drag = null;
    row.draggable = false;
    row.classList.remove('dragging');
    clearDropMarks(row);
  });
  row.addEventListener('dragover', (e) => {
    if (!drag || drag.key !== key) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    const rect = row.getBoundingClientRect();
    const after = e.clientY > rect.top + rect.height / 2;
    clearDropMarks(row);
    row.classList.add(after ? 'drop-after' : 'drop-before');
  });
  row.addEventListener('drop', (e) => {
    if (!drag || drag.key !== key) return;
    e.preventDefault();
    const rect = row.getBoundingClientRect();
    let to = idx + (e.clientY > rect.top + rect.height / 2 ? 1 : 0);
    if (drag.idx < to) to -= 1; // the dragged row leaves its old slot first
    const from = drag.idx;
    clearDropMarks(row);
    if (to !== from) reorderConfigItem(key, from, to);
  });
}

function renderConfigList(key, list) {
  const container = document.getElementById(`config-${key}-list`);
  container.innerHTML = '';
  list.forEach((item, idx) => {
    const row = document.createElement('div');
    row.className = 'config-item';

    // Drag by the grip only, so the color picker and rename box stay usable.
    const grip = document.createElement('span');
    grip.className = 'config-grip';
    grip.innerHTML = GRIP_ICON_SVG;
    grip.title = 'Drag to reorder';
    grip.addEventListener('mousedown', () => { row.draggable = true; });
    grip.addEventListener('mouseup', () => { row.draggable = false; }); // a click without a drag
    row.appendChild(grip);
    setupRowDrag(key, idx, row);

    const color = document.createElement('input');
    color.type = 'color';
    color.className = 'config-color';
    color.value = colorFor(key, item);
    color.title = 'Pick a color';
    color.setAttribute('aria-label', `Color for ${item}`);
    // `change` fires once the picker is closed, so one save per choice.
    color.addEventListener('change', () => setConfigColor(key, item, color.value));
    row.appendChild(color);

    const name = document.createElement('span');
    name.className = 'config-item-name';
    name.textContent = item;
    name.title = 'Double-click to rename';
    row.appendChild(name);

    name.addEventListener('dblclick', () => startRename(key, item, row, name));

    const removeBtn = document.createElement('button');
    removeBtn.className = 'config-remove';
    removeBtn.innerHTML = TRASH_ICON_SVG;
    removeBtn.setAttribute('aria-label', 'Remove');
    removeBtn.disabled = list.length <= 1;
    removeBtn.title = list.length <= 1 ? 'At least one is required' : 'Remove';
    removeBtn.addEventListener('click', () => removeConfigItem(key, idx));
    row.appendChild(removeBtn);

    container.appendChild(row);
  });
}

// Re-reads the whole config (lists and colors) and redraws both lists.
async function reloadConfig() {
  Object.assign(CONFIG, await window.api.config.getAll());
  renderConfigList('taskTypes', CONFIG.taskTypes);
  renderConfigList('priorities', CONFIG.priorities);
  await afterConfigChange();
}

async function applyConfigListChange(key, list) {
  await CONFIG_SETTERS[key](list);
  await reloadConfig();
}

async function setConfigColor(key, name, color) {
  await window.api.config.setColor(key, name, color);
  await reloadConfig();
}

// Swaps the name for a text box. Enter or blur saves, Escape cancels.
function startRename(key, oldName, row, nameEl) {
  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'config-rename-input';
  input.value = oldName;
  input.autocomplete = 'off';
  row.replaceChild(input, nameEl);
  input.focus();
  input.select();

  let done = false;
  const finish = async (save) => {
    if (done) return;
    done = true;
    const next = input.value.trim();
    if (save && next && next !== oldName) {
      const res = await window.api.config.rename(key, oldName, next);
      if (!res.ok) alert(res.error);
    }
    await reloadConfig();
  };
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') finish(true);
    else if (e.key === 'Escape') finish(false);
  });
  input.addEventListener('blur', () => finish(true));
}

function reorderConfigItem(key, fromIdx, toIdx) {
  const list = [...CONFIG[key]];
  const [item] = list.splice(fromIdx, 1);
  list.splice(toIdx, 0, item);
  applyConfigListChange(key, list);
}

function removeConfigItem(key, idx) {
  if (CONFIG[key].length <= 1) return;
  const list = [...CONFIG[key]];
  list.splice(idx, 1);
  applyConfigListChange(key, list);
}

function addConfigItem(key, name) {
  if (CONFIG[key].includes(name)) return;
  applyConfigListChange(key, [...CONFIG[key], name]);
}

async function afterConfigChange() {
  populateSelectSticky(document.getElementById('qa-type'), CONFIG.taskTypes);
  populateSelectSticky(document.getElementById('qa-priority'), CONFIG.priorities);
  await renderTodo();
  if (document.getElementById('tab-tasks').classList.contains('active')) await renderTasks();
  if (document.getElementById('tab-pomodoro').classList.contains('active')) await refreshPomodoroTaskOptions();
}

export function setupConfigForms() {
  document.querySelectorAll('.config-add-form').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const key = form.dataset.config;
      const input = form.querySelector('.config-add-input');
      const value = input.value.trim();
      if (!value) return;
      addConfigItem(key, value);
      input.value = '';
    });
  });
}

export async function loadConfig() {
  Object.assign(CONFIG, await window.api.config.getAll());
  populateSelectSticky(document.getElementById('qa-type'), CONFIG.taskTypes);
  populateSelectSticky(document.getElementById('qa-priority'), CONFIG.priorities);
  renderConfigList('taskTypes', CONFIG.taskTypes);
  renderConfigList('priorities', CONFIG.priorities);
}
