// Scene 1 — Midnight Market. A neon night bazaar; side B quietly lies
// about the moon, a sign, a lantern, the cat, the fruit, an awning stripe,
// a lit window and the scooter's headlight.
import { grad, rr, fillRR, circ, ell, poly, line, glow, label, star, starfield, vignette, rng } from './helpers.js';

function building(ctx, x, y, w, h, color, litSeed, darkWindow) {
  fillRR(ctx, x, y, w, h, 4, color);
  poly(ctx, [[x - 6, y + 4], [x + w / 2, y - 26], [x + w + 6, y + 4]], '#160b33');
  const rand = rng(litSeed);
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < Math.floor(w / 30); col++) {
      const wx = x + 12 + col * 30;
      const wy = y + 18 + row * 34;
      const lit = rand() > 0.42;
      const isTarget = darkWindow && row === 0 && col === 1;
      fillRR(ctx, wx, wy, 16, 20, 3, isTarget ? '#241447' : lit ? '#ffd166' : '#2a1850');
      if (lit && !isTarget) glow(ctx, wx + 8, wy + 10, 18, 'rgba(255,209,102,0.8)', 0.35);
    }
  }
}

function lantern(ctx, x, y, color, s = 1) {
  line(ctx, x, y - 34 * s, x, y - 16 * s, '#0d0620', 3);
  glow(ctx, x, y, 42 * s, color, 0.5);
  ell(ctx, x, y, 17 * s, 20 * s, color);
  ell(ctx, x, y, 9 * s, 20 * s, 'rgba(255,255,255,0.28)');
  for (const dy of [-12, -4, 4, 12]) {
    ctx.strokeStyle = 'rgba(60,0,40,0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(x, y + dy * s, 16 * s, 5 * s, 0, 0, Math.PI);
    ctx.stroke();
  }
  fillRR(ctx, x - 8 * s, y - 24 * s, 16 * s, 6 * s, 2, '#ffd166');
  line(ctx, x, y + 20 * s, x, y + 34 * s, '#ffd166', 3);
  circ(ctx, x, y + 37 * s, 4 * s, '#ffd166');
}

function stall(ctx, x, baseY, w, awningA, awningB, signText, signColor, stripeFlip) {
  // glowing interior backdrop, posts + counter
  fillRR(ctx, x + 2, baseY - 148, w - 4, 92, 8, 'rgba(76,29,149,0.55)');
  fillRR(ctx, x + 10, baseY - 96, w - 20, 7, 3, 'rgba(255,209,102,0.5)');
  fillRR(ctx, x + 6, baseY - 150, 10, 150, 3, '#3a1c5e');
  fillRR(ctx, x + w - 16, baseY - 150, 10, 150, 3, '#3a1c5e');
  fillRR(ctx, x - 4, baseY - 62, w + 8, 62, 6, '#3b1d78');
  fillRR(ctx, x - 4, baseY - 62, w + 8, 12, 6, '#6d3bd1');
  for (let i = 0; i < 4; i++) fillRR(ctx, x + 12 + i * ((w - 16) / 4), baseY - 42, (w - 40) / 4, 30, 5, 'rgba(255,255,255,0.10)');
  // striped awning with scalloped edge
  const top = baseY - 196;
  for (let i = 0; i < 7; i++) {
    const sx = x - 10 + i * ((w + 20) / 7);
    const col = stripeFlip && i === 5 ? '#22d3ee' : i % 2 ? awningB : awningA;
    poly(ctx, [[sx + 6, top], [sx + (w + 20) / 7 + 4, top], [sx + (w + 20) / 7, top + 44], [sx, top + 44]], col);
    circ(ctx, sx + (w + 20) / 14, top + 44, (w + 20) / 14, col);
  }
  // hanging sign
  fillRR(ctx, x + w / 2 - 46, top + 52, 92, 30, 8, '#12082e');
  ctx.strokeStyle = signColor;
  ctx.lineWidth = 3;
  rr(ctx, x + w / 2 - 46, top + 52, 92, 30, 8);
  ctx.stroke();
  glow(ctx, x + w / 2, top + 67, 52, signColor, 0.32);
  label(ctx, signText, x + w / 2, top + 68, 19, signColor);
}

