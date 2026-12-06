// The three things Wren can carry, and the inventory strip along the
// bottom of the stage. Each item is drawn as a small painted icon — no
// image files, only canvas shapes — and the selected one is ringed in gold.

import { INVENTORY, PALETTE } from './config.js';

/** Every carriable object: its name, its hint, and how its icon is painted. */
export const ITEMS = {
  key: {
    name: 'Brass key',
    hint: 'The key to the lamp-room door.',
    draw(ctx, x, y, size) {
      ctx.save();
      ctx.translate(x, y);
      ctx.strokeStyle = '#e8b64c';
      ctx.fillStyle = '#e8b64c';
      ctx.lineWidth = size * 0.11;
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(size * 0.18, size * 0.12);
      ctx.lineTo(size * 0.42, size * 0.42);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(size * 0.3, size * 0.3);
      ctx.lineTo(size * 0.44, size * 0.2);
      ctx.moveTo(size * 0.36, size * 0.38);
      ctx.lineTo(size * 0.48, size * 0.3);
      ctx.stroke();
      ctx.restore();
    },
  },
  oil: {
    name: 'Oil can',
    hint: 'Lamp oil, for the great lamp.',
    draw(ctx, x, y, size) {
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = '#7a6a55';
      ctx.strokeStyle = '#3a2f24';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-size * 0.32, -size * 0.2, size * 0.64, size * 0.48, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#9a8871';
      ctx.beginPath();
      ctx.roundRect(-size * 0.2, -size * 0.36, size * 0.4, size * 0.2, 3);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#c9a86a';
      ctx.lineWidth = size * 0.09;
      ctx.beginPath();
      ctx.moveTo(size * 0.3, -size * 0.1);
      ctx.quadraticCurveTo(size * 0.52, -size * 0.34, size * 0.46, -size * 0.44);
      ctx.stroke();
      ctx.restore();
    },
  },
  matches: {
    name: 'Matches',
    hint: 'A box of matches, from the mantel.',
    draw(ctx, x, y, size) {
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = '#8a3b2e';
      ctx.strokeStyle = '#4a1f18';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-size * 0.34, -size * 0.24, size * 0.68, size * 0.48, 3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f4e8c8';
      ctx.fillRect(-size * 0.34, -size * 0.24, size * 0.68, size * 0.14);
      ctx.strokeStyle = '#e8c98a';
      ctx.lineWidth = size * 0.07;
      for (let i = -1; i <= 1; i += 1) {
        ctx.beginPath();
        ctx.moveTo(i * size * 0.18 - size * 0.05, size * 0.02);
        ctx.lineTo(i * size * 0.18 + size * 0.05, size * 0.2);
        ctx.stroke();
      }
      ctx.restore();
    },
  },
};

/** The inventory strip's slot rectangles, left to right, for clicks. */
export function inventorySlots(state) {
  const slots = [];
  const size = 52;
  const gap = 12;
  let x = INVENTORY.x + 16;
  for (const id of state.inventory) {
    slots.push({ id, x, y: INVENTORY.y + 10, width: size, height: size });
    x += size + gap;
  }
  return slots;
}

/** Paint the strip: its slots, the carried icons, and the selected ring. */
export function drawInventory(ctx, state) {
  ctx.fillStyle = 'rgba(20, 13, 24, 0.92)';
  ctx.fillRect(INVENTORY.x, INVENTORY.y, INVENTORY.width, INVENTORY.height);
  ctx.fillStyle = PALETTE.panelEdge;
  ctx.fillRect(INVENTORY.x, INVENTORY.y, INVENTORY.width, 2);
  ctx.font = `600 13px ${'system-ui, sans-serif'}`;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText('Satchel', INVENTORY.x + INVENTORY.width - 16, INVENTORY.y + 36);

  const slots = inventorySlots(state);
  for (const slot of slots) {
    const item = ITEMS[slot.id];
    ctx.fillStyle = 'rgba(244, 232, 200, 0.07)';
    ctx.strokeStyle = state.selectedItem === slot.id ? PALETTE.accent : 'rgba(244, 232, 200, 0.25)';
    ctx.lineWidth = state.selectedItem === slot.id ? 3 : 1;
    ctx.beginPath();
    ctx.roundRect(slot.x, slot.y, slot.width, slot.height, 8);
    ctx.fill();
    ctx.stroke();
    item.draw(ctx, slot.x + slot.width / 2, slot.y + slot.height / 2, 40);
  }
  if (state.selectedItem) {
    const item = ITEMS[state.selectedItem];
    ctx.fillStyle = PALETTE.accentSoft;
    ctx.font = `italic 14px Georgia, serif`;
    ctx.textAlign = 'left';
    ctx.fillText(`${item.name} — click a hotspot to use it`, 210, INVENTORY.y + 36);
  } else if (state.inventory.length === 0) {
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `italic 14px Georgia, serif`;
    ctx.textAlign = 'left';
    ctx.fillText('Empty — click things in the world to pick them up', 210, INVENTORY.y + 36);
  }
}
