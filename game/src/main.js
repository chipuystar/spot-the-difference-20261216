// Twin Shift — game state, input, HUD and the render loop.
// Two canvases paint the same scene; side B carries the lies. A twin cursor
// mirrors your aim on the other picture so your eyes can compare in place.
import { SCENES, MODES, sceneTime, starRating } from './scenes.js';
import { FxLayer, drawFoundMarker } from './fx.js';
import {
  unlockAudio, startMusic, setMuted, isMuted,
  sfxFind, sfxMiss, sfxHint, sfxWin, sfxLose, sfxClick,
} from './audio.js';

const $ = (id) => document.getElementById(id);
const canvasA = $('canvas-a');
const canvasB = $('canvas-b');
const ctxA = canvasA.getContext('2d');
const ctxB = canvasB.getContext('2d');
const fx = new FxLayer();
const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');

const store = {
  get(key, fallback) {
    try { const v = localStorage.getItem('twinshift-' + key); return v === null ? fallback : JSON.parse(v); }
    catch { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem('twinshift-' + key, JSON.stringify(value)); } catch { /* private mode */ }
  },
};

const game = {
  screen: 'menu', // menu | playing | paused | ended
  mode: 'campaign',
  level: 0,
  scene: SCENES[0],
  found: new Set(),
  freshAt: new Map(),
  score: 0,
  campaignScore: 0,
  combo: 1,
  mistakes: 0,
  hints: 3,
  timeLeft: 0,
  timeTotal: 0,
  elapsed: 0,
  aim: null, // {x, y, side}
  keysAim: { x: 300, y: 300, active: false },
  toastUntil: 0,
  stars: store.get('stars', [0, 0, 0, 0]),
  best: store.get('best', 0),
};

