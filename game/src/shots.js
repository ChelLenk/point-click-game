// The screenshot scenes behind ?shot=start|explore|cottage|puzzle|ending. Each
// one sets the real game state to the moment the shot names — the same
// state a player reaches by playing — then the page paints it twice and
// sets window.__shotReady for a screenshot.

import { SCREEN_ENDING, SCREEN_PLAY, SCREEN_TITLE, addItem, say } from './state.js';
import { SCENE_CLIFF, SCENE_COTTAGE, SCENE_LAMP } from './state.js';

/**
 * Stage the named shot on a fresh state and return the screen to draw.
 * Any other name stages the title.
 */
export function stageShot(name, state) {
  state.time = 0.4;
  if (name === 'explore') {
    state.screen = SCREEN_PLAY;
    state.scene = SCENE_CLIFF;
    // Wren mid-walk on the path by the lighthouse, lantern lit, carrying key and oil.
    state.wren.x = 1000;
    state.wren.targetX = 930;
    state.wren.walking = true;
    state.wren.walkPhase = 1.2;
    state.wren.facing = -1;
    state.flags.keyTaken = true;
    state.flags.oilTaken = true;
    state.flags.metMaren = true;
    addItem(state, 'key');
    addItem(state, 'oil');
    say(state, 'Maren', '“The key opens the lamp-room door — the same key your grandfather carried.”');
    state.dialogue.until = 999;
    state.objective = 'Unlock the lamp-room door with the brass key.';
    return SCREEN_PLAY;
  }
  if (name === 'cottage') {
    state.screen = SCREEN_PLAY;
    state.scene = SCENE_COTTAGE;
    // Wren in the cottage, talking with Maren by the fire.
    state.wren.x = 1010;
    state.wren.targetX = 1010;
    state.wren.walking = false;
    state.wren.facing = -1;
    state.flags.keyTaken = true;
    state.flags.oilTaken = true;
    state.flags.metMaren = true;
    addItem(state, 'key');
    addItem(state, 'oil');
    say(state, 'Maren', '“The lamp is dry as bone, mind. Take the oil can from the shelf, and the matches from the mantel.”');
    state.dialogue.until = 999;
    state.objective = 'Unlock the lamp-room door with the brass key.';
    return SCREEN_PLAY;
  }
  if (name === 'puzzle') {
    state.screen = SCREEN_PLAY;
    state.scene = SCENE_LAMP;
    // Wren at the foot of the great lamp, which is still dark and dry.
    state.wren.x = 1010;
    state.wren.targetX = 1010;
    state.wren.walking = false;
    state.wren.facing = -1;
    state.flags.keyTaken = true;
    state.flags.doorUnlocked = true;
    addItem(state, 'key');
    addItem(state, 'matches');
    state.selectedItem = 'matches';
    say(state, 'Wren', 'The great lamp, dry and dark. Oil first, then a match.');
    state.dialogue.until = 999;
    state.objective = 'Fill the lamp with oil, then strike a match.';
    return SCREEN_PLAY;
  }
  if (name === 'ending') {
    state.screen = SCREEN_ENDING;
    state.scene = SCENE_LAMP;
    state.flags.keyTaken = true;
    state.flags.doorUnlocked = true;
    state.flags.lampFilled = true;
    state.flags.lampLit = true;
    state.litAt = 0;
    return SCREEN_ENDING;
  }
  state.screen = SCREEN_TITLE;
  state.scene = SCENE_CLIFF;
  return SCREEN_TITLE;
}
