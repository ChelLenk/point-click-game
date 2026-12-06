// The two people of Marrow Bay, drawn as silhouettes that read at a
// glance: Wren, the apprentice, hooded and carrying a lantern; Maren,
// the old keeper, seated by her fire in a shawl.

/** Wren's height on the stage, in logical pixels. */
export const WREN_HEIGHT = 92;

/**
 * Wren mid-step: a hooded cloak, a small lit lantern in her hand, a scarf
 * that flutters when she walks. `walkPhase` drives the bob and the feet;
 * it freezes when she stands still.
 */
export function drawWren(ctx, x, groundY, facing, walkPhase, walking) {
  const bob = walking ? Math.abs(Math.sin(walkPhase)) * 3 : Math.sin(walkPhase * 0.2) * 0.8;
  const lean = walking ? facing * 4 : 0;
  const h = WREN_HEIGHT;
  ctx.save();
  ctx.translate(x, groundY - bob);
  ctx.scale(facing, 1);

  // The lantern's warm pool of light on the ground.
  const glow = ctx.createRadialGradient(14, -h * 0.25, 2, 14, -h * 0.25, 46);
  glow.addColorStop(0, 'rgba(255, 190, 90, 0.5)');
  glow.addColorStop(1, 'rgba(255, 190, 90, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(14, -h * 0.25, 46, 0, Math.PI * 2);
  ctx.fill();

  // Cloak: a deep teal silhouette, gold at the hem.
  ctx.fillStyle = '#1f4d4a';
  ctx.beginPath();
  ctx.moveTo(-13, 0);
  ctx.quadraticCurveTo(-17, -h * 0.55, -9, -h * 0.78);
  ctx.quadraticCurveTo(0, -h * 0.86, 9, -h * 0.78);
  ctx.quadraticCurveTo(17, -h * 0.55, 13, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c9a86a';
  ctx.fillRect(-13, -4, 26, 4);

  // Hood and the shadowed face inside it, lit from below by the lantern.
  ctx.fillStyle = '#163836';
  ctx.beginPath();
  ctx.arc(0, -h * 0.82, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c98a';
  ctx.beginPath();
  ctx.arc(3, -h * 0.8, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c1420';
  ctx.beginPath();
  ctx.arc(5, -h * 0.81, 1.2, 0, Math.PI * 2);
  ctx.fill();

  // Scarf, fluttering behind her when she walks.
  ctx.strokeStyle = '#b3492e';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  const flutter = walking ? Math.sin(walkPhase * 2) * 4 : 1.5;
  ctx.beginPath();
  ctx.moveTo(-2, -h * 0.72);
  ctx.quadraticCurveTo(-14, -h * 0.68 + flutter, -22 - (walking ? 4 : 0), -h * 0.6 + flutter);
  ctx.stroke();

  // The lantern, held out in front.
  ctx.fillStyle = '#2c2130';
  ctx.fillRect(12, -h * 0.34, 8, 12);
  ctx.fillStyle = '#ffcf7a';
  ctx.fillRect(14, -h * 0.34 + 2, 4, 8);
  ctx.strokeStyle = '#2c2130';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(16, -h * 0.34, 4, Math.PI, 0);
  ctx.stroke();

  // Feet: two small steps that alternate while she walks.
  if (walking) {
    const step = Math.sin(walkPhase) * 6;
    ctx.fillStyle = '#241a20';
    ctx.beginPath();
    ctx.ellipse(-4 + step * 0.5, -2, 5, 3, 0, 0, Math.PI * 2);
    ctx.ellipse(5 - step * 0.5, -2, 5, 3, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  void lean;
}

/** Maren, seated in her chair by the fire: shawl, grey bun, hands in her lap. */
export function drawMaren(ctx, x, groundY, time) {
  const rock = Math.sin(time * 0.7) * 0.02;
  ctx.save();
  ctx.translate(x, groundY);
  ctx.rotate(rock);

  // Rocking chair.
  ctx.strokeStyle = '#4a2f1e';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, -6, 26, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-18, -8);
  ctx.lineTo(-22, -64);
  ctx.moveTo(18, -8);
  ctx.lineTo(16, -58);
  ctx.stroke();

  // Shawl over shoulders, skirt to the floor.
  ctx.fillStyle = '#5b3a5e';
  ctx.beginPath();
  ctx.moveTo(-20, -58);
  ctx.quadraticCurveTo(0, -72, 20, -58);
  ctx.lineTo(26, -6);
  ctx.lineTo(-26, -6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7a5a7e';
  ctx.beginPath();
  ctx.moveTo(-20, -58);
  ctx.quadraticCurveTo(0, -66, 20, -58);
  ctx.lineTo(14, -40);
  ctx.lineTo(-14, -40);
  ctx.closePath();
  ctx.fill();

  // Head: grey bun, lined face turned toward the fire.
  ctx.fillStyle = '#e0b890';
  ctx.beginPath();
  ctx.arc(0, -72, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#cfc8c0';
  ctx.beginPath();
  ctx.arc(-2, -82, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -74, 10, Math.PI * 0.9, Math.PI * 1.9);
  ctx.fill();
  ctx.fillStyle = '#1c1420';
  ctx.beginPath();
  ctx.arc(-4, -73, 1.3, 0, Math.PI * 2);
  ctx.fill();

  // Hands, folded in her lap.
  ctx.fillStyle = '#e0b890';
  ctx.beginPath();
  ctx.arc(-4, -30, 5, 0, Math.PI * 2);
  ctx.arc(5, -30, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
