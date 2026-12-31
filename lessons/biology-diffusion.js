// Diffusion: particles that wander at random in a box of water, all on the left of a gate that a finger lifts.
visual('biology-diffusion', (stage) => {
  const W = 360, H = 236, L = 10, R = 350, T = 34, B = 226, WALL = 180, COUNT = 100, HIGHEST = 150;
  // How fast they go, in units a second. Water at 60 °C lets small things spread about 4 times as fast as at 5 °C, which
  // is steps twice as long.
  const WATER = [{ name: '5 °C', speed: 190 }, { name: '60 °C', speed: 380 }], TURNS = 10;
  const g = stage.canvas(W, H, 'A box with particles, and a gate in the middle');
  let water = 0, open = 0, passed, time, all, trail, sum = 0, fast = 1; // fast: how many steps for one, in the film
  const even = [null, null]; // how long it took in each water

  /** Everything on the left again, and the gate closed. */
  function begin() {
    [open, time, passed, trail] = [0, 0, [0, 0], []];
    all = Array.from({ length: COUNT }, (_, i) => {
      const a = Math.random() * TAU;
      // Spread evenly, so that it looks the same each time.
      return { x: L + 8 + ((i * 0.618034) % 1) * (WALL - L - 20), y: T + 8 + ((i + 0.5) / COUNT) * (B - T - 16), a };
    });
    Object.assign(all[0], { x: 90, y: 120 });
    for (let i = 0; i < 90; i++) step(1 / 60);
  }
  const right = () => all.filter((p) => p.x > WALL).length;
  function step(s) {
    const v = WATER[water].speed, gate = B - open;
    for (const p of all) {
      // Now and then a push from the water turns it to any side.
      if (Math.random() < TURNS * s) p.a = Math.random() * TAU;
      let x = p.x + v * s * Math.cos(p.a), y = p.y + v * s * Math.sin(p.a);
      if (x < L + 4 || x > R - 4) { p.a = Math.PI - p.a; x = limit(x, L + 4, R - 4); }
      if (y < T + 4 || y > B - 4) { p.a = -p.a; y = limit(y, T + 4, B - 4); }
      if ((x > WALL) !== (p.x > WALL)) {
        if (y > gate + 3) passed[x > WALL ? 0 : 1]++;
        else { p.a = Math.PI - p.a; x = p.x; }
      }
      p.x = x;
      p.y = y;
    }
    trail.push([all[0].x, all[0].y]);
    if (trail.length > 150) trail.shift();
    if (open > 0) time += s;
    if (even[water] === null && open > 0 && Math.abs(right() - COUNT / 2) <= 5) even[water] = time;
  }
  function draw() {
    g.clear();
    const line = (color, width, points) => {
      g.strokeStyle = color; g.lineWidth = width; g.lineCap = g.lineJoin = 'round';
      g.beginPath(); points.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
    };
    const [a, c, text, muted, card] = ['a', 'c', 'text', 'muted', 'card'].map((n) => stage.color(n));
    g.globalAlpha = 0.09;
    g.fillStyle = a;
    g.beginPath(); g.roundRect(L, T, R - L, B - T, 10); g.fill();
    g.globalAlpha = 1;
    g.strokeStyle = muted; g.lineWidth = 1.5; g.stroke();
    g.globalAlpha = 0.7;
    line(c, 1.5, trail);
    g.globalAlpha = 1;
    for (const p of all.slice(1)) { g.fillStyle = a; g.beginPath(); g.arc(p.x, p.y, 3.6, 0, TAU); g.fill(); }
    g.fillStyle = c; g.strokeStyle = card; g.lineWidth = 2;
    g.beginPath(); g.arc(all[0].x, all[0].y, 6, 0, TAU); g.fill(); g.stroke();
    // The gate, with a grip at its lower end.
    const low = B - open;
    if (low > T) line(text, 6, [[WALL, T], [WALL, low - 2]]);
    const y = grip()[1];
    g.fillStyle = stage.color('e'); g.strokeStyle = card; g.lineWidth = 3;
    g.beginPath(); g.arc(WALL, y, 10, 0, TAU); g.fill(); g.stroke();
    line(card, 2, [[WALL - 3, y - 2], [WALL, y - 5], [WALL + 3, y - 2]]);
    line(card, 2, [[WALL - 3, y + 2], [WALL, y + 5], [WALL + 3, y + 2]]);
    g.font = `600 15px ${getComputedStyle(document.body).fontFamily}`;
    g.fillStyle = text;
    g.textAlign = 'center';
    g.fillText(`Left: ${COUNT - right()}`, (L + WALL) / 2, 22);
    g.fillText(`Right: ${right()}`, (WALL + R) / 2, 22);
  }
  const grip = () => [WALL, B - open - 20];
  begin();
  stage.drawn(draw);
  stage.numbers(() => {
    const took = WATER.map((w, i) => (even[i] === null ? null : `Even at ${w.name}: **${say(even[i], 0)} s**`)).filter(Boolean);
    return [`Went right: **${passed[0]}**`, `came back: **${passed[1]}**`, ...took, ...(fast > 1 ? [`shown ${fast} times as fast`] : [])].join(' | ');
  });
  const motion = stage.motion((s) => {
    for (let k = 0; k < fast; k++) step(s);
    sum += s;
    // The numbers a few times a second, the picture each time.
    if (sum > 0.2) { sum = 0; stage.update(); } else draw();
  }, { held: false });
  const lift = (v) => { open = limit(v, 0, HIGHEST); if (open > 0 && !motion.on) motion.go(); };
  stage.handle({
    at: grip, to: (x, y) => lift(B - 20 - y), way: 'upright',
    axes: [{ label: 'Gate', min: 0, max: HIGHEST, step: 10, get: () => open, set: lift, say: (v) => (v ? `open by ${say(v / HIGHEST * 100, 0)}%` : 'closed') }],
  });
  stage.choice({ label: 'Water', options: WATER.map((w) => `Water at ${w.name}`), get: () => water, set: (i) => { water = i; even[i] = null; begin(); } });
  stage.buttons([['Start again', () => { even[water] = null; begin(); }]]);
  /** Runs it without waiting until something is so. */
  const run = (w, until) => () => {
    if (w !== water) { water = w; even[w] = null; begin(); }
    open = HIGHEST;
    for (let i = 0; i < 20000 && !until(); i++) step(1 / 60);
    stage.update();
  };
  const checks = { even: () => even[0] !== null || even[1] !== null, back: () => passed[1] >= 400, warm: () => water === 1 && even[1] !== null && open > 0 };
  /** Waiting takes long, so the film goes on faster. */
  const soon = async (film) => { fast = 6; await film.wait(3.6); fast = 1; };
  return {
    checks, solve: { even: run(0, checks.even), back: run(0, checks.back), warm: run(1, checks.warm) },
    film: { even: async (film) => { await film.move(grip(), [WALL, B - 20 - HIGHEST]); await soon(film); }, back: soon },
  };
});
