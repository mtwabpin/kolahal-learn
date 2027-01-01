// One model, and the limit one sets for it. 20 made-up recordings of the night stand in the order of their points: those the model finds most like an owl first.
// A finger pulls the limit through the row. Each owl on the way is a step up, each other sound a step to the right, and the steps are the ROC curve. A square
// under the stairs is a pair of an owl and another sound in the right order, so their number is the area under the curve.
visual('learning-machines-model-threshold', (stage) => {
  const ROWS = ['OO.OOO.OOO..O......O', '.O.OO..O.O.O.OO..OO.'].map((r) => [...r].map((c) => (c === 'O' ? 1 : 0))), N = 20, OWLS = 10, WORTH = 3;
  let way = 0, at = 1; // at: how many of the row are called owls
  const owls = (k = at, w = way) => ROWS[w].slice(0, k).reduce((s, v) => s + v, 0), other = (k = at, w = way) => k - owls(k, w);
  const harm = (k = at, w = way) => WORTH * (OWLS - owls(k, w)) + other(k, w), least = (w = way) => Math.min(...Array.from({ length: N + 1 }, (_, k) => harm(k, w)));
  /** For each other sound, in its order, how many owls stand before it: the heights of the stairs. */
  const heights = (w = way) => ROWS[w].map((v, i) => (v ? null : owls(i, w))).filter((v) => v !== null), pairs = (w = way) => heights(w).reduce((s, v) => s + v, 0);

  const svg = stage.svg(360, 324, 'Twenty recordings in a row with a limit among them, and below it stairs that go up for each owl and right for each other sound');
  const LEFT = 12, EACH = 16.8, ROW = 24, [GX, GY, G] = [112, 88, 20], FOOT = GY + 10 * G;
  const row = svg.group(), cover = svg.add('rect', { y: ROW - 15, height: 30, rx: 8, class: 'e area' });
  const limitLine = svg.add('path', { class: 'e heavy' }), halo = svg.add('circle', { cy: ROW + 30, r: 14, class: 'e halo' }), grip = svg.add('circle', { cy: ROW + 30, r: 8, class: 'e grip' });
  const area = svg.add('path', { class: 'a area plain' });
  for (let i = 0; i <= 10; i++) svg.add('path', { d: `M${GX + i * G} ${GY}v${10 * G}M${GX} ${GY + i * G}h${10 * G}`, class: 'grid' });
  const whole = svg.add('path', { class: 'f dashed bold' }), walked = svg.add('path', { class: 'e heavy' }), spot = svg.add('circle', { r: 6, class: 'e dot' });
  for (const v of [0, 5, 10]) { svg.add('text', { x: GX - 8, y: FOOT - v * G + 5, class: 'end' }, v); if (v) svg.add('text', { x: GX + v * G, y: FOOT + 16, class: 'middle' }, v); }
  svg.add('text', { x: GX - 30, y: GY + 76, class: 'a end' }, 'owls');
  svg.add('text', { x: GX - 30, y: GY + 92, class: 'a end' }, 'found');
  svg.add('text', { x: GX + 100, y: FOOT + 32, class: 'b middle' }, 'false alarms');
  const path = (k) => { let d = `M${GX} ${FOOT}`; for (let i = 0; i < k; i++) d += ROWS[way][i] ? `v${-G}` : `h${G}`; return d; };
  stage.drawn(() => {
    row.clear();
    ROWS[way].forEach((v, i) => {
      const x = LEFT + (i + 0.5) * EACH;
      // An owl's face, or a plain dot for a gust, a car, a dog.
      if (v) { row.add('path', { d: `M${x - 6.5} ${ROW - 9}l3 2.5h7l3 -2.5v12a6.5 6.5 0 0 1 -13 0Z`, class: 'a dot', style: 'stroke-width:1' }); for (const s of [-3, 3]) row.add('circle', { cx: x + s, cy: ROW - 1, r: 1.7, class: 'plain', style: 'fill:var(--card)' }); } else row.add('circle', { cx: x, cy: ROW, r: 4, class: 'b bold' });
    });
    const x = LEFT + at * EACH;
    svg.set(cover, { x: LEFT - 3, width: at ? at * EACH + 3 : 0 });
    svg.show(cover, at > 0);
    svg.set(limitLine, { d: `M${x} ${ROW - 18}V${ROW + 30}` });
    for (const e of [halo, grip]) svg.set(e, { cx: x });
    svg.set(area, { d: heights().map((h, i) => (h ? `M${GX + i * G} ${FOOT}v${-h * G}h${G}v${h * G}Z` : '')).join('') });
    svg.set(whole, { d: path(N) });
    svg.set(walked, { d: path(at) });
    svg.set(spot, { cx: GX + other() * G, cy: FOOT - owls() * G });
  });
  stage.numbers(() => `Found: [a:${owls()} of 10 owls] | false alarms: [b:${other()}] | harm: 3 · [a:${OWLS - owls()} missed] + [b:${other()}] = ${harm()} | squares under the stairs: ${pairs()} of 100`);
  const put = (v) => { at = limit(Math.round(v), 0, N); };
  stage.handle({ at: () => [LEFT + at * EACH, ROW + 30], way: 'sideways', to: (x) => put((x - LEFT) / EACH), axes: [{ label: 'How many are called owls', min: 0, max: N, step: 1, get: () => at, set: put }] });
  stage.choice({ label: 'Who gives the points', options: ['This model', 'One that guesses'], get: () => way, set: (v) => { way = v; } });
  const set = (w, k) => () => { way = w; put(k); stage.update(); }, still = (test) => () => !stage.held && test();
  const first = (test) => Array.from({ length: N + 1 }, (_, k) => k).find(test);
  return {
    checks: { seven: still(() => !way && owls() === 7), cheap: still(() => !way && harm() === least()), guess: still(() => way === 1 && at === N) },
    solve: { seven: set(0, first((k) => owls(k, 0) === 7)), cheap: set(0, first((k) => harm(k, 0) === least(0))), guess: set(1, N) },
  };
});
