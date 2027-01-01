// A square from above with houses. A finger moves a witness, and the light ground is what can be seen from there: the walls hide the rest.
visual('people-know-witness', (stage) => {
  const W = 360, H = 318, HOUSES = [[14, 14, 128, 108], [206, 14, 346, 96], [14, 178, 118, 300], [196, 178, 346, 246]];
  const THINGS = [['dog', 166, 32], ['cart', 172, 84], ['barrels', 318, 136]];
  let at = [290, 280];
  /** How far one sees from a place in a direction, until a wall or the edge. */
  function ray([x, y], a) {
    const dx = Math.cos(a), dy = Math.sin(a);
    let best = Math.min(...[[dx, x, W], [dy, y, H]].map(([d, p, end]) => (Math.abs(d) < 1e-9 ? 1e4 : ((d > 0 ? end : 0) - p) / d)));
    for (const [l, t, r, b] of HOUSES) {
      const [u1, u2] = [(l - x) / (dx || 1e-9), (r - x) / (dx || 1e-9)].sort((p, q) => p - q), [v1, v2] = [(t - y) / (dy || 1e-9), (b - y) / (dy || 1e-9)].sort((p, q) => p - q);
      const from = Math.max(u1, v1), to = Math.min(u2, v2);
      if (from < to - 1e-6 && from > -1e-6) best = Math.min(best, from);
    }
    return best;
  }
  const sees = (i) => { const [, x, y] = THINGS[i], dx = x - at[0], dy = y - at[1], d = Math.hypot(dx, dy); return d < 1 || ray(at, Math.atan2(dy, dx)) >= d - 1e-6; };
  /** Out of a house by the nearest wall. */
  function street(x, y) {
    x = limit(x, 8, W - 8); y = limit(y, 8, H - 8);
    for (const [l, t, r, b] of HOUSES) if (x > l - 3 && x < r + 3 && y > t - 3 && y < b + 3) {
      const way = [[x - l + 3, l - 3, y], [r + 3 - x, r + 3, y], [y - t + 3, x, t - 3], [b + 3 - y, x, b + 3]].sort((p, q) => p[0] - q[0])[0];
      [x, y] = [limit(way[1], 5, W - 5), limit(way[2], 5, H - 5)];
    }
    return [x, y];
  }

  const svg = stage.svg(W, H, 'A square between four houses, with a dog, a donkey cart and two barrels, and a witness who sees part of it');
  svg.add('rect', { x: 0, y: 0, width: W, height: H, class: 'f area plain', style: 'fill-opacity:.2' });
  const view = svg.add('path', { class: 'b solid plain', style: 'fill-opacity:.42' });
  for (const [l, t, r, b] of HOUSES) { svg.add('rect', { x: l, y: t, width: r - l, height: b - t, rx: 2, style: 'fill:var(--card);stroke:var(--muted);stroke-width:2' }); svg.add('path', { d: `M${l + 14} ${(t + b) / 2}H${r - 14}M${l} ${t}L${l + 14} ${(t + b) / 2}L${l} ${b}M${r} ${t}L${r - 14} ${(t + b) / 2}L${r} ${b}`, class: 'f', style: 'stroke-opacity:.5;stroke-width:1' }); }
  const marks = THINGS.map(([name, x, y]) => {
    const g = svg.group({ transform: `translate(${x} ${y})` }), ink = { style: 'fill:var(--text);stroke:none' };
    if (name === 'dog') g.add('path', { d: 'M-10 -3H3L5 -8L8 -5L12 -4V0H7V8H4V3H-5V8H-8V0L-13 -6Z', ...ink });
    if (name === 'cart') { g.add('path', { d: 'M-13 -9H7L12 2H-10Z', ...ink }); g.add('circle', { cx: -1, cy: 5, r: 6, style: 'fill:var(--card);stroke:var(--text);stroke-width:2' }); }
    if (name === 'barrels') for (const d of [-9, 9]) { g.add('ellipse', { cx: d, rx: 7, ry: 9, ...ink }); g.add('path', { d: `M${d - 6} -3H${d + 6}M${d - 6} 3H${d + 6}`, style: 'stroke:var(--card);stroke-width:1.5' }); }
    return { ...g, name: svg.add('text', { x, y: y + 25, class: 'middle', style: 'fill:var(--text)' }, name) };
  });
  const person = svg.group();
  person.add('circle', { r: 15, class: 'e halo' }); person.add('circle', { r: 9, class: 'e grip' });

  function draw() {
    const around = [];
    for (const [l, t, r, b] of [...HOUSES, [0, 0, W, H]]) for (const [x, y] of [[l, t], [r, t], [l, b], [r, b]]) { const a = Math.atan2(y - at[1], x - at[0]); around.push(a - 1e-4, a, a + 1e-4); }
    svg.set(view, { d: `M${around.sort((a, b) => a - b).map((a) => { const d = ray(at, a); return `${round(at[0] + Math.cos(a) * d, 1)} ${round(at[1] + Math.sin(a) * d, 1)}`; }).join('L')}Z` });
    marks.forEach((m, i) => { const o = sees(i) ? 1 : 0.35; svg.set(m.root, { opacity: o }); svg.set(m.name, { opacity: o }); });
    svg.set(person.root, { transform: `translate(${round(at[0], 1)} ${round(at[1], 1)})` });
  }
  stage.drawn(draw);
  stage.numbers(() => `[e:The witness] sees: ${THINGS.filter((_, i) => sees(i)).map(([n]) => n).join(', ') || 'none of it'}`);
  const axis = (k, label) => ({ label, min: 8, max: (k ? H : W) - 8, step: 2, get: () => at[k], set: (v) => { const p = [...at]; p[k] = v; at = street(...p); } });
  stage.handle({ at: () => at, to: (x, y) => { at = street(x, y); }, axes: [axis(0, 'The witness, across'), axis(1, 'The witness, down')] });
  const all = (...want) => () => !stage.held && want.every((w, i) => sees(i) === !!w), go = (x, y) => () => { at = [x, y]; stage.update(); };
  const walk = (...list) => async (film) => { let from = at; for (const to of list) { await film.move(from, to, 1); from = to; } };
  return {
    checks: { first: all(0, 0, 1), second: all(1, 1, 0), whole: all(1, 1, 1) }, solve: { first: go(280, 112), second: go(156, 262), whole: go(166, 142) },
    film: { first: walk([160, 280], [160, 150], [280, 112]), second: walk([156, 142], [156, 262]), whole: walk([166, 142]) },
  };
});
