// The three places of Marrow Bay, painted in canvas: the cliff path at
// dusk, the keeper's cottage, and the lamp room at the top. Each scene
// also names its hotspots — the things Wren can walk to and use — with
// the point she walks to and the glint that marks it usable.

import { GROUND_Y, PALETTE, VIEW } from './config.js';
import { drawMaren } from './character.js';

/** A fixed pseudo-random number from an index, so the stars never move. */
function hash(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

/** A soft radial glow centred on (x, y). */
function glow(ctx, x, y, radius, color) {
  const g = ctx.createRadialGradient(x, y, 2, x, y, radius);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

/** The dusk sky, the sea and the stars — shared by the two outdoor views. */
function paintDuskSky(ctx, time, lit) {
  const sky = ctx.createLinearGradient(0, 0, 0, 440);
  if (lit) {
    sky.addColorStop(0, '#3a2a5e');
    sky.addColorStop(0.55, '#c65f3c');
    sky.addColorStop(1, '#ffb347');
  } else {
    sky.addColorStop(0, PALETTE.duskTop);
    sky.addColorStop(0.55, PALETTE.duskMid);
    sky.addColorStop(1, PALETTE.duskLow);
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.width, 440);

  // Stars, fading in as the sky darkens.
  for (let i = 0; i < 70; i += 1) {
    const x = hash(i) * VIEW.width;
    const y = hash(i + 100) * 300;
    const twinkle = 0.35 + 0.45 * Math.abs(Math.sin(time * 0.8 + i));
    ctx.fillStyle = `rgba(244, 232, 200, ${twinkle * (lit ? 0.3 : 1)})`;
    const size = hash(i + 200) * 1.8 + 0.6;
    ctx.fillRect(x, y, size, size);
  }

  // A low pale sun sinking into the sea, or the first dawn light.
  glow(ctx, 300, 400, lit ? 190 : 130, lit ? 'rgba(255, 214, 130, 0.85)' : 'rgba(255, 170, 110, 0.55)');
  ctx.fillStyle = lit ? '#ffe6a8' : '#ffd9a0';
  ctx.beginPath();
  ctx.arc(300, 400, lit ? 42 : 34, 0, Math.PI * 2);
  ctx.fill();

  // The sea, with a shimmering road of light under the sun.
  const sea = ctx.createLinearGradient(0, 420, 0, 530);
  sea.addColorStop(0, '#2c4a6b');
  sea.addColorStop(1, '#16283e');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 420, VIEW.width, 110);
  ctx.fillStyle = 'rgba(255, 200, 120, 0.25)';
  for (let i = 0; i < 9; i += 1) {
    const w = 60 + i * 26;
    ctx.fillRect(300 - w / 2, 428 + i * 11, w, 2.5);
  }
  ctx.strokeStyle = 'rgba(180, 210, 235, 0.28)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 7; i += 1) {
    ctx.beginPath();
    const y = 440 + i * 13;
    for (let x = 0; x <= VIEW.width; x += 90) {
      const yy = y + Math.sin(x * 0.02 + time * 0.7 + i) * 3;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
}

/** Three gulls circling over the bay. */
function paintGulls(ctx, time) {
  ctx.strokeStyle = 'rgba(20, 14, 26, 0.85)';
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  const gulls = [
    { x: 380, y: 130, s: 1 },
    { x: 460, y: 100, s: 0.8 },
    { x: 330, y: 180, s: 0.7 },
  ];
  for (let i = 0; i < gulls.length; i += 1) {
    const g = gulls[i];
    const flap = Math.sin(time * 2.4 + i * 2) * 6;
    const x = g.x + Math.sin(time * 0.25 + i * 2.2) * 26;
    const y = g.y + Math.cos(time * 0.4 + i) * 8;
    ctx.beginPath();
    ctx.moveTo(x - 14 * g.s, y - flap);
    ctx.quadraticCurveTo(x, y + 4, x + 14 * g.s, y - flap);
    ctx.stroke();
  }
}

/** The cliff path: the lighthouse on the right, the cottage on the left. */
function paintCliff(ctx, state, time) {
  const lit = state.flags.lampLit;
  paintDuskSky(ctx, time, lit);
  paintGulls(ctx, time);

  // A far headland across the bay.
  ctx.fillStyle = '#241a33';
  ctx.beginPath();
  ctx.moveTo(0, 430);
  ctx.lineTo(150, 396);
  ctx.lineTo(330, 428);
  ctx.lineTo(430, 430);
  ctx.closePath();
  ctx.fill();

  // The cliff top the path runs along.
  ctx.fillStyle = PALETTE.cliffTop;
  ctx.beginPath();
  ctx.moveTo(0, 530);
  ctx.quadraticCurveTo(300, 508, 640, 524);
  ctx.quadraticCurveTo(980, 540, 1280, 522);
  ctx.lineTo(1280, 648);
  ctx.lineTo(0, 648);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.cliff;
  ctx.beginPath();
  ctx.moveTo(0, 560);
  ctx.quadraticCurveTo(400, 540, 800, 556);
  ctx.quadraticCurveTo(1100, 568, 1280, 552);
  ctx.lineTo(1280, 648);
  ctx.lineTo(0, 648);
  ctx.closePath();
  ctx.fill();

  // The winding path, pale against the dark grass.
  ctx.strokeStyle = '#8a6a4a';
  ctx.lineWidth = 26;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(120, 640);
  ctx.quadraticCurveTo(320, 600, 560, 620);
  ctx.quadraticCurveTo(820, 640, 1000, 606);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(244, 232, 200, 0.16)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(120, 640);
  ctx.quadraticCurveTo(320, 600, 560, 620);
  ctx.quadraticCurveTo(820, 640, 1000, 606);
  ctx.stroke();

  // Grass tufts and rocks.
  ctx.strokeStyle = '#3d2c3d';
  ctx.lineWidth = 2;
  for (let i = 0; i < 26; i += 1) {
    const x = hash(i + 500) * VIEW.width;
    const y = 545 + hash(i + 600) * 90;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 4, y - 9);
    ctx.moveTo(x, y);
    ctx.lineTo(x + 4, y - 10);
    ctx.stroke();
  }

  // --- The keeper's cottage, left, windows warm. ---
  ctx.fillStyle = '#3a2c26';
  ctx.fillRect(58, 408, 150, 150);
  ctx.fillStyle = '#2c1e1a';
  ctx.beginPath();
  ctx.moveTo(44, 412);
  ctx.lineTo(133, 352);
  ctx.lineTo(222, 412);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#241a16';
  ctx.fillRect(178, 366, 18, 46);
  glow(ctx, 187, 360, 26, 'rgba(120, 120, 130, 0.25)');
  // Smoke curling from the chimney.
  ctx.fillStyle = 'rgba(220, 210, 200, 0.35)';
  for (let i = 0; i < 4; i += 1) {
    const sy = 352 - ((time * 12 + i * 22) % 88);
    const sx = 187 + Math.sin(time + i * 1.7) * 8 + i * 4;
    ctx.beginPath();
    ctx.arc(sx, sy, 7 + i * 2, 0, Math.PI * 2);
    ctx.fill();
  }
  // Warm windows.
  ctx.fillStyle = '#ffd28a';
  ctx.fillRect(76, 448, 30, 34);
  ctx.fillRect(160, 448, 30, 34);
  ctx.strokeStyle = '#241a16';
  ctx.lineWidth = 3;
  ctx.strokeRect(76, 448, 30, 34);
  ctx.strokeRect(160, 448, 30, 34);
  ctx.beginPath();
  ctx.moveTo(91, 448);
  ctx.lineTo(91, 482);
  ctx.moveTo(175, 448);
  ctx.lineTo(175, 482);
  ctx.stroke();
  glow(ctx, 91, 465, 40, 'rgba(255, 190, 90, 0.3)');
  glow(ctx, 175, 465, 40, 'rgba(255, 190, 90, 0.3)');
  // Cottage door.
  ctx.fillStyle = '#4a2f1e';
  ctx.fillRect(118, 486, 34, 72);
  ctx.fillStyle = '#c9a86a';
  ctx.beginPath();
  ctx.arc(146, 524, 3, 0, Math.PI * 2);
  ctx.fill();

  // --- The lighthouse, right: the scene's focal point. ---
  const tx = 1010;
  ctx.fillStyle = '#6b5a52';
  ctx.beginPath();
  ctx.moveTo(tx - 52, 600);
  ctx.lineTo(tx - 34, 250);
  ctx.lineTo(tx + 34, 250);
  ctx.lineTo(tx + 52, 600);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
  for (let i = 0; i < 5; i += 1) {
    const y = 300 + i * 58;
    ctx.fillRect(tx - 48 + i * 3, y, 96 - i * 6, 12);
  }
  ctx.fillStyle = '#4a3a34';
  ctx.fillRect(tx - 46, 236, 92, 16);
  // The lamp room: glass, brass, and the great lamp inside.
  ctx.fillStyle = '#2c2130';
  ctx.fillRect(tx - 38, 176, 76, 62);
  ctx.fillStyle = lit ? '#ffe6a8' : '#3a2f3a';
  ctx.fillRect(tx - 30, 184, 60, 46);
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 3;
  ctx.strokeRect(tx - 38, 176, 76, 62);
  ctx.beginPath();
  ctx.moveTo(tx - 11, 184);
  ctx.lineTo(tx - 11, 230);
  ctx.moveTo(tx + 11, 184);
  ctx.lineTo(tx + 11, 230);
  ctx.stroke();
  ctx.fillStyle = '#4a3a34';
  ctx.beginPath();
  ctx.moveTo(tx - 44, 176);
  ctx.lineTo(tx, 148);
  ctx.lineTo(tx + 44, 176);
  ctx.closePath();
  ctx.fill();
  // The lamp's glow — and, once lit, its sweeping beam.
  if (lit) {
    glow(ctx, tx, 207, 190, 'rgba(255, 190, 90, 0.55)');
    const beamAngle = -0.35 + Math.sin(time * 0.5) * 0.3;
    ctx.save();
    ctx.translate(tx, 207);
    ctx.rotate(beamAngle);
    const beam = ctx.createLinearGradient(0, 0, -700, 0);
    beam.addColorStop(0, 'rgba(255, 220, 140, 0.5)');
    beam.addColorStop(1, 'rgba(255, 220, 140, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.lineTo(-700, -70);
    ctx.lineTo(-700, 70);
    ctx.lineTo(0, 8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else {
    glow(ctx, tx, 207, 70, 'rgba(255, 190, 90, 0.16)');
  }

  // The lamp-room door at the tower's foot.
  ctx.fillStyle = '#3a2a20';
  ctx.fillRect(tx - 42, 516, 40, 84);
  ctx.fillStyle = '#c9a86a';
  ctx.beginPath();
  ctx.arc(tx - 8, 560, 3.5, 0, Math.PI * 2);
  ctx.fill();
  if (!state.flags.doorUnlocked) {
    ctx.fillStyle = '#8a7a5a';
    ctx.fillRect(tx - 34, 548, 10, 14);
  }

  // A weathered signpost on the path.
  ctx.fillStyle = '#4a2f1e';
  ctx.fillRect(586, 500, 8, 96);
  ctx.fillStyle = '#5b3a26';
  ctx.beginPath();
  ctx.roundRect(548, 472, 84, 30, 4);
  ctx.fill();
  ctx.fillStyle = '#f4e8c8';
  ctx.font = '11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('MARROW BAY', 590, 491);
}

/** The cottage interior: fire, mantel, shelf, rug, coat hook, Maren. */
function paintCottage(ctx, state, time) {
  // Warm plaster walls and a wooden floor.
  const wall = ctx.createLinearGradient(0, 0, 0, 648);
  wall.addColorStop(0, '#5b4030');
  wall.addColorStop(1, '#3a2a20');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, VIEW.width, 648);
  ctx.fillStyle = '#2c1e16';
  ctx.fillRect(0, 0, VIEW.width, 14);
  ctx.fillRect(0, 300, VIEW.width, 10);
  ctx.fillStyle = '#4a3222';
  ctx.fillRect(0, 560, VIEW.width, 88);
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.lineWidth = 2;
  for (let y = 580; y < 648; y += 22) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW.width, y);
    ctx.stroke();
  }

  // A window onto the dusk sea.
  ctx.fillStyle = '#1b1440';
  ctx.fillRect(820, 90, 150, 170);
  ctx.fillStyle = '#c65f3c';
  ctx.fillRect(820, 200, 150, 60);
  ctx.fillStyle = '#1d3550';
  ctx.fillRect(820, 230, 150, 30);
  ctx.strokeStyle = '#241a16';
  ctx.lineWidth = 6;
  ctx.strokeRect(820, 90, 150, 170);
  ctx.beginPath();
  ctx.moveTo(895, 90);
  ctx.lineTo(895, 260);
  ctx.moveTo(820, 175);
  ctx.lineTo(970, 175);
  ctx.stroke();
  ctx.fillStyle = '#ffd9a0';
  ctx.beginPath();
  ctx.arc(860, 130, 14, 0, Math.PI * 2);
  ctx.fill();

  // The fireplace, left: stone, a live fire, the mantel above it.
  ctx.fillStyle = '#6b625c';
  ctx.fillRect(330, 300, 220, 260);
  ctx.fillStyle = '#241a16';
  ctx.fillRect(380, 420, 120, 140);
  const flicker = 0.75 + Math.sin(time * 9) * 0.1 + Math.sin(time * 23) * 0.08;
  glow(ctx, 440, 470, 150 * flicker, `rgba(255, 140, 50, ${0.35 * flicker})`);
  ctx.fillStyle = '#ff8c2e';
  ctx.beginPath();
  ctx.moveTo(400, 540);
  ctx.quadraticCurveTo(410, 470 + Math.sin(time * 9) * 6, 430, 440);
  ctx.quadraticCurveTo(445, 480, 455, 440);
  ctx.quadraticCurveTo(475, 480, 480, 540);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd28a';
  ctx.beginPath();
  ctx.moveTo(418, 540);
  ctx.quadraticCurveTo(425, 495, 440, 475);
  ctx.quadraticCurveTo(452, 500, 460, 540);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3a2a20';
  ctx.fillRect(310, 282, 260, 20);
  // The mantel: a candle, and the box of matches.
  ctx.fillStyle = '#f4e8c8';
  ctx.fillRect(350, 252, 10, 30);
  glow(ctx, 355, 246, 26, 'rgba(255, 210, 130, 0.5)');
  ctx.fillStyle = '#ffcf7a';
  ctx.beginPath();
  ctx.arc(355, 248, 4, 0, Math.PI * 2);
  ctx.fill();
  if (!state.flags.matchesTaken) {
    ctx.fillStyle = '#8a3b2e';
    ctx.beginPath();
    ctx.roundRect(500, 262, 44, 20, 3);
    ctx.fill();
    ctx.fillStyle = '#f4e8c8';
    ctx.fillRect(500, 262, 44, 7);
  }

  // The shelf with the oil can.
  ctx.fillStyle = '#4a3222';
  ctx.fillRect(150, 300, 180, 12);
  ctx.fillStyle = '#7a6a55';
  ctx.beginPath();
  ctx.roundRect(60, 250, 60, 50, 5);
  ctx.fill();
  ctx.fillStyle = '#9a8871';
  ctx.beginPath();
  ctx.roundRect(60, 232, 60, 20, 4);
  ctx.fill();
  if (!state.flags.oilTaken) {
    ctx.fillStyle = '#7a6a55';
    ctx.beginPath();
    ctx.roundRect(210, 248, 52, 52, 5);
    ctx.fill();
    ctx.fillStyle = '#9a8871';
    ctx.beginPath();
    ctx.roundRect(222, 232, 28, 18, 3);
    ctx.fill();
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(258, 262);
    ctx.quadraticCurveTo(282, 240, 278, 228);
    ctx.stroke();
    glow(ctx, 236, 274, 30, 'rgba(255, 200, 120, 0.25)');
  }
  ctx.fillStyle = '#5b4a3a';
  ctx.beginPath();
  ctx.roundRect(130, 258, 40, 42, 4);
  ctx.fill();

  // The worn rug, and the child's drawing beneath it.
  ctx.fillStyle = '#7a3b3b';
  ctx.beginPath();
  ctx.roundRect(470, 560, 240, 72, 10);
  ctx.fill();
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(482, 570, 216, 52, 8);
  ctx.stroke();
  if (state.flags.rugChecked) {
    ctx.fillStyle = '#f4e8c8';
    ctx.save();
    ctx.translate(640, 540);
    ctx.rotate(-0.12);
    ctx.fillRect(-34, -22, 68, 44);
    ctx.strokeStyle = '#3a2a20';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-34, -22, 68, 44);
    ctx.strokeStyle = '#5b2a63';
    ctx.beginPath();
    ctx.moveTo(-20, 14);
    ctx.lineTo(-16, -14);
    ctx.lineTo(-8, 14);
    ctx.moveTo(6, 12);
    ctx.lineTo(6, -12);
    ctx.lineTo(22, 12);
    ctx.stroke();
    ctx.restore();
  }

  // The coat hook, with Wren's grandfather's coat — and the brass key.
  ctx.fillStyle = '#241a16';
  ctx.fillRect(1060, 240, 90, 10);
  ctx.fillStyle = '#3a2f28';
  ctx.beginPath();
  ctx.moveTo(1070, 250);
  ctx.quadraticCurveTo(1060, 340, 1078, 420);
  ctx.quadraticCurveTo(1100, 430, 1120, 420);
  ctx.quadraticCurveTo(1136, 340, 1128, 250);
  ctx.closePath();
  ctx.fill();
  if (!state.flags.keyTaken) {
    ctx.strokeStyle = '#e8b64c';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(1096, 268, 8, 0, Math.PI * 2);
    ctx.moveTo(1102, 274);
    ctx.lineTo(1114, 292);
    ctx.moveTo(1108, 284);
    ctx.lineTo(1116, 278);
    ctx.stroke();
    glow(ctx, 1096, 272, 26, 'rgba(232, 182, 76, 0.5)');
  }

  // Maren, by the fire.
  drawMaren(ctx, 720, 560, time);

  // The door back to the cliff path.
  ctx.fillStyle = '#4a2f1e';
  ctx.fillRect(1150, 330, 96, 230);
  ctx.strokeStyle = '#241a16';
  ctx.lineWidth = 4;
  ctx.strokeRect(1150, 330, 96, 230);
  ctx.fillStyle = '#c9a86a';
  ctx.beginPath();
  ctx.arc(1166, 448, 4, 0, Math.PI * 2);
  ctx.fill();
}

