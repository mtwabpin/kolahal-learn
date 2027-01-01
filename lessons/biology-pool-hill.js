// Why a harmful version stays: three grips say how many beetles live that have two A, one of each, or two a. They bend a curve: how many live in all, for
// each share of a. The population climbs this curve, a step in each generation, and rests where it is highest. That can be in the middle.
visual('biology-pool-hill', (stage) => {
  const AT = [44, 180, 316], FLOOR = 232, UP = 196, Y = (v) => FLOOR - v * UP, X = (q) => AT[0] + q * (AT[2] - AT[0]);
  let live = [0.9, 0.8, 0.3], q = 0.5, trail = [], seen = new Set();
  const mean = (x, [two, one, none] = live) => (1 - x) ** 2 * two + 2 * x * (1 - x) * one + x * x * none;
  /** One generation: each kind of beetle has as many young as live of it. */
  const next = (x) => (x * x * live[2] + x * (1 - x) * live[1]) / mean(x);
  const rest = () => { const d = 2 * live[1] - live[0] - live[2]; return d ? (live[1] - live[0]) / d : NaN; };
  function pass(n) {
    for (let i = 0; i < n; i++) { trail.push(q); q = next(q); }
    trail = trail.slice(-200);
    if (q < 0.01) seen.add('left');
    if (q > 0.99) seen.add('right');
  }
  const put = (v) => { q = limit(round(v, 3), 0.02, 0.98); trail = []; };
  const setLive = (i, v) => { const n = snap(limit(v, 0.3, 1), 0.05); if (n !== live[i]) { live = live.map((w, k) => (k === i ? n : w)); seen = new Set(); trail = []; q = limit(q, 0.02, 0.98); } };

  const svg = stage.svg(360, 306, 'How many beetles live of three kinds, a curve between them, and the population on the curve');
  for (let v = 0; v <= 1; v += 0.25) { svg.add('line', { x1: 34, x2: 326, y1: Y(v), y2: Y(v), class: v ? 'grid' : 'axis' }); if (v === 0.5 || v === 1) svg.add('text', { x: 28, y: Y(v) + 4, class: 'end' }, v * 100); }
  ['AA', 'Aa', 'aa'].forEach((n, i) => svg.add('text', { x: AT[i], y: 16, class: `${'abc'[i]} strong middle` }, n));
  const beams = AT.map((x, i) => svg.add('line', { x1: x, x2: x, y1: FLOOR, class: `${'abc'[i]} heavy`, style: 'stroke-opacity:.3' }));
  const frame = svg.add('path', { class: 'f dashed' }), fill = svg.add('path', { class: 'd area plain' }), hill = svg.add('path', { class: 'd heavy' });
  const steps = svg.add('path', { class: 'e', style: 'stroke-width:5' }), plumb = svg.add('line', { class: 'e dashed' });
  const ball = svg.add('circle', { r: 7, class: 'e dot' });
  const grips = AT.map((x, i) => [svg.add('circle', { cx: x, r: 14, class: `${'abc'[i]} halo` }), svg.add('circle', { cx: x, r: 8, class: `${'abc'[i]} grip` })]);
  const LINE = 272;
  svg.add('line', { x1: X(0), x2: X(1), y1: LINE, y2: LINE, class: 'axis', style: 'stroke-width:4;stroke-opacity:.35' });
  const ph = svg.add('circle', { cy: LINE, r: 14, class: 'e halo' }), pg = svg.add('circle', { cy: LINE, r: 8, class: 'e grip' });
  svg.add('text', { x: 8, y: 302 }, 'only A');
  svg.add('text', { x: 352, y: 302, class: 'end' }, 'only a');
  const share = svg.add('text', { x: 180, y: 302, class: 'e strong middle' });
  function draw() {
    const p = live.map((v, i) => [AT[i], Y(v)]), curve = `M${p[0].join(' ')}Q${p[1].map((v) => round(v, 1)).join(' ')} ${p[2].join(' ')}`;
    svg.set(frame, { d: `M${p.map((v) => v.join(' ')).join('L')}` });
    // The heights of the three are exactly the points that bend such a curve.
    svg.set(hill, { d: curve });
    svg.set(fill, { d: `${curve}V${FLOOR}H${AT[0]}Z` });
    beams.forEach((b, i) => svg.set(b, { y2: p[i][1] }));
    grips.forEach((g, i) => g.forEach((c) => svg.set(c, { cy: p[i][1] })));
    svg.set(steps, { d: trail.map((x) => `M${round(X(x), 1)} ${round(Y(mean(x)), 1)}h0`).join('') });
    svg.set(ball, { cx: X(q), cy: Y(mean(q)) });
    svg.set(plumb, { x1: X(q), x2: X(q), y1: Y(mean(q)), y2: LINE });
    for (const c of [ph, pg]) svg.set(c, { cx: X(q) });
    svg.set(share, {}, `${q > 0 && q < 0.001 ? 'below 0.1' : round(q * 100, 1)}% of the copies are a`);
  }
  stage.drawn(draw);
  stage.numbers(() => `Of 100 live: [a:AA ${round(live[0] * 100, 0)}] | [b:Aa ${round(live[1] * 100, 0)}] | [c:aa ${round(live[2] * 100, 0)}] | [d:all ${round(mean(q) * 100, 1)}]`);
  ['two A', 'one of each', 'two a'].forEach((n, i) => stage.handle({ at: () => [AT[i], Y(live[i])], to: (_, y) => setLive(i, (FLOOR - y) / UP), way: 'upright', axes: [{ label: `Of 100 beetles with ${n}, how many live`, min: 0.3, max: 1, step: 0.05, get: () => live[i], set: (v) => setLive(i, v), say: (v) => `${round(v * 100, 0)}` }] }));
  stage.handle({ at: () => [X(q), LINE], to: (x) => put((x - AT[0]) / (AT[2] - AT[0])), way: 'sideways', axes: [{ label: 'Share of version a', min: 0.02, max: 0.98, step: 0.01, get: () => q, set: put, say: (v) => `${round(v * 100, 0)}%` }] });
  stage.buttons([['1 generation', () => pass(1)], ['20 generations', () => pass(20)]]);
  const go = (w, from, n) => { live = w; trail = []; seen = new Set(); put(from); pass(n); };
  const both = () => live[1] < live[0] && live[1] < live[2] && seen.size === 2;
  return {
    numbers: () => { const out = []; for (const [w, a, n] of [[[0.8, 1, 0.3], 0.5, 40], [[0.9, 1, 0.3], 0.02, 60], [[1, 1, 0.3], 0.5, 20], [[1, 1, 0.3], 0.5, 40], [[1, 1, 0.3], 0.5, 60], [[1, 0.6, 1], 0.48, 20], [[0.9, 0.5, 0.8], 0.6, 40]]) { go(w, a, n); out.push([w, a, n, round(q, 4), round(rest(), 4)]); } return out; },
    checks: {
      stay: () => !stage.held && trail.length >= 10 && live[1] > live[0] && live[1] > live[2] && live[2] <= live[0] - 0.2 && Math.abs(q - rest()) < 0.01,
      valley: () => !stage.held && both(),
      hidden: () => !stage.held && live[1] === live[0] && live[2] <= live[0] - 0.4 && trail.length >= 40 && trail[0] >= 0.3 && q < 0.06,
    },
    solve: {
      stay: () => { go([0.9, 1, 0.3], 0.5, 40); stage.update(); },
      valley: () => { go([0.9, 0.4, 0.8], 0.3, 20); put(0.7); pass(20); stage.update(); },
      hidden: () => { go([1, 1, 0.3], 0.5, 40); stage.update(); },
    },
    film: {
      stay: async (film) => { await film.set(1, 1); await film.press('20 generations', 0); await film.press('20 generations', 0.2); },
      valley: async (film) => { await film.set(2, 0.8); await film.set(1, 0.4); await film.set(3, 0.25); await film.press('20 generations', 0.5); await film.set(3, 0.9); await film.press('20 generations', 0.6); },
      hidden: async (film) => { await film.set(2, 0.3); await film.set(0, 1); await film.set(1, 1); await film.set(3, 0.5); await film.press('20 generations', 0); await film.press('20 generations', 0.2); },
    },
  };
});
