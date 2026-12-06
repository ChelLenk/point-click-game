// Boot and the one loop: clicks are read every frame, Wren walks in
// fixed 1/60 s steps, and the renderer paints what is there. A click on a
// hotspot walks Wren to it first, then the use happens — walking and
// using answer at once, never one without the other.
//
// ?shot=start|explore|puzzle|ending stages that scene instead of running
// the loop, paints it twice and sets window.__shotReady for a screenshot.
// ?autotest=1 plays the whole game through the real click handlers and
// leaves window.__testResult with the outcome.
import { DIALOGUE, INVENTORY, STEP, VIEW, WALK_SPEED } from './config.js';
import { SCREEN_ENDING, SCREEN_PLAY, SCREEN_TITLE, createState, say, updateDialogue } from './state.js';
import { createAudio } from './audio.js';
import { createInput, MUTE_BUTTON, RESTART_BUTTON } from './input.js';
import { createRenderer } from './render.js';
import { hotspotAt } from './scenes.js';
import { activateHotspot, maybeEndGame, useItemOn } from './puzzles.js';
import { inventorySlots } from './inventory.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall is dropped, not replayed. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const autotest = params.get('autotest') === '1';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const state = createState();
const audio = createAudio();
const renderer = createRenderer(canvas);
const input = createInput(canvas, renderer.toStage);

function announce(message) {
  status.textContent = message;
}

/** Point inside a rectangle, in stage coordinates. */
function inside(point, rect) {
  return point.x >= rect.x && point.x <= rect.x + rect.width && point.y >= rect.y && point.y <= rect.y + rect.height;
}

/** Send Wren walking toward x, and queue `action` for when she arrives. */
function walkTo(x, action) {
  const wren = state.wren;
  wren.targetX = Math.max(40, Math.min(VIEW.width - 40, x));
  wren.facing = wren.targetX >= wren.x ? 1 : -1;
  wren.walking = true;
  state.pendingAction = action;
}

/** Walk Wren one step; when she arrives, run the queued action. */
function stepWalk(dt) {
  const wren = state.wren;
  if (!wren.walking) return;
  const dx = wren.targetX - wren.x;
  const move = WALK_SPEED * dt;
  if (Math.abs(dx) <= move) {
    wren.x = wren.targetX;
    wren.walking = false;
    const action = state.pendingAction;
    state.pendingAction = null;
    if (action) action();
  } else {
    wren.x += Math.sign(dx) * move;
    wren.walkPhase += dt * 9;
  }
}

function startGame() {
  const fresh = createState();
  fresh.muted = state.muted;
  Object.assign(state, fresh);
  state.screen = SCREEN_PLAY;
  audio.unlock();
  say(state, 'Wren', 'The last night of the light. Find the brass key — Maren keeps it in the cottage.');
  announce('Playing The Last Light of Marrow Bay.');
}

function restartGame() {
  startGame();
}

/** One click, in stage coordinates, answered the way the game answers. */
function handleClick(point) {
  audio.unlock();
  if (state.screen === SCREEN_TITLE) {
    audio.click();
    startGame();
    return;
  }
  if (state.screen === SCREEN_ENDING) {
    if (inside(point, RESTART_BUTTON)) {
      audio.click();
      restartGame();
    }
    return;
  }

  // The mute button, top right.
  if (inside(point, MUTE_BUTTON)) {
    state.muted = !state.muted;
    audio.setMuted(state.muted);
    audio.click();
    return;
  }

  // The satchel: pick an object up into Wren's hand, or put it back.
  const slots = inventorySlots(state);
  for (const slot of slots) {
    if (inside(point, slot)) {
      audio.click();
      state.selectedItem = state.selectedItem === slot.id ? null : slot.id;
      return;
    }
  }

  // A hotspot answers first, even where the dialogue bar overlaps it:
  // walk to it, then use it — with the held object, or bare-handed.
  const hotspot = hotspotAt(state, point.x, point.y);
  if (hotspot) {
    const item = state.selectedItem;
    audio.click();
    if (item) {
      state.selectedItem = null;
      walkTo(hotspot.approachX, () => useItemOn(state, item, hotspot.id, audio));
    } else {
      walkTo(hotspot.approachX, () => activateHotspot(state, hotspot.id, audio));
    }
    return;
  }

  // The dialogue bar dismisses its line when clicked.
  if (state.dialogue && inside(point, { x: DIALOGUE.x, y: DIALOGUE.y, width: DIALOGUE.width, height: DIALOGUE.height })) {
    state.dialogue = null;
    return;
  }

  // Bare ground: just walk there.
  if (point.y < INVENTORY.y && point.y > 40) {
    state.dialogue = null;
    walkTo(point.x, null);
  }
}