/** The lamp room at the top of the tower: the great lamp, the bay below. */
function paintLampRoom(ctx, state, time) {
  const lit = state.flags.lampLit;
  // Round walls, warm brass and dark wood.
  const wall = ctx.createLinearGradient(0, 0, 0, 648);
  wall.addColorStop(0, lit ? '#7a5a3a' : '#3a2c30');
  wall.addColorStop(1, lit ? '#4a3524' : '#241a20');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, VIEW.width, 648);
  ctx.fillStyle = '#2c2130';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(200, 90, 0, 220);
  ctx.closePath();
  ctx.moveTo(VIEW.width, 0);
  ctx.quadraticCurveTo(VIEW.width - 200, 90, VIEW.width, 220);
  ctx.closePath();
  ctx.fill();

  // Windows onto the bay, left and right of the lamp.
  for (const wx of [120, 980]) {
    ctx.fillStyle = lit ? '#ffb347' : '#1b1440';
    ctx.fillRect(wx, 120, 180, 240);
    ctx.fillStyle = lit ? '#ffe6a8' : '#c65f3c';
    ctx.fillRect(wx, 260, 180, 60);
    ctx.fillStyle = lit ? '#ffe6a8' : '#1d3550';
    ctx.fillRect(wx, 300, 180, 60);
    ctx.strokeStyle = '#241a16';
    ctx.lineWidth = 6;
    ctx.strokeRect(wx, 120, 180, 240);
    ctx.beginPath();
    ctx.moveTo(wx + 90, 120);
    ctx.lineTo(wx + 90, 360);
    ctx.moveTo(wx, 240);
    ctx.lineTo(wx + 180, 240);
    ctx.stroke();
  }
  // The wooden floor.
  ctx.fillStyle = '#4a3222';
  ctx.fillRect(0, 560, VIEW.width, 88);
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.lineWidth = 2;
  for (let y = 580; y < 648; y += 22) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW.width, y);
    ctx.stroke();
  }

  // The great lamp: brass pedestal, glass lens, and the light itself.
  const cx = 640;
  ctx.fillStyle = '#6b5636';
  ctx.fillRect(cx - 110, 540, 220, 20);
  ctx.fillStyle = '#8a6f45';
  ctx.beginPath();
  ctx.moveTo(cx - 60, 540);
  ctx.lineTo(cx - 34, 380);
  ctx.lineTo(cx + 34, 380);
  ctx.lineTo(cx + 60, 540);
  ctx.closePath();
  ctx.fill();
  // The filler cap, where the oil goes.
  ctx.fillStyle = '#c9a86a';
  ctx.beginPath();
  ctx.arc(cx + 44, 470, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2c2130';
  ctx.beginPath();
  ctx.arc(cx + 44, 470, 4, 0, Math.PI * 2);
  ctx.fill();

  if (lit) {
    glow(ctx, cx, 290, 320, 'rgba(255, 190, 90, 0.6)');
    const beamAngle = -0.3 + Math.sin(time * 0.5) * 0.25;
    for (const dir of [-1, 1]) {
      ctx.save();
      ctx.translate(cx, 290);
      ctx.rotate(dir * 0.5 + beamAngle * dir);
      const beam = ctx.createLinearGradient(0, 0, dir * 500, 0);
      beam.addColorStop(0, 'rgba(255, 220, 140, 0.45)');
      beam.addColorStop(1, 'rgba(255, 220, 140, 0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.lineTo(dir * 500, -90);
      ctx.lineTo(dir * 500, 90);
      ctx.lineTo(0, 10);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }
  // The glass lens.
  ctx.fillStyle = lit ? 'rgba(255, 230, 168, 0.95)' : 'rgba(58, 47, 58, 0.9)';
  ctx.beginPath();
  ctx.roundRect(cx - 78, 190, 156, 190, 30);
  ctx.fill();
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(cx - 78, 190, 156, 190, 30);
  ctx.stroke();
  ctx.lineWidth = 2;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.moveTo(cx + i * 52, 190);
    ctx.lineTo(cx + i * 52, 380);
    ctx.stroke();
  }
  // The wick and flame.
  if (lit) {
    glow(ctx, cx, 300, 60, 'rgba(255, 220, 140, 0.9)');
    ctx.fillStyle = '#fff3c8';
    ctx.beginPath();
    ctx.moveTo(cx, 268);
    ctx.quadraticCurveTo(cx + 16, 300, cx, 330);
    ctx.quadraticCurveTo(cx - 16, 300, cx, 268);
    ctx.fill();
  } else {
    ctx.fillStyle = '#241a20';
    ctx.fillRect(cx - 3, 300, 6, 34);
    if (state.flags.lampFilled) {
      ctx.fillStyle = 'rgba(232, 182, 76, 0.7)';
      ctx.fillRect(cx - 12, 330, 24, 8);
    }
  }
  // The brass gauge on the wall.
  ctx.fillStyle = '#c9a86a';
  ctx.beginPath();
  ctx.arc(925, 330, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f4e8c8';
  ctx.beginPath();
  ctx.arc(925, 330, 19, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a3b2e';
  ctx.lineWidth = 3;
  const needle = state.flags.lampFilled ? -0.6 : -2.4;
  ctx.beginPath();
  ctx.moveTo(925, 330);
  ctx.lineTo(925 + Math.cos(needle) * 15, 330 + Math.sin(needle) * 15);
  ctx.stroke();

  // The stairs door, down to the cliff.
  ctx.fillStyle = '#4a2f1e';
  ctx.fillRect(1080, 330, 110, 230);
  ctx.strokeStyle = '#241a16';
  ctx.lineWidth = 4;
  ctx.strokeRect(1080, 330, 110, 230);
  ctx.fillStyle = '#c9a86a';
  ctx.beginPath();
  ctx.arc(1096, 448, 4, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * A hotspot: where it is, what it is called, where Wren walks to, and
 * where its glint sits. `rect` is the clickable area on the stage.
 */
export const SCENES = {
  cliff: {
    paint: paintCliff,
    hotspots: [
      { id: 'cottageDoor', label: 'Keeper’s cottage', rect: { x: 58, y: 400, w: 150, h: 160 }, approachX: 140, glint: { x: 133, y: 420 } },
      { id: 'lighthouseDoor', label: 'Lamp-room door', rect: { x: 962, y: 500, w: 96, h: 100 }, approachX: 1010, glint: { x: 1010, y: 516 } },
      { id: 'signpost', label: 'Old signpost', rect: { x: 540, y: 460, w: 100, h: 140 }, approachX: 590, glint: { x: 590, y: 472 } },
      { id: 'gulls', label: 'Gulls over the bay', rect: { x: 300, y: 80, w: 260, h: 120 }, approachX: 430, glint: { x: 430, y: 110 } },
      { id: 'greatLamp', label: 'The great lamp', rect: { x: 966, y: 140, w: 90, h: 100 }, approachX: 1010, glint: { x: 1010, y: 170 } },
    ],
  },
  cottage: {
    paint: paintCottage,
    hotspots: [
      { id: 'maren', label: 'Old Maren', rect: { x: 660, y: 380, w: 130, h: 180 }, approachX: 640, glint: { x: 720, y: 400 } },
      { id: 'coatHook', label: 'Coat hook', rect: { x: 1040, y: 230, w: 110, h: 200 }, approachX: 1060, glint: { x: 1096, y: 252 } },
      { id: 'rug', label: 'Worn rug', rect: { x: 460, y: 550, w: 260, h: 90 }, approachX: 590, glint: { x: 590, y: 560 } },
      { id: 'shelf', label: 'Shelf', rect: { x: 140, y: 220, w: 220, h: 100 }, approachX: 250, glint: { x: 250, y: 240 } },
      { id: 'mantel', label: 'Mantel', rect: { x: 310, y: 240, w: 260, h: 70 }, approachX: 440, glint: { x: 440, y: 252 } },
      { id: 'door', label: 'Door to the cliff', rect: { x: 1140, y: 320, w: 110, h: 240 }, approachX: 1130, glint: { x: 1195, y: 340 } },
    ],
  },
  lamp: {
    paint: paintLampRoom,
    hotspots: [
      { id: 'lamp', label: 'The great lamp', rect: { x: 550, y: 180, w: 180, h: 360 }, approachX: 640, glint: { x: 640, y: 200 } },
      { id: 'lampWindow', label: 'Window over the bay', rect: { x: 110, y: 110, w: 200, h: 260 }, approachX: 210, glint: { x: 210, y: 140 } },
      { id: 'gauge', label: 'Brass gauge', rect: { x: 890, y: 295, w: 70, h: 70 }, approachX: 900, glint: { x: 925, y: 305 } },
      { id: 'stairsDoor', label: 'Stairs down', rect: { x: 1070, y: 320, w: 130, h: 240 }, approachX: 1070, glint: { x: 1135, y: 340 } },
    ],
  },
};

/** The hotspot under a stage point, if any — the topmost one wins. */
export function hotspotAt(state, x, y) {
  const hotspots = SCENES[state.scene].hotspots;
  for (let i = hotspots.length - 1; i >= 0; i -= 1) {
    const h = hotspots[i];
    if (x >= h.rect.x && x <= h.rect.x + h.rect.w && y >= h.rect.y && y <= h.rect.y + h.rect.h) return h;
  }
  return null;
}
