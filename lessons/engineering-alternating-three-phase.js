// Three houses on three phases with one neutral wire. Their loads are pulled, the neutral carries what is left over, and then it is cut.
visual('engineering-alternating-three-phase', (stage) => {
  // RMS values: each house has 230 V and takes this current there. Its load is a resistor.
  const V = 230, LOW = 1, HIGH = 10, PHASES = [90, -30, -150].map((d) => d * Math.PI / 180), COLORS = ['a', 'b', 'd'], NAMES = ['A', 'B', 'C'];
  const load = [10, 7, 2];
  let cut = 0;
  const unit = PHASES.map((p) => [Math.cos(p), Math.sin(p)]), total = (list) => list.reduce(([a, b], [x, y]) => [a + x, b + y], [0, 0]);
  /** The voltage of the star point, as [x, y] in V. Held at 0 by the neutral; without it, its node equation says where it goes: the mean of the phases, weighed by 1/R. */
  const star = () => { if (!cut) return [0, 0]; const g = load.map((i) => i / V), all = g.reduce((a, b) => a + b); return total(unit.map((u, k) => u.map((x) => V * x * g[k] / all))); };
  const across = () => { const s = star(); return unit.map((u) => u.map((x, j) => V * x - s[j])); };
  const volts = () => across().map((v) => Math.hypot(...v)), currents = () => across().map((v, k) => v.map((x) => x * load[k] / V)), neutral = () => total(currents());
  const inNeutral = () => { const n = Math.hypot(...neutral()); return n < 1e-6 ? 0 : n; };

  /** A rounded value says so. */
  const about = (n, digits = 1) => is(n, digits).replace('= ', '');

  const W = 360, H = 326, X = 92, Y = 110, svg = stage.svg(W, H, 'On the left the currents of three houses as arrows, on the right the houses, each on a wire of its own and with a shared neutral wire');
  const title = svg.add('text', { x: 6, y: 14 });
  const rim = svg.add('circle', { cx: X, cy: Y, r: 76, class: 'f dashed' }), frame = svg.add('path', { class: 'f dashed', d: `M${unit.map(([x, y]) => `${X + 76 * x} ${Y - 76 * y}`).join('L')}Z` });
  const arrows = COLORS.map((c) => svg.arrow(`${c} heavy`)), rest = svg.arrow('e heavy');
  const tags = NAMES.map((n, k) => svg.add('text', { class: `${COLORS[k]} strong middle`, x: X + unit[k][0] * 88, y: Y - unit[k][1] * 86 + 5 }, n)), restText = svg.add('text', { class: 'e strong middle', x: X, y: 200 });
  const hub = svg.add('circle', { r: 5, class: 'e dot' });
  const plot = stage.plot({ svg, x: [0, 1], y: [-1.1, 1.1], box: [12, 216, 176, 316], xStep: 0.25, yStep: 5, numbers: false });
  const waves = COLORS.map((c) => plot.curve(() => 0, `${c} bold`)), sum = plot.curve(() => 0, 'e heavy');

  // The houses, one under the other. The bar in each is its load.
  const HX = 212, BAR = 9, rows = [56, 140, 224].map((y, k) => {
    svg.add('path', { d: `M188 ${y}H${HX}`, class: `${COLORS[k]} heavy` });
    svg.add('path', { d: `M322 ${y}H344`, class: 'f bold' });
    const body = svg.add('path', { d: `M${HX} ${y + 30}V${y - 20}L267 ${y - 42}L322 ${y - 20}V${y + 30}Z`, class: 'bold' });
    svg.add('path', { d: `M${HX + 8} ${y + 16}h${HIGH * BAR}`, class: 'grid', style: 'stroke-width:8' });
    return {
      y, body, bar: svg.add('path', { class: COLORS[k], style: 'stroke-width:8' }), name: svg.add('text', { x: 196, y: y - 9, class: `${COLORS[k]} strong middle` }, NAMES[k]),
      volt: svg.add('text', { x: 267, y: y - 8, class: 'strong middle' }), halo: svg.add('circle', { cy: y + 16, r: 13, class: `${COLORS[k]} halo` }), grip: svg.add('circle', { cy: y + 16, r: 8, class: `${COLORS[k]} grip` }),
    };
  });
  svg.add('path', { d: 'M344 56V270', class: 'f bold' });
  const below = svg.add('path', { d: 'M344 286V312H200', class: 'f bold' }), joined = svg.add('path', { d: 'M344 270V286', class: 'f bold' }), ends = [270, 286].map((y) => svg.add('circle', { cx: 344, cy: y, r: 4, class: 'c dot' }));
  const home = svg.arrow('e heavy'), homeText = svg.add('text', { x: 196, y: 300, class: 'e strong' });

  function draw() {
    const v = volts(), i = currents(), n = neutral(), s = star(), out = inNeutral();
    svg.set(title, {}, cut ? 'voltages, RMS' : 'currents, RMS');
    svg.show(rim, !cut); svg.show(frame, cut);
    const at = [X + s[0] * 76 / V, Y - s[1] * 76 / V];
    unit.forEach((u, k) => { if (cut) arrows[k].to(...at, X + 76 * u[0], Y - 76 * u[1], 12); else arrows[k].to(X, Y, X + i[k][0] * 7.6, Y - i[k][1] * 7.6, 12); });
    if (!cut && out > 0.05) rest.to(X, Y, X + n[0] * 7.6, Y - n[1] * 7.6, 14); else rest.show(false);
    svg.set(hub, { cx: at[0], cy: at[1] });
    svg.set(restText, {}, cut ? '' : `sum: ${about(out)} A`);
    const wave = ([x, y]) => (t) => (x * Math.cos(TAU * t) - y * Math.sin(TAU * t)) / 10;
    waves.forEach((w, k) => w.redo(wave(i[k])));
    sum.redo(wave(n));
    rows.forEach((r, k) => {
      const x = HX + 8 + load[k] * BAR, much = v[k] > 253;
      svg.set(r.body, { class: much ? 'c heavy' : 'f bold', style: `fill:var(--${much ? 'bad' : 'warn'});fill-opacity:${round(limit((v[k] - 120) / 400, 0.05, 0.5), 2)}` });
      svg.set(r.bar, { d: `M${HX + 8} ${r.y + 16}H${x}` });
      svg.set(r.volt, { class: `strong middle ${much ? 'c' : ''}` }, `${about(v[k], 0)} V`);
      for (const e of [r.halo, r.grip]) svg.set(e, { cx: x });
    });
    svg.show(joined, !cut);
    for (const e of ends) svg.show(e, cut);
    svg.set(below, { class: out ? 'f bold' : 'f' });
    if (out > 0.05) home.to(330, 312, 330 - 20 - out * 9, 312, 14); else home.show(false);
    svg.set(homeText, {}, cut ? 'neutral: cut' : `neutral: ${about(out)} A`);
  }
  for (const t of tags) svg.show(t, true);
  stage.drawn(draw);
  stage.numbers(() => currents().map((c, k) => `[${COLORS[k]}:${NAMES[k]}] ${about(Math.hypot(...c))} A`).join(', '));
  const put = (k, v) => { load[k] = Math.round(limit(v, LOW, HIGH)); };
  rows.forEach((r, k) => stage.handle({
    at: () => [HX + 8 + load[k] * BAR, r.y + 16], way: 'sideways', to: (x) => put(k, (x - HX - 8) / BAR),
    axes: [{ label: `Load of house ${NAMES[k]}, in amperes at 230 V`, min: LOW, max: HIGH, step: 1, get: () => load[k], set: (v) => put(k, v), say: (v) => `${v} A` }],
  }));
  stage.choice({ label: 'The neutral wire', options: ['Neutral connected', 'Neutral cut'], get: () => cut, set: (k) => { cut = k; } });
  const solve = (c, ...list) => () => { cut = c; list.forEach((v, k) => put(k, v)); stage.update(); };
  return {
    checks: { even: () => !cut && inNeutral() === 0, odd: () => !cut && load.filter((v) => v === 10).length === 2 && Math.min(...load) === 1, lost: () => !!cut && Math.max(...volts()) >= 300 },
    solve: { even: solve(0, 10, 10, 10), odd: solve(0, 10, 10, 1), lost: solve(1, 10, 10, 1) },
  };
});
