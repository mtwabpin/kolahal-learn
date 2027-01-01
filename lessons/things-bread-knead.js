// A dough of flour and water. One way the finger pulls it out and folds it back, which links its long proteins; the other way it stretches a piece until it
// tears. How far a piece goes before it tears follows from the folds by a rule that was chosen for this drawing.
visual('things-bread-knead', (stage) => {
  const MOST = 5, MINUTES = 2; // pulls until the dough is ready, and minutes of kneading that one pull stands for
  const limitOf = (n) => 1.6 + n * 0.9; // how many times its length a piece reaches
  let folds = 0, mode = 0, pull = 0, ready = false, long = 1, torn = false;
  const W = 360, H = 300, X0 = 46, FULL = 300, TOP = 138;
  const svg = stage.svg(W, H, 'Above: the proteins of a dough, much enlarged. Below: the dough, which a finger pulls');
  // The proteins: chains that lie anyhow at first, and side by side with links between them later.
  svg.add('rect', { x: 12, y: 10, width: 336, height: 104, rx: 14, class: 'f area plain', style: 'fill-opacity:.12' });
  const hash = (i) => Math.abs(Math.sin(i * 12.9898 + 4.1) * 43758.5453) % 1;
  const ROWS = 4, COLS = 3, chains = Array.from({ length: ROWS * COLS }, (_, i) => ({ row: i % ROWS, col: Math.floor(i / ROWS), turn: (hash(i) - 0.5) * 2.6, phase: hash(i + 40) * 6, e: svg.add('path', { class: 'a bold' }) }));
  const links = Array.from({ length: 20 }, (_, i) => svg.add('path', { class: 'b heavy' }));
  const note = svg.add('text', { x: 180, y: 130, class: 'middle' });
  // The window behind the stretched piece, and the dough.
  const pane = svg.group();
  pane.add('rect', { x: X0 + 30, y: TOP + 12, width: 216, height: 126, rx: 4, class: 'f bold' });
  pane.add('path', { d: `M${X0 + 102} ${TOP + 12}v126M${X0 + 174} ${TOP + 12}v126M${X0 + 30} ${TOP + 75}h216`, class: 'f bold' });
  const dough = svg.add('path', { class: 'e solid bold' }), rest = svg.add('path', { class: 'e solid bold' }), layers = svg.add('path', { style: 'stroke:var(--card);stroke-opacity:.6' });
  const halo = svg.add('circle', { r: 15, class: 'd halo' }), grip = svg.add('circle', { r: 9, class: 'd grip' }), word = svg.add('text', { x: 180, y: 292, class: 'middle strong' });
  const Y = TOP + 76, right = () => (mode ? X0 + 46 * long : X0 + 90 + pull * 150);

  function draw() {
    const k = folds / MOST, out = mode ? (torn ? 0 : (long - 1) / 5) : pull * 0.5;
    const at = (c, s) => { // a point of a chain, s from -1 to 1
      const len = 26 + 30 * k + 12 * out, turn = c.turn * (1 - k) * (1 - out * 0.5), w = (15 - 9 * k) * (1 - out * 0.7) * Math.sin(s * 7 + c.phase);
      const cx = 66 + c.col * 114 + (hash(c.row + c.col * 7) - 0.5) * 30 * (1 - k), cy = 28 + c.row * 23 + (hash(c.row * 3 + c.col) - 0.5) * 8 * (1 - k);
      return [limit(cx + s * len * Math.cos(turn) - w * Math.sin(turn), 18, 342), limit(cy + s * len * Math.sin(turn) + w * Math.cos(turn), 18, 106)];
    };
    for (const c of chains) svg.set(c.e, { d: `M${Array.from({ length: 21 }, (_, i) => at(c, i / 10 - 1).map((v) => round(v, 1)).join(' ')).join('L')}` });
    links.forEach((e, i) => {
      const on = (i * 7) % links.length < k * links.length;
      svg.show(e, on);
      if (!on) return;
      if (i < 12) { const c = chains[i]; const a = at(c, hash(i + 9) * 1.2 - 0.6), low = c.row < ROWS - 1; if (!low) return svg.show(e, false); const d = chains[i + 1], b = Array.from({ length: 21 }, (_, j) => at(d, j / 10 - 1)).reduce((p, q) => (Math.abs(q[0] - a[0]) < Math.abs(p[0] - a[0]) ? q : p)); svg.set(e, { d: `M${a.map((v) => round(v, 1)).join(' ')}L${b.map((v) => round(v, 1)).join(' ')}` }); }
      else { const c = chains[i - 12], d = chains[i - 8]; if (!d) return svg.show(e, false); svg.set(e, { d: `M${at(c, 1).map((v) => round(v, 1)).join(' ')}L${at(d, -1).map((v) => round(v, 1)).join(' ')}` }); }
    });
    svg.set(note, {}, folds === 0 ? 'proteins, much enlarged: hardly linked' : folds < MOST ? 'the first links' : 'a net of linked proteins');
    svg.show(pane, mode === 1);
    svg.show(rest, mode === 1 && torn);
    svg.show(layers, mode === 0);
    const R = right();
    if (mode === 0) {
      const h = 46 / (1 + pull * 1.3), rag = (1 - k) * 5, L = X0 + 20;
      // A dough that isn't kneaded is rough, a kneaded one is smooth.
      const edge = (s) => Array.from({ length: 13 }, (_, i) => { const j = s > 0 ? 12 - i : i; return `${round(L + (R - L) * j / 12, 1)} ${round(Y + s * (h * Math.sqrt(1 - ((j - 6) / 7.2) ** 4) + (hash(j + s * 20) - 0.5) * 2 * rag), 1)}`; }).join('L');
      svg.set(dough, { d: `M${edge(-1)}L${edge(1)}Z`, style: 'fill-opacity:.45' });
      svg.set(layers, { d: Array.from({ length: folds }, (_, i) => { const y = Y + (i + 1 - (folds + 1) / 2) * h * 0.24; return `M${L + 16} ${round(y, 1)}Q${round((L + R) / 2)} ${round(y + (i - folds / 2) * 2, 1)} ${round(R - 16)} ${round(y, 1)}`; }).join('') });
    } else {
      // The same dough in a longer piece is thinner, and more light gets through.
      const h = 62, waist = (x) => h * (1 - 0.35 * Math.sin(Math.PI * x) * (long - 1) / 5), part = (a, b, ragA, ragB) => {
        const n = 10, up = [], down = [];
        for (let i = 0; i <= n; i++) { const u = i / n, x = a + (b - a) * u, f = (x - X0) / (R - X0), y = waist(f); up.push(`${round(x, 1)} ${round(Y - y, 1)}`); down.unshift(`${round(x, 1)} ${round(Y + y, 1)}`); }
        const zig = (x) => Array.from({ length: 7 }, (_, i) => [x + (i % 2 ? 9 : -5), Y + (i - 3) * 14]);
        return `M${up.join('L')}${ragB ? `L${zig(b).map((p) => p.map((v) => round(v, 1)).join(' ')).join('L')}` : ''}L${down.join('L')}${ragA ? `L${zig(a).reverse().map((p) => p.map((v) => round(v, 1)).join(' ')).join('L')}` : ''}Z`;
      };
      const style = `fill-opacity:${round(Math.max(0.14, 0.95 / long), 2)}`, mid = X0 + (R - X0) * 0.5, gap = Math.max(8, (R - X0) * 0.16);
      svg.set(dough, { d: torn ? part(X0, mid - gap, false, true) : part(X0, R, false, false), style });
      if (torn) svg.set(rest, { d: part(mid + gap, R, true, false), style });
    }
    for (const e of [halo, grip]) svg.set(e, { cx: R, cy: Y });
    svg.set(word, {}, mode ? (torn ? 'torn' : long >= 5 ? 'light comes through' : '') : folds === 0 ? 'rough' : folds < MOST ? 'smoother' : 'smooth');
  }
  function draft(v) { // pulling the dough out, and folding it back
    pull = limit(v, 0, 1);
    if (pull > 0.8) ready = true;
    if (ready && pull < 0.2) { ready = false; folds = Math.min(MOST, folds + 1); }
  }
  function stretch(v) {
    const next = limit(v, 1, 6);
    if (torn && next < 1.25) torn = false; // the next piece
    if (!torn && next > limitOf(folds)) torn = true;
    long = next;
  }
  const choose = (v) => { mode = v; pull = 0; ready = false; long = 1; torn = false; };
  stage.drawn(draw);
  stage.numbers(() => `Kneaded: **${folds * MINUTES} min**${mode ? ` | Stretched to **${say(long, 1)} times** its length` : ''}`);
  stage.handle({
    at: () => [right(), Y], way: 'sideways', to: (x) => (mode ? stretch((x - X0) / 46) : draft((x - X0 - 90) / 150)),
    axes: [{ label: 'Pull the dough', min: 0, max: 100, step: 2, get: () => (mode ? (long - 1) * 20 : pull * 100), set: (v) => (mode ? stretch(1 + v / 20) : draft(v / 100)), say: () => (mode ? (torn ? 'torn' : `${say(long, 1)} times as long`) : `kneaded for ${folds * MINUTES} minutes`) }],
  });
  stage.choice({ label: 'What to do with the dough', options: ['Knead', 'Stretch a piece'], get: () => mode, set: (v) => { if (v !== mode) choose(v); } });
  return {
    checks: { tear: () => !stage.held && mode === 1 && torn && folds <= 1, knead: () => !stage.held && folds >= MOST, window: () => !stage.held && mode === 1 && !torn && long >= 5 },
    solve: { tear() { choose(1); stretch(3); stage.update(); }, knead() { choose(0); while (folds < MOST) { draft(1); draft(0); } stage.update(); }, window() { folds = MOST; choose(1); stretch(5.5); stage.update(); } },
    film: {
      tear: async (f) => { await f.press('Stretch a piece', 0.3); await f.set(0, 40); await f.wait(0.5); },
      knead: async (f) => { await f.press('Knead', 0.2); while (folds < MOST) { await f.set(0, 100); await f.set(0, 0); } },
      window: async (f) => { await f.press('Stretch a piece', 0.3); await f.set(0, 90); await f.wait(0.5); },
    },
  };
});
