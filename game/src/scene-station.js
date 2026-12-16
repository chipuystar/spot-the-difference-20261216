// Scene 4 — Last Train to Aurora. A mountain platform at blue hour.
// Side B moves the clock, renames the destination, empties a window,
// flips the signal, restickers a suitcase, loses a pigeon, kills the
// lamp glow, steals the bench book, restripes the train and drops a star.
import { grad, rr, fillRR, circ, ell, poly, line, glow, label, star, starfield, vignette, rng } from './helpers.js';

function pine(ctx, x, y, s, color) {
  fillRR(ctx, x - 4 * s, y - 18 * s, 8 * s, 18 * s, 3, '#2a1608');
  for (let i = 0; i < 3; i++) {
    const w = (44 - i * 11) * s;
    const ty = y - 16 * s - i * 30 * s;
    poly(ctx, [[x - w / 2, ty], [x + w / 2, ty], [x, ty - 42 * s]], color);
  }
  circ(ctx, x, y - 118 * s, 4 * s, '#e0faff');
}

function pigeon(ctx, x, y, flip = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip, 1);
  ell(ctx, 0, 0, 17, 12, '#94a3b8');
  ell(ctx, -3, 2, 11, 8, '#cbd5e1');
  circ(ctx, 15, -9, 8, '#64748b');
  poly(ctx, [[22, -10], [31, -7], [22, -5]], '#f59e0b');
  circ(ctx, 17, -11, 2.2, '#0f172a');
  poly(ctx, [[-15, -2], [-30, -9], [-28, 4]], '#64748b');
  line(ctx, -2, 11, -2, 17, '#f472b6', 3);
  line(ctx, 6, 11, 6, 17, '#f472b6', 3);
  ctx.restore();
}

function suitcase(ctx, x, y, color, sticker) {
  fillRR(ctx, x - 34, y - 26, 68, 52, 9, color);
  fillRR(ctx, x - 34, y - 26, 68, 12, 6, 'rgba(255,255,255,0.28)');
  line(ctx, x - 12, y - 26, x - 12, y - 38, '#1e1b2e', 6);
  line(ctx, x + 12, y - 26, x + 12, y - 38, '#1e1b2e', 6);
  line(ctx, x - 12, y - 38, x + 12, y - 38, '#1e1b2e', 6);
  fillRR(ctx, x - 34, y - 4, 68, 8, 3, 'rgba(0,0,0,0.3)');
  if (sticker === 'star') star(ctx, x + 14, y + 12, 11, '#ffd166');
  else if (sticker === 'heart') {
    circ(ctx, x + 8, y + 9, 7, '#ff4fa3');
    circ(ctx, x + 20, y + 9, 7, '#ff4fa3');
    poly(ctx, [[x + 2, y + 12], [x + 26, y + 12], [x + 14, y + 28]], '#ff4fa3');
  }
  fillRR(ctx, x - 26, y + 8, 20, 13, 3, '#e0faff');
  label(ctx, 'AUR', x - 16, y + 15, 8, '#0369a1', 'center', 'Chakra Petch');
}

