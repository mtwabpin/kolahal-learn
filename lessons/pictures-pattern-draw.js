// A finger draws, and all copies draw along: the strokes are kept once, and put down again by every move of the rule that is chosen.
visual('pictures-pattern-draw', (stage) => {
  const W = 360, H = 304, O = [180, 152], A = 120; // O is a corner of four pieces, A how far to the next such place
  const RULES = ['Slide', 'Mirror', 'Turn', 'Both'];
  // A start that shows something: a leaf with a stem, in the piece to the lower right of the middle.
  const LEAF = () => [[[12, 50], [12, 38], [26, 22], [51, 14], [51, 14], [48, 34], [32, 50], [12, 50]], [[6, 56], [18, 44], [34, 30]]];
  let rule = 0, strokes = LEAF(), last = null, pen = [30, 30], down = false;
  /** The moves of a rule, as [a, b, c, d, e, f] of an SVG matrix around O: those in one cell, and then that cell again and again. */
  const M = { same: [1, 0, 0, 1], left: [-1, 0, 0, 1], up: [1, 0, 0, -1], half: [-1, 0, 0, -1], quarter: [0, 1, -1, 0], back: [0, -1, 1, 0], slant: [0, 1, 1, 0], other: [0, -1, -1, 0] };
  const MOVES = [[M.same], [M.same, M.left, M.up, M.half], [M.same, M.quarter, M.half, M.back], Object.values(M)];
  const step = () => (rule ? A : A * 0.75);
  /** The middles of the crosses where turns happen, and the mirrors. Every cell of Turn has a second middle half way to the next. */
  const centers = () => { const out = []; for (let i = -4; i <= 4; i++) for (let k = -4; k <= 4; k++) if ((i + k) % 2 === 0) out.push([i * A / 2, k * A / 2]); return out; };
  const svg = stage.svg(W, H, 'A pattern: what you draw is drawn by all its copies');
  const cut = svg.add('clipPath', { id: 'pattern-draw' });
  cut.append(svg.add('rect', { x: 2, y: 2, width: W - 4, height: H - 4, rx: 14 }));
  const all = svg.group({ 'clip-path': 'url(#pattern-draw)' }), piece = all.add('path', { class: 'a area plain' }), copies = all.group(), marks = all.group(), own = all.add('path', { class: 'a', style: 'stroke-width:4', transform: `translate(${O})` });
  svg.add('rect', { x: 2, y: 2, width: W - 4, height: H - 4, rx: 14, class: 'grid' });
  const two = (p) => p.map((v) => round(v, 1)).join(' '), between = (p, q) => two([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]);
  /** The strokes as smooth lines: each point pulls the line toward it, and a point given twice is a corner. */
  const shape = () => strokes.map((l) => `M${two(l[0])}${l.length === 1 ? 'h.1' : ''}${l.slice(1, -1).map((p, i) => `Q${two(p)} ${between(p, l[i + 2])}`).join('')}${l.length > 1 ? `L${two(l.at(-1))}` : ''}`).join('');
  let shown = null, uses = [];
  function place() {
    const t = step(), x0 = Math.ceil(W / 2 / t) + 1, y0 = Math.ceil(H / 2 / t) + 1;
    copies.clear();
    marks.clear();
    uses = [];
    for (let i = -x0; i <= x0; i++) for (let k = -y0; k <= y0; k++) for (const m of MOVES[rule]) {
      if (m === M.same && !i && !k) continue;
      uses.push(copies.add('path', { transform: `matrix(${m.join(' ')} ${O[0] + i * t} ${O[1] + k * t})`, class: 'e', style: `stroke-width:${rule === 3 ? 1.8 : 2.5}` }));
    }
    // Lines to hold on to, as thin as they can be.
    const line = (d, c) => marks.add('path', { d, class: c, style: 'stroke-width:1.5;stroke-opacity:.75' });
    if (rule === 1 || rule === 3) { let d = ''; for (let k = -3; k <= 3; k++) d += `M${O[0] + k * A / 2} 0V${H}M0 ${O[1] + k * A / 2}H${W}`; if (rule === 3) for (let k = -4; k <= 4; k++) d += `M${O[0] + k * A - 200} ${O[1] - 200}l400 400M${O[0] + k * A - 200} ${O[1] + 200}l400 -400`; line(d, 'd dashed'); }
    if (rule > 1) for (const [x, y] of centers()) marks.add('circle', { cx: O[0] + x, cy: O[1] + y, r: 5, class: 'c dot' });
    svg.set(piece, { d: [`M${O}h90v90h-90Z`, `M${O}h60v60h-60Z`, `M${O}h60v60h-60Z`, `M${O}h60v60Z`][rule].replace(',', ' ') });
    shown = rule;
  }
  function draw() {
    if (shown !== rule) place();
    const d = shape();
    for (const u of uses) svg.set(u, { d });
    svg.set(own, { d });
  }
  // The pad lies over the drawing, because a browser doesn't keep a shape of it from scrolling the page.
  const pad = make('div');
  pad.tabIndex = 0;
  pad.setAttribute('role', 'application');
  pad.setAttribute('aria-label', 'A field to draw in. The arrow keys draw, and Enter lifts the pen');
  pad.style.cssText = 'position:absolute;inset:0;touch-action:none;cursor:crosshair;border-radius:14px';
  stage.box.append(pad);
  /** The point of a mirror or the middle of a turn, if one is close: so a line can begin exactly there. */
  function caught([x, y]) {
    if (rule > 1) for (const [a, b] of centers()) if (Math.hypot(a - x, b - y) < 15) return { at: [a, b], what: 'middle' };
    if (rule === 1 || rule === 3) { const a = Math.round(x / 60) * 60, b = Math.round(y / 60) * 60; if (Math.min(Math.abs(a - x), Math.abs(b - y)) < 11) return { at: Math.abs(a - x) < Math.abs(b - y) ? [a, y] : [x, b], what: 'mirror', across: Math.abs(a - x) < Math.abs(b - y) ? 0 : 1 }; }
    return { at: [x, y], what: '' };
  }
  /** A new stroke. Where it begins says which piece is one's own, so it is moved into the cell in the middle: the copies are the same. */
  function begin(p) { const c = caught(p), t = step(), home = [0, 1].map((i) => Math.round(c.at[i] / t) * t); last = { from: c.what, across: c.across, home, line: [[c.at[0] - home[0], c.at[1] - home[1]]], long: 0 }; strokes.push(last.line); }
  function on(p) {
    const q = [p[0] - last.home[0], p[1] - last.home[1]].map((v) => limit(v, -150, 150)), e = last.line.at(-1), d = Math.hypot(q[0] - e[0], q[1] - e[1]);
    if (d < 2.5 || last.line.length > 600) return;
    last.line.push(q);
    last.long += d;
  }
  const spot = (e) => { const [x, y] = stage.place(e); return [limit(x, 2, W - 2) - O[0], limit(y, 2, H - 2) - O[1]]; };
  let finger = null;
  pad.addEventListener('pointerdown', (e) => {
    if (finger !== null) return;
    finger = e.pointerId;
    try { pad.setPointerCapture(finger); } catch { /* a finger that is gone already */ }
    stage.held = true;
    begin(spot(e));
    stage.update();
  });
  pad.addEventListener('pointermove', (e) => { if (e.pointerId === finger) { on(spot(e)); stage.update(); } });
  for (const end of ['pointerup', 'pointercancel']) pad.addEventListener(end, (e) => { if (e.pointerId === finger) { finger = null; stage.held = false; stage.update(); } });
  pad.addEventListener('keydown', (e) => {
    const way = { ArrowUp: [0, -8], ArrowDown: [0, 8], ArrowLeft: [-8, 0], ArrowRight: [8, 0] }[e.key];
    if (way) { if (!down) { begin(pen); down = true; } pen = pen.map((v, i) => limit(v + way[i], -120, 120)); on(pen); }
    else if (e.key === 'Enter') down = false;
    else return;
    e.preventDefault();
    stage.update();
  });
  stage.drawn(draw);
  stage.choice({ label: 'The rule', options: RULES, get: () => rule, set: (v) => { if (v !== rule) last = null; rule = v; down = false; } });
  stage.buttons([['Undo', () => { strokes.pop(); last = null; down = false; }], ['Clear', () => { strokes = []; last = null; down = false; }], ['Leaf', () => { strokes = LEAF(); last = null; down = false; }]]);
  const write = (r, from, list) => () => { rule = r; begin(from); for (const p of list) on(p); stage.update(); };
  const long = (least) => !stage.held && last && last.long >= least;
  const curl = (from, r, turns) => Array.from({ length: 24 }, (_, k) => { const t = k / 23; return [from[0] + r * t * Math.cos(turns * t * TAU), from[1] + r * t * Math.sin(turns * t * TAU)]; });
  const PATHS = { draw: [[56, 62], ...curl([66, 66], 18, 1.3).reverse()], mirror: [[60, -14], [50, -24], [36, -26], [30, -14], [40, -4], [60, -8]], turn: [[0, 0], ...curl([0, 0], 42, 0.45).slice(1)] };
  const trace = (r, list) => async (film) => {
    if (rule !== r) await film.press(RULES[r], 0.4);
    const to = ([x, y]) => [x + O[0], y + O[1]];
    begin(list[0]);
    for (let k = 1; k < list.length; k += list.length > 10 ? 4 : 1) await film.move(to(list[k - 1]), to(list[Math.min(k + (list.length > 10 ? 3 : 0), list.length - 1)]), 0.35, (x, y) => on([x - O[0], y - O[1]]));
  };
  return {
    checks: { draw: () => rule === 0 && long(40), mirror: () => rule === 1 && long(30) && last.from === 'mirror' && last.line.some((p) => Math.abs(p[last.across] - last.line[0][last.across]) > 12), turn: () => rule === 2 && long(30) && last.from === 'middle', both: () => rule === 3 && long(20) },
    solve: { draw: write(0, PATHS.draw[0], PATHS.draw.slice(1)), mirror: write(1, PATHS.mirror[0], PATHS.mirror.slice(1)), turn: write(2, PATHS.turn[0], PATHS.turn.slice(1)), both: () => { strokes = []; write(3, [20, 6], [[40, 10], [56, 30]])(); } },
    film: { draw: trace(0, PATHS.draw), mirror: trace(1, PATHS.mirror), turn: trace(2, PATHS.turn), both: async (film) => { await film.press('Both', 0.4); await film.press('Clear', 0.4); await trace(3, [[20, 6], [40, 10], [56, 30]])(film); } },
  };
});