function fmtTime(sec) {
  if (!isFinite(sec)) return '∞';
  const s = Math.max(0, Math.ceil(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function toast(text, ms = 1900) {
  const el = $('toast');
  el.textContent = text;
  el.classList.add('show');
  game.toastUntil = performance.now() + ms;
}

function message(text) { $('message').textContent = text; }

function buildLevelRow() {
  const row = $('level-row');
  row.innerHTML = '';
  SCENES.forEach((scene, i) => {
    const btn = document.createElement('button');
    btn.className = 'level' + (i === game.level ? ' selected' : '');
    const stars = '★'.repeat(game.stars[i] || 0) + '☆'.repeat(3 - (game.stars[i] || 0));
    btn.innerHTML = `<div class="lv-num">${i + 1}</div><div class="lv-name">${scene.name}</div>` +
      `<div class="lv-meta">${scene.diffs.length} LIES · ${stars}</div>`;
    btn.addEventListener('click', () => { unlockAudio(); sfxClick(); selectLevel(i); });
    row.appendChild(btn);
  });
  $('best-line').textContent = game.best > 0 ? `★ BEST CAMPAIGN SCORE ${game.best.toLocaleString()} ★` : '';
}

function selectLevel(i) {
  game.level = i;
  startScene(i, false);
  buildLevelRow();
}

function startScene(i, playing = true) {
  game.level = i;
  game.scene = SCENES[i];
  game.found = new Set();
  game.freshAt = new Map();
  game.combo = 1;
  game.mistakes = 0;
  game.hints = 3;
  game.elapsed = 0;
  game.timeTotal = sceneTime(game.scene, game.mode);
  game.timeLeft = game.timeTotal;
  if (playing) game.screen = 'playing';
  $('scene-kicker').textContent = `SCENE ${i + 1} / ${SCENES.length} · ${MODES[game.mode].name}`;
  $('scene-name').textContent = game.scene.name;
  message(`${game.scene.sub} — ${game.scene.diffs.length} differences hide between the pictures.`);
  syncHud(true);
}

function syncHud(resetPips = false) {
  const total = game.scene.diffs.length;
  const left = total - game.found.size;
  const remain = $('remain-num');
  if (remain.textContent !== String(left)) {
    remain.textContent = String(left);
    remain.classList.remove('pop');
    void remain.offsetWidth;
    remain.classList.add('pop');
  }
  $('remain-of').textContent = `/ ${total} LEFT`;
  const pips = $('pips');
  if (resetPips || pips.children.length !== total) {
    pips.innerHTML = '';
    for (let i = 0; i < total; i++) {
      const pip = document.createElement('div');
      pip.className = 'pip';
      pips.appendChild(pip);
    }
  }
  [...pips.children].forEach((pip, i) => pip.classList.toggle('found', i < game.found.size));
  $('score-num').textContent = (game.campaignScore + game.score).toLocaleString();
  const combo = $('combo');
  combo.textContent = `COMBO ×${game.combo}`;
  combo.classList.toggle('hot', game.combo >= 3);
  $('hint-count').textContent = String(game.hints);
  $('btn-hint').disabled = game.hints <= 0 || game.screen !== 'playing';
  const timer = $('timer-num');
  timer.textContent = fmtTime(game.timeLeft);
  const danger = isFinite(game.timeLeft) && game.timeLeft <= 20 && game.screen === 'playing';
  timer.classList.toggle('danger', danger);
  const fill = $('timer-fill');
  fill.style.width = isFinite(game.timeTotal) && game.timeTotal > 0
    ? `${Math.max(0, Math.min(100, (game.timeLeft / game.timeTotal) * 100))}%`
    : '100%';
  fill.classList.toggle('danger', danger);
}

function showCard(which) {
  $('overlay').classList.toggle('show', which !== null);
  for (const id of ['card-menu', 'card-pause', 'card-end']) {
    $(id).classList.toggle('hidden', id !== which);
  }
}

function toMenu() {
  game.screen = 'menu';
  game.campaignScore = 0;
  game.score = 0;
  startScene(game.level, false);
  buildLevelRow();
  showCard('card-menu');
  syncHud(true);
}

function play() {
  unlockAudio();
  startMusic();
  sfxClick();
  game.campaignScore = 0;
  game.score = 0;
  startScene(game.level, true);
  showCard(null);
  toast(`${game.scene.name} — FIND ${game.scene.diffs.length}!`);
}

function pauseToggle() {
  if (game.screen === 'playing') {
    game.screen = 'paused';
    showCard('card-pause');
  } else if (game.screen === 'paused') {
    game.screen = 'playing';
    showCard(null);
  }
  syncHud();
}

function endScene(won) {
  game.screen = 'ended';
  const total = game.scene.diffs.length;
  const timeBonus = won && isFinite(game.timeLeft) ? Math.floor(game.timeLeft) * 5 : 0;
  if (won) game.score += timeBonus;
  const stars = starRating(game.found.size, total, game.mistakes, game.timeLeft, game.timeTotal);
  if (won && stars > (game.stars[game.level] || 0)) {
    game.stars[game.level] = stars;
    store.set('stars', game.stars);
  }
  game.campaignScore += game.score;
  const sceneScore = game.score;
  game.score = 0;
  if (won && game.level === SCENES.length - 1 && game.mode === 'campaign') {
    if (game.campaignScore > game.best) {
      game.best = game.campaignScore;
      store.set('best', game.best);
    }
  }
  $('end-kicker').textContent = won ? `SCENE ${game.level + 1} CLEAR` : 'TIME UP';
  $('end-title').textContent = won
    ? (game.level === SCENES.length - 1 ? 'MASTER OF LIES!' : 'EVERY LIE FOUND!')
    : `${total - game.found.size} LIES ESCAPED…`;
  $('end-stars').innerHTML = [1, 2, 3]
    .map((n) => (n <= stars ? '★' : '<span class="dim">★</span>')).join('');
  $('end-stats').innerHTML =
    `<div><b>${game.found.size}/${total}</b><span>FOUND</span></div>` +
    `<div><b>${fmtTime(game.elapsed)}</b><span>TIME</span></div>` +
    `<div><b>${game.mistakes}</b><span>MISTAKES</span></div>` +
    `<div><b>${sceneScore.toLocaleString()}</b><span>SCORE${timeBonus ? ` (+${timeBonus} TIME)` : ''}</span></div>`;
  $('btn-next').textContent = game.level === SCENES.length - 1 ? '▶  PLAY AGAIN' : '▶  NEXT SCENE';
  showCard('card-end');
  if (won) { sfxWin(); fx.burst(300, 240, 60); } else sfxLose();
  syncHud();
}

function nearestDiff(x, y) {
  let best = null;
  let bestDist = Infinity;
  game.scene.diffs.forEach((diff, i) => {
    if (game.found.has(i)) return;
    const d = Math.hypot(diff.x - x, diff.y - y);
    if (d < bestDist) { bestDist = d; best = { diff, i, d }; }
  });
  return best && best.d <= Math.max(38, best.diff.r) ? best : null;
}

function mark(x, y, side) {
  if (game.screen !== 'playing') return;
  unlockAudio();
  const hit = nearestDiff(x, y);
  if (hit) {
    game.found.add(hit.i);
    game.freshAt.set(hit.i, performance.now());
    const points = (100 + Math.min(game.combo - 1, 7) * 25) * (game.mode === 'blitz' ? 2 : 1);
    game.score += points;
    game.combo = Math.min(9, game.combo + 1);
    fx.burst(hit.diff.x, hit.diff.y, 30);
    fx.ripple(hit.diff.x, hit.diff.y, true);
    fx.popup(hit.diff.x, Math.max(46, hit.diff.y - 56), `+${points}`);
    sfxFind(game.combo);
    toast(`✓ ${hit.diff.label}`);
    const left = game.scene.diffs.length - game.found.size;
    message(left > 0 ? `Found it! ${left} ${left === 1 ? 'lie remains' : 'lies remain'} — keep scanning.` : 'That was the last one!');
    syncHud();
    if (left === 0) setTimeout(() => endScene(true), 650);
  } else {
    game.mistakes++;
    game.combo = 1;
    fx.ripple(x, y, false);
    sfxMiss();
    const panel = side === 'A' ? $('panel-a') : $('panel-b');
    panel.classList.remove('shake');
    void panel.offsetWidth;
    panel.classList.add('shake');
    if (game.mode !== 'zen' && isFinite(game.timeLeft)) {
      game.timeLeft = Math.max(0, game.timeLeft - 5);
      toast('✗ NOT A DIFFERENCE · −5s', 1100);
    } else {
      toast('✗ NOT A DIFFERENCE', 1100);
    }
    message('Nope — that detail is identical. Compare the twin cursor rings.');
    syncHud();
  }
}

function useHint() {
  if (game.screen !== 'playing' || game.hints <= 0) return;
  const remaining = game.scene.diffs
    .map((diff, i) => ({ diff, i }))
    .filter(({ i }) => !game.found.has(i));
  if (!remaining.length) return;
  game.hints--;
  game.score = Math.max(0, game.score - 50);
  const pick = remaining[Math.floor(Math.random() * remaining.length)];
  fx.showHint(pick.diff.x, pick.diff.y);
  sfxHint();
  toast('💡 SOMETHING SHIFTS INSIDE THE RING', 1500);
  message('Hint ring shrinking on both pictures — look inside it. (−50 score)');
  syncHud();
}

function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * 600,
    y: ((event.clientY - rect.top) / rect.height) * 600,
  };
}

for (const [canvas, side] of [[canvasA, 'A'], [canvasB, 'B']]) {
  canvas.addEventListener('pointermove', (event) => {
    const p = canvasPoint(canvas, event);
    game.aim = { ...p, side };
    game.keysAim.active = false;
  });
  canvas.addEventListener('pointerleave', () => { if (game.aim && game.aim.side === side) game.aim = null; });
  canvas.addEventListener('pointerdown', (event) => {
    const p = canvasPoint(canvas, event);
    game.aim = { ...p, side };
    mark(p.x, p.y, side);
  });
}

document.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) event.preventDefault();
  unlockAudio();
  if (key === 'm') { toggleSound(); return; }
  if (key === 'escape') { if (game.screen !== 'menu') toMenu(); return; }
  if (game.screen === 'menu' && (key === 'enter' || key === ' ')) { play(); return; }
  if (key === 'p') { pauseToggle(); return; }
  if (game.screen !== 'playing') return;
  if (key === 'h') useHint();
  else if (key === 'r') { startScene(game.level, true); toast('SCENE RESTARTED', 1000); }
  else if (['1', '2', '3', '4'].includes(key)) {
    const i = Number(key) - 1;
    if (i < SCENES.length) { startScene(i, true); toast(SCENES[i].name, 1200); }
  } else if (key.startsWith('arrow')) {
    game.keysAim.active = true;
    const step = event.shiftKey ? 42 : 16;
    if (key === 'arrowleft') game.keysAim.x -= step;
    if (key === 'arrowright') game.keysAim.x += step;
    if (key === 'arrowup') game.keysAim.y -= step;
    if (key === 'arrowdown') game.keysAim.y += step;
    game.keysAim.x = Math.max(8, Math.min(592, game.keysAim.x));
    game.keysAim.y = Math.max(8, Math.min(592, game.keysAim.y));
  } else if (key === 'enter' || key === ' ') {
    if (game.keysAim.active) mark(game.keysAim.x, game.keysAim.y, 'A');
  }
});