function jar(ctx, x, y, color, s = 1) {
  fillRR(ctx, x - 13 * s, y - 30 * s, 26 * s, 30 * s, 7 * s, color);
  fillRR(ctx, x - 9 * s, y - 38 * s, 18 * s, 9 * s, 3 * s, '#ffd166');
  fillRR(ctx, x - 9 * s, y - 24 * s, 6 * s, 16 * s, 3 * s, 'rgba(255,255,255,0.35)');
}

function fruitPile(ctx, x, y, colors, topColor) {
  const rows = [[-34, 0], [-12, 0], [10, 0], [32, 0], [-23, -18], [0, -18], [21, -18]];
  rows.forEach(([dx, dy], i) => {
    circ(ctx, x + dx, y + dy, 13, colors[i % colors.length]);
    circ(ctx, x + dx - 4, y + dy - 5, 4, 'rgba(255,255,255,0.45)');
  });
  circ(ctx, x - 1, y - 36, 13, topColor);
  circ(ctx, x - 5, y - 41, 4, 'rgba(255,255,255,0.5)');
  ell(ctx, x + 7, y - 48, 8, 4, '#34d399', -0.6);
  poly(ctx, [[x - 52, y + 8], [x + 52, y + 8], [x + 38, y + 26], [x - 38, y + 26]], '#7c2d12');
  fillRR(ctx, x - 52, y + 4, 104, 8, 4, '#9a3412');
}

function cat(ctx, x, y, awake) {
  // tail: curled up when awake, draped down when asleep
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (awake) {
    ctx.moveTo(x + 26, y - 6);
    ctx.quadraticCurveTo(x + 52, y - 34, x + 40, y - 62);
  } else {
    ctx.moveTo(x + 26, y - 2);
    ctx.quadraticCurveTo(x + 54, y + 8, x + 58, y + 30);
  }
  ctx.stroke();
  ell(ctx, x, y - 16, 30, 24, '#f59e0b');
  circ(ctx, x - 16, y - 44, 19, '#fbbf24');
  poly(ctx, [[x - 32, y - 54], [x - 28, y - 74], [x - 16, y - 60]], '#f59e0b');
  poly(ctx, [[x - 12, y - 60], [x - 2, y - 76], [x + 2, y - 54]], '#f59e0b');
  poly(ctx, [[x - 28, y - 58], [x - 26, y - 68], [x - 19, y - 59]], '#fda4af');
  if (awake) {
    circ(ctx, x - 22, y - 46, 3.4, '#1e1b2e');
    circ(ctx, x - 9, y - 46, 3.4, '#1e1b2e');
    circ(ctx, x - 23, y - 47, 1.2, '#fff');
    circ(ctx, x - 10, y - 47, 1.2, '#fff');
  } else {
    line(ctx, x - 26, y - 46, x - 18, y - 46, '#1e1b2e', 3);
    line(ctx, x - 13, y - 46, x - 5, y - 46, '#1e1b2e', 3);
    label(ctx, 'z', x + 8, y - 72, 17, '#a5f3fc', 'center', 'Chakra Petch');
    label(ctx, 'z', x + 20, y - 88, 13, '#a5f3fc', 'center', 'Chakra Petch');
  }
  poly(ctx, [[x - 18, y - 38], [x - 13, y - 38], [x - 15.5, y - 34]], '#f472b6');
  for (const dx of [-8, 2, 12]) line(ctx, x + dx, y - 34, x + dx - 3, y - 12, 'rgba(146,64,14,0.55)', 4);
  ell(ctx, x - 20, y + 4, 12, 6, '#fbbf24');
  ell(ctx, x + 14, y + 4, 12, 6, '#fbbf24');
}

