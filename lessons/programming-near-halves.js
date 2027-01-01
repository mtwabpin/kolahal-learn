// The nearest of 16 dots, found with a tree that halves the field again and again. Step by step the search opens a part, or leaves it out because the circle doesn't reach it.
visual('programming-near-halves', (stage) => {
  const W = 360, H = 264;
  const DOTS = [[30, 40], [72, 108], [118, 26], [140, 84], [34, 168], [92, 224], [130, 150], [58, 236], [196, 52], [236, 112], [262, 24], [330, 66], [204, 196], [252, 236], [290, 158], [334, 220]];
  let q = [168, 176], at = 0, ended = false; // at: steps done. ended: the search stays at its end while q is moved

  /** Halves a part between its two middle dots, across and down in turn, until 2 dots are left. */
  function halve(dots, box, depth = 0) {
    if (dots.length <= 2) return { box, dots, depth };
    const way = depth % 2, row = [...dots].sort((a, b) => a[way] - b[way]), m = row.length / 2, cut = (row[m - 1][way] + row[m][way]) / 2, low = [...box], high = [...box];
    low[way + 2] = cut;
    high[way] = cut;
    return { box, way, cut, depth, parts: [halve(row.slice(0, m), low, depth + 1), halve(row.slice(m), high, depth + 1)] };
  }
  const TREE = halve(DOTS, [0, 0, W, H]), far = (d) => Math.hypot(d[0] - q[0], d[1] - q[1]);
  const ends = (n) => (n.parts ? n.parts.flatMap(ends) : [n]), cuts = (n) => (n.parts ? [n, ...n.parts.flatMap(cuts)] : []);
  /** The search: a list of steps, each with the part it opens or leaves out and the nearest dot so far. */
  function search() {
    const steps = [];
    let best = null;
    const into = (n) => {
      if (!n.parts) { for (const d of n.dots) if (!best || far(d) < far(best)) best = d; steps.push({ open: n, best }); return; }
      const side = q[n.way] < n.cut ? 0 : 1;
      into(n.parts[side]);
      if (Math.abs(q[n.way] - n.cut) < far(best)) into(n.parts[1 - side]); else steps.push({ skip: n.parts[1 - side], best });
    };
    into(TREE);
    return steps;
  }
  const now = () => { const all = search(); return { all, done: all.slice(0, ended ? all.length : at) }; };
  const over = () => { const { all, done } = now(); return done.length === all.length; };
  const opens = () => now().done.filter((s) => s.open).length;

  const svg = stage.svg(W, H, 'A field cut into eight parts with two dots each, and a place from which the nearest dot is looked for');
  const parts = svg.group();
  for (const n of cuts(TREE)) { const [a, b, c, d] = n.box; svg.add('path', { d: n.way ? `M${a} ${n.cut}H${c}` : `M${n.cut} ${b}V${d}`, class: 'f', style: `stroke-width:${[5, 3, 1.5][n.depth]}` }); }
  svg.add('rect', { x: 0.75, y: 0.75, width: W - 1.5, height: H - 1.5, class: 'f', style: 'stroke-width:1.5' });
  const clip = svg.add('clipPath', { id: 'near-halves-field' });
  clip.append(svg.add('rect', { x: 0, y: 0, width: W, height: H }));
  const ring = svg.add('circle', { class: 'e bold', 'clip-path': 'url(#near-halves-field)' }), line = svg.add('line', { class: 'd bold' }), dots = svg.group();
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  stage.drawn(() => {
    parts.clear();
    dots.clear();
    const { done } = now(), best = done.at(-1)?.best, measured = new Set(done.filter((s) => s.open).flatMap((s) => s.open.dots));
    for (const s of done) {
      const [a, b, c, d] = (s.open ?? s.skip).box;
      parts.add('rect', { x: a, y: b, width: c - a, height: d - b, class: `${s.open ? 'b' : 'f'} area plain`, style: `fill-opacity:${s.open ? 0.26 : 0.34}` });
      if (s.skip) for (const l of ends(s.skip)) { const [x0, y0, x1, y1] = l.box, m = [(x0 + x1) / 2, (y0 + y1) / 2]; parts.add('path', { d: `M${m[0] - 9} ${m[1] - 9}l18 18m0 -18l-18 18`, class: 'f bold', style: 'stroke-opacity:.55' }); }
    }
    for (const d of DOTS) dots.add('circle', { cx: d[0], cy: d[1], r: d === best ? 7 : measured.has(d) ? 6 : 5, class: d === best ? 'd dot' : measured.has(d) ? 'b dot' : 'f dot', style: 'stroke-width:1.5' });
    for (const e of [ring, line]) svg.show(e, !!best);
    if (best) { svg.set(ring, { cx: q[0], cy: q[1], r: far(best) }); svg.set(line, { x1: q[0], y1: q[1], x2: best[0], y2: best[1] }); }
    for (const e of [halo, grip]) svg.set(e, { cx: q[0], cy: q[1] });
  });
  stage.numbers(() => {
    const { done } = now(), n = opens(), skipped = done.filter((s) => s.skip).flatMap((s) => ends(s.skip)).length;
    return done.length ? `[b:parts opened: ${n}] | left out: ${skipped} | [d:${over() ? 'nearest' : 'nearest so far'}: ${say(far(done.at(-1).best), 0)} m]` : '8 parts with 2 dots each, nothing opened yet';
  });
  const go = (x, y) => { q = [limit(x, 10, W - 10), limit(y, 10, H - 10)]; if (!ended) at = 0; };
  stage.handle({
    at: () => q, to: go,
    axes: [{ label: 'The place, from left to right', min: 10, max: W - 10, step: 2, get: () => q[0], set: (v) => go(v, q[1]) }, { label: 'The place, from top to bottom', min: 10, max: H - 10, step: 2, get: () => q[1], set: (v) => go(q[0], v) }],
  });
  const step = () => { if (ended) return; at++; if (at >= search().length) ended = true; };
  stage.buttons([['Next step', step], ['Start again', () => { at = 0; ended = false; }]]);
  // What does nothing is left out, and its place is kept so that nothing jumps.
  const [next, anew] = stage.parts.at(-1).all, show = () => { next.style.visibility = ended ? 'hidden' : ''; anew.style.visibility = at || ended ? '' : 'hidden'; };
  stage.again.push(show);
  show();
  const put = (x, y) => () => { go(x, y); ended = true; stage.update(); };
  return {
    checks: { end: () => !stage.held && over(), few: () => !stage.held && over() && opens() === 1, many: () => !stage.held && over() && opens() >= 4 },
    solve: { end: () => { while (!ended) step(); stage.update(); }, few: put(44, 54), many: put(178, 130) },
  };
});
