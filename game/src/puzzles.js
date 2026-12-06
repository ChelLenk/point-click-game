// The puzzles, solved from the story rather than by trying everything
// on everything: the right object on the right hotspot moves the night
// forward, and a wrong one gets a sensible answer, never silence.

import { addItem, computeObjective, hasItem, say } from './state.js';
import { SCENE_CLIFF, SCENE_COTTAGE, SCENE_LAMP, SCREEN_ENDING } from './state.js';
import { talkToMaren } from './dialogue.js';

/** A wrong use still answers: each item has something to say here. */
const WRONG_USE = {
  key: {
    lamp: 'The lamp has no keyhole — only a filler cap and a wick.',
    maren: 'Maren already has her key, child. This one is yours to use.',
    default: 'The brass key fits no lock here.',
  },
  oil: {
    maren: 'Maren sniffs. “Save the oil for the lamp, child.”',
    lighthouseDoor: 'Oil on the hinges? The door is locked, not stuck.',
    default: 'The oil belongs in the lamp, nowhere else.',
  },
  matches: {
    lighthouseDoor: 'The door is iron and old wood. It will not burn — and Maren would skin me.',
    maren: 'Maren holds up a hand. “Not in the cottage, Wren. The lamp, and only the lamp.”',
    default: 'Best not to strike a match here.',
  },
};

function wrongUse(state, itemId, hotspotId) {
  const lines = WRONG_USE[itemId] || {};
  say(state, 'Wren', lines[hotspotId] || lines.default || 'That will not help here.');
}

/**
 * Use the selected item on a hotspot. Returns true when the use did
 * something that changed the story.
 */
export function useItemOn(state, itemId, hotspotId, audio) {
  const f = state.flags;
  if (hotspotId === 'lighthouseDoor') {
    if (itemId === 'key' && !f.doorUnlocked) {
      f.doorUnlocked = true;
      audio.door();
      say(state, 'Wren', 'The key turns with a rusted groan. The lamp-room door stands open.');
      state.objective = computeObjective(state);
      return true;
    }
    wrongUse(state, itemId, hotspotId);
    audio.wrong();
    return false;
  }
  if (hotspotId === 'lamp') {
    if (itemId === 'oil' && !f.lampFilled) {
      f.lampFilled = true;
      audio.pickup();
      say(state, 'Wren', 'You pour the oil in, slow and steady. The wick drinks it up.');
      state.objective = computeObjective(state);
      return true;
    }
    if (itemId === 'oil' && f.lampFilled) {
      say(state, 'Wren', 'The lamp is full already. It only needs the match now.');
      return false;
    }
    if (itemId === 'matches' && !f.lampFilled) {
      say(state, 'Wren', 'The wick is dry as bone — it needs oil first, or the match will only smoke.');
      audio.wrong();
      return false;
    }
    if (itemId === 'matches' && f.lampFilled && !f.lampLit) {
      f.lampLit = true;
      f.lampFilled = true;
      state.litAt = state.time;
      audio.matchStrike();
      audio.lampLit();
      state.objective = computeObjective(state);
      return true;
    }
    wrongUse(state, itemId, hotspotId);
    audio.wrong();
    return false;
  }
  wrongUse(state, itemId, hotspotId);
  audio.wrong();
  return false;
}

/**
 * Walk up to a hotspot and use it with bare hands: talk, take, look, or
 * walk through a door. Returns true when the hotspot did something.
 */
