// Scene 2 — Clockwork Observatory. A rooftop dome, brass telescope and an
// owl who notices everything. Side B fudges a planet ring, a constellation,
// the telescope, a gear, the owl, candles, the dome window, a book spine
// and the clock hands.
import { grad, rr, fillRR, circ, ell, poly, line, glow, label, star, starfield, vignette, rng } from './helpers.js';

function gear(ctx, x, y, r, color, teeth, rot) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = color;
  for (let i = 0; i < teeth; i++) {
    ctx.save();
    ctx.rotate((i / teeth) * Math.PI * 2);
    fillRR(ctx, -r * 0.16, -r * 1.18, r * 0.32, r * 0.42, 3, color);
    ctx.restore();
  }
  circ(ctx, 0, 0, r, color);
  circ(ctx, 0, 0, r * 0.62, '#1b0f3d');
  circ(ctx, 0, 0, r * 0.3, color);
  circ(ctx, 0, 0, r * 0.13, '#0d0620');
  ctx.restore();
}

function planet(ctx, x, y, r, color, ring) {
  glow(ctx, x, y, r * 2.4, color, 0.4);
  circ(ctx, x, y, r, color);
  ell(ctx, x - r * 0.3, y - r * 0.25, r * 0.55, r * 0.22, 'rgba(255,255,255,0.35)', -0.4);
  ell(ctx, x + r * 0.25, y + r * 0.35, r * 0.5, r * 0.18, 'rgba(0,0,0,0.22)', -0.3);
  if (ring) {
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.ellipse(x, y, r * 1.75, r * 0.5, -0.32, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,79,163,0.8)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(x, y, r * 1.95, r * 0.58, -0.32, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function owl(ctx, x, y, wink) {
  ell(ctx, x, y, 30, 38, '#7c4a21');
  ell(ctx, x, y + 12, 20, 24, '#e7c48a');
  poly(ctx, [[x - 26, y - 30], [x - 14, y - 48], [x - 6, y - 30]], '#7c4a21');
  poly(ctx, [[x + 26, y - 30], [x + 14, y - 48], [x + 6, y - 30]], '#7c4a21');
  circ(ctx, x - 13, y - 18, 13, '#fff7e0');
  circ(ctx, x + 13, y - 18, 13, '#fff7e0');
  if (wink) {
    line(ctx, x - 20, y - 18, x - 6, y - 18, '#1e1b2e', 4);
  } else {
    circ(ctx, x - 13, y - 18, 6, '#1e1b2e');
    circ(ctx, x - 15, y - 20, 2, '#fff');
  }
  circ(ctx, x + 13, y - 18, 6, '#1e1b2e');
  circ(ctx, x + 11, y - 20, 2, '#fff');
  poly(ctx, [[x - 6, y - 6], [x + 6, y - 6], [x, y + 3]], '#f59e0b');
  ell(ctx, x - 30, y + 8, 10, 24, '#5d3717', 0.35);
  ell(ctx, x + 30, y + 8, 10, 24, '#5d3717', -0.35);
  for (const dx of [-10, 0, 10]) line(ctx, x + dx, y + 2, x + dx, y + 24, 'rgba(124,74,33,0.6)', 4);
  line(ctx, x - 12, y + 38, x - 12, y + 46, '#f59e0b', 5);
  line(ctx, x + 12, y + 38, x + 12, y + 46, '#f59e0b', 5);
}

function candle(ctx, x, y, lit, h = 34) {
  fillRR(ctx, x - 8, y - h, 16, h, 4, '#f5e6c8');
  fillRR(ctx, x - 8, y - h, 6, h, 3, 'rgba(255,255,255,0.55)');
  line(ctx, x, y - h, x, y - h - 7, '#3f2a12', 3);
  if (lit) {
    glow(ctx, x, y - h - 16, 30, 'rgba(255,180,60,0.9)', 0.6);
    ell(ctx, x, y - h - 15, 6, 11, '#ffb020');
    ell(ctx, x, y - h - 12, 3, 6, '#fff3c4');
  }
}

function bookRow(ctx, x, y, flipSpine) {
  const cols = ['#e11d78', '#06b6d4', '#f59e0b', '#7c3aed', '#059669'];
  cols.forEach((c, i) => {
    const col = flipSpine && i === 2 ? '#22d3ee' : c;
    fillRR(ctx, x + i * 24, y - 52 - (i % 2) * 8, 20, 52 + (i % 2) * 8, 3, col);
    fillRR(ctx, x + i * 24 + 3, y - 44 - (i % 2) * 8, 14, 5, 2, 'rgba(255,255,255,0.75)');
    star(ctx, x + i * 24 + 10, y - 22, 6, '#ffd166');
  });
  fillRR(ctx, x - 8, y, 136, 9, 4, '#4a2c14');
}

export function paintObservatory(ctx, side, t) {
  const B = side === 'B';
  ctx.fillStyle = grad(ctx, 0, 0, 0, 600, [[0, '#05021f'], [0.6, '#1c0b45'], [1, '#341056']]);
  ctx.fillRect(0, 0, 600, 600);
  starfield(ctx, 77, 110, 330, t);
  // aurora ribbons
  for (let band = 0; band < 3; band++) {
    ctx.save();
    ctx.globalAlpha = 0.16 - band * 0.035;
    ctx.fillStyle = ['#34d399', '#22d3ee', '#a78bfa'][band];
    ctx.beginPath();
    ctx.moveTo(0, 92 + band * 26);
    for (let x = 0; x <= 600; x += 30) {
      ctx.lineTo(x, 92 + band * 26 + Math.sin(x / 95 + band + t * 0.35) * 22);
    }
    ctx.lineTo(600, 0);
    ctx.lineTo(0, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  planet(ctx, 104, 104, 34, '#f472b6', !B);
  planet(ctx, 512, 84, 20, '#22d3ee', false);
  circ(ctx, 452, 150, 10, '#ffd166');
  // constellation (one star missing on B)
  const con = [[238, 66], [282, 96], [326, 72], [362, 112], [408, 88]];
  ctx.strokeStyle = 'rgba(165,243,252,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  con.forEach(([x, y], i) => {
    if (B && i === 2) return;
    if (i === 0 || (B && i === 3)) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  });
  ctx.stroke();
  con.forEach(([x, y], i) => {
    if (B && i === 2) return;
    glow(ctx, x, y, 18, 'rgba(165,243,252,0.9)', 0.6);
    star(ctx, x, y, 9, '#e0faff', 4);
  });
  // distant city
  const rand = rng(31);
  for (let x = 0; x < 600; x += 42) {
    const h = 52 + rand() * 70;
    fillRR(ctx, x + 3, 452 - h, 36, h, 3, '#12082e');
    for (let i = 0; i < 7; i++) {
      if (rand() > 0.45) fillRR(ctx, x + 9 + rand() * 20, 452 - h + 8 + rand() * (h - 18), 5, 7, 1, '#ffd166');
    }
  }
  // rooftop floor + railing
  ctx.fillStyle = grad(ctx, 0, 452, 0, 600, [[0, '#2a1454'], [1, '#140833']]);
  ctx.fillRect(0, 452, 600, 148);
  for (let x = 14; x < 600; x += 34) line(ctx, x, 452, x, 492, '#0d0620', 5);
  line(ctx, 0, 454, 600, 454, '#3b1d78', 7);
  line(ctx, 0, 492, 600, 492, '#241047', 5);
  for (let i = 0; i < 8; i++) ell(ctx, 60 + i * 70, 548 + (i % 2) * 22, 30, 7, 'rgba(167,139,250,0.14)');
  // dome building left
  fillRR(ctx, 36, 330, 196, 126, 8, '#2c1660');
  fillRR(ctx, 36, 330, 196, 16, 8, '#4b2382');
  ctx.fillStyle = grad(ctx, 40, 190, 230, 340, [[0, '#7c3aed'], [1, '#31135f']]);
  ctx.beginPath();
  ctx.arc(134, 334, 104, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  for (let i = -3; i <= 3; i++) {
    ctx.strokeStyle = 'rgba(224,196,255,0.4)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(134, 334, 104, Math.PI + (i + 3.5) * 0.42, Math.PI + (i + 4.5) * 0.42);
    ctx.stroke();
    line(ctx, 134, 334, 134 + Math.cos(Math.PI + (i + 3.5) * 0.42) * 104, 334 + Math.sin(Math.PI + (i + 3.5) * 0.42) * 104, 'rgba(224,196,255,0.28)', 3);
  }
  // dome slit + window (dark on B)
  poly(ctx, [[150, 238], [176, 252], [150, 334], [128, 334]], '#0b0530');
  glow(ctx, 86, 392, B ? 0 : 44, 'rgba(255,209,102,0.9)', 0.55);
  fillRR(ctx, 66, 368, 40, 48, 18, B ? '#1d0f42' : '#ffd166');
  line(ctx, 86, 368, 86, 416, '#7c4a21', 4);
  line(ctx, 66, 392, 106, 392, '#7c4a21', 4);
  fillRR(ctx, 150, 382, 46, 74, 20, '#170b38');
  circ(ctx, 186, 420, 4, '#ffd166');
  star(ctx, 134, 216, 13, '#ffd166');
  // clock on the dome wall (hands move on B)
  circ(ctx, 134, 300, 27, '#f8f3df');
  ctx.strokeStyle = '#b45309';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(134, 300, 27, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    line(ctx, 134 + Math.cos(a) * 20, 300 + Math.sin(a) * 20, 134 + Math.cos(a) * 24, 300 + Math.sin(a) * 24, '#7c4a21', 3);
  }
  const hourA = B ? -0.6 : -2.2;
  const minA = B ? 2.4 : 0.7;
  line(ctx, 134, 300, 134 + Math.cos(hourA) * 13, 300 + Math.sin(hourA) * 13, '#1e1b2e', 5);
  line(ctx, 134, 300, 134 + Math.cos(minA) * 19, 300 + Math.sin(minA) * 19, '#e11d78', 4);
  circ(ctx, 134, 300, 4, '#1e1b2e');
  // telescope center-right (brass on A, teal + steeper on B)
  const tube = B ? '#0ea5b7' : '#d97706';
  const lift = B ? -26 : 0;
  line(ctx, 392, 420, 348, 512, '#3f2a12', 10);
  line(ctx, 392, 420, 438, 512, '#3f2a12', 10);
  line(ctx, 392, 420, 392, 516, '#54380f', 10);
  circ(ctx, 392, 420, 17, '#7c4a21');
  ctx.save();
  ctx.translate(392, 412);
  ctx.rotate(B ? -0.72 : -0.52);
  fillRR(ctx, -118, -21, 236, 42, 20, tube);
  fillRR(ctx, -118, -21, 236, 14, 7, 'rgba(255,255,255,0.35)');
  fillRR(ctx, 92, -27, 34, 54, 10, '#1e1b2e');
  ell(ctx, 126, 0, 7, 24, '#a5f3fc');
  fillRR(ctx, -142, -12, 28, 24, 8, '#1e1b2e');
  for (const dx of [-70, -6, 58]) fillRR(ctx, dx, -25, 12, 50, 5, '#ffd166');
  ctx.restore();
  glow(ctx, 486, 330 + lift, 44, 'rgba(165,243,252,0.8)', 0.4);
  star(ctx, 486, 330 + lift, 10, '#e0faff', 4);
  // gears on a stand (big gear turns magenta on B)
  fillRR(ctx, 262, 452, 12, 62, 4, '#3f2a12');
  gear(ctx, 268, 428, 34, B ? '#e11d78' : '#f59e0b', 9, t * 0.25);
  gear(ctx, 322, 462, 24, '#22d3ee', 8, -t * 0.35);
  gear(ctx, 232, 478, 19, '#a78bfa', 8, t * 0.45);
  // table with books + candles, owl on perch
  fillRR(ctx, 428, 486, 150, 14, 5, '#4a2c14');
  fillRR(ctx, 442, 500, 12, 52, 4, '#33200e');
  fillRR(ctx, 552, 500, 12, 52, 4, '#33200e');
  bookRow(ctx, 438, 486, B);
  candle(ctx, 548, 486, true, 40);
  candle(ctx, 572, 486, !B, 28);
  line(ctx, 286, 540, 356, 540, '#4a2c14', 9);
  fillRR(ctx, 316, 540, 10, 34, 4, '#33200e');
  owl(ctx, 321, 492, B);
  // string lights from dome to telescope, crates and a potted star-plant
  ctx.strokeStyle = 'rgba(10,4,30,0.9)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(196, 268);
  ctx.quadraticCurveTo(360, 330, 556, 258);
  ctx.stroke();
  const bulbCols = ['#ff4fa3', '#ffd166', '#22d3ee', '#a78bfa'];
  for (let i = 0; i < 11; i++) {
    const u = i / 10;
    const x = (1 - u) * (1 - u) * 196 + 2 * (1 - u) * u * 360 + u * u * 556;
    const y = (1 - u) * (1 - u) * 268 + 2 * (1 - u) * u * 330 + u * u * 258;
    glow(ctx, x, y + 9, 15, bulbCols[i % 4], 0.55);
    circ(ctx, x, y + 9, 5, bulbCols[i % 4]);
  }
  fillRR(ctx, 52, 500, 64, 48, 6, '#6d3410');
  line(ctx, 52, 524, 116, 524, '#4a2208', 5);
  line(ctx, 84, 500, 84, 548, '#4a2208', 5);
  poly(ctx, [[548, 548], [584, 548], [576, 584], [556, 584]], '#b45309');
  for (const [dx, dy] of [[-16, -34], [0, -46], [16, -32], [-7, -24], [9, -22]]) {
    line(ctx, 566, 548, 566 + dx, 548 + dy, '#059669', 6);
    star(ctx, 566 + dx, 544 + dy, 8, '#ffd166');
  }
  // rug + scattered charts
  ell(ctx, 150, 548, 104, 24, 'rgba(225,29,120,0.28)');
  ell(ctx, 150, 548, 76, 16, 'rgba(34,211,238,0.22)');
  fillRR(ctx, 84, 522, 52, 36, 4, '#e7ddc4');
  star(ctx, 104, 538, 8, '#7c3aed', 4);
  line(ctx, 92, 550, 128, 532, '#94a3b8', 2);
  vignette(ctx);
}

export const observatoryScene = {
  id: 'observatory',
  name: 'CLOCKWORK OBSERVATORY',
  sub: 'The owl saw every change',
  time: 165,
  paint: paintObservatory,
  diffs: [
    { x: 104, y: 104, r: 52, label: 'THE PLANET LOST ITS RING' },
    { x: 326, y: 72, r: 34, label: 'A CONSTELLATION STAR IS GONE' },
    { x: 134, y: 300, r: 38, label: 'THE CLOCK HANDS MOVED' },
    { x: 86, y: 392, r: 40, label: 'THE DOME WINDOW WENT DARK' },
    { x: 430, y: 368, r: 52, label: 'THE TELESCOPE TURNED TEAL' },
    { x: 268, y: 428, r: 46, label: 'THE BIG GEAR TURNED MAGENTA' },
    { x: 486, y: 438, r: 40, label: 'A BOOK SPINE CHANGED COLOUR' },
    { x: 572, y: 448, r: 36, label: 'A CANDLE BLEW OUT' },
    { x: 321, y: 492, r: 48, label: 'THE OWL IS WINKING' },
  ],
};
