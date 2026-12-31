// A small network that is really trained here: each neuron draws a line, and together they fence in a group. The same start each time, so the same result.
visual('programming-ml-network', (stage) => {
  const W = 360, H = 250, S = 122, MOST = 600, LEAP = 10, RATE = 0.2, KEEP = 0.9, SEED = 1;
  const COLORS = ['b', 'd', 'e', 'f', 'c'];
  let many = 1, at = 0, home = [0, 0]; // many: neurons in the middle layer. at: rounds of training. home: the middle of the group inside
  function random(s) { return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  /** The examples: ten inside, and the others on a rough grid, where they don't come too close. [x, y, 1 for inside] */
  function examples() {
    const r = random(5), list = [];
    for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, d = i % 2 ? 0.22 : 0.1; list.push([home[0] + d * Math.cos(a), home[1] + d * Math.sin(a), 1]); }
    for (const x of [-1.25, -0.75, -0.25, 0.25, 0.75, 1.25]) for (const y of [-0.8, -0.27, 0.27, 0.8]) {
      const p = [x + (r() - 0.5) * 0.16, y + (r() - 0.5) * 0.12, 0];
      if (Math.hypot(p[0] - home[0], p[1] - home[1]) > 0.46) list.push(p);
    }
    return list;
  }
  // The weights in one list: for each neuron two for its inputs, one bias, and one for what it sends on. At the end the bias of the output.
  const bend = (w, k, x, y) => Math.tanh(w[4 * k] * x + w[4 * k + 1] * y + w[4 * k + 2]);
  function output(w, x, y) { let z = w[4 * many]; for (let k = 0; k < many; k++) z += w[4 * k + 3] * bend(w, k, x, y); return 1 / (1 + Math.exp(-z)); }
  /** The whole training, kept every LEAP rounds: for each example how far the output is off, sent back through the network, and all weights go a step downhill. */
  function train(list) {
    const r = random(SEED), n = 4 * many + 1, w = Array.from({ length: n }, () => (r() - 0.5) * 2), speed = w.map(() => 0), says = new Array(many).fill(0), kept = [];
    for (let round_ = 0; ; round_++) {
      if (round_ % LEAP === 0) kept.push([...w]);
      if (round_ === MOST) return kept;
      const g = w.map(() => 0);
      for (const [x, y, inside] of list) {
        let z = w[4 * many];
        for (let k = 0; k < many; k++) { says[k] = bend(w, k, x, y); z += w[4 * k + 3] * says[k]; }
        const off = 1 / (1 + Math.exp(-z)) - inside;
        g[4 * many] += off;
        for (let k = 0; k < many; k++) {
          const a = says[k], back = off * w[4 * k + 3] * (1 - a * a);
          g[4 * k] += back * x; g[4 * k + 1] += back * y; g[4 * k + 2] += back; g[4 * k + 3] += off * a;
        }
      }
      for (let i = 0; i < n; i++) { speed[i] = KEEP * speed[i] - RATE * g[i] / list.length; w[i] += speed[i]; }
    }
  }
  let key = '', list, kept;
  function ready() {
    const now = `${many} ${home}`;
    if (now !== key) { key = now; list = examples(); kept = train(list); }
    return kept[at / LEAP];
  }
  const wrong = (w = ready()) => list.filter(([x, y, inside]) => (output(w, x, y) > 0.5) !== (inside === 1)).length;

  const g = stage.canvas(W, H, 'Points of two kinds. The ground is tinted as the network decides, and each neuron has its line');
  const X = (x) => W / 2 + x * S, Y = (y) => H / 2 - y * S;
  stage.drawn(() => {
    const w = ready(), cell = 6;
    g.clear();
    // How sure the network is at each place: blue for inside, red for outside.
    for (const [c, side] of [['a', 1], ['c', -1]]) {
      g.fillStyle = stage.color(c);
      for (let x = 0; x < W; x += cell) for (let y = 0; y < H; y += cell) {
        const sure = (output(w, (x + cell / 2 - W / 2) / S, (H / 2 - y - cell / 2) / S) - 0.5) * 2 * side;
        if (sure > 0) { g.globalAlpha = 0.08 + sure * 0.3; g.fillRect(x, y, cell, Math.min(cell, H - y)); }
      }
    }
    g.globalAlpha = 1;
    g.lineCap = 'round';
    for (let k = 0; k < many; k++) {
      // Where the neuron is at 0, half way between its two ends.
      const [a, b, c] = w.slice(4 * k), l = Math.hypot(a, b), px = -a * c / l / l, py = -b * c / l / l;
      g.strokeStyle = stage.color(COLORS[k]);
      g.lineWidth = 3;
      g.setLineDash([8, 6]);
      g.beginPath();
      g.moveTo(X(px - b / l * 5), Y(py + a / l * 5));
      g.lineTo(X(px + b / l * 5), Y(py - a / l * 5));
      g.stroke();
      g.setLineDash([]);
    }
    for (const [x, y, inside] of list) {
      const bad = (output(w, x, y) > 0.5) !== (inside === 1);
      g.lineWidth = 2;
      g.strokeStyle = stage.color('card');
      g.fillStyle = stage.color(inside ? 'a' : 'c');
      g.beginPath();
      if (inside) g.arc(X(x), Y(y), 6, 0, TAU); else g.rect(X(x) - 6, Y(y) - 6, 12, 12);
      g.fill();
      g.stroke();
      if (bad) { g.strokeStyle = stage.color('text'); g.beginPath(); g.arc(X(x), Y(y), 11, 0, TAU); g.stroke(); }
    }
    g.strokeStyle = stage.color('accent');
    g.lineWidth = 2;
    g.beginPath();
    g.arc(X(home[0]), Y(home[1]), 40, 0, TAU);
    g.stroke();
  });
  const move = (x, y) => { home = [limit(snap(x, 0.05), -1.1, 1.1), limit(snap(y, 0.05), -0.65, 0.65)]; };
  stage.handle({
    at: () => [X(home[0]), Y(home[1])], to: (x, y) => move((x - W / 2) / S, (H / 2 - y) / S),
    axes: [
      { label: 'The blue group, sideways', min: -1.1, max: 1.1, step: 0.05, get: () => home[0], set: (v) => move(v, home[1]) },
      { label: 'The blue group, up and down', min: -0.65, max: 0.65, step: 0.05, get: () => home[1], set: (v) => move(home[0], v) },
    ],
  });
  stage.numbers(() => `${wrong() ? `**${wrong()}** of ${list.length} wrong` : `[d:none of ${list.length} wrong]`} | ${many} ${many === 1 ? 'line' : 'lines'}`);
  stage.slider({ label: 'Rounds of training', min: 0, max: MOST, step: LEAP, get: () => at, set: (v) => { at = v; } });
  stage.stepper({ label: 'Neurons', min: 1, max: 5, get: () => many, set: (v) => { many = v; } });
  const set = (n, a, x, y) => () => { [many, at, home] = [n, a, [x, y]]; stage.update(); };
  const middle = () => Math.hypot(...home) < 0.3;
  return {
    checks: { one: () => many === 1 && at === MOST && wrong() > 0, three: () => middle() && many >= 3 && wrong() === 0, two: () => many === 2 && wrong() === 0 },
    solve: { one: set(1, MOST, 0, 0), three: set(3, MOST, 0, 0), two: set(2, MOST, 0, 0.6) },
  };
});
