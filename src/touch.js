// Touch controls: a joystick on the left half, a look-drag on the right half, and a row of buttons.
//
// The keyboard game (WASD, the mouse) means nothing on a phone, so the touch layer feeds the
// same two places the keyboard does: the movement axes (player.touch) and the view
// (player.look). Buttons either hold a key down (the flight up and down keys) or press one
// (the same presses the keyboard makes, via the action map main.js hands over).

export const TOUCH = (navigator.maxTouchPoints || 0) > 0
  && (matchMedia('(pointer: coarse)').matches || matchMedia('(max-width: 900px)').matches);

const RADIUS = 58;  // how far the knob travels, in pixels
const DEAD = 0.12;  // how far it has to travel before the city moves at all
const GAIN = 1.35;  // a finger is coarser than a mouse: look a little faster

export function setupTouch({ canvas, root, player, actions }) {
  if (!TOUCH) return null;
  document.body.classList.add('touch');
  root.hidden = false;

  const stick = root.querySelector('#stick');
  const knob = root.querySelector('#knob');
  let stickId = null, originX = 0, originY = 0;
  let lookId = null, lastX = 0, lastY = 0;

  const moveStick = (x, y) => {
    const dx = x - originX, dy = y - originY;
    const len = Math.hypot(dx, dy);
    const k = len > RADIUS ? RADIUS / len : 1;
    const kx = dx * k, ky = dy * k;
    knob.style.transform = `translate(${kx}px, ${ky}px)`;
    let f = -ky / RADIUS, r = kx / RADIUS;
    if (Math.abs(f) < DEAD) f = 0;
    if (Math.abs(r) < DEAD) r = 0;
    player.touch.f = f;
    player.touch.r = r;
  };

  const releaseStick = () => {
    stickId = null;
    knob.style.transform = '';
    stick.classList.remove('on');
    player.touch.f = 0;
    player.touch.r = 0;
  };

  canvas.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse') return;  // the mouse has its own path
    if (e.target.closest('#pad')) return;  // a button handles itself
    e.preventDefault();
    canvas.setPointerCapture?.(e.pointerId);
    if (stickId === null && e.clientX < window.innerWidth * 0.45) {
      stickId = e.pointerId;
      originX = e.clientX;
      originY = e.clientY;
      stick.style.left = `${originX}px`;
      stick.style.top = `${originY}px`;
      stick.classList.add('on');
      moveStick(originX, originY);
    } else if (lookId === null) {
      lookId = e.pointerId;
      lastX = e.clientX;
      lastY = e.clientY;
    }
  }, { passive: false });

  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse') return;
    if (e.pointerId === stickId) {
      e.preventDefault();
      moveStick(e.clientX, e.clientY);
    } else if (e.pointerId === lookId) {
      e.preventDefault();
      player.look((e.clientX - lastX) * GAIN, (e.clientY - lastY) * GAIN);
      lastX = e.clientX;
      lastY = e.clientY;
    }
  }, { passive: false });

  const release = (e) => {
    if (e.pointerId === stickId) releaseStick();
    else if (e.pointerId === lookId) lookId = null;
  };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);

  // the buttons: hold a key down, or press one
  for (const b of root.querySelectorAll('[data-touch]')) {
    const spec = actions[b.dataset.touch] || {};
    const down = (e) => {
      e.preventDefault();
      e.stopPropagation();
      b.classList.add('on');
      if (spec.hold) player.keys.add(spec.hold);
      if (spec.tap) spec.tap();
    };
    const up = (e) => {
      e.preventDefault();
      e.stopPropagation();
      b.classList.remove('on');
      if (spec.hold) player.keys.delete(spec.hold);
    };
    b.addEventListener('pointerdown', down);
    b.addEventListener('pointerup', up);
    b.addEventListener('pointercancel', up);
    b.addEventListener('pointerleave', up);
    b.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  // the phone's own gestures must not scroll the page or zoom it
  document.addEventListener('gesturestart', (e) => e.preventDefault());
  document.addEventListener('touchmove', (e) => {
    if (!e.target.closest('#search')) e.preventDefault();  // the search list may scroll
  }, { passive: false });

  return { releaseStick };
}
