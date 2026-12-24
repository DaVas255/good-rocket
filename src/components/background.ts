type Comet = {
  x: number;
  y: number;
  a: number;
  v: number;
  turn: number;
  ph: number;
  trail: number[];
};

const ACCENT = '239, 183, 49';
const CELL = 46;
const TRAIL_POINTS = 72;
const TRAIL_STEP = 5;
const LINK_DIST = 320;
const TAU = Math.PI * 2;
// Куда летят траектории на каждом слайде, радианы (0 вправо, отрицательные вверх)
const HEADINGS = [-0.62, -0.18, -1.05, 0.2];

const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const glow = (dx: number, dy: number, r: number) => {
  const q = 1 - Math.hypot(dx, dy) / r;
  return q > 0 ? q * q : 0;
};

export function createBackground(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')!;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pointer = { x: -9999, y: -9999 };
  let w = 0;
  let h = 0;
  let raf = 0;
  let last = 0;
  let t = 0;
  let slide = 0;
  let heading = HEADINGS[0];
  let boost = 0;
  let comets: Comet[] = [];
  let dots: number[] = [];
  let energy = new Float32Array(0);

  function spawn(): Comet {
    // Траектория входит в кадр с той стороны, откуда летит поток
    const dx = Math.cos(heading);
    const dy = Math.sin(heading);
    const vertical = h * Math.abs(dx);
    const horizontal = w * Math.abs(dy);
    let x: number;
    let y: number;
    if (Math.random() * (vertical + horizontal) < vertical) {
      x = dx > 0 ? -50 : w + 50;
      y = rnd(0, h);
    } else {
      y = dy > 0 ? -50 : h + 50;
      x = rnd(0, w);
    }
    return {
      x,
      y,
      a: heading + rnd(-0.4, 0.4),
      v: rnd(70, 140),
      turn: rnd(0.5, 1.1) * (Math.random() < 0.5 ? -1 : 1),
      ph: rnd(0, TAU),
      trail: [],
    };
  }

  function resize() {
    const cw = canvas.clientWidth;
    const ch = canvas.clientHeight;
    if (cw === w && ch === h) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = cw;
    h = ch;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    dots = [];
    for (let y = CELL / 2; y < h; y += CELL) {
      for (let x = CELL / 2; x < w; x += CELL) dots.push(x, y);
    }
    energy = new Float32Array(dots.length / 2);
    const n = Math.max(4, Math.min(9, Math.round((w * h) / 300000)));
    if (comets.length !== n) {
      comets = Array.from({ length: n }, () => {
        const c = spawn();
        c.x = rnd(0, w);
        c.y = rnd(0, h);
        return c;
      });
    }
    if (reduce) warm();
  }

  function update(dt: number) {
    t += dt;
    boost *= Math.exp(-dt * 1.3);
    const decay = Math.exp(-dt * 1.8);
    for (let i = 0; i < comets.length; i++) {
      const c = comets[i];
      // Плавно тянем курс к направлению слайда и добавляем волну поворота
      let d = heading - c.a;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      c.a += d * Math.min(1, dt * 0.6) + Math.sin(t * 0.7 + c.ph) * c.turn * dt;
      const sp = c.v * (1 + boost);
      c.x += Math.cos(c.a) * sp * dt;
      c.y += Math.sin(c.a) * sp * dt;
      const n = c.trail.length;
      if (n === 0 || Math.hypot(c.x - c.trail[n - 2], c.y - c.trail[n - 1]) >= TRAIL_STEP) {
        c.trail.push(c.x, c.y);
        if (c.trail.length > TRAIL_POINTS * 2) c.trail.splice(0, 2);
      }
      if (c.x < -150 || c.x > w + 150 || c.y < -150 || c.y > h + 150) comets[i] = spawn();
    }
    // Сетка подсвечивается рядом с головами и курсором, след затухает
    for (let k = 0; k < energy.length; k++) {
      const x = dots[k * 2];
      const y = dots[k * 2 + 1];
      let m = glow(x - pointer.x, y - pointer.y, 150) * 0.7;
      for (const c of comets) m = Math.max(m, glow(x - c.x, y - c.y, 120));
      energy[k] = Math.max(energy[k] * decay, m);
    }
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);

    ctx.fillStyle = 'rgba(242, 239, 232, 0.07)';
    ctx.beginPath();
    for (let k = 0; k < energy.length; k++) {
      if (energy[k] < 0.03) ctx.rect(dots[k * 2] - 0.5, dots[k * 2 + 1] - 0.5, 1, 1);
    }
    ctx.fill();
    for (let k = 0; k < energy.length; k++) {
      const e = energy[k];
      if (e < 0.03) continue;
      ctx.fillStyle = `rgba(${ACCENT}, ${0.08 + e * 0.8})`;
      ctx.beginPath();
      ctx.arc(dots[k * 2], dots[k * 2 + 1], 1 + e * 1.4, 0, TAU);
      ctx.fill();
    }

    // Тонкие связи между близкими траекториями
    ctx.lineWidth = 0.7;
    for (let i = 0; i < comets.length; i++) {
      for (let j = i + 1; j < comets.length; j++) {
        const a = comets[i];
        const b = comets[j];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d > LINK_DIST) continue;
        ctx.strokeStyle = `rgba(${ACCENT}, ${0.3 * (1 - d / LINK_DIST)})`;
        const mx = (a.x + b.x) / 2 - (b.y - a.y) * 0.12;
        const my = (a.y + b.y) / 2 + (b.x - a.x) * 0.12;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.quadraticCurveTo(mx, my, b.x, b.y);
        ctx.stroke();
      }
    }

    ctx.lineCap = 'round';
    for (const c of comets) {
      const tr = c.trail;
      const n = tr.length / 2;
      for (let i = 1; i < n; i++) {
        const k = i / n;
        ctx.strokeStyle = `rgba(${ACCENT}, ${0.6 * Math.pow(k, 1.6)})`;
        ctx.lineWidth = 0.4 + 1.3 * k;
        ctx.beginPath();
        ctx.moveTo(tr[i * 2 - 2], tr[i * 2 - 1]);
        ctx.lineTo(tr[i * 2], tr[i * 2 + 1]);
        ctx.stroke();
      }
      if (n > 0) {
        ctx.strokeStyle = `rgba(${ACCENT}, 0.6)`;
        ctx.lineWidth = 1.7;
        ctx.beginPath();
        ctx.moveTo(tr[n * 2 - 2], tr[n * 2 - 1]);
        ctx.lineTo(c.x, c.y);
        ctx.stroke();
      }
      const g = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, 28);
      g.addColorStop(0, `rgba(${ACCENT}, 0.35)`);
      g.addColorStop(1, `rgba(${ACCENT}, 0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(c.x, c.y, 28, 0, TAU);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 233, 170, 0.95)';
      ctx.beginPath();
      ctx.arc(c.x, c.y, 1.9, 0, TAU);
      ctx.fill();
    }
  }

  function warm() {
    for (let i = 0; i < 240; i++) update(1 / 30);
    draw();
  }

  function frame(now: number) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    update(dt);
    draw();
    raf = requestAnimationFrame(frame);
  }

  const onMove = (e: PointerEvent) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
  };
  const onLeave = () => {
    pointer.x = -9999;
    pointer.y = -9999;
  };
  const ro = new ResizeObserver(resize);

  resize();
  ro.observe(canvas);
  if (!reduce) {
    window.addEventListener('pointermove', onMove);
    document.documentElement.addEventListener('mouseleave', onLeave);
    raf = requestAnimationFrame(frame);
  }

  return {
    setSlide(i: number) {
      if (i === slide) return;
      slide = i;
      heading = HEADINGS[((i % HEADINGS.length) + HEADINGS.length) % HEADINGS.length];
      if (!reduce) boost = 2.2;
    },
    destroy() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('mouseleave', onLeave);
    },
  };
}
