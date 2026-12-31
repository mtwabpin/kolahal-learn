// The shapes of s, p and d: clouds of dots, thrown by the real functions of hydrogen. A finger turns the cloud, and a thin
// sheet through the nucleus, seen from its edge, lights up the dots it cuts. Where it cuts none, the electron never is.
visual('chemistry-orbital-sheet', (stage) => {
  const COUNT = 1500;
  // Always the same dots, so that a place without any is the same for everyone.
  let seed = 7;
  const chance = () => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; };
  /** A distance with the chance r^(n-1) · e^(-r/long): the sum of n steps. */
  const far = (n, long) => { let r = 0; for (let i = 0; i < n; i++) r -= long * Math.log(chance()); return r; };
  const way = () => { const u = 2 * chance() - 1, a = chance() * TAU, s = Math.sqrt(1 - u * u); return [s * Math.cos(a), u, s * Math.sin(a)]; };
  // Lengths in Bohr radii, 53 pm. chance: how likely a direction is, up to 1. sign: whether the wave is above or below zero there.
  const KINDS = [
    { name: '1s', far: () => far(3, 0.5), likely: () => 1, sign: () => 1, wide: 4, thick: 0.1, from: 0, bar: [100, 100 / 52.9] },
    { name: '2p', far: () => far(5, 1), likely: ([x]) => x * x, sign: ([x]) => x, wide: 11, thick: 0.25, from: 60, bar: [200, 200 / 52.9] },
    { name: '3d', far: () => far(7, 1.5), likely: ([x, , z]) => 4 * x * x * z * z, sign: ([x, , z]) => x * z, wide: 20, thick: 0.4, from: 20, bar: [500, 500 / 52.9] },
  ];
  for (const k of KINDS) {
    k.dots = [];
    while (k.dots.length < COUNT) {
      const w = way();
      if (chance() > k.likely(w)) continue;
      const r = k.far();
      k.dots.push({ p: w.map((v) => v * r), plus: k.sign(w) > 0 });
    }
  }
  // Seen a little from above, and d more so, or its four parts would lie behind each other.
  const TILT = [0.38, 0.38, 0.85], SIZE = 142;
  let kind = 1, turn = KINDS[1].from, found = new Set(), low = turn, high = turn;
  /** How far a dot is to the right of the sheet when the cloud is turned by some degrees. */
  const right = (p, deg) => p[0] * Math.cos(deg * TAU / 360) + p[2] * Math.sin(deg * TAU / 360);
  const cut = (d, deg = turn) => Math.abs(right(d.p, deg)) < KINDS[kind].thick;
  const hits = (deg = turn) => KINDS[kind].dots.reduce((n, d) => n + (cut(d, deg) ? 1 : 0), 0);
  const NONE = 5;
  function to(deg) {
    turn = limit(round(deg), 0, 180);
    [low, high] = [Math.min(low, turn), Math.max(high, turn)];
    note();
  }
  /** Remembers each position in which the sheet cuts next to nothing: half a turn further is the same one. */
  function note() { if (kind === 2 && hits() <= NONE) found.add(Math.round(turn / 90) % 2); }

  const W = 360, H = 318, CX = 180, CY = 158;
  const g = stage.canvas(W, H, 'A cloud of dots around a nucleus, and a thin sheet through the middle, seen from its edge');
  function draw() {
    g.clear();
    const [a, b, c, text, muted, card] = ['a', 'b', 'c', 'text', 'muted', 'card'].map((n) => stage.color(n)), k = KINDS[kind], scale = SIZE / k.wide;
    g.fillStyle = b; g.globalAlpha = 0.14;
    g.fillRect(CX - 5, 6, 10, H - 12);
    g.globalAlpha = 0.8; g.strokeStyle = b; g.lineWidth = 1;
    g.strokeRect(CX - 5, 6, 10, H - 12);
    const t = turn * TAU / 360, [cos, sin, up, down] = [Math.cos(t), Math.sin(t), Math.cos(TILT[kind]), Math.sin(TILT[kind])];
    const all = k.dots.map((d) => {
      const x = d.p[0] * cos + d.p[2] * sin, z = -d.p[0] * sin + d.p[2] * cos;
      return { x, y: d.p[1] * up + z * down, z: z * up - d.p[1] * down, d };
    }).sort((p, q) => p.z - q.z);
    for (const { x, y, z, d } of all) {
      const near = limit(0.5 + z / k.wide * 0.6, 0, 1), on = cut(d);
      g.globalAlpha = on ? 1 : 0.3 + near * 0.6;
      g.fillStyle = on ? b : d.plus ? a : c;
      g.beginPath(); g.arc(CX + x * scale, CY - y * scale, on ? 3 : 1.1 + near * 0.9, 0, TAU); g.fill();
    }
    g.globalAlpha = 1;
    g.fillStyle = text; g.strokeStyle = card; g.lineWidth = 1.5;
    g.beginPath(); g.arc(CX, CY, 3.5, 0, TAU); g.fill(); g.stroke();
    // How large it is.
    const long = k.bar[1] * scale;
    g.strokeStyle = muted; g.lineWidth = 2;
    g.beginPath(); g.moveTo(12, H - 14); g.lineTo(12 + long, H - 14); g.stroke();
    g.font = `13px ${getComputedStyle(document.body).fontFamily}`; g.fillStyle = muted; g.textAlign = 'left';
    g.fillText(`${k.bar[0]} pm`, 12, H - 21);
    g.fillStyle = b; g.fillText('sheet', CX + 11, 18);
  }
  stage.drawn(draw);
  // A drag sideways turns the cloud itself, and one up or down scrolls the page.
  const canvas = stage.view.root;
  let finger = null, from = 0, before = 0;
  canvas.style.touchAction = 'pan-y';
  canvas.addEventListener('pointerdown', (e) => { if (finger !== null) return; [finger, from, before] = [e.pointerId, e.clientX, turn]; try { canvas.setPointerCapture(finger); } catch { /* gone already */ } });
  canvas.addEventListener('pointermove', (e) => { if (e.pointerId === finger) { to(before + (e.clientX - from) * 0.55); stage.update(); } });
  for (const end of ['pointerup', 'pointercancel']) canvas.addEventListener(end, (e) => { if (e.pointerId === finger) finger = null; });
  stage.numbers(() => `**${KINDS[kind].name}** | the [b:sheet] cuts **${hits()}** of ${COUNT} dots`);
  stage.slider({ label: 'Turn the cloud', min: 0, max: 180, step: 1, get: () => turn, set: to, say: (v) => `${v}°` });
  const choose = (i) => { if (i === kind) return; kind = i; turn = KINDS[i].from; [low, high] = [turn, turn]; found.clear(); };
  stage.choice({ label: 'Which orbital', options: ['s', 'p', 'd'], get: () => kind, set: choose });
  return {
    checks: { dumbbell: () => kind === 1 && hits() <= NONE, clover: () => kind === 2 && found.size === 2, ball: () => kind === 0 && high - low >= 90 },
    solve: {
      dumbbell: () => { choose(1); to(0); stage.update(); },
      clover: () => { choose(2); to(0); stage.update(); to(90); stage.update(); },
      ball: () => { choose(0); to(120); stage.update(); },
    },
    film: { clover: async (film) => { await film.set(1, 2); await film.set(0, 0); await film.wait(0.4); await film.set(0, 90); } },
  };
});
