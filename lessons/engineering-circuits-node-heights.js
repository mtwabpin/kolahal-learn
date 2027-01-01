// A circuit drawn with height as voltage. Two nodes are pulled up and down until as much current flows into each as out of it.
visual('engineering-circuits-node-heights', (stage) => {
  // V, kΩ and so mA. G is ground, S the plus of the source.
  const SOURCE = 12, PARTS = [['S', 'A', 2], ['A', 'G', 3], ['A', 'B', 2], ['B', 'G', 4]], volt = { G: 0, S: SOURCE, A: 3, B: 0 };
  const flow = ([a, b, r]) => (volt[a] - volt[b]) / r;
  /** What flows into a node less what flows out of it. */
  const extra = (n) => PARTS.reduce((sum, p) => sum + (p[1] === n ? flow(p) : p[0] === n ? -flow(p) : 0), 0);
  const even = (n) => Math.abs(extra(n)) < 1e-6;
  /** The voltages of the nodes that are free, from their node equations: one row for each, solved by elimination. */
  function nodes(free, fixed) {
    const m = free.map((n, i) => {
      const row = Array(free.length + 1).fill(0);
      for (const [a, b, r] of PARTS) if (a === n || b === n) { const o = a === n ? b : a; row[i] += 1 / r; if (o in fixed) row[free.length] += fixed[o] / r; else row[free.indexOf(o)] -= 1 / r; }
      return row;
    });
    m.forEach((p, i) => { const k = p[i]; p.forEach((v, j) => { p[j] = v / k; }); m.forEach((q, j) => { if (j !== i) { const f = q[i]; q.forEach((v, l) => { q[l] = v - f * p[l]; }); } }); });
    return m.map((row) => row[free.length]);
  }

  const W = 360, H = 318, X = { S: 52, A: 174, B: 282 }, Y = (v) => 290 - v * 21, svg = stage.svg(W, H, 'A circuit with a source of 12 V, four resistors and two nodes A and B, drawn so that height is voltage');
  for (let v = 0; v <= 12; v += 3) { svg.add('path', { d: `M34 ${Y(v)}H350`, class: v ? 'grid' : 'f heavy' }); svg.add('text', { x: 29, y: Y(v) + 4, class: 'end' }, v === 12 ? '12 V' : v); }
  svg.add('path', { d: `M114 ${Y(0)}v8M100 ${Y(0) + 9}h28M106 ${Y(0) + 15}h16M111 ${Y(0) + 21}h6`, class: 'f bold' });
  svg.add('text', { x: 136, y: Y(0) + 20 }, 'ground');
  svg.add('path', { d: `M${X.S} ${Y(0)}V${Y(12)}`, class: 'f bold' });
  svg.add('circle', { cx: X.S, cy: Y(2.4), r: 16, class: 'a bold', style: 'fill:var(--card)' });
  svg.add('text', { x: X.S, y: Y(2.4) - 3, class: 'middle a' }, '+');
  svg.add('text', { x: X.S, y: Y(2.4) + 13, class: 'middle a' }, '−');
  svg.add('circle', { cx: X.S, cy: Y(12), r: 5, class: 'f dot' });
  const parts = PARTS.map(() => ({ wire: svg.add('path', { class: 'f bold' }), box: svg.add('rect', { height: 16, rx: 2, class: 'b bold', style: 'fill:var(--card)' }) }));
  const words = PARTS.map(([, , r]) => ({ r: svg.add('text', { class: 'b' }, `${r} kΩ`), arrow: svg.arrow('c bold'), i: svg.add('text', { class: 'c' }) }));
  const spots = ['A', 'B'].map((n) => ({
    n, halo: svg.add('circle', { cx: X[n], r: 16, class: 'e halo' }), grip: svg.add('circle', { cx: X[n], r: 11, class: 'e grip' }), name: svg.add('text', { x: X[n], class: 'on middle' }, n), text: svg.add('text', { x: X[n] + 15, class: 'strong' }),
  }));

  /** A text that would lie on the line of the ground goes under it. */
  const clear = (y) => (y > 282 && volt.B <= volt.A ? Math.max(y, 307) : y);

  function draw() {
    // The text of A makes room for the resistor between A and B: above it when that lies flat, below when it goes up.
    const rise = (volt.B - volt.A) * 21 / (X.B - X.A), high = rise > 0.37 ? -24 : rise > -0.37 ? 34 + 60 * Math.max(rise, 0) : 12;
    PARTS.forEach((p, k) => {
      const [a, b] = p, down = b === 'G', from = [X[a], Y(volt[a])], to = [down ? X[a] : X[b], Y(volt[b])], i = flow(p);
      const part = a === 'S' ? 0.7 : 0.5, mid = [0, 1].map((j) => from[j] + (to[j] - from[j]) * part), long = Math.hypot(to[0] - from[0], to[1] - from[1]), turn = Math.atan2(to[1] - from[1], to[0] - from[0]), wide = Math.min(36, long * 0.55);
      const { wire, box } = parts[k], w = words[k];
      svg.set(wire, { d: `M${from.join(' ')}L${to.join(' ')}` });
      svg.show(box, wide > 7);
      svg.set(box, { x: mid[0] - wide / 2, y: mid[1] - 8, width: wide, transform: `rotate(${round(turn * 180 / Math.PI, 1)} ${round(mid[0], 1)} ${round(mid[1], 1)})` });
      // Beside the part: its ohms on one side and the current on the other, or both on the side where room is.
      const n = [-Math.sin(turn), Math.cos(turn)], size = limit(6 + Math.abs(i) * 7, 8, 40) * Math.sign(i) / 2, side = a === 'B' ? 1 : -1, off = down ? [side * 17, 0] : [n[0] * 17, n[1] * 17], c = [mid[0] + off[0], mid[1] + off[1]], u = [Math.cos(turn) * size, Math.sin(turn) * size];
      const room = !down || long > 34;
      svg.show(w.r, room);
      svg.show(w.i, room && (Math.abs(i) > 1e-6 || mid[1] < 280));
      if (Math.abs(i) > 1e-6 && room) w.arrow.to(c[0] - u[0], c[1] - u[1], c[0] + u[0], c[1] + u[1], 9); else w.arrow.show(false);
      svg.set(w.r, down ? { x: mid[0] + side * 26, y: mid[1] - 3, class: side < 0 ? 'b end' : 'b' } : { x: mid[0] - n[0] * 24, y: mid[1] - n[1] * 20 + 4, class: 'b middle' });
      svg.set(w.i, down ? { x: mid[0] + side * 26, y: mid[1] + 13, class: side < 0 ? 'c end' : 'c' } : { x: c[0] + n[0] * (12 + 7 * Math.abs(n[0])) - (a === 'S' && turn > 0.15 ? 4 : 0), y: clear(c[1] + n[1] * 12 + 6), class: a === 'S' && turn > 0.15 ? 'c end' : 'c middle' }, `${say(Math.abs(i), 2)} mA`);
    });
    for (const { n, halo, grip, name, text } of spots) {
      const y = Y(volt[n]), x = extra(n), ok = even(n);
      for (const e of [halo, grip]) svg.set(e, { cy: y, class: `${ok ? 'd' : 'e'} ${e === halo ? 'halo' : 'grip'}` });
      svg.set(name, { y: y + 5 });
      svg.set(text, { y: Math.max(y - (n === 'A' ? high : 12), 13), class: `strong ${ok ? 'd' : 'e'}` }, ok ? 'even' : `${x > 0 ? '+' : '−'}${say(Math.abs(x), 2)} mA`);
    }
  }
  stage.drawn(draw);
  stage.numbers(() => spots.map(({ n }) => `**${n}** ${say(volt[n])} V: ${even(n) ? 'in = out' : extra(n) > 0 ? 'more in than out' : 'more out than in'}`).join(' | '));
  const put = (n, v) => { volt[n] = snap(limit(v, 0, SOURCE), 0.5); };
  for (const n of ['A', 'B']) stage.handle({
    at: () => [X[n], Y(volt[n])], way: 'upright', to: (x, y) => put(n, (290 - y) / 21),
    axes: [{ label: `Voltage of node ${n}`, min: 0, max: SOURCE, step: 0.5, get: () => volt[n], set: (v) => put(n, v), say: (v) => `${say(v)} V` }],
  });
  const solve = (...free) => () => { nodes(free, Object.fromEntries(Object.entries(volt).filter(([n]) => !free.includes(n)))).forEach((v, k) => put(free[k], v)); stage.update(); };
  return {
    checks: { first: () => even('A'), second: () => even('B') && volt.B > 0, both: () => even('A') && even('B') },
    solve: { first: () => { put('B', 0); solve('A')(); }, second: () => { put('A', 4.5); solve('B')(); }, both: solve('A', 'B') },
  };
});
