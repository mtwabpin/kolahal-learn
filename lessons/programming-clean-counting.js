// Counting references: each thing has a number that says how many arrows lead to it. At 0 it is freed at once, and its own arrow goes with it. A ring holds itself.
visual('programming-clean-counting', (stage) => {
  const W = 360, H = 284, INK = 'stroke:none;fill:var(--text);font-weight:600', MONO = 'font-family:var(--mono);', NOTHING = -1;
  const NAMES = ['a', 'b', 'c'], THINGS = [...'ABCDEF'], ALL = [...THINGS, ...NAMES]; // 0 to 5 are things, 6 to 8 are names
  const place = (i) => (i < 6 ? [62 + (i % 3) * 118, i < 3 ? 136 : 244] : [62 + (i - 6) * 118, 26]);
  const half = (i) => (i < 6 ? [33, 21] : [24, 17]);
  const START = [3, 4, 5, 4, NOTHING, 2, 0, 1, 2]; // where the arrow of each leads: A to D, B to E, C to F, D to E, F to C, and a, b, c to A, B, C
  let to, freed, last, drag = null, picked = null, since = 9; // freed: the things that are gone, in order. last: how many the last pull freed. since: seconds since then
  const begin = () => { to = [...START]; freed = []; last = 0; since = 9; picked = null; };
  begin();
  const count = (i) => to.filter((t) => t === i).length;
  function reached() {
    const out = new Set();
    for (let n of [6, 7, 8]) while ((n = to[n]) !== NOTHING && !out.has(n)) out.add(n);
    return out;
  }
  /** Whether the program can still use this one: a name, or a thing that a name leads to. */
  const usable = (i) => i >= 6 || reached().has(i);
  /** The arrow of [i] leads to [goal] from now on. Whoever has no arrow left is freed, one after another. */
  function point(i, goal) {
    if (!usable(i) || goal === i || to[i] === goal || goal !== NOTHING && !usable(goal)) return;
    const old = to[i];
    to[i] = goal;
    last = 0;
    for (let n = old; n !== NOTHING && count(n) === 0;) { const next = to[n]; to[n] = NOTHING; freed.push(n); last++; n = next; }
    if (last) { since = 0; if (stage.calm) since = 9; else run.go(); }
  }
  const run = stage.motion((s) => { since += s; if (since > 3) { since = 9; run.rest(); } draw(); }, { go: false, held: false });
  /** Seen as gone: in a chain one goes after the other. */
  const gone = (i) => { const k = freed.indexOf(i); return k >= 0 && since >= (k - (freed.length - last)) * 0.4; };
  const near = (x, y) => THINGS.findIndex((_, i) => Math.abs(x - place(i)[0]) < 46 && Math.abs(y - place(i)[1]) < 40);

  const svg = stage.svg(W, H, 'Three names at the top and six things below. Each has an arrow, and each thing says how many arrows lead to it'), g = svg.group();
  /** A bent arrow from the edge of one to the edge of another. Two that lead both ways bend apart, and a long one bends around what lies between. */
  function arrow(i, j, kind) {
    const [x1, y1] = place(i), [x2, y2] = place(j), l = Math.hypot(x2 - x1, y2 - y1), bow = l > 200 && (y1 === y2 || x1 === x2) ? 0.42 : 0.2;
    const c = [(x1 + x2) / 2 - (y2 - y1) * bow, (y1 + y2) / 2 + (x2 - x1) * bow * (y1 === y2 && y1 > 200 ? -Math.sign(x2 - x1) : 1)];
    const edge = ([x, y], [w, h], gap) => { const [dx, dy] = [c[0] - x, c[1] - y], k = Math.min((w + gap) / Math.abs(dx || 1e-6), (h + gap) / Math.abs(dy || 1e-6)); return [x + dx * k, y + dy * k]; };
    const s = edge([x1, y1], half(i), 1), e = edge([x2, y2], half(j), 3), d = Math.hypot(e[0] - c[0], e[1] - c[1]) || 1, [ux, uy] = [(e[0] - c[0]) / d, (e[1] - c[1]) / d];
    const n = (...v) => v.map((q) => round(q, 1)).join(' ');
    g.add('path', { d: `M${n(...s)}Q${n(...c)} ${n(e[0] - ux * 7, e[1] - uy * 7)}`, class: `${kind} bold`, style: 'fill:none' });
    g.add('path', { d: `M${n(...e)}L${n(e[0] - ux * 10 - uy * 5, e[1] - uy * 10 + ux * 5)}L${n(e[0] - ux * 10 + uy * 5, e[1] - uy * 10 - ux * 5)}Z`, class: `${kind} solid` });
  }
  function draw() {
    if (drag && !stage.held) { const { i, x, y } = drag, j = near(x, y); drag = null; if (Math.hypot(x - place(i)[0], y - place(i)[1]) > 30) point(i, j); }
    g.clear();
    const live = reached();
    to.forEach((j, i) => { if (j !== NOTHING && drag?.i !== i) arrow(i, j, i >= 6 ? 'e' : live.has(i) ? 'a' : 'c'); });
    ALL.forEach((name, i) => {
      const [x, y] = place(i), [w, h] = half(i), box = (kind, style) => g.add('rect', { x: x - w, y: y - h, width: 2 * w, height: 2 * h, rx: 12, class: kind, style });
      if (i < 6 && gone(i)) { box('f dashed'); g.add('text', { x, y: y + 5, class: 'middle' }, 'free'); return; }
      box('', 'fill:var(--card);stroke:none');
      box(`${i >= 6 ? 'e' : live.has(i) || freed.includes(i) ? 'a' : 'c'} area${picked === i ? ' heavy' : ' bold'}`);
      if (i >= 6) { g.add('text', { x, y: y + 5, class: 'middle', style: `${INK};${MONO}font-size:16px` }, name); return; }
      g.add('text', { x: x - 15, y: y + 5, class: 'middle', style: INK }, name);
      g.add('circle', { cx: x + 14, cy: y, r: 13, style: 'fill:var(--card);stroke:none' });
      g.add('text', { x: x + 14, y: y + 6, class: 'middle', style: `${INK};font-size:17px` }, count(i));
    });
    if (drag) {
      const { i, x, y } = drag, [x0, y0] = place(i), j = near(x, y), good = j >= 0 && j !== i && usable(j);
      if (good) { const [cx, cy] = place(j), [w, h] = half(j); g.add('rect', { x: cx - w - 4, y: cy - h - 4, width: 2 * w + 8, height: 2 * h + 8, rx: 15, class: 'd bold' }); }
      if (Math.hypot(x - x0, y - y0) > 30) g.arrow(good ? 'd bold' : 'f bold').to(x0, y0, x, y);
    }
  }
  stage.drawn(draw);
  const grips = ALL.map((name, i) => stage.handle({
    at: () => place(i), to: (x, y) => { drag = { i, x, y }; },
    axes: [{ label: `Where the arrow of ${name} leads`, min: 0, max: 6, step: 1, get: () => to[i] + 1, set: (v) => point(i, v - 1), say: (v) => (v ? THINGS[v - 1] : 'nothing') }],
  }));
  const grip = () => grips.forEach((h, i) => h.show(usable(i)));
  stage.numbers(() => {
    grip();
    const lost = THINGS.filter((_, i) => !freed.includes(i) && !usable(i)).length;
    return `In memory: **${6 - freed.length}** | freed: **${freed.length}** | ${lost ? `[c:out of reach: **${lost}**]` : 'out of reach: **0**'}`;
  });
  stage.buttons([['Start again', begin]]);
  const PLAN = { free: [[7, NOTHING]], chain: [[7, NOTHING], [6, NOTHING]], ring: [[8, NOTHING]], open: [[5, NOTHING], [8, NOTHING]] }, AWAY = { 5: [303, 190], 6: [121, 62], 7: [239, 62], 8: [239, 62] };
  const solve = (name) => () => { run.rest(); begin(); for (const [i, j] of PLAN[name]) point(i, j); since = 9; stage.update(); };
  const film = (name) => async (film) => {
    if (to.some((t, i) => t !== START[i])) await film.press('Start again', 0.2);
    for (const [i] of PLAN[name]) { await film.move(place(i), AWAY[i], 0.7); await film.wait(name === 'chain' ? 0.9 : 0.4); }
  };
  return {
    checks: {
      free: () => !stage.held && freed.length > 0,
      chain: () => !stage.held && last >= 3,
      ring: () => !stage.held && THINGS.some((_, i) => !freed.includes(i) && !usable(i)),
      open: () => !stage.held && freed.includes(2) && freed.includes(5),
    },
    solve: Object.fromEntries(Object.keys(PLAN).map((k) => [k, solve(k)])),
    film: Object.fromEntries(Object.keys(PLAN).map((k) => [k, film(k)])),
  };
});
