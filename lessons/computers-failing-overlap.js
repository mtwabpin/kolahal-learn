// Two servers that are down for ten hours each, somewhere in a hundred. A finger moves the two gaps, and two strips below say when a service stops that needs both, and one for which one is enough.
visual('computers-failing-overlap', (stage) => {
  const HOURS = 100, GAP = 10, W = 360, H = 296, LEFT = 14, WIDE = 332, X = (h) => LEFT + h / HOURS * WIDE, ROW = [30, 94], OUT = [180, 240], HIGH = 24, INK = 'stroke:none;fill:var(--text)';
  let at = [30, 36], mode = 0, from = 30; // where each gap begins, whether both hang on one cable, and where the gap was when that began
  const common = () => Math.max(0, GAP - Math.abs(at[0] - at[1]));
  const down = () => [2 * GAP - common(), common()]; // of what needs both, and of what needs one
  /** The pieces of time in which both are needed and not both are there, and in which none is there. */
  const pieces = () => {
    const [a, b] = [Math.min(...at), Math.max(...at)], c = common();
    return [c ? [[a, b + GAP]] : [[a, a + GAP], [b, b + GAP]], c ? [[b, a + GAP]] : []];
  };
  const svg = stage.svg(W, H, 'Two strips of time with a gap in each, and below the strips of a service that needs both and of one that needs only one');
  const g = svg.group(), halo = [0, 1].map(() => svg.add('circle', { r: 14, class: 'e halo' })), grip = [0, 1].map(() => svg.add('circle', { r: 8, class: 'e grip' }));
  const strip = (y, holes, name, right, color) => {
    let x = 0;
    for (const [a, b] of [...holes, [HOURS, HOURS]]) {
      if (a > x) g.add('rect', { x: X(x), y, width: (a - x) / HOURS * WIDE, height: HIGH, rx: 4, class: `${color} area` });
      if (b > a) g.add('rect', { x: X(a), y: y + 1, width: (b - a) / HOURS * WIDE, height: HIGH - 2, rx: 3, class: color === 'd' ? 'c solid plain' : 'c dashed' });
      x = b;
    }
    g.add('text', { x: LEFT, y: y - 8, class: 'strong' }, name);
    g.add('text', { x: LEFT + WIDE, y: y - 8, class: `end strong ${color === 'd' && holes.length ? 'c' : color}` }, right);
  };
  stage.drawn(() => {
    g.clear();
    // Where each gap begins and ends, down to the last strip. Left out where the names of the strips stand.
    const [both, one] = pieces(), [nb, no] = down();
    at.forEach((h, i) => { for (const x of [X(h), X(h + GAP)]) g.add('path', { d: [ROW[i], ...[...ROW, ...OUT].filter((y) => y > ROW[i])].map((y, k, all) => `M${x} ${y + (k ? 0 : HIGH)}V${y + HIGH}${k + 1 < all.length ? `V${all[k + 1] - 22}` : ''}`).join(''), class: 'c dashed', style: 'stroke-opacity:.45' }); });
    strip(ROW[0], [[at[0], at[0] + GAP]], 'Server 1', `down ${GAP} h`, 'a');
    strip(ROW[1], [[at[1], at[1] + GAP]], 'Server 2', `down ${GAP} h`, 'a');
    strip(OUT[0], both, 'Both must run', `down ${nb} h`, 'd');
    strip(OUT[1], one, 'One is enough', no ? `down ${no} h` : 'never down', 'd');
    g.add('text', { x: LEFT, y: H - 6 }, '0 h');
    g.add('text', { x: LEFT + WIDE, y: H - 6, class: 'end' }, '100 h');
    if (mode) g.add('path', { d: `M${X(at[0] + GAP / 2)} ${ROW[0] + 26}V${ROW[1] - 4}`, class: 'e heavy' });
    at.forEach((h, i) => { for (const e of [halo[i], grip[i]]) svg.set(e, { cx: X(h + GAP / 2), cy: ROW[i] + HIGH / 2 }); });
  });
  const set = (i) => (h) => { h = limit(Math.round(h), 2, HOURS - GAP - 2); at[i] = h; if (mode) at = [h, h]; };
  for (const i of [0, 1]) stage.handle({
    at: () => [X(at[i] + GAP / 2), ROW[i] + HIGH / 2], way: 'sideways',
    // Near the other gap a finger gets exactly under it. With the keys each hour is a step.
    to: (x) => { const h = (x - LEFT) / WIDE * HOURS - GAP / 2, other = at[1 - i]; set(i)(!mode && Math.abs(h - other) < 1.6 ? other : h); },
    axes: [{ label: `Server ${i + 1} is down from hour`, min: 2, max: HOURS - GAP - 2, step: 1, get: () => at[i], set: set(i) }],
  });
  stage.numbers(() => { const [b, o] = down(); return `both must run: **${100 - b}%** | one is enough: **${100 - o}%**`; });
  const tie = (m) => { mode = m; if (m) { at = [at[0], at[0]]; [from] = at; } };
  stage.choice({ label: 'What the two servers share', options: ['Nothing shared', 'One power cable'], get: () => mode, set: tie });
  const go = (m, a, b) => () => { tie(0); at = [a, b]; if (m) { tie(1); set(0)(b); } stage.update(); };
  const still = (f) => () => !stage.held && f();
  return {
    checks: { short: still(() => !mode && common() === GAP), never: still(() => !mode && !common()), cable: still(() => mode === 1 && Math.abs(at[0] - from) >= 8) },
    solve: { short: go(0, 36, 36), never: go(0, 36, 62), cable: go(1, 36, 66) },
    film: {
      short: (film) => film.set(1, 30), never: (film) => film.set(1, 62),
      cable: async (film) => { await film.press('One power cable', 0.6); await film.set(0, 62); },
    },
  };
});
