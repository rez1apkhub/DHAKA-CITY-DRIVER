// Unified keyboard + touch input. Touch buttons are any element with data-ctl="left|right|gas|brake|rev|horn|turbo".
export const input = { left: 0, right: 0, gas: 0, brake: 0, rev: 0, horn: 0, turbo: 0 };
const KEYS = {
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  ArrowUp: 'gas', KeyW: 'gas', ArrowDown: 'rev', KeyS: 'rev', KeyC: 'cam', ShiftLeft: 'turbo', ShiftRight: 'turbo', Space: 'brake', KeyH: 'horn',
};
let bound = false;
export function bindKeyboard(onPause) {
  if (bound) return; bound = true;
  addEventListener('keydown', (e) => {
    if (e.code === 'Escape' || e.code === 'KeyP') { onPause && onPause(); return; }
    const k = KEYS[e.code]; if (k === 'cam') { document.getElementById('h-cam') && document.getElementById('h-cam').click(); return; } if (k) { input[k] = 1; if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault(); }
  });
  addEventListener('keyup', (e) => { const k = KEYS[e.code]; if (k && k !== 'cam') input[k] = 0; });
  addEventListener('blur', releaseAll);
}
export function releaseAll() { for (const k in input) input[k] = 0; document.querySelectorAll('[data-ctl].on').forEach((b) => b.classList.remove('on')); }
/** Attach pointer handlers to every [data-ctl] button inside root. */
export function bindTouch(root) {
  root.querySelectorAll('[data-ctl]').forEach((btn) => {
    const k = btn.dataset.ctl;
    const down = (e) => { e.preventDefault(); input[k] = 1; btn.classList.add('on'); try { btn.setPointerCapture(e.pointerId); } catch (_) {} };
    const up = (e) => { e.preventDefault(); input[k] = 0; btn.classList.remove('on'); };
    btn.addEventListener('pointerdown', down);
    btn.addEventListener('pointerup', up);
    btn.addEventListener('pointercancel', up);
    btn.addEventListener('lostpointercapture', up);
    btn.addEventListener('contextmenu', (e) => e.preventDefault());
  });
}
