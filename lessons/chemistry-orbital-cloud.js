// Where the electron of a hydrogen atom is: it is looked for again and again, and each time it leaves a dot. A finger pulls
// a ball around the nucleus, and below the dots are counted by their distance.
visual('chemistry-orbital-cloud', (stage) => {
  // In pm. The chance at a distance r is that of the real 1s orbital: 4r²/a³ · e^(-2r/a).
  const A = 52.9, BIN = 10, FAR = 260, MOST = 4000, LEAST = 20, WIDEST = 200;
  const density = (r) => 4 * r * r / A ** 3 * Math.exp(-2 * r / A);
  let dots = [], bins = new Array(FAR / BIN).fill(0), due = 0, ball = 110;
  /** One look: a distance as the sum of three random steps, which gives just that chance, and any direction. */
  function look() {
    const r = -A / 2 * Math.log((1 - Math.random()) * (1 - Math.random()) * (1 - Math.random()));
    const up = 2 * Math.random() - 1, a = Math.random() * TAU, side = Math.sqrt(1 - up * up);
    dots.push({ r, x: r * side * Math.cos(a), y: r * up });
    if (r < FAR) bins[Math.floor(r / BIN)]++;
  }
  function start(n) { dots = []; bins.fill(0); due = 0; for (let i = 0; i < n; i++) look(); }
  const inside = () => dots.reduce((n, d) => n + (d.r < ball ? 1 : 0), 0) / dots.length;
  const slot = () => limit(Math.floor(ball / BIN), 0, bins.length - 1);
  start(60);

  const W = 360, H = 322, CX = 180, CY = 108, SCALE = 0.58, LEFT = 24, RIGHT = 336, BASE = 300, TALL = 66;
  const g = stage.canvas(W, H, 'A nucleus with a dot for each place where the electron was found, and a bar for each distance');
  const X = (r) => LEFT + r / FAR * (RIGHT - LEFT);
  function draw() {
    g.clear();
    const [a, b, c, e, text, muted, line, card] = ['a', 'b', 'c', 'e', 'text', 'muted', 'line', 'card'].map((n) => stage.color(n));
    const here = slot(), small = dots.length < 300 ? 2.2 : 1.3;
    g.fillStyle = e; g.globalAlpha = 0.07;
    g.beginPath(); g.arc(CX, CY, ball * SCALE, 0, TAU); g.fill();
    g.globalAlpha = 1;
    // Blue is inside the ball, yellow just at its edge, gray outside: by the real distance, not by how it looks from the front.
    for (const [color, mine, r, much] of [[muted, (d) => d.r >= ball, small, 0.75], [a, (d) => d.r < ball, small, 0.9], [b, (d) => Math.floor(d.r / BIN) === here, small + 0.5, 1]]) {
      g.fillStyle = color; g.globalAlpha = much;
      g.beginPath();
      for (const d of dots) if (mine(d)) { const x = CX + d.x * SCALE, y = CY + d.y * SCALE; g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); }
      g.fill();
    }
    g.globalAlpha = 1;
    g.strokeStyle = e; g.lineWidth = 2;
    g.beginPath(); g.arc(CX, CY, ball * SCALE, 0, TAU); g.stroke();
    g.fillStyle = c; g.strokeStyle = card; g.lineWidth = 1.5;
    g.beginPath(); g.arc(CX, CY, 4, 0, TAU); g.fill(); g.stroke();
    g.fillStyle = e; g.lineWidth = 3;
    g.beginPath(); g.arc(CX + ball * SCALE, CY, 9, 0, TAU); g.fill(); g.stroke();
    // How many dots at each distance, as tall as the curve says it should be with many of them.
    const top = density(A) * BIN * 1.12;
    bins.forEach((n, i) => {
      const h = Math.min(n / dots.length / top, 1.15) * TALL;
      g.fillStyle = i === here ? b : a; g.globalAlpha = i === here ? 1 : i < here ? 0.65 : 0.3;
      g.fillRect(X(i * BIN) + 1, BASE - h, X(BIN) - X(0) - 2, h);
    });
    g.globalAlpha = 1;
    g.strokeStyle = muted; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(LEFT, BASE); g.lineTo(RIGHT, BASE); g.stroke();
    g.font = `13px ${getComputedStyle(document.body).fontFamily}`; g.fillStyle = muted; g.textAlign = 'center';
    for (const v of [0, 50, 100, 150, 200]) g.fillText(v, X(v), BASE + 16);
    g.textAlign = 'right'; g.fillText('250 pm', X(260), BASE + 16);
    g.fillText('dots at each distance', RIGHT, BASE - TALL + 4);
    g.fillStyle = c; g.textAlign = 'left'; g.fillText('nucleus', 24, 20);
    g.beginPath(); g.arc(16, 15.5, 4, 0, TAU); g.fill();
  }
  let sum = 0;
  const motion = stage.motion((s) => {
    // The dots come over about a second, so that the cloud is seen to grow.
    const n = Math.min(due, Math.max(20, Math.ceil(s * 1100)));
    for (let i = 0; i < n; i++) look();
    due -= n;
    sum += s;
    if (!due) motion.rest();
    if (sum > 0.1 || !due) { sum = 0; stage.update(); } else draw();
  }, { go: false });
  const more = (n) => {
    n = Math.min(n, MOST - dots.length - due);
    if (stage.calm || n < 2) for (let i = 0; i < n; i++) look(); else if (n > 0) { due += n; motion.go(); }
  };
  stage.drawn(draw);
  stage.numbers(() => `**${dots.length}** dots | [a:inside] ${is(inside() * 100, 0)}% | [b:${slot() * BIN} to ${(slot() + 1) * BIN} pm]: **${bins[slot()]}**`);
  const pull = (r) => { ball = limit(r, LEAST, WIDEST); };
  stage.handle({
    at: () => [CX + ball * SCALE, CY], way: 'sideways', to: (x) => pull((x - CX) / SCALE),
    axes: [{ label: 'Radius of the ball', min: LEAST, max: WIDEST, step: 5, get: () => ball, set: pull, say: (v) => `${round(v)} pm` }],
  });
  stage.buttons([['Once', () => more(1)], ['1000 times', () => more(1000)], ['Clear', () => { start(1); motion.rest(); }]]);
  const enough = () => dots.length >= 1000 && !due;
  // By chance the tallest bar can be one beside 53 pm: that one is right too.
  const tallest = () => (ball >= 45 && ball < 65) || bins[slot()] === Math.max(...bins);
  const go = (r) => () => { while (dots.length < 1000) look(); due = 0; if (r) ball = r; stage.update(); };
  return {
    checks: { catch: enough, most: () => enough() && !stage.held && tallest(), ninety: () => enough() && !stage.held && Math.abs(inside() - 0.9) < 0.02 },
    solve: { catch: go(), most: go(55), ninety: () => { go()(); const all = dots.map((d) => d.r).sort((p, q) => p - q); ball = all[Math.floor(all.length * 0.9)]; stage.update(); } },
    film: { catch: async (film) => { await film.press('1000 times', 1.6); } },
  };
});
