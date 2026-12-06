// Drawing only: the game's state and the current screen in, pixels out.
// The 1280x720 stage is scaled to fit the window and centred, the margin
// filled with the night colour. Every scene is painted in canvas — no
// image files — and the hotspots carry a glint so they read as usable.

import { DIALOGUE, FONT_SERIF, FONT_SANS, GROUND_Y, INVENTORY, OBJECTIVE, PALETTE, VIEW } from './config.js';
import { SCREEN_ENDING, SCREEN_PLAY, SCREEN_TITLE } from './state.js';
import { SCENES } from './scenes.js';
import { drawWren } from './character.js';
import { drawInventory, inventorySlots } from './inventory.js';
import { MUTE_BUTTON, RESTART_BUTTON } from './input.js';

export { SCREEN_ENDING, SCREEN_PLAY, SCREEN_TITLE };

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / VIEW.width, height / VIEW.height);
    view.x = (width - VIEW.width * view.scale) / 2;
    view.y = (height - VIEW.height * view.scale) / 2;
  }

  /** Device pixels back into stage coordinates. */
  function toStage(px, py) {
    return { x: (px - view.x) / view.scale, y: (py - view.y) / view.scale };
  }

  function text(value, x, y, size, color, align, font = FONT_SANS, style = '') {
    context.font = `${style} ${size}px ${font}`;
    context.fillStyle = color;
    context.textAlign = align;
    context.textBaseline = 'alphabetic';
    context.fillText(value, x, y);
  }

  /** Word-wrap a line into the dialogue bar's width. */
  function wrapLines(value, maxWidth, size, font) {
    context.font = `${size}px ${font}`;
    const words = value.split(' ');
    const lines = [];
    let line = '';
    for (const word of words) {
      const next = line ? `${line} ${word}` : word;
      if (context.measureText(next).width > maxWidth && line) {
        lines.push(line);
        line = word;
      } else {
        line = next;
      }
    }
    if (line) lines.push(line);
    return lines;
  }

  /** A four-point star glint, pulsing gently, on every usable hotspot. */
  function drawGlint(x, y, time, strong) {
    const pulse = 0.55 + 0.35 * Math.sin(time * 2.4 + x);
    const r = strong ? 13 : 9;
    context.save();
    context.translate(x, y);
    context.globalAlpha = strong ? 1 : pulse;
    context.fillStyle = '#ffe6a8';
    context.beginPath();
    context.moveTo(0, -r);
    context.quadraticCurveTo(2, -2, r, 0);
    context.quadraticCurveTo(2, 2, 0, r);
    context.quadraticCurveTo(-2, 2, -r, 0);
    context.quadraticCurveTo(-2, -2, 0, -r);
    context.fill();
    context.restore();
  }

  function drawHotspots(state, hover) {
    for (const hotspot of SCENES[state.scene].hotspots) {
      const isHover = hover && hover.id === hotspot.id;
      if (isHover) {
        context.strokeStyle = 'rgba(255, 210, 138, 0.85)';
        context.lineWidth = 2.5;
        context.setLineDash([8, 6]);
        context.beginPath();
        context.roundRect(hotspot.rect.x, hotspot.rect.y, hotspot.rect.w, hotspot.rect.h, 10);
        context.stroke();
        context.setLineDash([]);
      }
      drawGlint(hotspot.glint.x, hotspot.glint.y, state.time, isHover);
    }
  }

  function drawObjective(state) {
    context.fillStyle = 'rgba(20, 13, 24, 0.72)';
    context.fillRect(OBJECTIVE.x, OBJECTIVE.y, OBJECTIVE.width, OBJECTIVE.height);
    text('✦  ', 20, 24, 15, PALETTE.accent, 'left', FONT_SERIF);
    text(state.objective, 44, 24, 16, PALETTE.text, 'left', FONT_SERIF, 'italic');
  }

  function drawMuteButton(state) {
    context.fillStyle = 'rgba(20, 13, 24, 0.72)';
    context.beginPath();
    context.roundRect(MUTE_BUTTON.x, MUTE_BUTTON.y, MUTE_BUTTON.width, MUTE_BUTTON.height, 7);
    context.fill();
    context.strokeStyle = PALETTE.panelEdge;
    context.lineWidth = 1;
    context.stroke();
    text(state.muted ? 'Muted' : 'Sound', MUTE_BUTTON.x + 28, MUTE_BUTTON.y + 19, 13, PALETTE.text, 'center');
  }

  function drawDialogue(state) {
    const d = state.dialogue;
    if (!d) return;
    context.fillStyle = PALETTE.panel;
    context.beginPath();
    context.roundRect(DIALOGUE.x, DIALOGUE.y, DIALOGUE.width, DIALOGUE.height, 12);
    context.fill();
    context.strokeStyle = PALETTE.panelEdge;
    context.lineWidth = 2;
    context.stroke();
    text(`${d.speaker}:`, DIALOGUE.x + 24, DIALOGUE.y + 32, 17, PALETTE.accent, 'left', FONT_SERIF, 'bold');
    const lines = wrapLines(d.text, DIALOGUE.width - 48, 19, FONT_SERIF);
    for (let i = 0; i < lines.length; i += 1) {
      text(lines[i], DIALOGUE.x + 24, DIALOGUE.y + 60 + i * 24, 19, PALETTE.text, 'left', FONT_SERIF);
    }
  }

  /** The label that names the hotspot under the cursor. */
  function drawHoverLabel(hover, mouse) {
    if (!hover || mouse.x < 0) return;
    const label = hover.label;
    context.font = `600 15px ${FONT_SANS}`;
    const width = context.measureText(label).width + 24;
    let x = Math.min(Math.max(mouse.x + 16, 8), VIEW.width - width - 8);
    let y = Math.min(mouse.y + 18, VIEW.height - 44);
    context.fillStyle = 'rgba(20, 13, 24, 0.9)';
    context.beginPath();
    context.roundRect(x, y, width, 28, 7);
    context.fill();
    context.strokeStyle = PALETTE.panelEdge;
    context.lineWidth = 1;
    context.stroke();
    text(label, x + 12, y + 19, 15, PALETTE.accentSoft, 'left');
  }

  function drawTitle(state) {
    SCENES.cliff.paint(context, state, state.time);
    context.fillStyle = 'rgba(20, 13, 24, 0.55)';
    context.fillRect(0, 0, VIEW.width, VIEW.height);
    text('THE LAST LIGHT', VIEW.width / 2, 240, 64, PALETTE.parchment, 'center', FONT_SERIF, 'bold');
    text('of Marrow Bay', VIEW.width / 2, 300, 44, PALETTE.accentSoft, 'center', FONT_SERIF, 'italic');
    context.strokeStyle = PALETTE.accent;
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(440, 330);
    context.lineTo(840, 330);
    context.stroke();
    text('A point-and-click tale in three scenes', VIEW.width / 2, 366, 20, PALETTE.text, 'center', FONT_SERIF, 'italic');
    const pulse = 0.6 + 0.4 * Math.sin(state.time * 2.5);
    context.globalAlpha = pulse;
    text('— Click to begin —', VIEW.width / 2, 430, 24, PALETTE.accent, 'center', FONT_SERIF);
    context.globalAlpha = 1;
    text('Wren, the keeper’s apprentice, has one night to light the great lamp before dawn.', VIEW.width / 2, 520, 17, PALETTE.muted, 'center', FONT_SERIF, 'italic');
    text('Click to walk · Click a glowing hotspot to use it · Click an object in your satchel to carry it in hand', VIEW.width / 2, 640, 15, PALETTE.muted, 'center');
  }

  function drawEnding(state) {
    // Dawn breaks over the bay as the lamp sweeps it, one last time.
    const dawn = context.createLinearGradient(0, 0, 0, VIEW.height);
    dawn.addColorStop(0, '#3a2a5e');
    dawn.addColorStop(0.5, '#c65f3c');
    dawn.addColorStop(1, '#ffb347');
    context.fillStyle = dawn;
    context.fillRect(0, 0, VIEW.width, VIEW.height);
    context.fillStyle = '#ffe6a8';
    context.beginPath();
    context.arc(640, 330, 60, 0, Math.PI * 2);
    context.fill();
    const glowGrad = context.createRadialGradient(640, 330, 10, 640, 330, 420);
    glowGrad.addColorStop(0, 'rgba(255, 220, 140, 0.7)');
    glowGrad.addColorStop(1, 'rgba(255, 220, 140, 0)');
    context.fillStyle = glowGrad;
    context.fillRect(0, 0, VIEW.width, VIEW.height);
    // The sea, catching the dawn.
    context.fillStyle = '#2c4a6b';
    context.fillRect(0, 470, VIEW.width, 100);
    context.fillStyle = 'rgba(255, 210, 130, 0.4)';
    for (let i = 0; i < 8; i += 1) {
      const w = 80 + i * 40;
      context.fillRect(640 - w / 2, 480 + i * 11, w, 3);
    }
    // The dark headland in the foreground, for the lighthouse to stand on.
    context.fillStyle = '#241a26';
    context.fillRect(0, 570, VIEW.width, 150);
    // The lighthouse silhouette, its beam sweeping.
    context.fillStyle = '#1c1420';
    context.beginPath();
    context.moveTo(1010 - 52, 720);
    context.lineTo(1010 - 34, 250);
    context.lineTo(1010 + 34, 250);
    context.lineTo(1010 + 52, 720);
    context.closePath();
    context.fill();
    context.fillStyle = '#1c1420';
    context.fillRect(1010 - 38, 176, 76, 62);
    const beamAngle = -0.3 + Math.sin(state.time * 0.5) * 0.3;
    context.save();
    context.translate(1010, 207);
    context.rotate(beamAngle);
    const beam = context.createLinearGradient(0, 0, -700, 0);
    beam.addColorStop(0, 'rgba(255, 230, 170, 0.6)');
    beam.addColorStop(1, 'rgba(255, 230, 170, 0)');
    context.fillStyle = beam;
    context.beginPath();
    context.moveTo(0, -8);
    context.lineTo(-700, -70);
    context.lineTo(-700, 70);
    context.lineTo(0, 8);
    context.closePath();
    context.fill();
    context.restore();

    context.fillStyle = 'rgba(20, 13, 24, 0.5)';
    context.fillRect(0, 0, VIEW.width, 150);
    text('The light sweeps the bay one last time…', VIEW.width / 2, 70, 34, PALETTE.parchment, 'center', FONT_SERIF, 'italic');
    text('Maren smiles by the fire below. Dawn will take the lamp — but tonight, it was lit by Wren.', VIEW.width / 2, 108, 18, PALETTE.text, 'center', FONT_SERIF, 'italic');
    context.fillStyle = PALETTE.panel;
    context.beginPath();
    context.roundRect(RESTART_BUTTON.x, RESTART_BUTTON.y, RESTART_BUTTON.width, RESTART_BUTTON.height, 12);
    context.fill();
    context.strokeStyle = PALETTE.accent;
    context.lineWidth = 2;
    context.stroke();
    text('Play again', VIEW.width / 2, RESTART_BUTTON.y + 34, 22, PALETTE.accentSoft, 'center', FONT_SERIF);
  }

  /** Paint one frame: the scene, Wren, the hotspots, then the UI over it. */
  function draw(state, screen, hover, mouse) {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = '#14101c';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);

    if (screen === SCREEN_TITLE) {
      drawTitle(state);
      return;
    }
    if (screen === SCREEN_ENDING) {
      drawEnding(state);
      return;
    }

    SCENES[state.scene].paint(context, state, state.time);
    drawHotspots(state, hover);
    const wren = state.wren;
    drawWren(context, wren.x, GROUND_Y, wren.facing, wren.walkPhase, wren.walking);
    drawObjective(state);
    drawMuteButton(state);
    drawDialogue(state);
    drawInventory(context, state);
    drawHoverLabel(hover, mouse);
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw, toStage };
}
