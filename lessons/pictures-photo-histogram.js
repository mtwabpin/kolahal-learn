// A hut in the snow, by day and by night, and how many of its points have which brightness. The picture is calculated once as light; the exposure multiplies it, and the bars are counted from what comes out.
visual('pictures-photo-histogram', (stage) => {
  const W = 340, H = 170, BINS = 34, TOP = 190, TALL = 92, LOW = TOP + TALL, LEFT = 10; // a point for each unit of the picture
  let night = 0, stop = -1, mark = 16; // the exposure in stops, and the bar that is marked
  const shape = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); };

  // ---- The scene: solids between planes [nx, ny, nz, d], where n · p <= d is inside ----
  const slab = (x0, x1, y0, y1, z0, z1) => [[-1, 0, 0, -x0], [1, 0, 0, x1], [0, -1, 0, -y0], [0, 1, 0, y1], [0, 0, -1, -z0], [0, 0, 1, z1]];
  const WOOD = [0.10, 0.062, 0.04], SNOW = [0.86, 0.88, 0.92], FIR = [0.022, 0.045, 0.028];
  /** A fir: three cones of eight sides, one over the other. */
  const fir = (x, z, high) => [0, 1, 2].map((i) => { const low = high * (0.1 + i * 0.24), top = high * (0.56 + i * 0.22), r = high * (0.27 - i * 0.065), s = shape([1, r / (top - low), 0]); return { planes: [...Array.from({ length: 8 }, (_, k) => { const a = (k + 0.3) * TAU / 8, n = [s[0] * Math.cos(a), s[1], s[0] * Math.sin(a)]; return [...n, n[0] * x + n[1] * top + n[2] * z]; }), [0, -1, 0, -low]], color: FIR, name: 'dark', ball: [x, (low + top) / 2, z, ((top - low) / 2) ** 2 + (r * 1.09) ** 2] }; });
  const A = shape([0, 1, -0.95]), B = shape([0, 1, 0.95]), roof = (up) => [[...A, A[1] * (3.3 + up) + A[2] * 3], [...B, B[1] * (3.3 + up) + B[2] * 3]];
  const SOLIDS = [
    { planes: [...slab(-0.2, 3.5, 0, 9, 1.4, 4.6), ...roof(-0.18)], color: WOOD, name: 'dark' },
    { planes: [...slab(-0.5, 3.8, 1.5, 9, 0.9, 5.1), ...roof(0.16), [-A[0], -A[1], -A[2], -(A[1] * 3.12 + A[2] * 3)]], color: SNOW, name: 'snow' },
    { planes: [...slab(-0.5, 3.8, 1.5, 9, 0.9, 5.1), ...roof(0.16), [-B[0], -B[1], -B[2], -(B[1] * 3.12 + B[2] * 3)]], color: SNOW, name: 'snow' },
    ...fir(-3.4, 3.2, 4.4), ...fir(-5.6, 6, 5.4), ...fir(6.3, 7, 5.2), ...fir(-1.9, 8.5, 4.6)];
  const EYE = [0, 1.7, -8.5], F = 330, SUN = shape([-0.72, 0.5, -0.48]), LAMP = [2.45, 1.05, 0.85];
  // Each solid in a ball, so that a ray that misses the ball asks no further. [x, y, z, radius squared]
  const ball = (...b) => [...b.slice(0, 3), b[3] ** 2];
  for (const [i, s] of SOLIDS.entries()) { s.ball ??= i ? ball(1.65, 2.5, 3, 3.3) : ball(1.65, 1.7, 3, 3.1); s.flat = new Float64Array(s.planes.flat()); }
  let normal = null; // of the last solid that enter() found
  // From here on without lists for each point: that is ten times as fast, and a phone calculates all points before it shows the first picture.
  /** How far along the ray from o in the direction d it enters a solid, or Infinity. */
  function enter(ox, oy, oz, dx, dy, dz, s) {
    const c = s.ball, flat = s.flat, mx = ox - c[0], my = oy - c[1], mz = oz - c[2], b = mx * dx + my * dy + mz * dz, m = mx * mx + my * my + mz * mz;
    if (m - b * b > c[3] || (b > 0 && m > c[3])) return Infinity;
    let near = 1e-3, far = Infinity, n = -1;
    for (let i = 0; i < flat.length; i += 4) {
      const v = flat[i] * dx + flat[i + 1] * dy + flat[i + 2] * dz, e = flat[i + 3] - flat[i] * ox - flat[i + 1] * oy - flat[i + 2] * oz;
      if (v < 1e-9 && v > -1e-9) { if (e < 0) return Infinity; continue; }
      const t = e / v;
      if (v < 0) { if (t > near) { near = t; n = i; } } else if (t < far) far = t;
      if (near > far) return Infinity;
    }
    if (n < 0) return Infinity;
    normal = s.planes[n / 4];
    return near;
  }
  function blocked(x, y, z, dx, dy, dz, far) { for (let i = 0; i < SOLIDS.length; i++) if (enter(x, y, z, dx, dy, dz, SOLIDS[i]) < far) return true; return false; }
  const BAR = [0.4, 0.36, 0.3], PANE = [0.05, 0.06, 0.08], DOOR = [0.16, 0.05, 0.035], GAP = WOOD.map((c) => c * 0.5);
  /** Writes the light that comes from x, y of the picture to all[at …], and gives 1 if the hut or a fir is there. */
  function look(x, y, all, at) {
    const u = (x - W / 2) / F, w = (H * 0.56 - y) / F, l = Math.sqrt(u * u + w * w + 1), dx = u / l, dy = w / l, dz = 1 / l, [ox, oy, oz] = EYE;
    let t = dy < 0 ? -oy / dy : Infinity, nx = 0, ny = 1, nz = 0, color = SNOW, dark = 0;
    for (let i = 0; i < SOLIDS.length; i++) { const s = SOLIDS[i], m = enter(ox, oy, oz, dx, dy, dz, s); if (m < t) { t = m; nx = normal[0]; ny = normal[1]; nz = normal[2]; color = s.color; dark = s.name === 'dark' ? 1 : 0; } }
    if (t > 90) {
      const up = Math.max(0, dy);
      all[at] = night ? 0.006 + 0.01 * (1 - up * 2) : 0.34 - 0.5 * up; all[at + 1] = night ? 0.009 + 0.012 * (1 - up * 2) : 0.5 - 0.5 * up; all[at + 2] = night ? 0.02 + 0.02 * (1 - up * 2) : 0.78 - 0.35 * up;
      return 0;
    }
    const px = ox + dx * t + nx * 1e-3, py = oy + dy * t + ny * 1e-3, pz = oz + dz * t + nz * 1e-3;
    if (color === WOOD && nz < -0.9) { // the front of the hut, with a door and a window
      if (Math.abs(px - 2.45) < 0.5 && Math.abs(py - 1.05) < 0.36) {
        const bar = Math.abs(px - 2.45) < 0.035 || Math.abs(py - 1.05) < 0.03;
        if (night && !bar) { all[at] = 2.6; all[at + 1] = 1.5; all[at + 2] = 0.5; return 0; }
        color = bar ? BAR : PANE;
      } else if (Math.abs(px - 0.75) < 0.42 && py < 1.55) color = DOOR;
      else if (py * 5 % 1 < 0.12) color = GAP;
    }
    if (color === SNOW && ny > 0.99) {
      nx = 0.10 * Math.sin(px * 1.1 + Math.sin(pz * 0.7)) + 0.03 * Math.sin(px * 7 + pz * 3); nz = 0.12 * Math.sin(pz * 0.9 + px * 0.4) + 0.03 * Math.sin(pz * 6);
      ny = 1 / Math.sqrt(nx * nx + nz * nz + 1); nx *= ny; nz *= ny;
    }
    const over = 0.5 + 0.5 * ny;
    let r, g, b;
    if (night) {
      const qx = LAMP[0] - px, qy = LAMP[1] - py, qz = LAMP[2] - pz, far = Math.sqrt(qx * qx + qy * qy + qz * qz), cos = Math.max(0, (nx * qx + ny * qy + nz * qz) / far) * Math.max(0, qz / far + 0.15);
      const k = pz < 1.3 && cos > 0 && !blocked(px, py, pz, qx / far, qy / far, qz / far, far - 0.2) ? 2.2 * cos / (far ** 2 + 0.4) : 0;
      r = k + 0.014 * over; g = 0.58 * k + 0.019 * over; b = 0.2 * k + 0.034 * over;
    } else {
      const cos = nx * SUN[0] + ny * SUN[1] + nz * SUN[2], k = cos > 0 && !blocked(px, py, pz, SUN[0], SUN[1], SUN[2], 99) ? 1.12 * cos : 0;
      r = k + 0.15 * over; g = 0.96 * k + 0.21 * over; b = 0.88 * k + 0.32 * over;
    }
    // Bark, needles and snow aren't even: each point is a little lighter or darker.
    const grain = 1 + (color === SNOW ? 0.05 : 0.5) * ((Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1);
    all[at] = color[0] * r * grain; all[at + 1] = color[1] * g * grain; all[at + 2] = color[2] * b * grain;
    return dark;
  }
  const scenes = [];
  const scene = () => (scenes[night] ??= (() => { const all = new Float32Array(W * H * 3), dark = new Uint8Array(W * H); for (let i = 0; i < W * H; i++) dark[i] = look(i % W + 0.5, Math.floor(i / W) + 0.5, all, i * 3); return { all, dark }; })());

  // ---- The exposure, and the counting ----
  const code = (v) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055), CODE = new Float32Array(4097).map((_, i) => code(i / 4096));
  const inside = Object.assign(document.createElement('canvas'), { width: W, height: H }), pen = inside.getContext('2d'), shot = pen.createImageData(W, H);
  let bars = [], full = 0, darks = 0, marked = 0, done = '', counted = '';
  const bin = new Uint8Array(W * H), plain = new Uint8ClampedArray(W * H * 4);
  /** What the exposure makes of the light: the picture, and how many points are in each bar. */
  function expose() {
    const key = `${night} ${stop}`;
    if (key === counted) return;
    counted = key;
    const { all } = scene(), k = 2 ** stop * 1.02 * 4096, value = (v) => CODE[Math.min(4096, (v * k) | 0)];
    bars = new Array(BINS).fill(0); full = 0;
    for (let i = 0, j = 0, m = 0; i < W * H; i++, j += 4, m += 3) {
      const r = all[m], g = all[m + 1], b = all[m + 2], y = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      bars[bin[i] = Math.min(BINS - 1, Math.floor(value(y) * BINS))]++;
      if (y * k >= 4096) full++;
      plain[j] = 255 * value(r); plain[j + 1] = 255 * value(g); plain[j + 2] = 255 * value(b); plain[j + 3] = 255;
    }
  }
  function develop() {
    const key = `${night} ${stop} ${mark} ${stage.color('c')}`;
    if (key === done) return;
    done = key;
    expose();
    const { dark } = scene(), { data } = shot;
    darks = marked = 0;
    pen.fillStyle = stage.color('c'); pen.fillRect(0, 0, 1, 1);
    const ink = pen.getImageData(0, 0, 1, 1).data;
    data.set(plain);
    for (let i = 0, j = 0; i < W * H; i++, j += 4) if (Math.abs(bin[i] - mark) <= 1) { marked++; darks += dark[i]; data[j] = ink[0]; data[j + 1] = ink[1]; data[j + 2] = ink[2]; }
    pen.putImageData(shot, 0, 0);
  }
  const share = () => full / (W * H) * 100;
  const g = stage.canvas(360, 322, 'A picture of a hut in the snow, and below it bars that count how many points are how bright');
  stage.drawn(() => {
    develop();
    g.clear();
    g.drawImage(inside, LEFT, 4, W, H);
    const wide = W / BINS, most = [...bars].sort((a, b) => b - a)[2] * 1.15; // one or two very high bars would press all others flat
    g.strokeStyle = stage.color('line'); g.lineWidth = 1; g.strokeRect(LEFT + 0.5, TOP - 4.5, W - 1, TALL + 4);
    bars.forEach((n, i) => { const high = Math.min(TALL, n / most * TALL); g.fillStyle = stage.color(Math.abs(i - mark) <= 1 ? 'c' : 'f'); g.fillRect(LEFT + i * wide + 0.5, LOW - high, wide - 1, high); });
    const x = LEFT + (mark + 0.5) * wide;
    g.strokeStyle = g.fillStyle = stage.color('c');
    g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, LOW); g.lineTo(x, LOW + 10); g.stroke();
    g.beginPath(); g.arc(x, LOW + 18, 8, 0, TAU); g.fill();
    g.globalAlpha = 0.5; g.beginPath(); g.arc(x, LOW + 18, 14, 0, TAU); g.stroke(); g.globalAlpha = 1;
    g.font = `13px ${getComputedStyle(document.body).fontFamily}`; g.fillStyle = stage.color('muted');
    const [dark, bright] = ['black', 'white'];
    if (x > LEFT + 62) { g.textAlign = 'left'; g.fillText(dark, LEFT, LOW + 23); }
    if (x < LEFT + W - 62) { g.textAlign = 'right'; g.fillText(bright, LEFT + W, LOW + 23); }
  });
  stage.numbers(() => `[c:Marked]: ${say(marked / (W * H) * 100, 0)}% of the picture | pure white, nothing left in it: **${share() > 0 && share() < 0.5 ? 'under 1' : say(share(), 0)}%**`);
  const pull = (v) => { mark = limit(Math.round(v), 0, BINS - 1); };
  stage.handle({ at: () => [LEFT + (mark + 0.5) * W / BINS, LOW + 18], to: (x) => pull((x - LEFT) / W * BINS - 0.5), way: 'sideways', axes: [{ label: 'The marked brightness, from black to white', min: 0, max: BINS - 1, step: 1, get: () => mark, set: pull }] });
  stage.slider({ label: 'Exposure', color: 'b', min: -3, max: 4, step: 0.5, get: () => stop, set: (v) => { stop = v; }, say: (v) => `${v > 0 ? '+' : ''}${say(v)} ${Math.abs(v) === 1 ? 'stop' : 'stops'}` });
  stage.choice({ label: 'Scene', options: ['Day', 'Night'], get: () => night, set: (v) => { night = v; } });
  const go = (...to) => () => { [night, stop, mark] = to; stage.update(); };
  return {
    checks: {
      dark: () => !stage.held && !night && marked > W * H * 0.03 && darks / marked > 0.6,
      burnt: () => !stage.held && !night && share() > 15,
      right: () => !stage.held && !night && stop === 0,
      night: () => !stage.held && night === 1 && stop >= 3,
    },
    solve: { dark: go(0, -1, 4), burnt: go(0, 1, 33), right: go(0, 0, 33), night: go(1, 3.5, 17) },
    info: () => ({ share: share(), bars, marked, darks }),
  };
});