export function paintStation(ctx, side, t) {
  const B = side === 'B';
  ctx.fillStyle = grad(ctx, 0, 0, 0, 600, [[0, '#070b33'], [0.5, '#173a6e'], [1, '#3b2a63']]);
  ctx.fillRect(0, 0, 600, 600);
  starfield(ctx, 123, 90, 260, t);
  if (!B) { glow(ctx, 540, 58, 30, 'rgba(224,250,255,0.95)', 0.7); star(ctx, 540, 58, 13, '#ffffff', 4); }
  // aurora
  for (let band = 0; band < 3; band++) {
    ctx.save();
    ctx.globalAlpha = 0.20 - band * 0.045;
    ctx.fillStyle = ['#34d399', '#22d3ee', '#f472b6'][band];
    ctx.beginPath();
    ctx.moveTo(0, 74 + band * 30);
    for (let x = 0; x <= 600; x += 30) ctx.lineTo(x, 74 + band * 30 + Math.sin(x / 110 + band * 1.4 + t * 0.3) * 20);
    ctx.lineTo(600, 0); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  glow(ctx, 74, 82, 56, 'rgba(255,241,180,0.85)', 0.55);
  circ(ctx, 74, 82, 26, '#fef3c7');
  circ(ctx, 64, 74, 5, '#fde68a');
  // mountains + snow + pines
  poly(ctx, [[-10, 300], [120, 150], [250, 300]], '#1c2f5e');
  poly(ctx, [[92, 188], [120, 150], [150, 190], [132, 182], [118, 196], [106, 180]], '#e0faff');
  poly(ctx, [[170, 300], [330, 128], [480, 300]], '#16264e');
  poly(ctx, [[296, 168], [330, 128], [366, 170], [344, 160], [328, 178], [312, 158]], '#e0faff');
  poly(ctx, [[400, 300], [520, 176], [620, 300]], '#1c2f5e');
  poly(ctx, [[496, 204], [520, 176], [546, 206], [530, 198], [518, 210], [506, 196]], '#e0faff');
  pine(ctx, 44, 316, 0.9, '#0b3d34');
  pine(ctx, 556, 322, 1.0, '#0b3d34');
  pine(ctx, 506, 306, 0.7, '#0e4d42');
  pine(ctx, 96, 304, 0.65, '#0e4d42');
  // station canopy + sign + clock + board
  poly(ctx, [[30, 252], [570, 252], [540, 214], [60, 214]], '#241047');
  for (let i = 0; i < 10; i++) circ(ctx, 62 + i * 53, 252, 12, i % 2 ? '#ff4fa3' : '#22d3ee');
  fillRR(ctx, 196, 158, 208, 44, 10, '#12082e');
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3;
  rr(ctx, 196, 158, 208, 44, 10); ctx.stroke();
  glow(ctx, 300, 180, 80, 'rgba(255,209,102,0.8)', 0.35);
  label(ctx, 'AURORA LINE', 300, 181, 27, '#ffd166');
  // clock (hands move on B)
  line(ctx, 92, 214, 92, 238, '#0d0620', 7);
  circ(ctx, 92, 272, 34, '#f8f3df');
  ctx.strokeStyle = '#e11d78'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(92, 272, 34, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    line(ctx, 92 + Math.cos(a) * 25, 272 + Math.sin(a) * 25, 92 + Math.cos(a) * 29, 272 + Math.sin(a) * 29, '#334155', 3);
  }
  line(ctx, 92, 272, 92 + Math.cos(B ? 0.9 : -1.9) * 17, 272 + Math.sin(B ? 0.9 : -1.9) * 17, '#1e1b2e', 6);
  line(ctx, 92, 272, 92 + Math.cos(B ? -2.6 : 0.35) * 24, 272 + Math.sin(B ? -2.6 : 0.35) * 24, '#0369a1', 4);
  circ(ctx, 92, 272, 4, '#1e1b2e');
  // departure board (destination renames on B)
  fillRR(ctx, 428, 262, 150, 66, 8, '#0b1226');
  ctx.strokeStyle = '#22d3ee'; ctx.lineWidth = 3;
  rr(ctx, 428, 262, 150, 66, 8); ctx.stroke();
  label(ctx, 'DEPARTURES', 503, 278, 13, '#67e8f9', 'center', 'Chakra Petch');
  label(ctx, B ? '23:59  NOWHERE' : '23:59  AURORA', 503, 300, 16, '#ffd166', 'center', 'Chakra Petch');
  label(ctx, '00:40  COMET BAY', 503, 318, 12, '#a5f3fc', 'center', 'Chakra Petch');
  // train body
  fillRR(ctx, 118, 330, 384, 118, 26, '#312e81');
  fillRR(ctx, 118, 330, 384, 30, 15, '#4338ca');
  fillRR(ctx, 118, 402, 384, 20, 8, B ? '#22d3ee' : '#ff4fa3');
  label(ctx, 'AURORA EXPRESS', 310, 346, 19, '#e0e7ff');
  // windows; third passenger vanishes on B
  for (let i = 0; i < 5; i++) {
    const wx = 140 + i * 72;
    glow(ctx, wx + 26, 382, 34, 'rgba(255,209,102,0.75)', 0.4);
    fillRR(ctx, wx, 362, 52, 40, 10, '#ffd166');
    fillRR(ctx, wx, 362, 52, 13, 6, 'rgba(255,255,255,0.5)');
    if (!(B && i === 2)) {
      circ(ctx, wx + 26, 384, 11, '#312e81');
      ell(ctx, wx + 26, 402, 15, 9, '#312e81');
      if (i === 1) poly(ctx, [[wx + 14, 378], [wx + 38, 378], [wx + 26, 362]], '#e11d78');
      if (i === 3) { circ(ctx, wx + 18, 376, 6, '#312e81'); circ(ctx, wx + 34, 376, 6, '#312e81'); }
    }
  }
  // locomotive nose right
  poly(ctx, [[502, 344], [556, 372], [556, 448], [502, 448]], '#3730a3');
  fillRR(ctx, 512, 356, 34, 30, 8, '#a5f3fc');
  glow(ctx, 552, 416, 40, 'rgba(255,240,170,0.9)', 0.6);
  circ(ctx, 550, 416, 11, '#fef9c3');
  fillRR(ctx, 486, 300, 26, 44, 7, '#1e1b4b');
  for (let i = 0; i < 3; i++) {
    const sx = 499 + Math.sin(t * 1.6 + i * 2) * 7 + i * 13;
    circ(ctx, sx, 284 - i * 24, 13 + i * 6, 'rgba(224,231,255,0.5)');
  }
  // wheels + track
  for (const wx of [168, 252, 368, 452, 528]) {
    circ(ctx, wx, 462, 21, '#0f172a');
    circ(ctx, wx, 462, 9, '#94a3b8');
    line(ctx, wx - 16, 462, wx + 16, 462, '#64748b', 5);
    line(ctx, wx, 446, wx, 478, '#64748b', 5);
  }
  line(ctx, 0, 484, 600, 484, '#94a3b8', 6);
  for (let x = 12; x < 600; x += 36) fillRR(ctx, x, 488, 22, 8, 3, '#3f2a12');
  // platform
  ctx.fillStyle = grad(ctx, 0, 496, 0, 600, [[0, '#2a1a52'], [1, '#140833']]);
  ctx.fillRect(0, 496, 600, 104);
  line(ctx, 0, 500, 600, 500, '#ffd166', 5);
  const rand = rng(8);
  for (let i = 0; i < 26; i++) ell(ctx, rand() * 600, 514 + rand() * 76, 18 + rand() * 20, 4 + rand() * 4, 'rgba(167,139,250,0.15)');
  // signal (flips on B)
  fillRR(ctx, 34, 392, 10, 104, 4, '#1e293b');
  fillRR(ctx, 22, 340, 34, 62, 10, '#0b1226');
  glow(ctx, 39, 358, B ? 0 : 26, 'rgba(248,113,113,0.95)', 0.65);
  circ(ctx, 39, 358, 10, B ? '#450a0a' : '#f87171');
  glow(ctx, 39, 386, B ? 26 : 0, 'rgba(74,222,128,0.95)', 0.65);
  circ(ctx, 39, 386, 10, B ? '#4ade80' : '#052e16');
  // lamp (glow dies on B)
  line(ctx, 576, 496, 576, 392, '#1e293b', 8);
  line(ctx, 576, 392, 548, 378, '#1e293b', 7);
  if (!B) glow(ctx, 544, 382, 62, 'rgba(255,209,102,0.9)', 0.6);
  circ(ctx, 544, 382, 13, B ? '#475569' : '#fef3c7');
  poly(ctx, [[528, 374], [560, 374], [550, 358], [538, 358]], '#241047');
  // bench + book (book stolen on B) + suitcases + pigeons
  fillRR(ctx, 196, 528, 150, 12, 5, '#6d3410');
  fillRR(ctx, 196, 506, 150, 10, 5, '#7c4214');
  fillRR(ctx, 206, 540, 11, 34, 4, '#33200e');
  fillRR(ctx, 326, 540, 11, 34, 4, '#33200e');
  if (!B) {
    fillRR(ctx, 248, 512, 44, 16, 4, '#e11d78');
    fillRR(ctx, 252, 515, 36, 10, 3, '#fff7ed');
    line(ctx, 270, 515, 270, 525, '#cbd5e1', 3);
  }
  suitcase(ctx, 128, 548, '#0ea5b7', B ? 'heart' : 'star');
  suitcase(ctx, 424, 556, '#7c3aed', 'star');
  pigeon(ctx, 492, 540, -1);
  if (!B) pigeon(ctx, 530, 560, -1);
  pigeon(ctx, 66, 562, 1);
  vignette(ctx);
}

export const stationScene = {
  id: 'station',
  name: 'LAST TRAIN TO AURORA',
  sub: 'Mind the gap between pictures',
  time: 195,
  paint: paintStation,
  diffs: [
    { x: 540, y: 58, r: 34, label: 'THE BRIGHTEST STAR WENT OUT' },
    { x: 92, y: 272, r: 46, label: 'THE STATION CLOCK JUMPED' },
    { x: 503, y: 296, r: 52, label: 'THE TRAIN NOW GOES TO NOWHERE' },
    { x: 39, y: 372, r: 40, label: 'THE SIGNAL FLIPPED TO GREEN' },
    { x: 310, y: 384, r: 42, label: 'A PASSENGER VANISHED' },
    { x: 176, y: 412, r: 36, label: 'THE TRAIN STRIPE TURNED CYAN' },
    { x: 544, y: 382, r: 40, label: 'THE PLATFORM LAMP DIED' },
    { x: 270, y: 520, r: 40, label: 'THE BENCH BOOK WAS STOLEN' },
    { x: 142, y: 560, r: 40, label: 'THE SUITCASE STICKER CHANGED' },
    { x: 530, y: 560, r: 40, label: 'A PIGEON FLEW OFF' },
  ],
};
