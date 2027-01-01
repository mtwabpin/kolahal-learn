// A list from A to Z is cut into three parts, one for each server. A finger moves the cuts until all three have the same to do, and then one name gets famous.
visual('computers-servers-cuts', (stage) => {
  const USUAL = [18, 14, 12, 16, 10, 8, 9, 13, 6, 17, 16, 12, 25, 13, 11, 14, 2, 18, 27, 12, 3, 6, 9, 1, 4, 4], K = 10, FAMOUS = 171, LETTER = (i) => String.fromCharCode(65 + i); // requests a second
  const COLORS = ['a', 'b', 'd'];
  const W = 360, H = 308, LEFT = 11, STEP = 13, BASE = 158, TALL = 3.5, CUT = [16, 196], BAR = 76, ONE = 0.48;
  let mode = 0, cuts = [9, 18]; // mode: as usual, K gets famous, K is on all three. A cut is before the letter with its number
  const load = (i) => (i === K && mode ? (mode === 2 ? 0 : FAMOUS) : USUAL[i]);
  const edges = () => [0, ...cuts, 26];
  /** What each server has to do in a second. A copied K is asked for at all three in turn. */
  const loads = () => [0, 1, 2].map((s) => USUAL.reduce((sum, _, i) => sum + (i >= edges()[s] && i < edges()[s + 1] ? load(i) : 0), 0) + (mode === 2 ? FAMOUS / 3 : 0));
  const most = () => Math.max(...loads()), even = () => loads().reduce((a, b) => a + b) / 3;
  const X = (i) => LEFT + STEP * i, part = (i) => (i < cuts[0] ? 0 : i < cuts[1] ? 1 : 2);

  const svg = stage.svg(W, H, 'A column for each letter from A to Z, as high as it is asked for. Two cuts make three parts, and three bars below say how much each server has to do');
  svg.add('path', { d: `M${LEFT} ${BASE}H${X(26)}`, class: 'axis' });
  const g = svg.group(), lines = [0, 1].map(() => svg.add('path', { class: 'e bold' }));
  const halos = [0, 1].map(() => svg.add('circle', { r: 14, class: 'e halo' })), grips = [0, 1].map(() => svg.add('circle', { r: 8, class: 'e grip' }));
  stage.drawn(() => {
    g.clear();
    for (let i = 0; i < 26; i++) {
      const x = X(i) + 1.5, c = COLORS[part(i)];
      if (i === K && mode) {
        // Far higher than the rest: the column is broken, and its number stands on top.
        const all = mode === 2;
        for (const [y, h] of [[60, 50], [116, BASE - 116]]) {
          if (!all) g.add('rect', { x, y, width: STEP - 3, height: h, class: `${c} solid plain` });
          else COLORS.forEach((o, s) => g.add('rect', { x, y: y + h / 3 * s, width: STEP - 3, height: h / 3, class: `${o} solid plain` }));
        }
        g.add('path', { d: `M${x - 2} 115l7 -4l7 4`, class: 'f' });
        // Beside the column, where the line of the first cut doesn't go.
        g.add('text', cuts[0] > K ? { x: x - 4, y: 58, class: 'end strong' } : { x: x + STEP + 1, y: 58, class: 'strong' }, FAMOUS);
      } else g.add('rect', { x, y: BASE - USUAL[i] * TALL, width: STEP - 3, height: USUAL[i] * TALL, rx: 2, class: `${c} solid plain` });
      g.add('text', { x: X(i) + STEP / 2, y: BASE + 16, class: 'middle', style: `stroke:none;font-size:12px${i === K && mode ? ';font-weight:700;fill:var(--text)' : ''}` }, LETTER(i));
    }
    loads().forEach((n, s) => {
      const y = 226 + 26 * s, from = edges()[s], to = edges()[s + 1] - 1;
      g.add('text', { x: LEFT, y: y + 14, class: `${COLORS[s]} strong` }, from === to ? LETTER(from) : `${LETTER(from)} to ${LETTER(to)}`);
      g.add('rect', { x: BAR, y, width: n * ONE, height: 19, rx: 4, class: `${COLORS[s]} area` });
      g.add('text', { x: 346, y: y + 14, class: 'strong end' }, say(n));
    });
    g.add('path', { d: `M${BAR + even() * ONE} 220V302`, class: 'e dashed' });
    cuts.forEach((c, i) => {
      svg.set(lines[i], { d: i ? `M${X(c)} 64V${CUT[1]}` : `M${X(c)} ${CUT[0]}V${BASE + 4}` });
      for (const e of [halos[i], grips[i]]) svg.set(e, { cx: X(c), cy: CUT[i] });
    });
  });
  const set = (i) => (v) => { cuts[i] = i ? limit(Math.round(v), cuts[0] + 1, 25) : limit(Math.round(v), 1, cuts[1] - 1); };
  for (const i of [0, 1]) stage.handle({
    at: () => [X(cuts[i]), CUT[i]], way: 'sideways', to: (x) => set(i)((x - LEFT) / STEP),
    axes: [{ label: i ? 'Second cut' : 'First cut', min: 1, max: 25, step: 1, get: () => cuts[i], set: set(i), say: (v) => `before ${LETTER(v)}` }],
  });
  stage.numbers(() => `the busiest has **${say(most())}** requests a second | [e:even: ${mode ? 'about ' : ''}${say(even(), 0)}]`);
  stage.choice({ label: 'How much K is asked for', options: ['As usual', 'K famous', 'K copied'], get: () => mode, set: (m) => { mode = m; } });
  const go = (m, a, b) => () => { mode = m; cuts = [a, b]; stage.update(); };
  const still = (f) => () => !stage.held && f();
  return {
    checks: { even: still(() => mode === 0 && most() === 100), famous: still(() => mode === 1 && most() === FAMOUS), copies: still(() => mode === 2 && most() < 160) },
    solve: { even: go(0, 8, 15), famous: go(1, 10, 11), copies: go(2, 8, 15) },
    film: {
      even: async (film) => { await film.set(0, 8); await film.set(1, 15); },
      famous: async (film) => { await film.press('K famous', 0.8); await film.set(0, 10); await film.set(1, 11); },
      copies: async (film) => { await film.press('K copied', 0.8); await film.set(1, 15); await film.set(0, 8); },
    },
  };
});
