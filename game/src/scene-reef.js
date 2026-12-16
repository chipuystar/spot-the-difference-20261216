// Scene 3 — Sunken Carousel Reef. A merry-go-round asleep under the sea.
// Side B repaints a fish, loses a jellyfish, shuts the treasure chest,
// recolours the starfish, pops the big bubble, spots the turtle, breaks
// a coral branch, flips the seahorse and dims the carousel bulbs.
import { grad, fillRR, circ, ell, poly, line, glow, label, star, vignette, rng } from './helpers.js';

function fish(ctx, x, y, s, color, flip = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip * s, s);
  ell(ctx, 0, 0, 26, 14, color);
  poly(ctx, [[-22, 0], [-40, -15], [-40, 15]], color);
  poly(ctx, [[-2, -12], [8, -24], [14, -10]], 'rgba(255,255,255,0.45)');
  circ(ctx, 14, -3, 4, '#06202e');
  circ(ctx, 15, -4, 1.4, '#fff');
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(2, 0, 12, -1.1, 1.1); ctx.stroke();
  ctx.restore();
}

function jelly(ctx, x, y, color, s = 1) {
  glow(ctx, x, y, 46 * s, color, 0.45);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, 26 * s, Math.PI, 0);
  ctx.quadraticCurveTo(x + 14 * s, y + 12 * s, x, y + 8 * s);
  ctx.quadraticCurveTo(x - 14 * s, y + 12 * s, x - 26 * s, y);
  ctx.closePath();
  ctx.fill();
  ell(ctx, x - 8 * s, y - 12 * s, 10 * s, 6 * s, 'rgba(255,255,255,0.5)', -0.5);
  ctx.strokeStyle = color;
  ctx.lineWidth = 4 * s;
  ctx.lineCap = 'round';
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(x + i * 10 * s, y + 8 * s);
    ctx.quadraticCurveTo(x + i * 13 * s, y + 30 * s, x + i * 8 * s, y + 52 * s);
    ctx.stroke();
  }
  circ(ctx, x - 8 * s, y - 4 * s, 3 * s, '#06202e');
  circ(ctx, x + 8 * s, y - 4 * s, 3 * s, '#06202e');
}

function coral(ctx, x, y, color, s = 1, broken = false) {
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  const branch = (bx, by, len, ang, w, depth) => {
    if (depth === 0 || len < 8) { circ(ctx, bx, by, w * 0.9, color); return; }
    const ex = bx + Math.cos(ang) * len;
    const ey = by + Math.sin(ang) * len;
    line(ctx, bx, by, ex, ey, color, w);
    branch(ex, ey, len * 0.72, ang - 0.45, w * 0.72, depth - 1);
    if (!(broken && depth === 3)) branch(ex, ey, len * 0.72, ang + 0.42, w * 0.72, depth - 1);
  };
  branch(x, y, 44 * s, -Math.PI / 2, 13 * s, 4);
}

function seaweed(ctx, x, y, h, color, sway) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + sway, y - h * 0.55, x - sway * 0.6, y - h);
  ctx.stroke();
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x + 14, y);
  ctx.quadraticCurveTo(x + 14 - sway, y - h * 0.4, x + 20, y - h * 0.72);
  ctx.stroke();
}

function bubble(ctx, x, y, r) {
  ctx.strokeStyle = 'rgba(190,242,255,0.85)';
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
  ell(ctx, x - r * 0.35, y - r * 0.4, r * 0.28, r * 0.16, 'rgba(255,255,255,0.75)', -0.6);
}

