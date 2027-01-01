// Three pipes between three junctions. What flows in has to flow out again: three equations for three flows. A wheel drives water around the loop,
// which changes the flows and never the balance: so all solutions are one of them and a round trip.
visual('engineering-math-spaces-pipes', (stage) => {
  const W = 360, H = 290, MIN = -3, MAX = 8, EACH = 45;
  const NODES = { A: [62, 232], B: [180, 62], C: [298, 232] }, PIPES = [['A', 'B', 'a'], ['B', 'C', 'b'], ['A', 'C', 'c']], LOOP = [1, 1, -1], MID = [180, 168], R = 34;
  let x = [3, 0, 2], turns = 0, angle = 0;
  /** What is too much at each junction: in less out. 5 flow in at A, 2 leave at B and 3 at C. */
  const over = () => ({ A: 5 - x[0] - x[2], B: x[0] - x[1] - 2, C: x[1] + x[2] - 3 });
  const even = () => Object.values(over()).every((v) => v === 0);
  /** So many times around, as far as the pipes allow. */
  function around(to) {
    const way = Math.sign(to - turns);
    while (turns !== to) {
      const next = x.map((v, k) => v + way * LOOP[k]);
      if (next.some((v) => v < MIN || v > MAX)) break;
      x = next;
      turns += way;
    }
  }

  const svg = stage.svg(W, H, 'Three pipes in a triangle between the junctions A, B and C, with a wheel in the middle');
  const out = (x1, y1, x2, y2, text, at) => { svg.add('path', { d: `M${x1} ${y1}L${x2} ${y2}`, class: 'grid', style: 'stroke-width:22' }); svg.arrow('e heavy').to(x1, y1, x2, y2, 14); svg.add('text', { x: at[0], y: at[1], class: 'e strong middle' }, text); };
  out(4, 232, 44, 232, '5 in', [24, 210]);
  out(180, 44, 180, 6, '2 out', [216, 24]);
  out(316, 232, 356, 232, '3 out', [334, 210]);
  const parts = PIPES.map(([from, to, color]) => {
    const [[x1, y1], [x2, y2]] = [NODES[from], NODES[to]], l = Math.hypot(x2 - x1, y2 - y1), u = [(x2 - x1) / l, (y2 - y1) / l], side = color === 'c' ? [0, 1] : [u[1], -u[0]];
    svg.add('path', { d: `M${x1} ${y1}L${x2} ${y2}`, class: 'grid', style: 'stroke-width:28;stroke-linecap:butt' });
    const flow = svg.add('path', { d: `M${x1} ${y1}L${x2} ${y2}`, class: color, style: 'stroke-linecap:butt' });
    const heads = [0.3, 0.72].map((k) => ({ k, e: svg.add('path', { class: `${color} solid`, style: 'stroke:var(--card)' }) }));
    const m = [(x1 + x2) / 2 + side[0] * 36, (y1 + y2) / 2 + side[1] * 36];
    return { flow, heads, u, l, from: [x1, y1], text: svg.add('text', { x: m[0], y: m[1] + 5, class: `${color} strong middle` }) };
  });
  const nodes = Object.entries(NODES).map(([name, [cx, cy]]) => {
    const ring = svg.add('circle', { cx, cy, r: 20 });
    return { name, ring, text: svg.add('text', { x: cx, y: cy + 5, class: 'strong middle', style: 'stroke:none' }), label: svg.add('text', { x: cx + (name === 'B' ? -32 : 0), y: cy + (name === 'B' ? 5 : 38), class: 'strong middle' }, name) };
  });
  svg.add('circle', { cx: MID[0], cy: MID[1], r: R, class: 'e bold' });
  svg.add('path', { d: 'M-8 -12A14 14 0 0 1 13 -5M13 -5l-9 -1M13 -5l3 -9', transform: `translate(${MID[0]} ${MID[1] + 2})`, class: 'e bold' });
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const knob = () => { const a = (angle - 90) * TAU / 360; return [MID[0] + R * Math.cos(a), MID[1] + R * Math.sin(a)]; };
  function draw() {
    parts.forEach(({ flow, heads, u, l, from, text }, k) => {
      const v = x[k], way = Math.sign(v) || 1, wide = Math.abs(v) * 3;
      svg.show(flow, v !== 0);
      flow.style.strokeWidth = `${wide}px`;
      for (const { k: part, e } of heads) {
        const c = [from[0] + u[0] * l * part, from[1] + u[1] * l * part], s = [-u[1], u[0]], p = (a, b) => `${(c[0] + u[0] * a * way + s[0] * b).toFixed(1)} ${(c[1] + u[1] * a * way + s[1] * b).toFixed(1)}`;
        svg.show(e, v !== 0);
        svg.set(e, { d: `M${p(11, 0)}L${p(-8, 11)}L${p(-8, -11)}Z` });
      }
      svg.set(text, {}, `${['x₁', 'x₂', 'x₃'][k]} = ${say(v)}`);
    });
    const now = over();
    for (const { name, ring, text } of nodes) {
      const v = now[name];
      svg.set(ring, { class: `${v ? 'c' : 'd'} bold`, style: 'fill:color-mix(in srgb,var(--c) 22%,var(--card))' });
      svg.set(text, { class: `${v ? 'c' : 'd'} strong middle` }, v > 0 ? `+${v}` : say(v));
    }
    const [cx, cy] = knob();
    for (const e of [halo, grip]) svg.set(e, { cx, cy });
  }
  stage.drawn(draw);
  stage.numbers(() => `$\\matrix{\\a{x_1} \\\\ \\b{x_2} \\\\ \\c{x_3}} = \\matrix{${x.join(' \\\\ ')}}$ | ${even() ? `$= \\matrix{2 \\\\ 0 \\\\ 3} ${x[1] < 0 ? '-' : '+'} \\e{${Math.abs(x[1])}} \\cdot \\matrix{1 \\\\ 1 \\\\ -1}$` : '**not balanced yet**'}`);
  stage.handle({
    at: knob,
    to: (px, py) => {
      const a = Math.atan2(py - MID[1], px - MID[0]) * 360 / TAU + 90, to = angle + ((a - angle) % 360 + 540) % 360 - 180;
      around(Math.round(to / EACH));
      angle = limit(to, (turns - 0.5) * EACH, (turns + 0.5) * EACH);
    },
    axes: [{ label: 'Around the loop', min: -12, max: 12, step: 1, get: () => turns, set: (v) => { around(Math.round(v)); angle = turns * EACH; }, say: (v) => `${say(v)}, flows ${x.map((n) => say(n)).join(', ')}` }],
  });
  PIPES.forEach(([from, to, color], k) => stage.stepper({ label: `From ${from} to ${to}`, color, min: MIN, max: MAX, get: () => x[k], set: (v) => { x = x.map((o, i) => (i === k ? v : o)); } }));
  const loop = (t) => () => { if (!even()) x = [2, 0, 3]; around(turns + t - x[1]); angle = turns * EACH; stage.update(); };
  return {
    checks: { even: () => !stage.held && even(), empty: () => !stage.held && even() && x[2] === 0, back: () => !stage.held && even() && x[1] < 0 },
    solve: { even: () => { x = [2, 0, 3]; stage.update(); }, empty: loop(3), back: loop(-1) },
  };
});