export function activateHotspot(state, hotspotId, audio) {
  const f = state.flags;
  switch (hotspotId) {
    case 'cottageDoor':
      state.scene = SCENE_COTTAGE;
      state.wren.x = 1150;
      state.wren.targetX = 1150;
      audio.door();
      if (!f.metMaren) {
        say(state, 'Maren', '“Wren! Come in out of the wind, child. Tonight is the night — the last night of the light.”');
        f.metMaren = true;
      }
      return true;
    case 'door':
      state.scene = SCENE_CLIFF;
      state.wren.x = 180;
      state.wren.targetX = 180;
      audio.door();
      return true;
    case 'lighthouseDoor':
      if (!f.doorUnlocked) {
        say(state, 'Wren', 'Locked fast. The brass key must be somewhere in the cottage.');
        audio.wrong();
        return false;
      }
      state.scene = SCENE_LAMP;
      state.wren.x = 1080;
      state.wren.targetX = 1080;
      audio.door();
      if (!f.lampFilled) say(state, 'Wren', 'The great lamp, dark for thirty years. It needs oil — and a match to wake it.');
      return true;
    case 'stairsDoor':
      state.scene = SCENE_CLIFF;
      state.wren.x = 1000;
      state.wren.targetX = 1000;
      audio.door();
      return true;
    case 'maren':
      talkToMaren(state);
      audio.click();
      return true;
    case 'coatHook':
      if (!f.keyTaken) {
        f.keyTaken = true;
        addItem(state, 'key');
        audio.pickup();
        say(state, 'Wren', 'A brass key, warm from the fire. It fits the lamp-room door, surely.');
        state.objective = computeObjective(state);
        return true;
      }
      say(state, 'Wren', 'Only the old coat now, smelling of rain and pipe smoke.');
      return false;
    case 'shelf':
      if (!f.oilTaken) {
        f.oilTaken = true;
        addItem(state, 'oil');
        audio.pickup();
        say(state, 'Wren', 'The oil can — full, and heavy with the smell of lamp oil.');
        return true;
      }
      say(state, 'Wren', 'Jars of wicks and spare glass, and nothing else I need.');
      return false;
    case 'mantel':
      if (!f.matchesTaken) {
        f.matchesTaken = true;
        addItem(state, 'matches');
        audio.pickup();
        say(state, 'Wren', 'A box of matches from the mantel. Dry, thank the light.');
        return true;
      }
      say(state, 'Wren', 'The candle burns low. Maren keeps the matches here, always.');
      return false;
    case 'rug':
      if (!f.rugChecked) {
        f.rugChecked = true;
        say(state, 'Wren', 'Under the rug — a child’s drawing of the lighthouse, in a careful hand. Mine, from years ago.');
      } else {
        say(state, 'Wren', 'Only dust under the rug now, and my old drawing of the lighthouse.');
      }
      return true;
    case 'signpost':
      f.signRead = true;
      say(state, 'Wren', '“MARROW BAY — the last light goes out at dawn.” Not tonight. Not if I can help it.');
      return true;
    case 'gulls':
      say(state, 'Wren', 'The gulls cry over the bay, waiting for the boats to come home.');
      return true;
    case 'greatLamp':
      say(state, 'Wren', 'The great lamp, dark above the bay. One more night, and it is mine to wake.');
      return true;
    case 'lamp':
      if (f.lampLit) {
        say(state, 'Wren', 'The lamp burns bright and steady. The bay can see us now.');
      } else if (f.lampFilled) {
        say(state, 'Wren', 'The lamp is full of oil. It only needs a match.');
      } else {
        say(state, 'Wren', 'The great lamp, dry and dark. Oil first, then a match.');
      }
      return true;
    case 'lampWindow':
      say(state, 'Wren', f.lampLit
        ? 'From up here the light sweeps the whole bay, out to the dark water.'
        : 'From up here you can see the whole bay — the boats, the headland, the dark water.');
      return true;
    case 'gauge':
      say(state, 'Wren', f.lampFilled
        ? 'The brass gauge reads full. The lamp is ready for the match.'
        : 'The brass gauge reads empty. The lamp is dry.');
      return true;
    default:
      return false;
  }
}

/** After the match catches, the game moves to its ending screen. */
export function maybeEndGame(state) {
  if (state.flags.lampLit && state.screen !== SCREEN_ENDING && state.time - state.litAt > 2.5) {
    state.screen = SCREEN_ENDING;
    state.scene = SCENE_LAMP;
    return true;
  }
  return false;
}

/** The lamp needs these before it will burn; used by the click flow. */
export function needsItemFor(state, hotspotId) {
  if (hotspotId === 'lighthouseDoor' && !state.flags.doorUnlocked) return 'key';
  if (hotspotId === 'lamp' && !state.flags.lampFilled) return 'oil';
  if (hotspotId === 'lamp' && state.flags.lampFilled && !state.flags.lampLit) return 'matches';
  return null;
}

export { hasItem };