function turtle(ctx, x, y, spotted) {
  ell(ctx, x - 52, y + 16, 22, 10, '#2f9e6e', 0.6);
  ell(ctx, x + 44, y + 20, 24, 11, '#2f9e6e', -0.5);
  ell(ctx, x, y, 62, 42, '#1f7a54');
  ell(ctx, x, y - 4, 50, 33, '#34b37c');
  const spots = [[-26, -14], [2, -22], [28, -10], [-12, 8], [18, 10]];
  spots.forEach(([dx, dy], i) => {
    if (spotted && i === 1) return;
    ell(ctx, x + dx, y + dy, 13, 10, '#166b47');
    ell(ctx, x + dx, y + dy, 8, 6, '#57cc96');
  });
  if (spotted) star(ctx, x + 2, y - 26, 13, '#ffd166');
  circ(ctx, x + 70, y - 14, 17, '#2f9e6e');
  circ(ctx, x + 76, y - 18, 4, '#06202e');
  circ(ctx, x + 77, y - 19, 1.4, '#fff');
  ctx.strokeStyle = '#0c4a30';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x + 74, y - 8, 7, 0.2, 1.6); ctx.stroke();
  ell(ctx, x + 62, y - 2, 6, 4, 'rgba(244,114,182,0.7)');
}

function chest(ctx, x, y, open) {
  fillRR(ctx, x - 52, y - 34, 104, 46, 8, '#6d3410');
  for (const dx of [-34, 0, 34]) fillRR(ctx, x + dx - 6, y - 34, 12, 46, 4, '#3f2208');
  if (open) {
    glow(ctx, x, y - 52, 70, 'rgba(255,209,102,0.9)', 0.55);
    ctx.save();
    ctx.translate(x - 52, y - 34);
    ctx.rotate(-0.62);
    fillRR(ctx, 0, -30, 104, 32, 14, '#7c4214');
    fillRR(ctx, 44, -30, 14, 32, 5, '#3f2208');
    ctx.restore();
    for (let i = 0; i < 9; i++) circ(ctx, x - 36 + i * 9, y - 40 - (i % 3) * 5, 8, '#ffd166');
    star(ctx, x - 14, y - 58, 10, '#ff4fa3');
    star(ctx, x + 20, y - 62, 9, '#22d3ee');
    circ(ctx, x + 2, y - 52, 8, '#a78bfa');
  } else {
    fillRR(ctx, x - 52, y - 62, 104, 32, 14, '#7c4214');
    fillRR(ctx, x - 7, y - 62, 14, 32, 5, '#3f2208');
  }
  fillRR(ctx, x - 11, y - 40, 22, 26, 6, '#ffd166');
  circ(ctx, x, y - 30, 5, '#7c4a21');
  fillRR(ctx, x - 2, y - 30, 4, 9, 2, '#7c4a21');
}

function seahorse(ctx, x, y, flip) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip, 1);
  ctx.strokeStyle = '#ffb020';
  ctx.lineWidth = 15;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(6, -34);
  ctx.quadraticCurveTo(-14, -6, 2, 18);
  ctx.quadraticCurveTo(16, 38, -4, 48);
  ctx.stroke();
  circ(ctx, 12, -40, 13, '#ffb020');
  fillRR(ctx, 20, -45, 22, 9, 4, '#f59e0b');
  circ(ctx, 14, -43, 3.6, '#06202e');
  poly(ctx, [[2, -52], [8, -68], [14, -52]], '#ff4fa3');
  ell(ctx, -12, -8, 14, 8, 'rgba(255,79,163,0.85)', -0.7);
  for (const dy of [-22, -6, 10, 26]) line(ctx, -8, dy, 10, dy + 3, 'rgba(146,64,14,0.55)', 4);
  ctx.restore();
}

