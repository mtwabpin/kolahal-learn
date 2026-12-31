// Why arcsin has a limit: two cuts take a piece out of the wave, and the bar beside it says how often each height comes up in it.
// Only a piece with every height once can be read backwards.
visual('math-ident-cut-the-wave', (stage) => {
  const W = 360, H = 290, LEFT = 14, WIDE = 282, FROM = -180, TO = 360, MID = 140, TALL = 88, BAR = 318, STEP = 15, ASK = 0.5;
  const GRIPS = [22, 258];
  let cuts = [0, 180], wave = 0;
  const f = (deg) => round((wave ? Math.cos : Math.sin)(deg * Math.PI / 180), 12);
  const X = (deg) => LEFT + (deg - FROM) / (TO - FROM) * WIDE, Y = (v) => MID - v * TALL;
  /** The heights in parts, from the lowest up, and how often each comes up between the cuts: [[from, to, times], …]. */
  function heights() {
    const turns = [cuts[0], ...Array.from({ length: 7 }, (_, k) => FROM + 90 * k).filter((v) => v > cuts[0] && v < cuts[1]), cuts[1]];
    const runs = turns.slice(1).map((v, i) => [f(turns[i]), f(v)].sort((p, q) => p - q));
    const ends = [...new Set([-1, 1, ...runs.flat()])].sort((p, q) => p - q), parts = [];
    ends.slice(1).forEach((to, i) => {
      const m = (ends[i] + to) / 2, times = runs.filter(([p, q]) => p < m && m < q).length, last = parts.at(-1);
      if (last && last[2] === times) last[1] = to; else parts.push([ends[i], to, times]);
    });
    return parts;
  }
  const good = () => { const all = heights(); return all.length === 1 && all[0][2] === 1; };
  /** The angles in the piece at which the height is 0.5. */
  const found = () => (wave ? [-60, 60, 300] : [30, 150]).filter((v) => v >= cuts[0] && v <= cuts[1]);

  const svg = stage.svg(W, H, 'A wave with two cuts, and a bar that says how often each height comes up between them');
  const line = (from, to) => { let d = ''; for (let v = from; v <= to; v += 5) d += `${d ? 'L' : 'M'}${round(X(v), 1)} ${round(Y(f(v)), 1)}`; return d; };
  const band = svg.add('rect', { y: 40, height: 200, class: 'e area plain', style: 'fill-opacity:.14' });
  svg.add('line', { x1: LEFT, x2: LEFT + WIDE, y1: MID, y2: MID, class: 'axis' });
  for (const v of [-1, 1]) svg.add('line', { x1: LEFT, x2: BAR + 24, y1: Y(v), y2: Y(v), class: 'grid' });
  const rest = svg.add('path', { class: 'f' }), piece = svg.add('path', { class: 'e heavy' });
  svg.add('line', { x1: LEFT, x2: BAR, y1: Y(ASK), y2: Y(ASK), class: 'b dashed' });
  const texts = svg.group(), dots = svg.group(), bar = svg.group();
  const pulls = GRIPS.map((y) => [svg.add('line', { y1: 40, y2: 240, class: 'e bold' }), svg.add('line', { y1: y, y2: y < MID ? 40 : 240, class: 'e bold' }), svg.add('circle', { cy: y, r: 14, class: 'e halo' }), svg.add('circle', { cy: y, r: 8, class: 'e grip' })]);
  const names = GRIPS.map((y) => svg.add('text', { y: y + 5, class: 'e strong' }));
  svg.add('text', { x: BAR + 12, y: 30, class: 'middle' }, 'how often');

  function draw() {
    svg.set(band, { x: X(cuts[0]), width: X(cuts[1]) - X(cuts[0]) });
    svg.set(rest, { d: line(FROM, TO) });
    svg.set(piece, { d: line(...cuts) });
    texts.clear();
    for (const v of [-90, 90, 180, 270]) {
      texts.add('line', { x1: X(v), x2: X(v), y1: MID - 4, y2: MID + 4, class: 'axis' });
      // A cut has its number at its point.
      if (cuts.every((c) => Math.abs(c - v) > 15)) texts.add('text', { x: X(v), y: MID + (f(v) < -0.5 || (f(v) === 0 && f(v - 10) < 0) ? -10 : 19), class: 'middle' }, `${say(v)}°`);
    }
    dots.clear();
    for (const v of found()) dots.add('circle', { cx: X(v), cy: Y(ASK), r: 6, class: 'b dot' });
    cuts.forEach((v, i) => {
      for (const e of pulls[i].slice(0, 2)) svg.set(e, { x1: X(v), x2: X(v) });
      for (const e of pulls[i].slice(2)) svg.set(e, { cx: X(v) });
      const right = X(v) < 230;
      svg.set(names[i], { x: X(v) + (right ? 20 : -20), class: `e strong ${right ? '' : 'end'}` }, `${say(v)}°`);
    });
    bar.clear();
    for (const [from, to, times] of heights()) {
      const c = times === 1 ? 'd' : times ? 'c' : 'f', tall = Y(from) - Y(to);
      bar.add('rect', { x: BAR, y: Y(to), width: 24, height: tall, class: `${c} area`, style: times ? 'fill-opacity:.4' : 'fill-opacity:.08' });
      if (tall > 17) bar.add('text', { x: BAR + 12, y: (Y(from) + Y(to)) / 2 + 5, class: `${c} strong middle` }, `${times}×`);
    }
  }
  stage.drawn(draw);
  stage.numbers(() => {
    const list = found(), name = wave ? 'cos' : 'sin';
    return `${good() ? '[d:Every height once]' : 'Not every height once'} | [b:${name} x = ${ASK}] at ${list.length ? list.map((v) => `${say(v)}°`).join(' and ') : 'no angle here'}`;
  });
  for (const i of [0, 1]) {
    const set = (v) => { cuts[i] = limit(snap(v, STEP), i ? cuts[0] + STEP : FROM, i ? TO : cuts[1] - STEP); };
    stage.handle({ at: () => [X(cuts[i]), GRIPS[i]], way: 'sideways', to: (x) => set(FROM + (x - LEFT) / WIDE * (TO - FROM)), axes: [{ label: i ? 'Right cut' : 'Left cut', min: FROM, max: TO, step: STEP, get: () => cuts[i], set, say: (v) => `${say(v)}°` }] });
  }
  stage.choice({ label: 'Wave', options: ['sine', 'cosine'], get: () => wave, set: (v) => { wave = v; } });
  const is2 = (w, a, b) => () => wave === w && cuts[0] === a && cuts[1] === b;
  const go = (w, a, b) => () => { [wave, cuts] = [w, [a, b]]; stage.update(); };
  return {
    checks: { once: is2(0, -90, 90), other: is2(0, 90, 270), cosine: is2(1, 0, 180) },
    solve: { once: go(0, -90, 90), other: go(0, 90, 270), cosine: go(1, 0, 180) },
  };
});