function scooter(ctx, x, y, headlight) {
  glow(ctx, x + 62, y - 58, headlight ? 70 : 0, 'rgba(255,240,170,0.9)', 0.55);
  circ(ctx, x - 44, y, 21, '#12082e');
  circ(ctx, x - 44, y, 9, '#94a3b8');
  circ(ctx, x + 52, y, 21, '#12082e');
  circ(ctx, x + 52, y, 9, '#94a3b8');
  poly(ctx, [[x - 52, y - 8], [x - 30, y - 44], [x + 6, y - 40], [x + 22, y - 10], [x - 6, y - 2]], '#e11d78');
  fillRR(ctx, x - 46, y - 56, 52, 13, 6, '#1e1b2e');
  poly(ctx, [[x + 26, y - 66], [x + 50, y - 62], [x + 58, y - 8], [x + 34, y - 6]], '#f43f8e');
  line(ctx, x + 34, y - 64, x + 18, y - 84, '#cbd5e1', 6);
  line(ctx, x + 6, y - 86, x + 30, y - 84, '#1e1b2e', 7);
  circ(ctx, x + 52, y - 58, 10, headlight ? '#fef9c3' : '#475569');
  if (headlight) poly(ctx, [[x + 58, y - 64], [x + 128, y - 40], [x + 128, y - 6], [x + 58, y - 50]], 'rgba(254,249,195,0.20)');
  fillRR(ctx, x - 66, y - 78, 34, 30, 6, '#0ea5b7');
  label(ctx, 'GO', x - 49, y - 62, 13, '#ecfeff');
}

