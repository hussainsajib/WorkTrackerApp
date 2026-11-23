const PAUSE_SVG = '<svg viewBox="0 0 16 16"><rect x="3" y="2" width="4" height="12" rx="1"/><rect x="9" y="2" width="4" height="12" rx="1"/></svg>';
const PLAY_SVG = '<svg viewBox="0 0 16 16"><path d="M4 2.5v11l9-5.5z"/></svg>';
const OPEN_SVG = '<svg viewBox="0 0 16 16"><path d="M9 2h5v5h-1.5V4.6L7.8 9.3 6.7 8.2l4.7-4.7H9zM3 4h3v1.5H4.5v6h6V10H12v3H3z"/></svg>';

const pill = document.getElementById('pill');
const label = document.getElementById('label');
const time = document.getElementById('time');
const toggle = document.getElementById('toggle');
const open = document.getElementById('open');

open.innerHTML = OPEN_SVG;

// state: { mode, label, time, running, paused } pushed from the main window
// via main.js. This page holds no timer logic of its own.
window.widgetApi.onState((s) => {
  pill.dataset.mode = s.mode;
  pill.dataset.paused = String(!!s.paused);
  label.textContent = s.label;
  time.textContent = s.time;
  // Only touch the button when the state flips: state arrives every second.
  if (toggle.dataset.running !== String(s.running)) {
    toggle.dataset.running = String(s.running);
    toggle.innerHTML = s.running ? PAUSE_SVG : PLAY_SVG;
    const text = s.running ? 'Pause' : 'Resume';
    toggle.title = text;
    toggle.setAttribute('aria-label', text);
  }
});

toggle.addEventListener('click', () => window.widgetApi.toggle());
open.addEventListener('click', () => window.widgetApi.open());

// Manual drag: main moves the window by the pointer's screen-space delta.
// Pointer capture keeps move events coming even when the cursor outruns the pill.
let drag = null;
pill.addEventListener('pointerdown', (e) => {
  if (e.button !== 0 || e.target.closest('.btn')) return;
  drag = { x: e.screenX, y: e.screenY, id: e.pointerId };
  pill.setPointerCapture(e.pointerId);
  window.widgetApi.dragStart();
});
pill.addEventListener('pointermove', (e) => {
  if (!drag || e.pointerId !== drag.id) return;
  window.widgetApi.dragMove(e.screenX - drag.x, e.screenY - drag.y);
});
function endDrag(e) {
  if (!drag || e.pointerId !== drag.id) return;
  drag = null;
  window.widgetApi.dragEnd();
}
pill.addEventListener('pointerup', endDrag);
pill.addEventListener('pointercancel', endDrag);
pill.addEventListener('lostpointercapture', endDrag);
