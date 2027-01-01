// One place, many names: a thread is pulled across strips cut into halves, thirds, quarters, sixths and eighths. Each strip that has a cut there says its name for the place.
visual('primary-fractions-many-names', (stage) => {
  const X0 = 20, L = 320, TOP = 14, HIGH = 40, GAP = 6, ROWS = [2, 3, 4, 6, 8], ALL = 24, END = TOP + ROWS.length * (HIGH + GAP) + 16;
  let place = 5; // of 24, which all the cuts are
  const X = (t) => X0 + t / ALL * L, set = (v) => { place = limit(Math.round(v), 1, ALL - 1); };
  /** The names of the place: [parts to the left, parts in the whole strip]. */
  const names = () => ROWS.filter((q) => place * q % ALL === 0).map((q) => [place * q / ALL, q]);

  const svg = stage.svg(360, END + 20, 'Five strips of the same length, cut into 2, 3, 4, 6 and 8 parts, and a thread across all of them');
  const strips = svg.group(), thread = svg.add('line', { y1: 4, y2: END, class: 'e heavy' }), labels = svg.group(), grip = svg.group();
  grip.add('circle', { r: 14, class: 'e halo' });
  grip.add('circle', { r: 8, class: 'e grip' });
  function fraction(g, x, y, p, q, className) {
    g.add('text', { x, y: y - 4, class: `middle ${className}` }, p);
    g.add('line', { x1: x - 7, x2: x + 7, y1: y, y2: y, class: className.split(' ')[0], style: 'stroke-width:2' });
    g.add('text', { x, y: y + 15, class: `middle ${className}` }, q);
  }
  stage.drawn(() => {
    strips.clear();
    labels.clear();
    ROWS.forEach((q, i) => {
      const y = TOP + i * (HIGH + GAP), hit = place * q % ALL === 0, c = hit ? 'b' : 'f';
      strips.add('rect', { x: X0, y, width: X(place) - X0, height: HIGH, class: `${c} area plain`, style: hit ? '' : 'fill-opacity:.12' });
      for (let k = 1; k < q; k++) strips.add('line', { x1: X0 + k / q * L, x2: X0 + k / q * L, y1: y, y2: y + HIGH, class: `${c} ${hit ? 'bold' : ''}` });
      strips.add('rect', { x: X0, y, width: L, height: HIGH, rx: 3, class: `${c} bold` });
      if (!hit) return;
      labels.add('circle', { cx: X(place), cy: y + HIGH / 2, r: 6, class: 'b dot' });
      fraction(labels, X(place) + (place > 20 ? -22 : 22), y + HIGH / 2, place * q / ALL, q, 'b strong');
    });
    svg.set(thread, { x1: X(place), x2: X(place) });
    svg.set(grip.root, { transform: `translate(${X(place)} ${END})` });
  });
  stage.numbers(() => (names().length ? `$${names().map(([p, q]) => `\\b{\\frac{${p}}{${q}}}`).join(' = ')}$` : 'No strip has a cut here'));
  stage.handle({
    at: () => [X(place), END], way: 'sideways', to: (x) => set((x - X0) / L * ALL),
    axes: [{ label: 'The thread, from left to right', min: 1, max: ALL - 1, step: 1, get: () => place, set, say: () => names().map((f) => f.join('/')).join(', ') || 'no cut here' }],
  });
  const to = (v) => () => { set(v); stage.update(); };
  return {
    checks: { half: () => place === 12, two: () => names().length === 2, one: () => names().length === 1 },
    solve: { half: to(12), two: to(16), one: to(21) },
  };
});
