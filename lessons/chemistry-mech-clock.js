// The iodine clock. Iodine is made all the time and used up by a small reserve; when that is gone, the flask turns dark. A finger sets how much iodide and how
// much reserve there is, and each run gives a point.
visual('chemistry-mech-clock', (stage) => {
  // Chosen amounts: with 1 part of iodide one reserve lasts 40 s. The speed is proportional to the iodide, and nothing but the reserve runs low.
  const LASTS = 40, FAST = 12;
  let iodide = 1, reserve = 1, time = 0, running = false, runs = [];
  const speed = (i = iodide) => i / LASTS, ends = () => reserve / speed(), left = () => Math.max(0, reserve - speed() * time), dark = () => time >= ends() - 1e-9;
  const W = 360, H = 316, BOTTOM = 176, UNIT = 42;
  const svg = stage.svg(W, H, 'A flask with two columns that say what is in it, a clock, and the speed measured for each amount of iodide');
  const column = (x, c, name) => {
    svg.add('rect', { x: x - 16, y: BOTTOM - 3 * UNIT, width: 32, height: 3 * UNIT, rx: 4, class: 'f', style: 'fill:none' });
    for (const k of [1, 2]) svg.add('line', { x1: x - 16, x2: x - 8, y1: BOTTOM - k * UNIT, y2: BOTTOM - k * UNIT, class: 'f' });
    svg.add('text', { x, y: BOTTOM + 18, class: `${c} middle strong` }, name);
    return { fill: svg.add('rect', { x: x - 16, width: 32, rx: 4, class: `${c} area plain` }), line: svg.add('line', { x1: x - 16, x2: x + 16, class: `${c} bold` }), halo: svg.add('circle', { cx: x, r: 15, class: `${c} halo` }), grip: svg.add('circle', { cx: x, r: 8, class: `${c} grip` }), x };
  };
  const one = column(44, 'a', 'iodide'), two = column(124, 'd', 'reserve');
  const glass = svg.add('path', { d: 'M214 74V98L180 158Q174 172 190 172H284Q300 172 294 158L260 98V74Z', class: 'f bold' });
  svg.add('line', { x1: 207, x2: 267, y1: 74, y2: 74, class: 'f heavy' });
  const clock = svg.add('text', { x: 237, y: 40, class: 'middle strong', style: 'font-size:26px' }), state = svg.add('text', { x: 237, y: 194, class: 'middle' });
  const made = Array.from({ length: 12 }, () => svg.add('circle', { r: 4, class: 'b solid plain' }));
  // Speed against iodide.
  const BOX = [60, 216, 340, 286], X = (v) => BOX[0] + v / 3.2 * (BOX[2] - BOX[0]), Y = (v) => BOX[3] - v / 0.085 * (BOX[3] - BOX[1]);
  svg.add('path', { d: `M${BOX[0]} ${BOX[1]}V${BOX[3]}H${BOX[2]}`, class: 'axis', style: 'fill:none' });
  for (const v of [1, 2, 3]) { svg.add('line', { x1: X(v), x2: X(v), y1: BOX[1] + 14, y2: BOX[3], class: 'grid' }); svg.add('text', { x: X(v), y: BOX[3] + 17, class: 'middle' }, v); }
  svg.add('text', { x: BOX[0] + 7, y: BOX[1] + 7 }, 'speed = reserve ÷ time'); svg.add('text', { x: 52, y: BOX[3] + 17, class: 'end' }, 'iodide');
  const points = svg.group();
  function draw() {
    for (const [c, v, top] of [[one, iodide, iodide], [two, left(), reserve]]) {
      svg.set(c.fill, { y: BOTTOM - v * UNIT, height: v * UNIT });
      svg.set(c.line, { y1: BOTTOM - top * UNIT, y2: BOTTOM - top * UNIT });
      for (const s of [c.halo, c.grip]) svg.set(s, { cy: BOTTOM - top * UNIT });
    }
    const done = time > 0 && dark();
    // The real color of iodine with starch, in every theme.
    svg.set(glass, { style: done ? 'fill:#22338f' : 'fill:var(--muted);fill-opacity:.12' });
    svg.set(clock, {}, `${say(time, 0)} s`);
    svg.set(state, {}, done ? 'dark: reserve used up' : time > 0 ? 'iodine is used up at once' : 'clear');
    // Bits of iodine that come up and go to the reserve: as many at a time as the speed says.
    made.forEach((m, i) => {
      const on = running && i < iodide * 4, t = (time / 6 + i * 0.37) % 1;
      svg.show(m, on);
      if (on) svg.set(m, { cx: 200 + (i * 29) % 76, cy: 164 - t * 40, 'fill-opacity': 1 - t });
    });
    points.clear();
    runs.forEach((r, i) => points.add('circle', { cx: X(r.iodide), cy: Y(r.reserve / r.time), r: i === runs.length - 1 ? 7 : 5, class: `b ${i === runs.length - 1 ? 'dot' : 'solid'}` }));
  }
  function finish() { time = ends(); running = false; runs.push({ iodide, reserve, time }); runs = runs.slice(-12); }
  const motion = stage.motion((s) => {
    time += s * FAST;
    if (dark()) { finish(); motion.rest(); stage.update(); } else draw();
  }, { go: false, held: false });
  stage.drawn(draw);
  const last = () => runs.at(-1);
  stage.numbers(() => (last() ? `last run: dark after **${say(last().time, 0)} s** | speed [b:${say(last().reserve / last().time, 3)}] each second` : 'no run yet'));
  const change = (v) => { time = 0; running = false; motion.rest(); return limit(snap(v, 0.5), 0.5, 3); };
  const setOne = (v) => { if (limit(snap(v, 0.5), 0.5, 3) !== iodide) iodide = change(v); }, setTwo = (v) => { if (limit(snap(v, 0.5), 0.5, 3) !== reserve) reserve = change(v); };
  const words = (v) => `${say(v, 1)} ${v === 1 ? 'part' : 'parts'}`;
  stage.handle({ at: () => [one.x, BOTTOM - iodide * UNIT], way: 'upright', to: (x, y) => setOne((BOTTOM - y) / UNIT), axes: [{ label: 'Iodide', min: 0.5, max: 3, step: 0.5, get: () => iodide, set: setOne, say: words }] });
  stage.handle({ at: () => [two.x, BOTTOM - reserve * UNIT], way: 'upright', to: (x, y) => setTwo((BOTTOM - y) / UNIT), axes: [{ label: 'Reserve', min: 0.5, max: 3, step: 0.5, get: () => reserve, set: setTwo, say: words }] });
  const mix = () => { time = 0; if (stage.calm) finish(); else { running = true; motion.go(); } };
  stage.buttons([['Mix', mix]]);
  const was = (i, r) => () => !running && last()?.iodide === i && last().reserve === r;
  const go = (i, r) => () => { iodide = i; reserve = r; finish(); motion.rest(); stage.update(); };
  const play = (i, r) => async (film) => { if (iodide !== i) await film.set(0, i); if (reserve !== r) await film.set(1, r); await film.press('Mix', ends() / FAST + 0.5); };
  return {
    checks: { first: () => !running && runs.length > 0, half: was(2, 1), slow: was(1, 2) },
    solve: { first: go(1, 1), half: go(2, 1), slow: go(1, 2) },
    film: { first: play(1, 1), half: play(2, 1), slow: play(1, 2) },
  };
});