function toggleSound() {
  unlockAudio();
  const muted = setMuted(!isMuted());
  $('btn-sound').textContent = muted ? '✕' : '♪';
  $('btn-sound').style.opacity = muted ? '0.55' : '1';
  if (!muted) { startMusic(); sfxClick(); }
}

$('btn-play').addEventListener('click', play);
$('btn-hint').addEventListener('click', useHint);
$('btn-pause').addEventListener('click', () => { unlockAudio(); sfxClick(); pauseToggle(); });
$('btn-sound').addEventListener('click', toggleSound);
$('btn-menu').addEventListener('click', () => { unlockAudio(); sfxClick(); toMenu(); });
$('btn-resume').addEventListener('click', pauseToggle);
$('btn-restart').addEventListener('click', () => { startScene(game.level, true); showCard(null); });
$('btn-quit').addEventListener('click', toMenu);
$('btn-replay').addEventListener('click', () => { startScene(game.level, true); showCard(null); });
$('btn-end-menu').addEventListener('click', toMenu);
$('btn-next').addEventListener('click', () => {
  const next = game.level === SCENES.length - 1 ? 0 : game.level + 1;
  if (next === 0) game.campaignScore = 0;
  startScene(next, true);
  showCard(null);
  toast(`${game.scene.name} — FIND ${game.scene.diffs.length}!`);
});
$('mode-row').addEventListener('click', (event) => {
  const btn = event.target.closest('.mode');
  if (!btn) return;
  unlockAudio();
  sfxClick();
  game.mode = btn.dataset.mode;
  [...$('mode-row').children].forEach((el) => el.classList.toggle('selected', el === btn));
  startScene(game.level, false);
});

