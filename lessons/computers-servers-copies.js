// Five copies of one number. Writing waits for some of them, reading asks some of them, from the other end. Two fingers pull the two bars until they meet.
visual('computers-servers-copies', (stage) => {
  const N = 5, OLD = 12, NEW = 11, W = 360, H = 306, STEP = 64, X = (i) => 52 + STEP * i, HALF = 26, TOP = 58, LOW = 232, BOX = [104, 72];
  let w = 2, r = 2; // how many copies confirm a new value, and how many are asked for it
  const fresh = (i) => i < w, asked = (i) => i >= N - r, both = () => Math.max(0, w + r - N);
  const choose = (n, k) => { let c = 1; for (let i = 0; i < k; i++) c = c * (n - i) / (i + 1); return Math.max(0, Math.round(c)); };
  /** The sets of r copies without a new one among them, and all sets. */
  const stale = () => [r > N - w ? 0 : choose(N - w, r), choose(N, r)];
  const svg = stage.svg(W, H, 'Five servers with a copy each. A bar above covers those that have the new number, a bar below those that are asked');
  const g = svg.group(), INK = 'stroke:none;fill:var(--text)';
  const grips = ['b', 'a'].map((c) => [svg.add('circle', { r: 14, class: `${c} halo` }), svg.add('circle', { r: 8, class: `${c} grip` })]);
  const ends = () => [[X(w - 1) + HALF, TOP], [X(N - r) - HALF, LOW]];
  stage.drawn(() => {
    g.clear();
    const [[wx], [rx]] = ends(), ok = both() > 0;
    g.add('text', { x: X(0) - HALF, y: TOP - 32, class: 'b strong' }, `A new number: ${w} must have it`);
    g.add('rect', { x: X(0) - HALF, y: TOP - 7, width: wx - X(0) + HALF, height: 14, rx: 7, class: 'b area' });
    g.add('rect', { x: rx, y: LOW - 7, width: X(N - 1) + HALF - rx, height: 14, rx: 7, class: 'a area' });
    g.add('text', { x: X(N - 1) + HALF, y: LOW + 36, class: 'a strong end' }, `A question: ${r} ${r === 1 ? 'is' : 'are'} asked`);
    for (let i = 0; i < N; i++) {
      const f = fresh(i), a = asked(i), x = X(i) - HALF, meet = f && a;
      if (f) g.add('path', { d: `M${X(i)} ${TOP + 13}V${BOX[0] - 8}m-4 -5l4 5l4 -5`, class: 'b bold' });
      if (a) g.add('path', { d: `M${X(i)} ${BOX[0] + BOX[1] + 8}V${LOW - 13}m-4 -5l4 5l4 -5`, class: 'a bold' });
      g.add('rect', { x, y: BOX[0], width: HALF * 2, height: BOX[1], rx: 10, class: f ? 'b area' : 'f area', style: meet ? 'stroke:var(--good);stroke-width:4' : null });
      g.add('text', { x: X(i), y: BOX[0] + 36, class: 'middle', style: `${INK};font-size:22px;font-weight:600` }, f ? NEW : OLD);
      g.add('text', { x: X(i), y: BOX[0] + 58, class: 'middle', style: INK }, f ? 'new' : 'old');
    }
    g.add('text', { x: W / 2, y: H - 6, class: `middle strong ${ok ? 'd' : 'c'}` }, ok ? `Answer: ${NEW}. ${both() === 1 ? 'One' : both()} of those asked ${both() === 1 ? 'has' : 'have'} the new one` : `Answer: ${OLD}. Nobody asked has the new one`);
    ends().forEach(([x, y], k) => grips[k].forEach((e) => svg.set(e, { cx: x, cy: y })));
  });
  const part = [[() => w, (v) => { w = limit(Math.round(v), 1, N); }], [() => r, (v) => { r = limit(Math.round(v), 1, N); }]];
  stage.handle({ at: () => ends()[0], way: 'sideways', to: (x) => part[0][1]((x - X(0) - HALF) / STEP + 1), axes: [{ label: 'Copies that must have a new number', min: 1, max: N, step: 1, get: part[0][0], set: part[0][1] }] });
  stage.handle({ at: () => ends()[1], way: 'sideways', to: (x) => part[1][1](N - (x + HALF - X(0)) / STEP), axes: [{ label: 'Copies that are asked', min: 1, max: N, step: 1, get: part[1][0], set: part[1][1] }] });
  stage.numbers(() => { const [a, b] = stale(); return b === 1 ? `Asking all ${N} can't miss the new number` : `Of ${b} ways to ask ${r}, **${a || 'none'}** ${a === 1 ? 'misses' : a ? 'miss' : 'misses'} the new number`; });
  const go = (a, b) => () => { [w, r] = [a, b]; stage.update(); };
  const still = (f) => () => !stage.held && f();
  return {
    checks: { meet: still(() => both() > 0), quick: still(() => w === 1 && both() > 0), two: still(() => w === 3 && r === 3) },
    solve: { meet: go(3, 3), quick: go(1, 5), two: go(3, 3) },
    film: {
      meet: async (film) => { await film.set(0, 3); await film.set(1, 3); await film.wait(0.5); },
      quick: async (film) => { await film.set(0, 1); await film.wait(0.5); await film.set(1, 5); },
      two: async (film) => { await film.set(1, 3); await film.set(0, 3); },
    },
  };
});
