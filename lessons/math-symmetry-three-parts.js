// Three measurements of a triangle: C is pulled to where all of them fit. How many such places there are says whether they fix the triangle.
visual('math-symmetry-three-parts', (stage) => {
  const U = 30, X0 = 46, Y0 = 254, AB = 8, rad = (d) => d * Math.PI / 180, KINDS = ['SSS', 'SAS', 'ASA', 'SSA', 'AAA'];
  // What is given besides AB: [which, how much]. b is the side AC, a is BC, A and B are the angles there.
  const GIVEN = [[['b', 6], ['a', 5]], [['A', 50], ['b', 6]], [['A', 40], ['B', 60]], [['A', 30], ['a', 5]], []];
  let kind = 0, c = [2.4, 5.2], size = 5, places = KINDS.map(() => []); // places: which of the solutions were found
  /** Every place of C above the base where all of it fits. */
  function solutions(k) {
    const g = Object.fromEntries(GIVEN[k]), out = [], ray = (r, d) => [r * Math.cos(rad(d)), r * Math.sin(rad(d))];
    if (k === 0) { const x = (AB ** 2 + g.b ** 2 - g.a ** 2) / (2 * AB); out.push([x, Math.sqrt(g.b ** 2 - x ** 2)]); }
    if (k === 1) out.push(ray(g.b, g.A));
    if (k === 2) out.push(ray(AB * Math.sin(rad(g.B)) / Math.sin(rad(g.A + g.B)), g.A));
    if (k === 3) { const m = AB * Math.cos(rad(g.A)), h = Math.sqrt(g.a ** 2 - (AB * Math.sin(rad(g.A))) ** 2); out.push(ray(m - h, g.A), ray(m + h, g.A)); }
    return out;
  }
  const near = (p, q, by) => Math.hypot(p[0] - q[0], p[1] - q[1]) < by;
  const hit = () => solutions(kind).findIndex((p) => near(p, c, 0.12));
  const measured = (what) => ({ b: Math.hypot(...c), a: Math.hypot(c[0] - AB, c[1]), A: Math.atan2(c[1], c[0]) * 180 / Math.PI, B: Math.atan2(c[1], AB - c[0]) * 180 / Math.PI })[what];
  const good = (what, v) => hit() >= 0 || Math.abs(measured(what) - v) < (what < 'a' ? 1 : 0.1);

  const px = ([x, y]) => [X0 + x * U, Y0 - y * U], n = (p) => px(p).map((v) => round(v, 1)).join(' ');
  const svg = stage.svg(360, 290, 'A triangle A, B, C. Lines show where C may be for each given measurement');
  const cut = svg.add('clipPath', { id: 'symmetry-three' });
  cut.append(svg.add('rect', { x: 0, y: 0, width: 360, height: Y0 }));
  const loci = svg.group({ 'clip-path': 'url(#symmetry-three)' }), old = svg.group(), now = svg.group(), over = svg.group();
  const COLOR = { b: 'b', a: 'c', A: 'b', B: 'c' }, second = (k) => (k === 1 ? { A: 'c', b: 'b' } : COLOR);
  const wedge = (p, from, to, r) => { const e = (d) => { const [x, y] = px(p); return `${round(x + r * Math.cos(rad(d)), 1)} ${round(y - r * Math.sin(rad(d)), 1)}`; }; return `M${n(p)}L${e(from)}A${r} ${r} 0 0 0 ${e(to)}Z`; };
  const label = (p, d, r, className, text) => { const [x, y] = px(p); over.add('text', { x: x + r * Math.cos(rad(d)), y: y - r * Math.sin(rad(d)) + 5, class: `${className} strong middle` }, text); };
  const grip = (p, className) => { const g = over.group({ transform: `translate(${n(p)})` }); g.add('circle', { r: 14, class: `${className} halo` }); g.add('circle', { r: 8, class: `${className} grip` }); };
  function letters(tip, end) {
    label([0, 0], 200, 18, '', 'A');
    label([end, 0], kind === 4 ? -60 : -20, kind === 4 ? 26 : 18, '', 'B');
    label(tip, 90, 26, '', 'C');
  }
  function drawAngles() {
    const tip = (s) => { const r = s * Math.sin(rad(60)) / Math.sin(rad(80)); return [r * Math.cos(rad(40)), r * Math.sin(rad(40))]; }, t = tip(size);
    old.add('path', { d: `M${n([0, 0])}L${n([5, 0])}L${n(tip(5))}Z`, class: 'f dashed bold' });
    now.add('path', { d: `M${n([0, 0])}L${n([size, 0])}L${n(t)}Z`, class: 'e area bold' });
    for (const [p, from, to, d, color, words] of [[[0, 0], 0, 40, 20, 'b', '40°'], [[size, 0], 120, 180, 150, 'c', '60°'], [t, 220, 300, 260, 'a', '80°']]) {
      now.add('path', { d: wedge(p, from, to, 24), class: `${color} area` });
      label(p, d, 42, color, words);
    }
    letters(t, size);
    grip([size, 0], 'e');
  }
  function drawPlaces() {
    const [A, B] = [[0, 0], [AB, 0]], all = solutions(kind), h = hit(), colors = second(kind);
    for (const [what, v] of GIVEN[kind]) {
      const color = colors[what], from = what === 'b' ? A : B, [x, y] = px(from);
      if (what === 'a' || what === 'b') loci.add('circle', { cx: x, cy: y, r: v * U, class: `${color} dashed bold` });
      else { const d = what === 'A' ? v : 180 - v; loci.add('line', { x1: px(what === 'A' ? A : B)[0], y1: Y0, x2: px(what === 'A' ? A : B)[0] + 420 * Math.cos(rad(d)), y2: Y0 - 420 * Math.sin(rad(d)), class: `${color} dashed bold` }); }
    }
    for (const i of places[kind]) if (i !== h) old.add('path', { d: `M${n(A)}L${n(B)}L${n(all[i])}Z`, class: 'd area' });
    now.add('path', { d: `M${n(A)}L${n(B)}L${n(c)}Z`, class: `${h >= 0 ? 'd' : 'f'} area plain` });
    const side = (p, q, what) => now.add('line', { x1: px(p)[0], y1: px(p)[1], x2: px(q)[0], y2: px(q)[1], class: `${what in colors && GIVEN[kind].some(([w]) => w === what) ? colors[what] : 'f'} heavy` });
    side(A, c, 'b');
    side(B, c, 'a');
    now.add('line', { x1: px(A)[0], y1: Y0, x2: px(B)[0], y2: Y0, class: 'a heavy' });
    for (const [what] of GIVEN[kind]) {
      if (what === 'A') now.add('path', { d: wedge(A, 0, measured('A'), 30), class: `${colors.A} area` });
      if (what === 'B') now.add('path', { d: wedge(B, 180 - measured('B'), 180, 30), class: `${colors.B} area` });
    }
    label([AB / 2, 0], 270, 18, 'a', AB);
    letters(c, AB);
    grip(c, h >= 0 ? 'd' : 'e');
  }
  const move = (x, y, pull) => {
    c = [limit(x, 0.6, 9.8), limit(y, 0.8, 7.2)];
    const at = pull && solutions(kind).find((p) => near(p, c, 0.35));
    if (at) c = [...at];
  };
  const tip = stage.handle({
    at: () => px(c), to: (x, y) => move((x - X0) / U, (Y0 - y) / U, true),
    axes: [{ label: 'C, to the side', min: 0.6, max: 9.8, step: 0.1, get: () => c[0], set: (v) => move(v, c[1]) }, { label: 'C, up', min: 0.8, max: 7.2, step: 0.1, get: () => c[1], set: (v) => move(c[0], v) }],
  });
  const setSize = (v) => { size = limit(snap(v, 0.5), 3, 9.5); };
  const end = stage.handle({ at: () => px([size, 0]), to: (x) => setSize((x - X0) / U), way: 'sideways', axes: [{ label: 'Length of AB', min: 3, max: 9.5, step: 0.5, get: () => size, set: setSize }] });
  stage.drawn(() => {
    for (const g of [loci, old, now, over]) g.clear();
    tip.show(kind < 4);
    end.show(kind === 4);
    if (kind < 4 && hit() >= 0 && !places[kind].includes(hit())) places[kind].push(hit());
    (kind < 4 ? drawPlaces : drawAngles)();
  });
  const NAME = { b: 'AC', a: 'BC', A: 'angle A', B: 'angle B' };
  stage.numbers(() => {
    if (kind === 4) return `[b:40°], [c:60°], [a:80°] | AB = ${say(size)}`;
    return GIVEN[kind].map(([what, v]) => {
      const unit = what < 'a' ? '°' : '', ok = good(what, v);
      return `[${second(kind)[what]}:${NAME[what]}] = ${v}${unit}${ok ? ' fits' : `, now ${say(measured(what), unit ? 0 : 1)}${unit}`}`;
    }).join(' | ');
  });
  stage.choice({ label: 'What is given', options: KINDS, get: () => kind, set: (i) => { if (i !== kind) { kind = i; c = [2.4, 5.2]; size = 5; } } });
  const all = (k) => places[k].length === solutions(k).length;
  const go = (...steps) => () => { for (const [k, i] of steps) { kind = k; c = [...solutions(k)[i]]; stage.update(); } };
  return {
    checks: { sides: () => kind === 0 && hit() >= 0, between: () => all(1) && all(2), two: () => kind === 3 && all(3), angles: () => kind === 4 && size >= 8 },
    solve: { sides: go([0, 0]), between: go([1, 0], [2, 0]), two: go([3, 0], [3, 1]), angles: () => { kind = 4; size = 8; stage.update(); } },
  };
});