// ---------- drawing ----------
function drawAim(ctx, x, y, color, t, ghost) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = ghost ? 3 : 4;
  ctx.setLineDash(ghost ? [7, 8] : []);
  ctx.lineDashOffset = -t * 40;
  ctx.shadowColor = color;
  ctx.shadowBlur = 12;
  ctx.beginPath();
  ctx.arc(x, y, 26 + Math.sin(t * 5) * 2.5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.lineWidth = 3;
  for (const [dx, dy] of [[0, -38], [0, 38], [-38, 0], [38, 0]]) {
    ctx.beginPath();
    ctx.moveTo(x + dx * 0.72, y + dy * 0.72);
    ctx.lineTo(x + dx, y + dy);
    ctx.stroke();
  }
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPanel(ctx, side, t) {
  game.scene.paint(ctx, side, t);
  const now = performance.now();
  game.found.forEach((i) => {
    const diff = game.scene.diffs[i];
    const fresh = Math.min(1, (now - (game.freshAt.get(i) || 0)) / 420);
    drawFoundMarker(ctx, diff.x, diff.y, diff.r, t, fresh);
  });
  fx.draw(ctx, t);
  if (game.screen === 'playing' || SHOT) {
    if (game.keysAim.active) {
      drawAim(ctx, game.keysAim.x, game.keysAim.y, side === 'A' ? '#22d3ee' : '#ff4fa3', t, side === 'B');
    } else if (game.aim) {
      const mine = game.aim.side === side;
      drawAim(ctx, game.aim.x, game.aim.y, mine ? '#ffffff' : '#ffd166', t, !mine);
    }
  }
}

let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  const t = SHOT ? 2.35 : now / 1000;
  if (game.screen === 'playing' && !SHOT) {
    game.elapsed += dt;
    if (isFinite(game.timeLeft)) {
      game.timeLeft -= dt;
      if (game.timeLeft <= 0) {
        game.timeLeft = 0;
        syncHud();
        endScene(false);
      }
    }
    fx.update(dt);
    syncHud();
  } else if (!SHOT) {
    fx.update(dt);
  }
  if (game.toastUntil && now > game.toastUntil) {
    $('toast').classList.remove('show');
    game.toastUntil = 0;
  }
  drawPanel(ctxA, 'A', t);
  drawPanel(ctxB, 'B', t);
  requestAnimationFrame(frame);
}