export function paintMarket(ctx, side, t) {
  const B = side === 'B';
  ctx.fillStyle = grad(ctx, 0, 0, 0, 600, [[0, '#0b0530'], [0.55, '#2b1055'], [1, '#4a1042']]);
  ctx.fillRect(0, 0, 600, 600);
  starfield(ctx, 41, 70, 230, t);
  // moon: full on A, crescent on B
  glow(ctx, 512, 74, 74, 'rgba(255,241,180,0.85)', 0.6);
  circ(ctx, 512, 74, 34, '#fef3c7');
  circ(ctx, 500, 64, 7, '#fde68a');
  circ(ctx, 524, 86, 5, '#fde68a');
  if (B) circ(ctx, 492, 62, 30, '#150842');
  // rooftops
  building(ctx, 8, 150, 118, 210, '#1d0f42', 7, B);
  building(ctx, 452, 138, 140, 222, '#1a0d3d', 13, false);
  building(ctx, 150, 178, 96, 182, '#170b38', 23, false);
  // string lights across the lane
  for (const [y0, sag] of [[118, 46], [158, 38]]) {
    ctx.strokeStyle = 'rgba(10,4,30,0.9)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-6, y0);
    ctx.quadraticCurveTo(300, y0 + sag * 2, 606, y0 - 8);
    ctx.stroke();
    const cols = ['#ff4fa3', '#22d3ee', '#ffd166', '#a78bfa', '#34d399'];
    for (let i = 0; i < 15; i++) {
      const u = i / 14;
      const x = -6 + u * 612;
      const y = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * (y0 + sag * 2) + u * u * (y0 - 8);
      glow(ctx, x, y + 8, 16, cols[i % 5], 0.55);
      circ(ctx, x, y + 8, 5, cols[i % 5]);
    }
  }
  // ground + cobbles + puddle
  ctx.fillStyle = grad(ctx, 0, 452, 0, 600, [[0, '#2a1150'], [1, '#12082e']]);
  ctx.fillRect(0, 452, 600, 148);
  const rand = rng(99);
  for (let i = 0; i < 46; i++) {
    ell(ctx, rand() * 600, 466 + rand() * 124, 16 + rand() * 22, 5 + rand() * 5, 'rgba(167,139,250,0.13)');
  }
  ell(ctx, 300, 556, 118, 17, 'rgba(34,211,238,0.20)');
  ell(ctx, 262, 552, 44, 6, 'rgba(255,79,163,0.35)');
  ell(ctx, 348, 560, 36, 5, 'rgba(255,209,102,0.35)');
  // stalls
  stall(ctx, 26, 470, 168, '#ff4fa3', '#ffe3f1', 'NOODLE', '#22d3ee', false);
  stall(ctx, 216, 478, 168, '#f59e0b', '#fff3d6', B ? 'TEE' : 'TEA', '#ffd166', B);
  stall(ctx, 406, 470, 168, '#06b6d4', '#d9fbff', 'TOYS', '#ff4fa3', false);
  // stall goods
  jar(ctx, 66, 408, '#22d3ee'); jar(ctx, 102, 408, '#ff4fa3', 1.12); jar(ctx, 140, 408, '#a78bfa');
  star(ctx, 172, 384, 13, '#ffd166');
  fruitPile(ctx, 262, 392, ['#fb923c', '#facc15', '#f87171'], B ? '#ec4899' : '#fb923c');
  jar(ctx, 338, 416, '#34d399', 0.92); jar(ctx, 364, 416, '#f472b6', 0.92);
  // toys: ball, rocket, drum
  circ(ctx, 452, 392, 19, '#ff4fa3');
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(452, 392, 19, 0.4, 2.4); ctx.stroke();
  poly(ctx, [[512, 356], [528, 392], [496, 392]], '#e2e8f0');
  circ(ctx, 512, 380, 7, '#22d3ee');
  poly(ctx, [[498, 392], [484, 410], [500, 408]], '#f43f5e');
  poly(ctx, [[526, 392], [540, 410], [524, 408]], '#f43f5e');
  fillRR(ctx, 536, 388, 34, 24, 5, '#ffd166');
  line(ctx, 536, 396, 570, 396, '#b45309', 4);
  // lanterns (the middle pink one vanishes on B)
  lantern(ctx, 110, 262, '#ff4fa3');
  if (!B) lantern(ctx, 300, 252, '#ffb020', 1.1);
  lantern(ctx, 490, 262, '#22d3ee');
  lantern(ctx, 196, 300, '#a78bfa', 0.8);
  lantern(ctx, 404, 300, '#34d399', 0.8);
  // crate + cat, scooter
  fillRR(ctx, 58, 486, 96, 58, 6, '#6d3410');
  line(ctx, 58, 505, 154, 505, '#4a2208', 5);
  line(ctx, 58, 525, 154, 525, '#4a2208', 5);
  line(ctx, 84, 486, 84, 544, '#4a2208', 5);
  line(ctx, 128, 486, 128, 544, '#4a2208', 5);
  cat(ctx, 106, 486, !B);
  scooter(ctx, 452, 532, !B);
  // paper scraps + glow pools
  glow(ctx, 110, 470, 90, 'rgba(255,79,163,0.7)', 0.28);
  glow(ctx, 490, 470, 90, 'rgba(34,211,238,0.7)', 0.28);
  vignette(ctx);
}

export const marketScene = {
  id: 'market',
  name: 'MIDNIGHT MARKET',
  sub: 'Lanterns, noodles and one lying cat',
  time: 150,
  paint: paintMarket,
  diffs: [
    { x: 512, y: 74, r: 44, label: 'THE MOON WENT CRESCENT' },
    { x: 50, y: 176, r: 34, label: 'A WINDOW WENT DARK' },
    { x: 300, y: 252, r: 42, label: 'THE GOLD LANTERN VANISHED' },
    { x: 300, y: 349, r: 40, label: 'TEA BECAME TEE' },
    { x: 354, y: 304, r: 32, label: 'AN AWNING STRIPE TURNED CYAN' },
    { x: 261, y: 356, r: 36, label: 'THE TOP ORANGE TURNED PINK' },
    { x: 104, y: 448, r: 52, label: 'THE CAT FELL ASLEEP' },
    { x: 504, y: 474, r: 42, label: 'THE HEADLIGHT WENT OUT' },
  ],
};