export function paintReef(ctx, side, t) {
  const B = side === 'B';
  ctx.fillStyle = grad(ctx, 0, 0, 0, 600, [[0, '#063a5e'], [0.55, '#075985'], [1, '#0a2e4a']]);
  ctx.fillRect(0, 0, 600, 600);
  // god rays
  for (let i = 0; i < 5; i++) {
    ctx.save();
    ctx.globalAlpha = 0.10;
    poly(ctx, [[60 + i * 120, 0], [112 + i * 120, 0], [66 + i * 120, 470], [6 + i * 120, 470]], '#a5f3fc');
    ctx.restore();
  }
  // sunken carousel: canopy, pole, horses
  poly(ctx, [[300, 66], [128, 176], [472, 176]], '#7c2d5e');
  for (let i = 0; i < 8; i++) {
    const x0 = 128 + i * 43;
    poly(ctx, [[300, 66], [x0, 176], [x0 + 43, 176]], i % 2 ? '#a21c5f' : '#0e7490');
  }
  fillRR(ctx, 118, 168, 364, 20, 9, '#123a56');
  for (let i = 0; i < 12; i++) {
    const x = 138 + i * 30;
    const lit = !(B && i % 2 === 0);
    if (lit) glow(ctx, x, 178, 20, 'rgba(255,209,102,0.9)', 0.55);
    circ(ctx, x, 178, 7, lit ? '#ffd166' : '#33566e');
  }
  star(ctx, 300, 58, 16, '#ffd166');
  fillRR(ctx, 292, 188, 16, 250, 6, '#b45309');
  for (let i = 0; i < 6; i++) fillRR(ctx, 292, 206 + i * 40, 16, 9, 4, '#ffd166');
  // carousel horses (stylised seahorse mounts on poles)
  for (const [hx, col] of [[196, '#e2e8f0'], [404, '#fda4af']]) {
    line(ctx, hx, 196, hx, 438, '#94a3b8', 7);
    ell(ctx, hx, 330, 44, 24, col);
    poly(ctx, [[hx + 30, 322], [hx + 52, 278], [hx + 66, 284], [hx + 50, 332]], col);
    ell(ctx, hx + 66, 288, 17, 11, col, 0.5);
    poly(ctx, [[hx + 52, 278], [hx + 44, 256], [hx + 60, 268]], col);
    poly(ctx, [[hx + 30, 322], [hx + 44, 272], [hx + 56, 280], [hx + 44, 330]], '#ff4fa3');
    circ(ctx, hx + 64, 286, 4, '#06202e');
    circ(ctx, hx + 78, 296, 3, '#06202e');
    for (const [dx, dy] of [[-30, 44], [-8, 50], [22, 48], [38, 36]]) {
      line(ctx, hx + dx, 348, hx + dx + (dx < 0 ? -12 : 12), 348 + dy, col, 11);
    }
    fillRR(ctx, hx - 22, 306, 44, 20, 7, '#7c3aed');
    star(ctx, hx, 316, 8, '#ffd166');
    poly(ctx, [[hx - 42, 318], [hx - 66, 348], [hx - 40, 352]], '#22d3ee');
  }
  ell(ctx, 300, 452, 196, 26, '#123a56');
  ell(ctx, 300, 446, 196, 24, '#1d5a80');
  // sandy floor
  ctx.fillStyle = grad(ctx, 0, 470, 0, 600, [[0, '#155e75'], [1, '#0a2e4a']]);
  ctx.fillRect(0, 470, 600, 130);
  const rand = rng(55);
  for (let i = 0; i < 40; i++) ell(ctx, rand() * 600, 482 + rand() * 108, 14 + rand() * 24, 4 + rand() * 5, 'rgba(165,243,252,0.12)');
  // fish school (lead fish repaints on B)
  fish(ctx, 96, 120, 1, B ? '#a78bfa' : '#fb923c');
  fish(ctx, 168, 88, 0.78, '#22d3ee');
  fish(ctx, 62, 196, 0.7, '#f472b6');
  fish(ctx, 516, 128, 0.9, '#facc15', -1);
  fish(ctx, 548, 214, 0.68, '#34d399', -1);
  fish(ctx, 470, 66, 0.62, '#f472b6', -1);
  // jellyfish (pink one gone on B)
  if (!B) jelly(ctx, 96, 300, '#f472b6', 0.95);
  jelly(ctx, 516, 318, '#a78bfa', 1.05);
  jelly(ctx, 452, 240, '#22d3ee', 0.7);
  // bubbles (big one popped on B)
  if (!B) bubble(ctx, 356, 120, 26);
  bubble(ctx, 398, 88, 13);
  bubble(ctx, 330, 70, 10);
  bubble(ctx, 150, 392, 12);
  bubble(ctx, 176, 356, 8);
  bubble(ctx, 540, 420, 11);
  // coral + weed + anchor
  coral(ctx, 66, 566, '#ff4fa3', 1.15, B);
  coral(ctx, 548, 572, '#fb923c', 1.0, false);
  coral(ctx, 150, 584, '#a78bfa', 0.8, false);
  seaweed(ctx, 116, 588, 104, '#059669', Math.sin(t * 1.2) * 8);
  seaweed(ctx, 486, 592, 92, '#10b981', Math.cos(t * 1.1) * 8);
  seaweed(ctx, 34, 592, 76, '#047857', Math.sin(t) * 7);
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(452, 486); ctx.lineTo(452, 560); ctx.stroke();
  ctx.beginPath(); ctx.arc(452, 478, 13, 0, Math.PI * 2); ctx.stroke();
  line(ctx, 424, 502, 480, 502, '#64748b', 9);
  ctx.beginPath(); ctx.arc(452, 528, 38, 0.25, Math.PI - 0.25); ctx.stroke();
  poly(ctx, [[412, 540], [396, 522], [424, 520]], '#64748b');
  poly(ctx, [[492, 540], [508, 522], [480, 520]], '#64748b');
  // starfish (recolours on B), shells
  star(ctx, 238, 548, 30, B ? '#22d3ee' : '#fb923c');
  star(ctx, 238, 548, 17, B ? '#67e8f9' : '#fdba74');
  circ(ctx, 238, 548, 5, '#fff7ed');
  ell(ctx, 320, 566, 24, 14, '#fda4af');
  for (let i = -2; i <= 2; i++) line(ctx, 320, 576, 320 + i * 10, 556, 'rgba(190,24,93,0.5)', 3);
  ell(ctx, 176, 528, 17, 11, '#e0faff');
  // turtle, chest, seahorse
  turtle(ctx, 150, 452, B);
  chest(ctx, 392, 548, !B);
  seahorse(ctx, 300, 262, B ? -1 : 1);
  label(ctx, '♪', 250, 226, 22, 'rgba(224,250,255,0.8)', 'center', 'Chakra Petch');
  label(ctx, '♪', 356, 240, 17, 'rgba(224,250,255,0.65)', 'center', 'Chakra Petch');
  vignette(ctx, 0.28);
}

export const reefScene = {
  id: 'reef',
  name: 'SUNKEN CAROUSEL REEF',
  sub: 'The merry-go-round still hums',
  time: 180,
  paint: paintReef,
  diffs: [
    { x: 96, y: 120, r: 46, label: 'THE LEAD FISH TURNED VIOLET' },
    { x: 356, y: 120, r: 40, label: 'THE BIG BUBBLE POPPED' },
    { x: 300, y: 150, r: 52, label: 'HALF THE CAROUSEL BULBS DIED' },
    { x: 96, y: 322, r: 50, label: 'THE PINK JELLYFISH DRIFTED OFF' },
    { x: 300, y: 262, r: 46, label: 'THE SEAHORSE TURNED AROUND' },
    { x: 150, y: 446, r: 58, label: 'THE TURTLE GREW A GOLD STAR' },
    { x: 66, y: 508, r: 52, label: 'A CORAL BRANCH SNAPPED OFF' },
    { x: 238, y: 548, r: 42, label: 'THE STARFISH TURNED CYAN' },
    { x: 392, y: 516, r: 56, label: 'THE TREASURE CHEST SLAMMED SHUT' },
  ],
};
