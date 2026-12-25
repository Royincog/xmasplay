/* eslint no-use-before-define: ["error", { "functions": false }] */
import { createState, ornaments } from '../../scripts/christmas-tree-state.js';

function element(tag, className, text) {
  const node = document.createElement(tag);
  node.className = className;
  if (text) node.textContent = text;
  return node;
}
function button(text, action, className = '') {
  const node = element('button', className, text);
  node.type = 'button';
  node.addEventListener('click', action);
  return node;
}
function playWelcomeBells(block) {
  const bells = new Audio('/blocks/christmas-tree/sleigh-bells.mp3');
  const interactions = new AbortController();

  async function playOnce(event) {
    if (event) interactions.abort();
    try {
      await bells.play();
    } catch (error) {
      // Retry blocked autoplay once, during the first player interaction.
      if (event || error.name !== 'NotAllowedError') return;
      const { signal } = interactions;
      block.addEventListener('click', playOnce, { signal });
      block.addEventListener('keydown', playOnce, { signal });
    }
  }

  playOnce();
  return () => {
    interactions.abort();
    bells.pause();
  };
}

export default async function decorate(block) {
  const heading = block.querySelector('h1,h2,h3')?.cloneNode(true)
    || element('h2', '', 'Make a little Christmas magic.');
  if (heading.textContent.trim() === 'Merry Christmas') {
    heading.replaceChildren(element('span', 'atelier-merry', 'Merry'), element('span', 'atelier-christmas', 'Christmas'));
  }
  const copy = block.querySelector('p')?.textContent || 'Choose a decoration, then tap a branch. A little sparkle, a little you.';
  const fallback = block.querySelector('picture,img')?.cloneNode(true);
  const state = createState();
  let selected = 'cherry';
  let finished = false;
  let scene;
  let ready = false;
  let disposed = false;
  let generation = 0;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let spinning = !motion.matches;
  const intro = element('div', 'atelier-intro');
  intro.append(element('p', 'atelier-eyebrow', 'CHRISTMAS ATELIER · MADE BY YOU'), heading, element('p', 'atelier-copy', copy));
  const tray = element('div', 'atelier-tray');
  tray.setAttribute('role', 'group');
  tray.setAttribute('aria-label', 'Decorations');
  tray.append(element('h3', '', 'A box of little wonders'), element('p', '', 'Pick one. Find its happy place.'));
  const choices = element('div', 'atelier-choices');
  const stage = element('div', 'atelier-stage');
  stage.setAttribute('aria-label', 'Your Christmas tree');
  const status = element('p', 'atelier-status', 'Unpacking your Christmas tree…');
  status.setAttribute('role', 'status');
  const live = element('p', 'atelier-live');
  live.setAttribute('aria-live', 'polite');
  const snowfall = element('div', 'atelier-snowfall');
  snowfall.setAttribute('aria-hidden', 'true');
  if (!motion.matches && document.body.classList.contains('christmas-game')) {
    const flakes = ['·', '✧', '❄', '✦', '·', '✧'];
    Array.from({ length: 24 }).forEach((_, index) => {
      const flake = element('span', 'atelier-snowflake', flakes[index % flakes.length]);
      flake.style.setProperty('--snow-x', `${(index * 47 + 6) % 100}%`);
      flake.style.setProperty('--snow-delay', `${-((index * 1.73) % 19)}s`);
      flake.style.setProperty('--snow-duration', `${15 + ((index * 7) % 13)}s`);
      flake.style.setProperty('--snow-size', `${9 + ((index * 5) % 10)}px`);
      flake.style.setProperty('--snow-drift', `${(index % 2 ? 1 : -1) * (18 + ((index * 11) % 42))}px`);
      flake.style.setProperty('--snow-opacity', `${0.38 + ((index * 13) % 34) / 100}`);
      snowfall.append(flake);
    });
  }
  const slotButtons = [];
  const rotateLeft = button('↶', () => { pauseSpin(); scene?.rotate(-Math.PI / 4); });
  const rotateRight = button('↷', () => { pauseSpin(); scene?.rotate(Math.PI / 4); });
  rotateLeft.setAttribute('aria-label', 'Rotate tree left');
  rotateRight.setAttribute('aria-label', 'Rotate tree right');
  const rotation = element('div', 'atelier-rotation');
  const spin = button(spinning ? 'Pause rotation' : 'Auto rotate', () => {
    spinning = !spinning;
    scene?.spin(spinning);
    syncSpin();
  }, 'atelier-spin');
  function syncSpin() {
    spin.textContent = spinning ? 'Pause rotation' : 'Auto rotate';
    spin.setAttribute('aria-pressed', String(spinning));
    spin.disabled = motion.matches;
    block.classList.toggle('is-spinning', spinning);
  }
  function pauseSpin() {
    spinning = false;
    scene?.spin(false);
    syncSpin();
  }
  const onMotion = () => { if (motion.matches) pauseSpin(); syncSpin(); };
  motion.addEventListener('change', onMotion);
  rotation.append(rotateLeft, spin, rotateRight);
  syncSpin();
  const celebration = element('div', 'atelier-celebration');
  celebration.hidden = true;
  const celebrationTitle = element('h3', '', 'You made Christmas magic.');
  celebrationTitle.tabIndex = -1;
  celebration.append(element('span', 'atelier-sparkle', '✧'), celebrationTitle, element('p', '', 'Perfectly festive. Entirely yours.'));
  const finish = button('Celebrate my tree  ✧', () => {
    finished = true;
    spinning = !motion.matches;
    scene?.spin(spinning);
    syncSpin();
    celebration.hidden = false;
    block.classList.add('is-celebrating');
    sync();
    celebrationTitle.focus();
  }, 'atelier-finish');
  const undo = button('Undo', () => { state.undo(); sync(); live.textContent = 'Last change undone.'; });
  const dialog = element('dialog', 'atelier-dialog');
  const reset = button('Start over', () => {
    if (state.slots.some(Boolean)) dialog.showModal();
  });
  dialog.append(element('h3', '', 'A fresh little beginning?'), element('p', '', 'This will remove all your decorations.'));
  dialog.append(button('Keep my tree', () => dialog.close()), button('Clear my tree', () => { clear(); dialog.close(); }));
  function clear() {
    pauseSpin();
    state.reset();
    finished = false;
    celebration.hidden = true;
    block.classList.remove('is-celebrating');
    sync();
    live.textContent = 'A fresh tree, ready for you.';
    choices.querySelector('button').focus();
  }
  celebration.append(button('Keep decorating', () => {
    pauseSpin();
    finished = false;
    celebration.hidden = true;
    block.classList.remove('is-celebrating');
    sync();
    finish.focus();
  }), button('Start a new tree', clear));
  const choiceButtons = ornaments.map(([id, label, glyph]) => {
    const choice = button('', () => { selected = id; pauseSpin(); sync(); live.textContent = `${label} selected. Choose a branch slot.`; }, `atelier-choice ${id}`);
    const icon = element('span', 'atelier-icon', id === 'star' ? glyph : '');
    icon.setAttribute('aria-hidden', 'true');
    choice.append(icon, element('span', '', label));
    choices.append(choice);
    return choice;
  });
  const remove = button('Remove', () => { selected = null; pauseSpin(); sync(); live.textContent = 'Choose a decoration to remove.'; });
  const actions = element('div', 'atelier-actions');
  actions.append(remove, undo, reset);
  tray.append(choices, actions);
  // On phones adjacent tap targets can overlap. Pick the closest branch marker
  // under the finger, while keyboard activation always uses the focused button.
  function tappedSlot(event, index) {
    if (!event.detail || !window.matchMedia('(width < 600px)').matches) return index;
    const { clientX, clientY } = event;
    let nearest = index;
    let distance = Infinity;
    document.elementsFromPoint(clientX, clientY).forEach((target) => {
      const i = slotButtons.indexOf(target);
      if (i < 0 || target.disabled) return;
      const rect = target.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const d = Math.hypot(clientX - centerX, clientY - centerY);
      if (d < distance) {
        distance = d;
        nearest = i;
      }
    });
    return nearest;
  }
  Array.from({ length: 25 }).forEach((_, index) => {
    const slot = button('', (event) => {
      pauseSpin();
      if (state.place(tappedSlot(event, index), selected)) {
        sync();
        live.textContent = selected ? `${ornaments.find(([id]) => id === selected)[1]} placed.` : 'Decoration removed.';
      }
    }, 'atelier-slot');
    slot.addEventListener('focus', pauseSpin);
    slot.hidden = true;
    slotButtons.push(slot);
    stage.append(slot);
  });
  function sync() {
    choiceButtons.forEach((choice, i) => {
      choice.setAttribute('aria-pressed', String(ornaments[i][0] === selected));
      choice.disabled = !ready || finished;
    });
    remove.setAttribute('aria-pressed', String(selected === null));
    remove.disabled = !ready || finished;
    undo.disabled = !ready || !state.canUndo || finished;
    reset.disabled = !ready || !state.slots.some(Boolean) || finished;
    finish.disabled = !ready || !state.slots.some(Boolean) || finished;
    rotation.hidden = !ready;
    slotButtons.forEach((slot, i) => {
      const name = state.slots[i] ? ornaments.find(([id]) => id === state.slots[i])[1] : 'empty';
      slot.setAttribute('aria-label', `${i === 24 ? 'Topper' : `Tier ${Math.floor(i / 6) + 1}, position ${(i % 6) + 1}`}: ${name}`);
      slot.classList.toggle('is-filled', Boolean(state.slots[i]));
      slot.disabled = finished || !ready || (selected !== null && ((i === 24) !== (selected === 'star'))) || (selected === null && !state.slots[i]);
    });
    scene?.update(state.slots);
  }
  const retry = button('Try again', () => initialize());
  retry.hidden = true;
  const sceneArea = element('div', 'atelier-scene-area');
  sceneArea.append(stage, status, retry, rotation, finish, celebration);
  block.replaceChildren(intro, tray, sceneArea, live, dialog, snowfall);
  if (fallback) { fallback.hidden = true; stage.append(fallback); }
  function unavailable() {
    ready = false;
    status.textContent = 'Your 3D tree could not open. Please try again in a WebGL-enabled browser.';
    status.hidden = false;
    retry.hidden = false;
    if (fallback) fallback.hidden = false;
    slotButtons.forEach((slot) => { slot.hidden = true; });
    const previous = scene;
    scene = null;
    previous?.dispose();
    sync();
  }
  async function initialize() {
    generation += 1;
    const attempt = generation;
    retry.hidden = true;
    status.hidden = false;
    status.textContent = 'Unpacking your Christmas tree…';
    try {
      const { default: createScene } = await import('../../scripts/christmas-tree-scene.js');
      if (disposed || attempt !== generation) return;
      scene = createScene(stage, (points) => points.forEach((point, i) => {
        const slot = slotButtons[i];
        slot.hidden = !point.visible || finished || !ready;
        if (slot.hidden && document.activeElement === slot) rotateRight.focus();
        slot.style.left = `${point.x}px`;
        slot.style.top = `${point.y}px`;
      }), unavailable);
      ready = true;
      scene.spin(spinning);
      status.hidden = true;
      if (fallback) fallback.hidden = true;
      sync();
    } catch { unavailable(); }
  }
  let start;
  stage.addEventListener('pointerdown', (event) => {
    if (event.target.closest('button') || !ready) return;
    pauseSpin();
    start = { x: event.clientX, y: event.clientY, id: event.pointerId };
  });
  stage.addEventListener('pointermove', (event) => {
    if (!start || start.id !== event.pointerId) return;
    const dx = event.clientX - start.x;
    if (Math.abs(event.clientY - start.y) > Math.abs(dx) && Math.abs(dx) < 10) {
      start = null;
      return;
    }
    if (Math.abs(dx) > 8) {
      stage.setPointerCapture(event.pointerId);
      scene?.rotate(dx * 0.008);
      start.x = event.clientX;
    }
  });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((type) => stage.addEventListener(type, () => { start = null; }));
  const stopBells = document.body.classList.contains('christmas-game') && playWelcomeBells(block);
  const observer = new MutationObserver(() => {
    if (!block.isConnected) {
      disposed = true;
      if (stopBells) stopBells();
      motion.removeEventListener('change', onMotion);
      scene?.dispose();
      observer.disconnect();
    }
  });
  observer.observe(document.body, { childList: true, subtree: true });
  sync();
  await initialize();
}
