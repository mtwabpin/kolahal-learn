// The same question again and again: ways(n) asks for ways(n − 1) and ways(n − 2). The tree of all its calls, and what is left of it when answers are kept.
visual('programming-remember-calls', (stage) => {
  const W = 360, H = 268, TOP = 24, HIGH = 44, R = 11.5, MOST = 6;
  let n = 5, keep = false, ring = 0; // ring: the call that the finger points at, by its place in the list
  /** All calls in the order in which they are made. `known`: it was answered before. `below` a known one, no call would be made. */
  function calls() {
    const list = [], seen = new Set();
    let leaf = 0;
    (function ask(k, depth, up, gone) {
      const call = { k, depth, up, gone, known: !gone && k > 1 && seen.has(k) }, i = list.push(call) - 1;
      if (k > 1) {
        const a = ask(k - 1, depth + 1, i, gone || call.known), b = ask(k - 2, depth + 1, i, gone || call.known);
        call.x = (a.x + b.x) / 2;
      } else call.x = leaf++;
      if (!gone) seen.add(k);
      return call;
    })(n, 0, null, false);
    return list.map((c) => ({ ...c, x: W / 2 + (c.x - (leaf - 1) / 2) * 27, y: TOP + c.depth * HIGH, gone: keep && c.gone, known: keep && c.known }));
  }
  const made = (list = calls()) => list.filter((c) => !c.gone), here = () => calls()[ring], same = () => made().filter((c) => c.k === here().k);
  const ways = (k) => (k < 2 ? 1 : ways(k - 1) + ways(k - 2));
  const svg = stage.svg(W, H, 'A tree of questions: each asks for the two next smaller numbers, down to 1 and 0'), shapes = svg.group();
  stage.drawn(() => {
    shapes.clear();
    const list = calls(), at = list[ring];
    for (const c of list) if (c.up !== null) { const u = list[c.up]; shapes.add('line', { x1: u.x, y1: u.y, x2: c.x, y2: c.y, class: c.gone ? 'grid' : 'f' }); }
    for (const c of list) {
      const hot = !c.gone && c.k === at.k;
      if (c.gone) { shapes.add('circle', { cx: c.x, cy: c.y, r: 4, style: 'fill:var(--line);stroke:none' }); continue; }
      shapes.add('circle', { cx: c.x, cy: c.y, r: R, style: 'fill:var(--card);stroke:none' });
      // An answer that was kept is a square: it is looked up, and asks nothing more.
      if (c.known) shapes.add('rect', { x: c.x - R, y: c.y - R, width: 2 * R, height: 2 * R, rx: 4, class: `${hot ? 'b' : 'd'} area bold` });
      else shapes.add('circle', { cx: c.x, cy: c.y, r: R, class: `${hot ? 'b' : 'a'} area ${hot ? 'bold' : ''}` });
      shapes.add('text', { x: c.x, y: c.y + 5, class: 'middle', style: 'stroke:none;fill:var(--text);font-weight:600;font-size:14px' }, c.k);
    }
    shapes.add('circle', { cx: at.x, cy: at.y, r: 17, class: 'e bold' });
  });
  const point = (i) => { ring = i; };
  const nearest = (x, y) => { const list = calls(); point(list.map((c, i) => [Math.hypot(c.x - x, c.y - y), i]).filter(([, i]) => !list[i].gone).sort((p, q) => p[0] - q[0])[0][1]); };
  const change = (act) => { act(); ring = 0; };
  stage.handle({
    at: () => [here().x, here().y], to: nearest,
    axes: [{ label: 'The question with the ring', min: 1, max: 25, step: 1, get: () => made().indexOf(made().find((c) => c.x === here().x && c.y === here().y)) + 1, set: (v) => { const list = calls(), open = list.map((c, i) => i).filter((i) => !list[i].gone); point(open[limit(v, 1, open.length) - 1]); }, say: () => `ways(${here().k})` }],
  });
  stage.numbers(() => `[a:${made().length} calls] for ways(${n}) = ${ways(n)} | [b:ways(${here().k}): ${same().length} ${same().length === 1 ? 'time' : 'times'}]`);
  stage.choice({ label: 'What happens with an answer', options: ['Forget answers', 'Keep answers'], get: () => (keep ? 1 : 0), set: (v) => change(() => { keep = !!v; }) });
  stage.slider({ label: 'Stairs', letter: 'n', color: 'a', min: 2, max: MOST, step: 1, get: () => n, set: (v) => { if (v !== n) change(() => { n = v; }); } });
  const set = (m, k, i) => () => { [n, keep] = [m, k]; ring = i(calls()); stage.update(); };
  const first = () => 0, three = (list) => list.findIndex((c) => c.k === 3);
  return {
    checks: { three: () => !stage.held && !keep && n === 5 && same().length === 3 && here().k > 1, six: () => !stage.held && !keep && n === 6, kept: () => !stage.held && keep && n === 6 },
    solve: { three: set(5, false, (l) => l.findIndex((c) => c.k === 2)), six: set(6, false, first), kept: set(6, true, three) },
    film: { three: async (film) => { const to = calls().find((c) => c.k === 2); await film.move([here().x, here().y], [to.x, to.y], 1.8); await film.wait(0.5); } },
  };
});
