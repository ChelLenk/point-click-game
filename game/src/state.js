// The game's memory: one state object, flags for everything the story
// remembers, and the small helpers that read and change it. Nothing here
// draws or listens; it only holds what happened.

import { DIALOGUE_SECONDS, GROUND_Y } from './config.js';

/** The three places Wren can stand. */
export const SCENE_CLIFF = 'cliff';
export const SCENE_COTTAGE = 'cottage';
export const SCENE_LAMP = 'lamp';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_ENDING = 'ending';

/** A fresh game: Wren on the cliff path at dusk, the lamp still dark. */
export function createState() {
  return {
    screen: SCREEN_TITLE,
    scene: SCENE_CLIFF,
    time: 0,
    wren: {
      x: 300,
      y: GROUND_Y,
      targetX: 300,
      walking: false,
      facing: 1,
      walkPhase: 0,
    },
    // What the story remembers: Maren's memory, the key, the lamp.
    flags: {
      metMaren: false,
      keyTaken: false,
      oilTaken: false,
      matchesTaken: false,
      doorUnlocked: false,
      lampFilled: false,
      lampLit: false,
      rugChecked: false,
      signRead: false,
    },
    inventory: [],
    selectedItem: null,
    dialogue: null,
    objective: 'Light the great lamp before dawn.',
    muted: false,
    /** An action queued to run once Wren has walked to its hotspot. */
    pendingAction: null,
    /** The lamp's first light: set when the match catches, for the ending glow. */
    litAt: 0,
  };
}

/** The objective line, worked out from what the story remembers. */
export function computeObjective(state) {
  const f = state.flags;
  if (f.lampLit) return 'The light sweeps the bay one last time.';
  if (f.doorUnlocked) return 'Fill the lamp with oil, then strike a match.';
  if (f.keyTaken) return 'Unlock the lamp-room door with the brass key.';
  return 'Find the brass key in the keeper’s cottage.';
}

export function hasItem(state, itemId) {
  return state.inventory.includes(itemId);
}

export function addItem(state, itemId) {
  if (!hasItem(state, itemId)) state.inventory.push(itemId);
}

/** Show a line in the dialogue bar: speaker, text, and when it fades. */
export function say(state, speaker, text) {
  state.dialogue = { speaker, text, until: state.time + DIALOGUE_SECONDS };
}

/** Clear a dialogue line whose time is up. */
export function updateDialogue(state) {
  if (state.dialogue && state.time > state.dialogue.until) state.dialogue = null;
}
