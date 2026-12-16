// Juice: particle bursts, floating score popups, miss ripples and the
// shrinking hint ring. Everything is drawn over both panels in sync.
const COLORS = ['#ff4fa3', '#22d3ee', '#ffd166', '#a78bfa', '#34d399', '#ffffff'];

export class FxLayer {
  constructor() {
    this.particles = [];
    this.popups = [];
    this.ripples = [];
    this.hint = null;
  }

  burst(x, y, count = 26) {
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + Math.random() * 0.4;
      const speed = 60 + Math.random() * 190;
      this.particles.push({
        x, y,
        vx: Math.cos(a) * speed,
        vy: Math.sin(a) * speed - 60,
        life: 0.75 + Math.random() * 0.5,
        age: 0,
        r: 2.5 + Math.random() * 4.5,
        color: COLORS[i % COLORS.length],
        star: i % 5 === 0,
      });
    }
  }

  popup(x, y, text, color = '#ffd166') {
    this.popups.push({ x, y, text, color, age: 0, life: 1.25 });
  }

  ripple(x, y, good) {
    this.ripples.push({ x, y, good, age: 0, life: 0.55 });
  }

  showHint(x, y) {
    this.hint = { x, y, age: 0, life: 2.6 };
  }

  update(dt) {
    for (const p of this.particles) {
      p.age += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 330 * dt;
      p.vx *= 0.985;
    }
    this.particles = this.particles.filter((p) => p.age < p.life);
    for (const p of this.popups) { p.age += dt; p.y -= 42 * dt; }
    this.popups = this.popups.filter((p) => p.age < p.life);
    for (const r of this.ripples) r.age += dt;
    this.ripples = this.ripples.filter((r) => r.age < r.life);
    if (this.hint) {
      this.hint.age += dt;
      if (this.hint.age > this.hint.life) this.hint = null;
    }
  }

  draw(ctx, t) {
    for (const r of this.ripples) {
      const u = r.age / r.life;
      ctx.save();
      ctx.globalAlpha = 1 - u;
      ctx.strokeStyle = r.good ? '#34d399' : '#f87171';
      ctx.lineWidth = 5 - u * 3;
      ctx.beginPath();
      ctx.arc(r.x, r.y, 12 + u * 52, 0, Math.PI * 2);
      ctx.stroke();
      if (!r.good) {
        const s = 13;
        ctx.beginPath();
        ctx.moveTo(r.x - s, r.y - s); ctx.lineTo(r.x + s, r.y + s);
        ctx.moveTo(r.x + s, r.y - s); ctx.lineTo(r.x - s, r.y + s);
        ctx.stroke();
      }
      ctx.restore();
    }
    if (this.hint) {
      const u = this.hint.age / this.hint.life;
      const radius = 150 - u * 92 + Math.sin(t * 9) * 5;
      ctx.save();
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 5;
      ctx.setLineDash([16, 12]);
      ctx.lineDashOffset = -t * 60;
      ctx.globalAlpha = 0.95;
      ctx.beginPath();
      ctx.arc(this.hint.x, this.hint.y, Math.max(46, radius), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    for (const p of this.particles) {
      const u = 1 - p.age / p.life;
      ctx.save();
      ctx.globalAlpha = Math.max(0, u);
      ctx.fillStyle = p.color;
      if (p.star) {
        ctx.translate(p.x, p.y);
        ctx.rotate(p.age * 6);
        ctx.fillRect(-p.r, -p.r * 0.35, p.r * 2, p.r * 0.7);
        ctx.fillRect(-p.r * 0.35, -p.r, p.r * 0.7, p.r * 2);
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * u + 0.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    for (const p of this.popups) {
      const u = p.age / p.life;
      ctx.save();
      ctx.globalAlpha = u < 0.15 ? u / 0.15 : 1 - Math.max(0, (u - 0.6) / 0.4);
      ctx.font = '30px Bungee, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 7;
      ctx.strokeStyle = 'rgba(10,4,36,0.9)';
      ctx.strokeText(p.text, p.x, p.y);
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, p.x, p.y);
      ctx.restore();
    }
  }
}

// The satisfying double ring stamped on a found difference, on both panels.
export function drawFoundMarker(ctx, x, y, r, t, fresh = 0) {
  const pop = fresh > 0 ? 1 + Math.sin(Math.min(1, fresh) * Math.PI) * 0.35 : 1;
  const radius = Math.max(30, r * 0.82) * pop;
  ctx.save();
  ctx.shadowColor = '#ff4fa3';
  ctx.shadowBlur = 18;
  ctx.strokeStyle = '#ff4fa3';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([10, 9]);
  ctx.lineDashOffset = -t * 34;
  ctx.beginPath();
  ctx.arc(x, y, radius + 8, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  // tick badge
  ctx.fillStyle = '#34d399';
  ctx.beginPath();
  ctx.arc(x + radius * 0.72, y - radius * 0.72, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#06281a';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + radius * 0.72 - 7, y - radius * 0.72);
  ctx.lineTo(x + radius * 0.72 - 2, y - radius * 0.72 + 6);
  ctx.lineTo(x + radius * 0.72 + 8, y - radius * 0.72 - 6);
  ctx.stroke();
  ctx.restore();
}
