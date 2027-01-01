// Three discs with a piece cut out of each. Turned so that the cuts look at each other, they make a triangle with edges that nobody has drawn. A finger turns them, makes them smaller, and fills the cuts.
visual('people-eye-triangle', (stage) => {
  const SIDE = 176, C = [[180, 88], [180 - SIDE / 2, 88 + SIDE * 0.866], [180 + SIDE / 2, 88 + SIDE * 0.866]], AIM = [90, -30, 210], ORBIT = 68;
  let turn = 110, r = 46, whole = false; // how far the cuts are turned away, the radius of the discs, and whether the cuts are filled
  const svg = stage.svg(360, 292, 'Three dark discs at the corners of a triangle, each with a piece cut out');
  const discs = C.map(() => svg.add('path', { class: 'plain', style: 'fill:var(--text)' })), pieces = C.map(() => svg.add('circle', { cx: C[0][0], cy: C[0][1], class: 'plain', style: 'fill:var(--text)' }));
  const orbit = svg.add('circle', { cx: C[0][0], cy: C[0][1], r: ORBIT, class: 'f dashed', style: 'stroke-opacity:.35' });
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const on = ([x, y], deg, far) => [x + far * Math.cos(deg * TAU / 360), y + far * Math.sin(deg * TAU / 360)], p = (q) => q.map((v) => round(v, 2)).join(' ');
  const hold = () => on(C[0], turn - 90, ORBIT); // at the top of the upper disc when its cut looks straight down
  const wedge = (c, mid, far) => `M${p(c)}L${p(on(c, mid + 30, far))}A${far} ${far} 0 1 1 ${p(on(c, mid - 30, far))}Z`;
  stage.drawn(() => {
    C.forEach((c, i) => {
      svg.set(discs[i], { d: wedge(c, AIM[i] + turn, r) });
      svg.set(pieces[i], { cx: c[0], cy: c[1], r }); // a whole disc, of one color and without a seam
      svg.show(pieces[i], whole);
    });
    svg.show(orbit, turn !== 0);
    const [x, y] = hold();
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
  });
  const set = (v) => { v = ((v + 180) % 360 + 360) % 360 - 180; turn = Math.abs(v) <= 5 ? 0 : limit(Math.round(v), -150, 150); };
  stage.numbers(() => `Shown of each edge: **${turn === 0 && !whole ? say(200 * r / SIDE, 0) : 0}%**`);
  stage.handle({ at: hold, to: (x, y) => set(Math.atan2(y - C[0][1], x - C[0][0]) * 360 / TAU + 90), axes: [{ label: 'How far the cuts are turned away from each other', min: -150, max: 150, step: 5, get: () => turn, set, say: (v) => `${say(v)}°` }] });
  stage.slider({ label: 'Size of the discs', color: 'a', min: 10, max: 50, step: 2, get: () => r, set: (v) => { r = v; }, say: (v) => (v >= 40 ? 'large' : v >= 20 ? 'middle' : 'small') });
  stage.buttons([[() => (whole ? 'Take the pieces out again' : 'Put the cut pieces back'), () => { whole = !whole; }]]);
  const go = (...to) => () => { [turn, r, whole] = to; stage.update(); };
  return {
    checks: { seen: () => !stage.held && turn === 0 && r >= 36 && !whole, faint: () => turn === 0 && r <= 14 && !whole && !stage.held, gone: () => turn === 0 && whole && r >= 36 && !stage.held },
    solve: { seen: go(0, 46, false), faint: go(0, 12, false), gone: go(0, 46, true) },
  };
});
