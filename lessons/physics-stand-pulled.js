// Two waves run against each other, and a finger pulls them: A goes to the right and B as far to the left. Their sum stands.
visual('physics-stand-pulled', (stage) => {
  const LONG = 144, HOME = 102, TALL = 24, FROM = 30, TO = 350, ROWS = [44, 116, 218]; // one wavelength is 144 units
  let gone = 12, part = 1; // how far each wave has gone, and how high B is against A
  const turn = (x) => (x - HOME) / LONG * TAU, far = () => gone / LONG * TAU;
  const A = (x) => Math.cos(turn(x) - far()), B = (x) => part * Math.cos(turn(x) + far()), sum = (x) => A(x) + B(x);
  /** How fast the sum moves up at x, in the same measure: 1 is the fastest of wave A alone. */
  const pace = (x) => Math.sin(turn(x) - far()) - part * Math.sin(turn(x) + far());
  /** The farthest the sum gets at x, at any time. */
  const most = (x) => Math.sqrt(Math.max(0, 1 + part * part + 2 * part * Math.cos(2 * turn(x))));

  const svg = stage.svg(360, 306, 'Wave A, which goes to the right, wave B, which goes to the left, and below them what they make together');
  for (const y of ROWS) svg.add('line', { x1: FROM, x2: TO, y1: y, y2: y, class: 'axis', style: 'stroke-width:1' });
  [['A', 'a'], ['B', 'b'], ['A+B', 'e']].forEach(([t, c], i) => svg.add('text', { x: i === 2 ? 0 : 6, y: ROWS[i] + 5, class: `${c} strong` }, t));
  const edge = [1, -1].map((s) => [s, svg.add('path', { class: 'e dashed' })]), lines = ['a bold', 'b bold', 'e heavy'].map((c) => svg.add('path', { class: c }));
  const nodes = [66, 138, 210, 282].map((x) => svg.add('circle', { cx: x, cy: ROWS[2], r: 5, class: 'd dot' })), high = [102, 174, 246, 318], ways = high.map(() => svg.arrow('c bold'));
  svg.add('path', { d: 'M138 284H210M143 280l-5 4l5 4M205 280l5 4l-5 4', class: 'f' });
  svg.add('text', { x: 174, y: 302, class: 'middle' }, 'half a wavelength');
  const way = svg.arrow('b bold'), grip = [svg.add('circle', { cy: ROWS[0] - TALL, r: 14, class: 'a halo' }), svg.add('circle', { cy: ROWS[0] - TALL, r: 8, class: 'a grip' })], ahead = svg.arrow('a bold');
  const path = (f, mid) => {
    const step = (TO - FROM) / 32, y = (x) => mid - TALL * f(x), lean = (x) => (y(x + 0.5) - y(x - 0.5)) * step / 3;
    let d = `M${FROM} ${round(y(FROM), 1)}`;
    for (let k = 0; k < 32; k++) { const x = FROM + k * step, to = x + step; d += `C${round(x + step / 3, 1)} ${round(y(x) + lean(x), 1)} ${round(to - step / 3, 1)} ${round(y(to) - lean(to), 1)} ${round(to, 1)} ${round(y(to), 1)}`; }
    return d;
  };
  /** The dashed edge has a corner at each node, so it is drawn with short lines. */
  const rim = (s) => { let d = ''; for (let x = FROM; x <= TO; x += 4) d += `${d ? 'L' : 'M'}${x} ${round(ROWS[2] - s * TALL * most(x), 1)}`; return d; };
  stage.drawn(() => {
    [A, B, sum].forEach((f, i) => svg.set(lines[i], { d: path(f, ROWS[i]) }));
    for (const [s, e] of edge) svg.set(e, { d: rim(s) });
    for (const n of nodes) svg.show(n, part === 1);
    high.forEach((x, i) => { const y = ROWS[2] - TALL * sum(x), v = 18 * pace(x); if (Math.abs(v) > 3) ways[i].to(x, y, x, y - v, 9); else ways[i].show(false); });
    for (const g of grip) svg.set(g, { cx: HOME + gone });
    ahead.to(HOME + gone + 19, ROWS[0] - TALL, HOME + gone + 40, ROWS[0] - TALL, 8);
    const crest = HOME + LONG - gone;
    way.to(crest - 2, ROWS[1] - TALL * part - 9, crest - 24, ROWS[1] - TALL * part - 9, 8);
    way.show(part > 0);
  });
  stage.numbers(() => `Each wave has gone **${say(gone / LONG)}** of a wavelength | ${part === 1 ? 'A+B is ' + (gone % 72 === 36 ? '**flat**' : gone % 72 === 0 ? '**as high as it gets**' : 'on its way') : `It swings between ${say(1 - part, 1)} and ${say(1 + part, 1)} times A`}`);
  const put = (v) => { v = limit(v, 0, LONG); const near = Math.round(v / 36) * 36; gone = Math.abs(near - v) <= 5 ? near : Math.round(v); };
  stage.handle({ at: () => [HOME + gone, ROWS[0] - TALL], way: 'sideways', to: (x) => put(x - HOME), axes: [{ label: 'How far each wave has gone', min: 0, max: LONG, step: 6, get: () => gone, set: put, say: (v) => `${say(v / LONG)} of a wavelength` }] });
  stage.slider({ label: 'is this high', letter: 'B', color: 'b', min: 0, max: 100, step: 10, get: () => Math.round(part * 100), set: (v) => { part = v / 100; }, say: (v) => `${v}% of A` });
  const go = (g, p) => () => { [gone, part] = [g, p]; stage.update(); }, is = (g, p) => () => !stage.held && gone === g && part === p;
  return { checks: { flat: is(36, 1), over: is(72, 1), half: is(144, 0.5) }, solve: { flat: go(36, 1), over: go(72, 1), half: go(144, 0.5) } };
});