function handleHover() {
  const mouse = input.mouse();
  if (state.screen !== SCREEN_PLAY || mouse.x < 0) return null;
  return hotspotAt(state, mouse.x, mouse.y);
}

function step(dt) {
  state.time += dt;
  updateDialogue(state);
  stepWalk(dt);
  maybeEndGame(state);
}

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min((now - last) / 1000, MAX_FRAME);
  last = now;
  for (const click of input.takeClicks()) handleClick(click);
  step(dt);
  const mouse = input.mouse();
  const hover = handleHover();
  canvas.style.cursor = hover ? 'pointer' : 'default';
  renderer.draw(state, state.screen, hover, mouse);
}

let last = performance.now();

function runShot(name) {
  const screen = stageShot(name, state);
  let painted = 0;
  function paint() {
    renderer.draw(state, screen, null, { x: -1, y: -1 });
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

/**
 * The end-to-end check: play the whole game through handleClick, the
 * same entry point a real player's clicks use, walking instantly between
 * stops by stepping the simulation until each action has run.
 */
function runAutotest() {
  const log = [];
  const errors = [];
  window.addEventListener('error', (event) => errors.push(String(event.message)));

  function clickAt(x, y) {
    handleClick({ x, y });
  }

  /** Step the simulation until Wren has stopped walking and her action ran. */
  function settle() {
    for (let i = 0; i < 60 * 30 && (state.wren.walking || state.pendingAction); i += 1) step(STEP);
  }

  try {
    // Title -> the cliff path.
    clickAt(VIEW.width / 2, VIEW.height / 2);
    log.push(`screen=${state.screen} scene=${state.scene}`);
    // Into the cottage.
    clickAt(133, 470);
    settle();
    log.push(`scene=${state.scene}`);
    // The brass key on the coat hook.
    clickAt(1096, 280);
    settle();
    log.push(`key=${state.flags.keyTaken} inventory=${state.inventory.join(',')}`);
    // The oil can on the shelf.
    clickAt(250, 270);
    settle();
    log.push(`oil=${state.flags.oilTaken}`);
    // The matches on the mantel.
    clickAt(440, 270);
    settle();
    log.push(`matches=${state.flags.matchesTaken}`);
    // Talk to Maren, who remembers the key.
    clickAt(720, 450);
    settle();
    log.push(`metMaren=${state.flags.metMaren} dialogue=${state.dialogue ? state.dialogue.speaker : 'none'}`);
    // Back out to the cliff.
    clickAt(1195, 440);
    settle();
    log.push(`scene=${state.scene}`);
    // Unlock the lamp-room door with the key.
    state.selectedItem = 'key';
    clickAt(1010, 550);
    settle();
    log.push(`doorUnlocked=${state.flags.doorUnlocked}`);
    // Up into the lamp room.
    clickAt(1010, 550);
    settle();
    log.push(`scene=${state.scene}`);
    // Fill the lamp with oil.
    state.selectedItem = 'oil';
    clickAt(640, 300);
    settle();
    log.push(`lampFilled=${state.flags.lampFilled}`);
    // Strike the match.
    state.selectedItem = 'matches';
    clickAt(640, 300);
    settle();
    log.push(`lampLit=${state.flags.lampLit}`);
    // Wait out the ending beat.
    for (let i = 0; i < 60 * 4; i += 1) step(STEP);
    log.push(`screen=${state.screen}`);
    // Restart from the ending.
    clickAt(VIEW.width / 2, 662);
    log.push(`afterRestart screen=${state.screen} scene=${state.scene} lampLit=${state.flags.lampLit}`);
  } catch (err) {
    errors.push(`autotest threw: ${err.message}`);
  }
  window.__testResult = {
    passed: state.screen === SCREEN_PLAY && state.scene === 'cliff' && !state.flags.lampLit && errors.length === 0,
    log,
    errors,
  };
  // Also put the result in the page text, so --dump-dom can read it.
  document.getElementById('status').textContent = `TEST ${JSON.stringify(window.__testResult)}`;
  // Paint the final state once, so a screenshot shows where it ended.
  renderer.draw(state, state.screen, null, { x: -1, y: -1 });
  window.__shotReady = true;
}

if (shot) {
  runShot(shot);
} else if (autotest) {
  runAutotest();
} else {
  announce('The Last Light of Marrow Bay. Click to begin.');
  requestAnimationFrame(frame);
}