// ---------- screenshot staging (?shot=cover|observatory|reef|station) ----------
function stageShot(name) {
  const plan = {
    cover: { level: 0, found: [1, 2, 6], score: 425, combo: 4, time: 96, aim: { x: 261, y: 356, side: 'B' }, toast: '✓ THE CAT FELL ASLEEP' },
    observatory: { level: 1, found: [0, 4, 8], score: 780, combo: 3, time: 118, aim: { x: 326, y: 72, side: 'A' }, toast: '✓ THE OWL IS WINKING' },
    reef: { level: 2, found: [3, 5, 8], score: 1150, combo: 5, time: 121, aim: { x: 96, y: 120, side: 'B' }, toast: '✓ THE TREASURE CHEST SLAMMED SHUT' },
    station: { level: 3, found: [1, 4, 7, 9], score: 1625, combo: 4, time: 132, aim: { x: 39, y: 372, side: 'A' }, toast: '✓ A PASSENGER VANISHED' },
  }[name] || { level: 0, found: [], score: 0, combo: 1, time: 150, aim: null, toast: '' };
  game.mode = 'campaign';
  startScene(plan.level, true);
  plan.found.forEach((i) => { game.found.add(i); game.freshAt.set(i, performance.now() - 1000); });
  game.score = plan.score;
  game.combo = plan.combo;
  game.timeLeft = plan.time;
  game.hints = 2;
  game.aim = plan.aim;
  showCard(null);
  if (plan.toast) toast(plan.toast, 60000);
  message(`${game.scene.sub} — ${game.scene.diffs.length - plan.found.length} lies still hiding. Click either picture!`);
  syncHud(true);
}

buildLevelRow();
if (SHOT) stageShot(SHOT);
else { startScene(0, false); showCard('card-menu'); }
requestAnimationFrame(frame);

// Exposed for automated play-testing in a headless browser.
window.__twinShift = { game, mark, startScene, SCENES };
