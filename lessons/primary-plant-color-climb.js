// A white flower whose stem is cut in two from below. A finger puts each half into a glass, lets hours pass, and the color climbs.
// Each half of the stem feeds its own half of the flower: its tubes don't mix.
visual('primary-plant-color-climb', (stage) => {
  const MID = 180, HEAD = 62, SPLIT = 150, RIM = 234, FOOT = 284, GLASSES = [62, 180, 298], HALF = 52;
  const KIND = [['c', 'bad', 'red'], ['f', 'muted', 'clear'], ['a', 'info', 'blue']];
  const fill = (color, part) => `fill:color-mix(in srgb, var(--${color}) ${part}%, var(--card))`;
  const WHITE = 'color-mix(in srgb, var(--text) 8%, #fffdf8)'; // white in the dark theme too
  const side = [-1, 1], home = (k, g) => GLASSES[g] + side[k] * 26;
  let glass = [0, 0], pull = [null, null], hours = 0;
  const DAY = 24;
  /** How far up the water is, from 0 at the cut to 1 at the petals, and how much color the petals have then. */
  const climbed = () => Math.min(1, hours / 8), tint = () => limit((hours - 7) / 15, 0, 1);

  const svg = stage.svg(360, 318, 'A white flower with its stem cut in two, over three glasses with red, clear and blue water');
  // The stem is behind the flower.
  const stems = [0, 1].map(() => svg.add('path', { class: 'd', style: 'stroke-width:11;stroke:color-mix(in srgb, var(--good) 45%, var(--card))' }));
  const tubes = [0, 1].map(() => svg.add('path', { pathLength: 100, style: 'stroke-width:4' }));
  const petals = Array.from({ length: 12 }, (_, i) => {
    const a = (i + 0.5) * 30, k = a < 180 ? 1 : 0;
    return { k, e: svg.add('path', { d: 'M0 -9C14 -22 15 -48 0 -54C-15 -48 -14 -22 0 -9Z', style: `fill:${WHITE};stroke:var(--text)`, transform: `translate(${MID} ${HEAD}) rotate(${a})` }),
      vein: svg.add('path', { d: 'M0 -14V-44M0 -26L5 -38M0 -26L-5 -38', transform: `translate(${MID} ${HEAD}) rotate(${a})` }) };
  });
  svg.add('circle', { cx: MID, cy: HEAD, r: 11, class: 'b', style: fill('warn', 60) });
  GLASSES.forEach((x, g) => svg.add('rect', { x: x - HALF + 3, y: RIM + 18, width: 2 * HALF - 6, height: FOOT - RIM - 20, class: `${KIND[g][0]} plain`, style: g === 1 ? 'fill:var(--tile)' : `${fill(KIND[g][1], 60)};fill-opacity:.55` }));
  GLASSES.forEach((x, g) => {
    svg.add('path', { d: `M${x - HALF} ${RIM}V${FOOT}H${x + HALF}V${RIM}`, style: 'stroke:var(--text);stroke-width:3' });
    svg.add('text', { x, y: FOOT + 22, class: `${g === 1 ? '' : KIND[g][0]} strong middle` }, KIND[g][2]);
  });
  const grips = [0, 1].map(() => [svg.add('circle', { r: 15, class: 'e halo' }), svg.add('circle', { r: 9, class: 'e grip' })]);

  const end = (k) => pull[k] ?? [home(k, glass[k]), RIM + 34];
  const grip = (k) => [end(k)[0], end(k)[1] - 56];
  function draw() {
    for (const k of [0, 1]) {
      const [x, y] = end(k), from = MID + side[k] * 6, d = `M${x} ${y}L${x} ${y - 46}C${x} ${y - 82} ${from} ${SPLIT + 30} ${from} ${SPLIT}V${HEAD + 12}`, [c, , name] = KIND[glass[k]];
      svg.set(stems[k], { d });
      // Clear water climbs too, and one doesn't see it.
      svg.show(tubes[k], hours > 0 && name !== 'clear');
      svg.set(tubes[k], { d, class: c, style: `stroke-width:4.5;stroke-dasharray:${climbed() * 100} 200` });
      for (const e of grips[k]) svg.set(e, { cx: grip(k)[0], cy: grip(k)[1] });
    }
    for (const p of petals) {
      const [c, color, name] = KIND[glass[p.k]], t = name === 'clear' ? 0 : tint();
      svg.set(p.e, { style: `fill:color-mix(in srgb, var(--${color}) ${70 * t}%, ${WHITE});stroke:color-mix(in srgb, var(--text) 55%, var(--card))` });
      svg.set(p.vein, { class: c, style: t > 0 ? `stroke-opacity:${Math.min(1, t * 2)};stroke-width:2;stroke:color-mix(in srgb, var(--c) 75%, #15152b)` : 'stroke:var(--muted);stroke-opacity:.35' });
    }
  }
  /** A new white flower begins whenever a stem is put into another glass. */
  function place(k, g) { if (g !== glass[k]) { glass[k] = g; hours = 0; } }
  const nearest = (x) => GLASSES.reduce((b, v, i) => (Math.abs(v - x) < Math.abs(GLASSES[b] - x) ? i : b), 0);
  stage.again.push(() => {
    if (stage.held) return;
    let some = false;
    pull.forEach((p, k) => { if (p) { place(k, nearest(p[0] - side[k] * 26)); pull[k] = null; some = true; } });
    if (some) draw();
  });
  stage.drawn(draw);
  const words = (k) => { const n = KIND[glass[k]][2]; return n === 'clear' || tint() < 0.15 ? 'white' : n; };
  stage.numbers(() => `Left side: **${words(0)}** | Right side: **${words(1)}**`);
  for (const k of [0, 1]) {
    stage.handle({
      at: () => grip(k), to: (x, y) => { pull[k] = [limit(x, 30, 330), limit(y + 56, 232, RIM + 34)]; hours = 0; },
      axes: [{ label: `The ${k ? 'right' : 'left'} half of the stem: which glass`, min: 0, max: 2, step: 1, get: () => glass[k], set: (v) => place(k, Math.round(v)), say: (v) => KIND[Math.round(v)][2] }],
    });
  }
  stage.slider({ label: 'Hours', min: 0, max: DAY, get: () => hours, set: (v) => { hours = v; } });
  const set = (a, b, h) => () => { glass = [a, b]; hours = h; stage.update(); };
  const late = () => hours >= 18 && !pull[0] && !pull[1];
  return {
    checks: { red: () => glass[0] === glass[1] && glass[0] !== 1 && late(), two: () => Math.abs(glass[0] - glass[1]) === 2 && late(), half: () => (glass[0] === 1) !== (glass[1] === 1) && late() },
    solve: { red: set(0, 0, DAY), two: set(0, 2, DAY), half: set(1, 2, DAY) },
  };
});
