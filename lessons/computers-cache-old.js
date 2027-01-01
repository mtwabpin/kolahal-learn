// An hour as a round dial. The outer ring is a page that changes four times, the inner ring a copy of it. The finger pulls how long a copy is kept.
visual('computers-cache-old', (stage) => {
  const W = 360, H = 280, CX = 140, CY = 142, CHANGES = [0, 7, 22, 38, 51], COLORS = ['a', 'b', 'd', 'e', 'f'];
  let keep = 6, told = 0;
  const version = (t) => CHANGES.findLastIndex((c) => c <= t); // the page at minute t
  /** When the copy is fetched, up to minute 60: when its time is over, and, if it is told, at each change. People ask all the time, so it is fetched at once. */
  function fetches() {
    const out = [0];
    for (;;) {
      const t = out.at(-1), change = told ? CHANGES.find((c) => c > t) ?? 99 : 99, next = Math.min(t + keep, change);
      if (next >= 60) return out;
      out.push(next);
    }
  }
  /** What the copy shows: a list of pieces from one fetch to the next. */
  const copies = () => fetches().map((t, k, all) => ({ from: t, to: all[k + 1] ?? 60, v: version(t) }));
  const oldPieces = () => copies().flatMap((c) => { const change = CHANGES[c.v + 1]; return change !== undefined && change < c.to ? [[change, c.to]] : []; });
  const old = () => oldPieces().reduce((s, [a, b]) => s + b - a, 0);

  const svg = stage.svg(W, H, 'A dial of one hour with two rings: the page outside, its copy inside, and red between them where the copy is out of date'), g = svg.group();
  const at = (t, r) => [CX + r * Math.sin(t / 60 * TAU), CY - r * Math.cos(t / 60 * TAU)], p = (t, r) => at(t, r).map((v) => round(v, 1)).join(' ');
  /** A piece of a ring between two radii. */
  const piece = (from, to, r1, r2) => { const b = Math.min(to, from + 59.99), big = b - from > 30 ? 1 : 0; return `M${p(from, r2)}A${r2} ${r2} 0 ${big} 1 ${p(b, r2)}L${p(b, r1)}A${r1} ${r1} 0 ${big} 0 ${p(from, r1)}Z`; };
  const number = (t, r, v) => { const [x, y] = at(t, r); g.add('text', { x, y: y + 5, class: 'middle', style: 'stroke:none;fill:var(--text);font-weight:600' }, v + 1); };
  stage.drawn(() => {
    g.clear();
    for (const t of [0, 15, 30, 45]) { const [x, y] = at(t, 128); g.add('text', { x, y: y + 5, class: t === 15 ? '' : t === 45 ? 'end' : 'middle' }, t); }
    CHANGES.forEach((from, v) => { const to = CHANGES[v + 1] ?? 60; g.add('path', { d: piece(from, to, 92, 116), class: `${COLORS[v]} area` }); number((from + to) / 2, 104, v); });
    const list = copies(), same = [];
    for (const c of list) { const last = same.at(-1); if (last?.v === c.v) { last.to = c.to; if (c.to - c.from > last.long[1] - last.long[0]) last.long = [c.from, c.to]; } else same.push({ ...c, long: [c.from, c.to] }); }
    for (const c of same) g.add('path', { d: piece(c.from, c.to, 52, 76), class: `${COLORS[c.v]} area plain` });
    for (const c of list) g.add('path', { d: `M${p(c.from, 49)}L${p(c.from, 79)}`, class: 'bold', style: 'stroke:var(--text)' });
    for (const [a, b] of oldPieces()) g.add('path', { d: piece(a, b, 79, 89), class: 'c solid plain' });
    const [hx, hy] = at(keep, 64);
    for (const c of same) { const mid = (c.long[0] + c.long[1]) / 2, [x, y] = at(mid, 64); if (c.long[1] - c.long[0] >= 5 && Math.hypot(x - hx, y - hy) > 20) number(mid, 64, c.v); }
    g.add('path', { d: `M${p(0, 42)}A42 42 0 ${keep > 30 ? 1 : 0} 1 ${p(keep, 42)}`, class: 'e bold' });
    g.add('circle', { cx: hx, cy: hy, r: 14, class: 'e halo' });
    g.add('circle', { cx: hx, cy: hy, r: 8, class: 'e grip' });
    g.add('text', { x: CX, y: CY - 1, class: 'middle' }, 'kept for');
    g.add('text', { x: CX, y: CY + 17, class: 'e strong middle' }, `${keep} min`);
    g.add('text', { x: W - 8, y: 26, class: 'end' }, 'outside:');
    g.add('text', { x: W - 8, y: 43, class: 'strong end' }, 'the page');
    g.add('text', { x: W - 8, y: 226, class: 'end' }, 'inside:');
    g.add('text', { x: W - 8, y: 243, class: 'strong end' }, 'the copy');
    g.add('text', { x: W - 8, y: 265, class: 'c end', style: 'stroke:none' }, 'red: out of date');
  });
  const set = (v) => { keep = limit(Math.round(v), 2, 50); };
  // The point is where the finger is, but it doesn't go over 12 o'clock from one end to the other.
  const turn = (x, y) => { const t = ((Math.atan2(x - CX, CY - y) / TAU) * 60 + 60) % 60; set(keep > 35 && t < 15 ? 50 : keep < 15 && t > 45 ? 2 : t); };
  stage.handle({ at: () => at(keep, 64), to: turn, axes: [{ label: 'Minutes that a copy is kept', min: 2, max: 50, step: 1, get: () => keep, set }] });
  stage.numbers(() => `Fetched **${fetches().length}** times in the hour | out of date for **${old()}** of 60 minutes`);
  stage.choice({ label: 'When a new copy is fetched', options: ['Lifetime only', 'Told of changes'], get: () => told, set: (v) => { told = v; } });
  const go = (k, t) => () => { keep = k; told = t; stage.update(); };
  return {
    checks: { seldom: () => !stage.held && !told && fetches().length <= 3, ten: () => !stage.held && !told && keep === 10, never: () => !stage.held && told === 1 && fetches().length <= 5 },
    solve: { seldom: go(25, 0), ten: go(10, 0), never: go(40, 1) },
  };
});
