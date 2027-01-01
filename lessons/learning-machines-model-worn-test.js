// A test wears out. Up to 60 machines take the same test, and the best one is kept. A finger pulls on how many were tried: the line of the best so far climbs
// like stairs, though all of them only guess. The green mark is what the best one gets on 1000 cases nobody has used yet.
visual('learning-machines-model-worn-test', (stage) => {
  const draws = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
  const MOST = 60, SIZES = [20, 500], FRESH = 1000;
  /** What each machine gets, in percent: in a small test, in a large one, and on fresh cases. Skill is how often it is right in the long run. */
  const make = (skill, seed) => Array.from({ length: MOST }, (_, i) => {
    const random = draws(seed + i * 7), s = skill(random), run = (n) => { let k = 0; for (let j = 0; j < n; j++) if (random() < s) k++; return k / n * 100; };
    return { tests: SIZES.map(run), fresh: run(FRESH) };
  });
  const SETS = [make(() => 0.5, 529), make((random) => 0.5 + 0.2 * random(), 1616)];
  let way = 0, size = 0, tried = 1;
  const score = (m) => m.tests[size];
  /** The best of the first n: the first one with the highest score. */
  const best = (n = tried) => SETS[way].slice(0, n).reduce((a, b) => (score(b) > score(a) ? b : a));

  const svg = stage.svg(360, 310, 'Machines one after another, each a dot as high as its score in a test, and a line for the best so far');
  const [LEFT, TOP, RIGHT, FLOOR] = [50, 30, 342, 262], X = (i) => LEFT + i / MOST * (RIGHT - LEFT), Y = (v) => FLOOR - (v - 20) / 80 * (FLOOR - TOP);
  for (const v of [20, 40, 60, 80, 100]) { svg.add('line', { x1: LEFT, x2: RIGHT, y1: Y(v), y2: Y(v), class: 'grid' }); svg.add('text', { x: LEFT - 15, y: Y(v) + 5, class: 'end' }, `${v}%`); }
  svg.add('line', { x1: LEFT, x2: RIGHT, y1: Y(50), y2: Y(50), class: 'f dashed' });
  svg.add('text', { x: 4, y: 14 }, 'right in the test');
  const later = svg.add('path', { class: 'f', style: 'stroke-width:5;stroke-opacity:.3' }), dots = svg.add('path', { class: 'a', style: 'stroke-width:8' });
  const stairs = svg.add('path', { class: 'e heavy' }), fall = svg.arrow('d bold'), ring = svg.add('circle', { r: 8, class: 'e bold' }), fresh = svg.add('path', { class: 'd dot' });
  const front = svg.add('path', { class: 'e dashed' }), halo = svg.add('circle', { cy: FLOOR, r: 14, class: 'e halo' }), grip = svg.add('circle', { cy: FLOOR, r: 8, class: 'e grip' });
  for (const v of [20, 40, 60]) svg.add('text', { x: X(v), y: FLOOR + 29, class: v === 60 ? 'end' : 'middle' }, v);
  svg.add('text', { x: LEFT, y: 307 }, 'machines tried');
  stage.drawn(() => {
    const all = SETS[way], b = best(), i = all.indexOf(b), put = (list, from) => list.map((m, k) => `M${round(X(from + k + 0.5), 1)} ${round(Y(score(m)), 1)}h0`).join('') || null;
    svg.set(dots, { d: put(all.slice(0, tried), 0) });
    svg.set(later, { d: put(all.slice(tried), tried) });
    let d = '', top = null;
    for (let n = 1; n <= tried; n++) { const s = score(best(n)); d += top === null ? `M${X(0)} ${Y(s)}` : s > top ? `H${round(X(n - 0.5), 1)}V${round(Y(s), 1)}` : ''; top = s; }
    svg.set(stairs, { d: `${d}H${round(X(tried), 1)}` });
    const x = X(i + 0.5), y0 = Y(score(b)), y1 = Y(b.fresh);
    svg.set(ring, { cx: x, cy: y0 });
    fall.to(x, y0 + Math.sign(y1 - y0) * 9, x, y1 - Math.sign(y1 - y0) * 8, 8);
    fall.show(Math.abs(y1 - y0) > 22);
    svg.set(fresh, { d: `M${x} ${y1 - 8}l8 8l-8 8l-8 -8Z` });
    svg.set(front, { d: `M${X(tried)} ${TOP}V${FLOOR}` });
    for (const e of [halo, grip]) svg.set(e, { cx: X(tried) });
  });
  stage.numbers(() => `${tried} tried, the best one: | [e:${say(score(best()), 1)}% in the test] | [d:${say(best().fresh, 1)}% on 1000 fresh cases]`);
  const put = (v) => { tried = limit(Math.round(v), 1, MOST); };
  stage.handle({ at: () => [X(tried), FLOOR], way: 'sideways', to: (x) => put((x - LEFT) / (RIGHT - LEFT) * MOST), axes: [{ label: 'Machines tried', min: 1, max: MOST, step: 1, get: () => tried, set: put }] });
  stage.choice({ label: 'How many cases are in the test', options: ['20 in the test', '500 in the test'], get: () => size, set: (v) => { size = v; } });
  stage.choice({ label: 'What the machines can do', options: ['All only guess', 'Some are better'], get: () => way, set: (v) => { way = v; } });
  const set = (w, s, n) => () => { way = w; size = s; tried = n; stage.update(); }, still = (test) => () => !stage.held && test();
  return {
    checks: { lucky: still(() => !way && !size && score(best()) >= 70), large: still(() => !way && size === 1 && tried === MOST), real: still(() => way === 1 && !size && tried === MOST) },
    solve: { lucky: set(0, 0, MOST), large: set(0, 1, MOST), real: set(1, 0, MOST) },
  };
});
