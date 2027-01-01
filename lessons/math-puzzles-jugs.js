// Two jugs without marks, a tap and a sink, and a map: each pair of amounts is a point. What can be done moves the point along a line to the edge.
visual('math-puzzles-jugs', (stage) => {
  const W = 360, H = 326, SETS = [[5, 3], [6, 4]], BASE = 126, UNIT = 15;
  const PLACE = [34, 136, 226, 326]; // tap, large jug, small jug, sink
  let kind = 0, state = [0, 0], way = [[0, 0]], all = false, pull = null; // pull: what is pulled from where, { from, x, y }
  const size = () => SETS[kind];
  /** What is in the jugs after moving water from one of the four places to another, or null if that isn't a move. */
  function after(from, to, s = state, c = size()) {
    const i = from - 1, j = to - 1, jug = (k) => k === 0 || k === 1;
    if (from === to || (!jug(i) && !jug(j))) return null;
    const t = [...s];
    if (!jug(i)) { if (from) return null; t[j] = c[j]; } else if (!jug(j)) { if (to !== 3) return null; t[i] = 0; } else { const q = Math.min(s[i], c[j] - s[j]); t[i] -= q; t[j] += q; }
    return t[0] === s[0] && t[1] === s[1] ? null : t;
  }
  const MOVES = [[0, 1], [0, 2], [1, 2], [2, 1], [1, 3], [2, 3]], key = (s) => s.join();
  /** Every state that can be reached, each with the moves of a shortest way to it. */
  function reach(c = size()) {
    const found = new Map([['0,0', []]]), list = [[0, 0]];
    for (const s of list) for (const [a, b] of MOVES) { const t = after(a, b, s, c); if (t && !found.has(key(t))) { found.set(key(t), [...found.get(key(s)), [a, b]]); list.push(t); } }
    return found;
  }
  const go = (from, to) => { const t = after(from, to); if (t) { state = t; way.push(t); } };
  const fresh = (k = kind) => { kind = k; state = [0, 0]; way = [[0, 0]]; pull = null; };

  const svg = stage.svg(W, H, 'A tap, two jugs and a sink, and below them a map of the amounts in both jugs');
  svg.add('path', { d: `M6 ${BASE + 2}H${W - 6}`, class: 'f bold' });
  // The tap with a drop, and the sink.
  svg.add('path', { d: 'M8 60H38V78', class: 'f', style: 'stroke-width:10;stroke-linejoin:round' });
  svg.add('path', { d: 'M24 52V42M14 42H34', class: 'f bold' });
  const drop = svg.add('path', { d: 'M0 -12C6 -3 8 0 8 4A8 8 0 0 1 -8 4C-8 0 -6 -3 0 -12Z', class: 'a solid' });
  svg.add('path', { d: `M302 ${BASE - 30}V${BASE - 6}Q302 ${BASE} 308 ${BASE}H344Q350 ${BASE} 350 ${BASE - 6}V${BASE - 30}`, class: 'f heavy' });
  svg.add('text', { x: 326, y: BASE - 38, class: 'middle' }, 'sink');
  svg.add('text', { x: 24, y: 32, class: 'middle' }, 'tap');
  const jugs = [0, 1].map((i) => ({ water: svg.add('rect', { class: 'a area plain', style: 'fill-opacity:.55' }), glass: svg.add('path', { class: 'bold', style: 'stroke:var(--text)' }), text: svg.add('text', { class: 'middle strong a' }), name: svg.add('text', { class: 'middle' }) }));
  const JW = [62, 50];
  const grips = [0, 1].map(() => [svg.add('circle', { r: 14, class: 'e halo' }), svg.add('circle', { r: 8, class: 'e grip' })]);
  const line = svg.arrow('e bold');
  // The map.
  const MX = 74, MY = 300, ux = () => (kind ? 40 : 46), uy = () => (kind ? 30 : 38);
  const X = (a) => MX + a * ux(), Y = (b) => MY - b * uy();
  const field = svg.add('rect', { class: 'f', style: 'stroke-opacity:.5' });
  const dots = Array.from({ length: 35 }, () => svg.add('circle', {})), sideX = Array.from({ length: 7 }, (_, i) => svg.add('text', { class: 'middle' }, i)), sideY = Array.from({ length: 5 }, (_, i) => svg.add('text', { class: 'end' }, i));
  const nameY = svg.add('text', { x: 8, y: 168 }, 'small'), nameX = svg.add('text', { x: 352, y: MY + 18, class: 'end' }, 'large');
  const trail = svg.add('path', { class: 'e bold', style: 'stroke-linejoin:round' }), here = svg.add('circle', { r: 8, class: 'e grip' });

  const grip = (i) => [PLACE[i], i === 0 ? 92 : BASE - size()[i - 1] * UNIT - 14];
  const nearest = (x) => PLACE.map((p, i) => [Math.abs(p - x), i]).sort((a, b) => a[0] - b[0])[0][1];
  stage.drawn(() => {
    if (!stage.held && pull) { const { from, x } = pull; pull = null; go(from, nearest(x)); }
    jugs.forEach(({ water, glass, text, name }, i) => {
      const x = PLACE[i + 1], w = JW[i], h = size()[i] * UNIT, y = BASE - state[i] * UNIT;
      svg.set(water, { x: x - w / 2, y, width: w, height: state[i] * UNIT });
      svg.set(glass, { d: `M${x - w / 2} ${BASE - h}V${BASE}H${x + w / 2}V${BASE - h}` });
      svg.set(text, { x, y: BASE - 8 }, state[i]);
      svg.set(name, { x, y: BASE + 18 }, `holds ${size()[i]} L`);
      const [gx, gy] = pull?.from === i + 1 ? [pull.x, pull.y] : grip(i + 1);
      for (const g of grips[i]) { svg.show(g, state[i] > 0); svg.set(g, { cx: gx, cy: gy }); }
    });
    const [dx, dy] = pull?.from === 0 ? [pull.x, pull.y] : grip(0);
    svg.set(drop, { transform: `translate(${round(dx, 1)} ${round(dy, 1)})` });
    if (pull) { const [a, b] = grip(pull.from), good = after(pull.from, nearest(pull.x)); line.to(a, b, pull.x, pull.y); svg.set(line.line, { class: good ? 'd bold' : 'f bold' }); svg.set(line.head, { class: good ? 'd bold solid' : 'f bold solid' }); } else line.show(false);
    const [cx, cy] = size(), can = reach();
    svg.set(field, { x: X(0), y: Y(cy), width: cx * ux(), height: cy * uy() });
    dots.forEach((d, k) => {
      const a = k % 7, b = Math.floor(k / 7), on = a <= cx && b <= cy, lit = all && can.has(`${a},${b}`);
      svg.show(d, on);
      svg.set(d, { cx: X(a), cy: Y(b), r: lit ? 6 : 2.5, class: lit ? 'd solid plain' : 'f solid plain' });
    });
    sideX.forEach((t, a) => { svg.show(t, a <= cx); svg.set(t, { x: X(a), y: MY + 18 }); });
    sideY.forEach((t, b) => { svg.show(t, b <= cy); svg.set(t, { x: MX - 14, y: Y(b) + 5 }); });
    svg.set(trail, { d: way.map(([a, b], k) => `${k ? 'L' : 'M'}${X(a)} ${Y(b)}`).join('') });
    svg.set(here, { cx: X(state[0]), cy: Y(state[1]) });
  });
  stage.numbers(() => `large: [a:${state[0]} L] | small: [a:${state[1]} L] | steps: **${way.length - 1}**`);
  const WHO = ['The tap', 'The large jug', 'The small jug'], TO = ['tap', 'large jug', 'small jug', 'sink'];
  const hands = [0, 1, 2].map((i) => stage.handle({
    at: () => (pull?.from === i ? [pull.x, pull.y] : grip(i)),
    to: (x, y) => { if (!pull || pull.from === i) pull = { from: i, x: limit(x, 12, W - 12), y: limit(y, 16, BASE) }; },
    axes: [{ label: `${WHO[i]}: where its water goes`, min: 0, max: 3, step: 1, get: () => i, set: (to) => go(i, Math.round(to)), say: (to) => TO[Math.round(to)] }],
  }));
  stage.again.push(() => [1, 2].forEach((i) => hands[i].show(state[i - 1] > 0 || pull?.from === i)));
  stage.choice({ label: 'The jugs', options: ['5 L and 3 L', '6 L and 4 L'], get: () => kind, set: fresh });
  stage.buttons([['One back', () => { if (way.length > 1) { way.pop(); state = way.at(-1); } }], ['Start over', () => fresh()], [() => (all ? 'Hide all points' : 'Show all points'), () => { all = !all; }]]);

  const plan = (k, test) => [...reach(SETS[k])].filter(([s]) => test(s.split(',').map(Number))).sort((a, b) => a[1].length - b[1].length)[0][1];
  const PLAN = { two: [0, ([a, b]) => a === 2 || b === 2], four: [0, ([a]) => a === 4] };
  const play = (name) => () => { const [k, test] = PLAN[name]; fresh(k); for (const [a, b] of plan(k, test)) go(a, b); stage.update(); };
  const film = (name) => async (film) => {
    const [k, test] = PLAN[name];
    if (way.length > 1) await film.press('Start over', 0.2);
    for (const [a, b] of plan(k, test)) { const [x, y] = grip(a); await film.move([x, y], [PLACE[b], 60], 0.7); }
  };
  return {
    checks: { two: () => !stage.held && !kind && state.includes(2), four: () => !stage.held && !kind && state[0] === 4, never: () => !stage.held && kind === 1 && all },
    solve: { two: play('two'), four: play('four'), never: () => { fresh(1); all = true; stage.update(); } },
    film: { two: film('two'), four: film('four') },
  };
});
