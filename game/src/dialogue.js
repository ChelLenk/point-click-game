// Maren's memory lives here: what the old keeper says depends on what
// Wren has already done, so the same talk button answers differently at
// every stage of the night. Every line is written for this game alone.

import { say } from './state.js';

/** Maren's greeting the first time Wren steps into the cottage. */
const FIRST_MEETING = [
  'Maren: “Wren! Come in out of the wind, child. Tonight is the night — the last night of the light.”',
  'Maren: “Sixty years I kept that lamp, and at dawn they take the key from me. But the lamp is yours to wake, one last time.”',
];

/** Once Wren carries the brass key. */
const WITH_KEY = [
  'Maren: “You found the key, then. It opens the lamp-room door — the same key your grandfather carried.”',
  'Maren: “The lamp is dry as bone, mind. Take the oil can from the shelf, and the matches from the mantel.”',
];

/** Once the lamp-room door stands open. */
const DOOR_OPEN = [
  'Maren: “The door is open. Go on, child — the lamp is waiting at the top of the stairs.”',
  'Maren: “Oil first, then the match. A dry wick will only smoke and sulk.”',
];

/** Once the lamp is filled with oil. */
const LAMP_FILLED = [
  'Maren: “The lamp is full? Then strike the match, Wren. Strike it like you mean it.”',
];

/** After the lamp is lit: the night's work is done. */
const LAMP_LIT = [
  'Maren: “Look at her burn, Wren. The bay will see us home one last time.”',
  'Maren: “Your grandfather would have been proud. Now — watch the light sweep, and remember it.”',
];

/** Small talk for a second click while nothing has changed. */
const IDLE = [
  'Maren: “The kettle is on, if the wind lets the chimney draw. But the lamp comes first, child.”',
  'Maren: “My knees say rain by morning. The light will see the boats in, whatever the sky does.”',
];

/** Pick Maren's line for the state of the story, and say it. */
export function talkToMaren(state) {
  const f = state.flags;
  let lines = IDLE;
  if (f.lampLit) lines = LAMP_LIT;
  else if (f.lampFilled) lines = LAMP_FILLED;
  else if (f.doorUnlocked) lines = DOOR_OPEN;
  else if (f.keyTaken) lines = WITH_KEY;
  else if (!f.metMaren) lines = FIRST_MEETING;
  const line = lines[Math.floor(Math.random() * lines.length)];
  f.metMaren = true;
  say(state, 'Maren', line.replace(/^Maren: /, ''));
}
