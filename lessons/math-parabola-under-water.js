// A quadratic inequality as a landscape: the water stands at the height 0, and where the ground is below 0 there is water. The ground
// is a valley or a hill, pulled at its lowest or highest point. The line under it has the x of all wet places.
visual('math-parabola-under-water', (stage) => {
  const END = 6, LINE = 288;
  let hill = false, h = -2, k = -1;
  const value = (x) => (hill ? -1 : 1) * (x - h) ** 2 + k;
  /** The pieces of the x axis where the ground is below 0. */
  function wet() {
    const w = Math.sqrt(Math.abs(k));
    if (!hill) return k < 0 ? [[h - w, h + w]] : [];
    return k < 0 ? [[-Infinity, Infinity]] : [[-Infinity, h - w], [h + w, Infinity]];
  }

  const svg = stage.svg(360, 316, 'Ground in the shape of a parabola, with water up to the height 0, and a line that marks where the water is');
  const plot = stage.plot({ svg, x: [-END, END], y: [-5.6, 5.6], box: [16, 6, 344, 254], xStep: 1, yStep: 2, xName: 'x', numbers: false });
  const { X, Y } = plot, inside = plot.inside;
  const lakes = [0, 1].map(() => inside.add('path', { class: 'a area plain', style: 'fill-opacity:.55' })), ground = inside.add('path', { class: 'f area plain' }), edge = plot.curve(value);
  const surface = [0, 1].map(() => inside.add('line', { y1: Y(0), y2: Y(0), class: 'a heavy' }));
  for (const y of [-4, 4]) svg.add('text', { x: X(0) - 6, y: Y(y) + 4, class: 'end' }, say(y));
  svg.add('line', { x1: X(-END), x2: X(END), y1: LINE, y2: LINE, class: 'axis' });
  for (let x = -END; x <= END; x++) svg.add('line', { x1: X(x), x2: X(x), y1: LINE - 4, y2: LINE + 4, class: 'axis' });
  const parts = [0, 1].map(() => svg.add('line', { y1: LINE, y2: LINE, class: 'a heavy' }));
  const shores = [0, 1].map(() => ({
    down: svg.add('line', { y1: Y(0), y2: LINE - 7, class: 'a dashed' }), ring: svg.add('circle', { cy: LINE, r: 6, class: 'a bold', style: 'fill:var(--card)' }),
    name: svg.add('text', { y: LINE + 22, class: 'a strong middle' }),
  }));
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });

  const out = (x) => limit(x, -END, END);
  stage.drawn(() => {
    const line = (from, to) => Array.from({ length: 81 }, (_, i) => from + (to - from) * i / 80).map((x) => `L${X(x).toFixed(1)} ${limit(Y(value(x)), -900, 1200).toFixed(1)}`).join('');
    svg.set(ground, { d: `M${X(-END)} ${plot.bottom + 4}${line(-END, END)}L${X(END)} ${plot.bottom + 4}Z` });
    edge.redo(value);
    const all = wet();
    [0, 1].forEach((i) => {
      const p = all[i]?.map(out), on = Boolean(p) && p[1] > p[0];
      for (const e of [lakes[i], surface[i], parts[i]]) svg.show(e, on);
      if (!on) return;
      svg.set(lakes[i], { d: `M${X(p[0])} ${Y(0)}${line(...p)}L${X(p[1])} ${Y(0)}Z` });
      for (const e of [surface[i], parts[i]]) svg.set(e, { x1: X(p[0]), x2: X(p[1]) });
    });
    const ends = all.flat().filter((x) => Math.abs(x) <= END);
    shores.forEach((s, i) => {
      const x = ends[i];
      for (const e of Object.values(s)) svg.show(e, x !== undefined);
      if (x === undefined) return;
      svg.set(s.down, { x1: X(x), x2: X(x) });
      svg.set(s.ring, { cx: X(x) });
      // The hill that only touches the water has both ends at one place.
      svg.set(s.name, { x: X(x) }, i && ends[0] === x ? '' : `${exact(x, 1) ? '' : '≈ '}${say(x, 1)}`);
    });
    for (const e of [halo, grip]) svg.set(e, { cx: X(h), cy: Y(k) });
  });
  const plus = (n, after = '') => (n ? `${n < 0 ? '-' : '+'} ${after && Math.abs(n) === 1 ? '' : Math.abs(n)}${after}` : '');
  const words = (x) => `${exact(x, 1) ? '' : '≈ '}${say(x, 1)}`;
  stage.numbers(() => {
    const s = hill ? -1 : 1, all = wet(), left = `${hill ? '-' : ''}x^2 ${plus(-2 * s * h, 'x')} ${plus(s * h * h + k)}`;
    const where = !all.length ? 'nowhere' : !hill ? `between ${words(all[0][0])} and ${words(all[0][1])}` : k < 0 ? 'everywhere' : k === 0 ? `everywhere but at ${say(h)}` : `left of ${words(all[0][1])} and right of ${words(all[1][0])}`;
    return `$${left} < 0$ | [a:${where}]`;
  });
  const setH = (v) => { h = limit(Math.round(v), -3, 3); }, setK = (v) => { k = limit(Math.round(v), -4, 4); };
  stage.handle({
    at: () => [X(h), Y(k)], to: (x, y) => { setH(plot.xAt(x)); setK(plot.yAt(y)); },
    axes: [{ label: 'Lowest or highest point, sideways', min: -3, max: 3, step: 1, get: () => h, set: setH }, { label: 'Lowest or highest point, up and down', min: -4, max: 4, step: 1, get: () => k, set: setK }],
  });
  stage.choice({ label: 'The ground', options: ['Valley, $x^2$', 'Hill, $-x^2$'], get: () => Number(hill), set: (i) => { hill = i === 1; } });
  const go = (...v) => () => { [hill, h, k] = v; stage.update(); };
  return {
    checks: { lake: () => !hill && h === 1 && k === -4, island: () => hill && h === 0 && k === 4, dry: () => !hill && k >= 0 },
    solve: { lake: go(false, 1, -4), island: go(true, 0, 4), dry: go(false, 1, 2) },
  };
});
