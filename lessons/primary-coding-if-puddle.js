// A frog on its way home asks before each step: is a puddle ahead? A finger pulls the puddles to other places, and the same short program fits every way.
visual('primary-coding-if-puddle', (stage) => {
  const PITCH = 59, HOME = 11, ROWS = [44, 112], ACTS = ['one step', 'jump over'];
  let puddles = [3, 8], act = 0, at = 0, clock = 0, hop = null; // act: what it does at a puddle. at: half a turn each, first the question, then what follows
  let pace = 1; // pace: the film goes quicker than a child needs to follow
  const moved = () => puddles.join() !== '3,8' && puddles.join() !== '8,3';
  const place = (i) => [32.5 + PITCH * (i < 6 ? i : HOME - i), ROWS[i < 6 ? 0 : 1]];
  /** All turns up to the end: { from, yes, to, wet }. */
  function turns() {
    const out = [];
    for (let p = 0, wet = false; p < HOME && !wet;) { const yes = puddles.includes(p + 1), to = p + (yes && act ? 2 : 1); wet = puddles.includes(to); out.push({ from: p, yes, to, wet }); p = to; }
    return out;
  }
  const over = () => at > 0 && at >= turns().length * 2;
  const now = () => { const all = turns(), k = Math.ceil(at / 2) - 1, t = all[k]; return !at ? { p: 0 } : { ...t, asks: at % 2 === 1, acts: at % 2 === 0, p: at % 2 ? t.from : t.to, wet: at % 2 === 0 && t.wet }; };
  const changed = () => { at = 0; hop = null; run.rest(); };

  const svg = stage.svg(360, 306, 'A way of twelve tiles with two puddles. A frog is at its start, a house at its end, and the program of the frog is below');
  for (let i = 0; i < 12; i++) { const [x, y] = place(i); svg.add('rect', { x: x - 27, y: y - 24, width: 54, height: 54, rx: 9, class: 'f area', style: 'fill-opacity:.14;stroke:none' }); }
  svg.add('path', { d: `M${place(5)[0] - 7} 74l7 6l7 -6`, class: 'f heavy' });
  const [hx, hy] = place(HOME);
  svg.add('path', { d: `M${hx - 20} ${hy + 24}V${hy - 2}L${hx} ${hy - 20}L${hx + 20} ${hy - 2}V${hy + 24}Z`, class: 'b area bold' });
  svg.add('path', { d: `M${hx - 7} ${hy + 24}V${hy + 6}H${hx + 7}V${hy + 24}`, class: 'b bold' });
  const water = puddles.map(() => { const g = svg.group(); g.add('path', { d: 'M-24 6Q-25 -7 -8 -8Q4 -15 14 -7Q26 -4 24 7Q18 18 2 15Q-20 19 -24 6Z', class: 'a area bold' }); g.add('path', { d: 'M-10 -3l-5 5l5 5M10 -3l5 5l-5 5', class: 'a heavy' }); return g; });
  const frog = svg.group();
  for (const s of [-1, 1]) { frog.add('path', { d: `M${s * 9} 8Q${s * 21} 3 ${s * 18} 14H${s * 8}`, class: 'd solid', style: 'stroke:var(--card)' }); frog.add('circle', { cx: s * 7, cy: -10, r: 6, class: 'd solid', style: 'stroke:var(--card)' }); }
  frog.add('ellipse', { cy: 2, rx: 14, ry: 12, class: 'd solid', style: 'stroke:var(--card)' });
  for (const s of [-1, 1]) frog.add('circle', { cx: s * 7, cy: -11, r: 2.5, class: 'plain', style: 'fill:var(--card)' });
  frog.add('path', { d: 'M-6 4Q0 9 6 4', style: 'stroke:var(--card);stroke-width:2' });
  const drops = svg.group();
  for (const [x, y] of [[-20, -12], [-10, -22], [10, -22], [20, -12]]) drops.add('circle', { cx: x, cy: y, r: 3.5, class: 'a solid', style: 'stroke:var(--card)' });
  const list = svg.group();
  function block(x, y, w, h, words, lit) {
    list.add('rect', { x, y, width: w, height: h, rx: 9, class: lit ? 'e area bold' : 'f area', style: lit ? 'fill-opacity:.5' : 'fill-opacity:.15;stroke:none' });
    list.add('text', { x: x + w / 2, y: y + h / 2 + 5, class: 'middle', style: 'stroke:none;fill:var(--text);font-size:15px' }, words);
  }
  stage.drawn(() => {
    const t = now(), [x, y] = place(t.p);
    puddles.forEach((p, i) => svg.set(water[i].root, { transform: `translate(${place(p).join(' ')})` }));
    let [fx, fy] = [x, y];
    if (hop) { const [a, b] = [place(hop.from), place(hop.to)], k = hop.done; fx = a[0] + (b[0] - a[0]) * k; fy = a[1] + (b[1] - a[1]) * k - Math.sin(k * Math.PI) * (hop.far ? 34 : 9); }
    svg.set(frog.root, { transform: `translate(${fx} ${fy + (t.p === HOME && !hop ? 8 : 0)})` });
    svg.set(drops.root, { transform: `translate(${fx} ${fy})` });
    svg.show(drops, !!t.wet && !hop);
    list.clear();
    list.add('rect', { x: 4, y: 154, width: 352, height: 148, rx: 12, class: 'e bold', style: 'fill:var(--accent);fill-opacity:.08' });
    list.add('text', { x: 180, y: 174, class: 'e strong middle' }, 'again and again, until it is home');
    block(60, 184, 240, 34, 'Is a puddle ahead?', t.asks);
    for (const [yes, a, w] of [[true, 98, 'yes'], [false, 262, 'no']]) {
      const way = at > 0 && t.yes === yes;
      list.add('path', { d: `M${a} 219V255m-6 -7l6 7l6 -7`, class: `${way ? 'e' : 'f'} bold` });
      list.add('text', { x: a + (yes ? -12 : 12), y: 241, class: `strong ${yes ? 'end' : ''}` }, w);
      block(a - 82 + (yes ? 0 : 4), 260, 160, 34, ACTS[yes ? act : 0], t.acts && t.yes === yes);
    }
  });
  const run = stage.motion((s) => {
    if (hop) { hop.done += s * pace / 0.28; if (hop.done >= 1) hop = null; stage.update(); return; }
    clock += s * pace;
    if (clock < (at % 2 ? 0.16 : 0.1)) return;
    clock = 0;
    if (over()) { run.rest(); return; }
    at++;
    if (at % 2 === 0) { const t = turns()[at / 2 - 1]; hop = { from: t.from, to: t.to, done: 0, far: t.to - t.from > 1 }; }
    stage.update();
  }, { go: false });
  const put = (i) => (v) => {
    const other = puddles[1 - i], want = limit(Math.round(v), 1, 10);
    // Two don't lie on one tile.
    const to = want !== other ? want : puddles[i] < other ? other - 1 : other + 1;
    if (to < 1 || to > 10 || to === puddles[i]) return;
    puddles[i] = to;
    changed();
  };
  puddles.forEach((_, i) => stage.handle({
    at: () => place(puddles[i]),
    to: (x, y) => { let best = 1; const d = (k) => Math.hypot(place(k)[0] - x, place(k)[1] - y); for (let k = 2; k <= 10; k++) if (d(k) < d(best)) best = k; put(i)(best); },
    axes: [{ label: `Puddle ${i + 1}: its tile on the way`, min: 1, max: 10, step: 1, get: () => puddles[i], set: put(i) }],
  }));
  stage.choice({ label: 'What the frog does at a puddle', options: ACTS.map((a) => `yes: ${a}`), get: () => act, set: (v) => { if (v !== act) { act = v; changed(); } } });
  stage.buttons([['Run', () => { changed(); if (stage.calm) { at = turns().length * 2; return; } clock = 0; run.go(); }]]);
  const done = () => !stage.held && over() && !hop, wet = () => done() && turns().at(-1).wet, dry = () => done() && !wet();
  const set = (list_, a) => () => { puddles = list_ ?? puddles; act = a; changed(); at = turns().length * 2; stage.update(); };
  const show = (list_, a) => async (film) => {
    if (act !== a) await film.press(`yes: ${ACTS[a]}`);
    for (const i of [0, 1]) if (list_ && puddles[i] !== list_[i]) await film.move(place(puddles[i]), place(list_[i]), 0.9);
    pace = 3;
    await film.press('Run', turns().length * 0.27 + 0.4);
  };
  return {
    checks: { run: done, dry, other: () => dry() && moved(), both: () => wet() && act === 1 && Math.abs(puddles[0] - puddles[1]) === 1 },
    solve: { run: () => set(null, act)(), dry: set([3, 8], 1), other: set([2, 9], 1), both: set([2, 3], 1) },
    film: { run: (film) => show(null, act)(film), dry: show(null, 1), other: show([2, 9], 1), both: show([2, 3], 1) },
  };
});
