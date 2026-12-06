// Every tuning number, colour and piece of geometry in one place.
// The game paints a fixed 1280x720 logical stage; the renderer scales it
// to the window, so no rule below depends on the screen size.

export const VIEW = { width: 1280, height: 720 };

/** Fixed simulation step, in seconds: 60 updates a second whatever the display rate. */
export const STEP = 1 / 60;

/** Wren's walking speed across the stage, in logical pixels per second. */
export const WALK_SPEED = 300;

/** Ground line each scene's characters stand on. */
export const GROUND_Y = 596;

/** The inventory strip along the bottom of the stage. */
export const INVENTORY = { x: 0, y: 648, width: 1280, height: 72 };

/** The dialogue bar floats just above the inventory strip, leaving the
 * right of the stage clear so Wren stays visible beside it. */
export const DIALOGUE = { x: 40, y: 540, width: 860, height: 96 };

/** The objective line along the top of the stage. */
export const OBJECTIVE = { x: 0, y: 0, width: 1280, height: 36 };

/** Seconds a dialogue line stays up before it fades on its own. */
export const DIALOGUE_SECONDS = 9;

export const PALETTE = {
  ink: '#1c1420',
  parchment: '#f4e8c8',
  parchmentDim: '#d9c89a',
  panel: 'rgba(24, 16, 28, 0.88)',
  panelEdge: '#6b5636',
  accent: '#ffb347',
  accentSoft: '#ffd28a',
  text: '#f7efdd',
  muted: '#b8a888',
  lampGlow: '#ffbf5e',
  duskTop: '#1b1440',
  duskMid: '#5b2a63',
  duskLow: '#c65f3c',
  sea: '#1d3550',
  cliff: '#2c2130',
  cliffTop: '#4a3345',
};

export const FONT_SERIF = 'Georgia, "Times New Roman", serif';
export const FONT_SANS = 'system-ui, -apple-system, "Segoe UI", sans-serif';
