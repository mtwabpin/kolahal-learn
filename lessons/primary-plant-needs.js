// Two beans in glass pots. The left one has all it needs, the right one lacks one thing. The days are pulled on, and both are measured.
visual('primary-plant-needs', (stage) => {
  const SOIL = 232, CM = 5.6, DAYS = 20, X = [92, 268];
  const fill = (color, part, on = 'card') => `fill:color-mix(in srgb, var(--${color}) ${part}%, var(--${on}))`;
  let lacks = 0, day = 0;

  // ---- How a bean grows: a rough model, in cm over the soil ----

  const rise = (d, most, middle, wide) => { const s = (v) => 1 / (1 + Math.exp(-(v - middle) / wide)); return d <= 4 ? 0 : most * (s(d) - s(4)) / (1 - s(4)); };
  /** With light it grows steadily. In the dark it shoots up on the food in its seed, and falls over when that is used up. */
  const GROW = [(d) => rise(d, 30, 12.5, 2.6), (d) => rise(d, 22, 8.2, 1.3), () => 0, () => 0];
  const falls = (i, d) => (i === 1 ? limit((d - 14) / 5, 0, 1) : 0);
  const long = (i) => GROW[i](day);
  /** A stem that falls is an arc, turned by this much from its foot to its tip. */
  const turn = (i) => falls(i, day) * 4;
  /** The place at [p], 0 to 1, of an arc of length [l]: across, and up. */
  const arc = (l, t, p) => (t < 0.01 ? [0, l * p] : [l / t * (1 - Math.cos(t * p)), l / t * Math.sin(t * p)]);
  /** How high its highest point is: a bent stem is long and not high. */
  const high = (i) => arc(long(i), turn(i), Math.min(1, Math.PI / 2 / Math.max(turn(i), 0.01)))[1];

  // ---- The picture ----

  const svg = stage.svg(360, 306, 'Two beans in glass pots, side by side, with a ruler at each');
  const walls = X.map((x) => svg.add('rect', { x: x - 84, y: 2, width: 168, height: 300, rx: 18, style: 'fill:var(--tile);stroke:none' }));
  const extra = svg.group(), plants = X.map(() => svg.group());
  for (const x of X) {
    for (let c = 0; c <= 30; c += 5) {
      const y = SOIL - 4 - c * CM;
      svg.add('path', { d: `M${x - 76} ${y}h${c % 10 ? 6 : 11}`, class: 'f' });
      if (c % 10 === 0) svg.add('text', { x: x - 61, y: y + 4, style: 'stroke:none;fill:var(--text)' }, c);
    }
    svg.add('path', { d: `M${x - 76} ${SOIL - 4 - 30 * CM}V${SOIL - 4}`, class: 'f' });
    svg.add('text', { x: x - 78, y: SOIL - 18 - 30 * CM, style: 'stroke:none;fill:var(--text)' }, 'cm');
  }
  const sun = (g, x, y) => {
    g.add('circle', { cx: x, cy: y, r: 11, class: 'b', style: fill('warn', 65) });
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; g.add('path', { d: `M${x + 15 * Math.cos(a)} ${y + 15 * Math.sin(a)}l${5 * Math.cos(a)} ${5 * Math.sin(a)}`, class: 'b bold' }); }
  };
  const drop = (g, x, y) => g.add('path', { d: `M${x} ${y - 13}C${x + 9} ${y - 1} ${x + 10} ${y + 2} ${x + 10} ${y + 4}A10 9 0 0 1 ${x - 10} ${y + 4}C${x - 10} ${y + 2} ${x - 9} ${y - 1} ${x} ${y - 13}Z`, class: 'a', style: fill('info', 55) });
  const warm = (g, x, y) => { g.add('path', { d: `M${x - 4} ${y - 14}A4 4 0 0 1 ${x + 4} ${y - 14}V${y + 1}A8 8 0 1 1 ${x - 4} ${y + 1}Z`, class: 'c', style: fill('bad', 15) }); g.add('path', { d: `M${x} ${y - 8}V${y + 7}`, class: 'c', style: 'stroke-width:4' }); };
  const SIGNS = [null, sun, drop, warm];

  /** A bean [long] cm over the soil, bent by [fall] from 0 to 1. */
  function bean(g, x, i) {
    g.clear();
    const l = long(i) * CM, dark = i === 1, dry = i === 2, angle = turn(i), top = SOIL - 4;
    g.add('path', { d: `M${x - 30} ${SOIL - 12}L${x - 25} ${SOIL + 54}H${x + 41}L${x + 46} ${SOIL - 12}`, style: 'fill:none;stroke:var(--text);stroke-width:3' });
    g.add('path', { d: `M${x - 29} ${SOIL - 3}L${x - 25} ${SOIL + 52}H${x + 41}L${x + 45} ${SOIL - 3}Z`, class: 'b plain', style: fill('warn', dry ? 16 : 36) });
    const cx = x + 8, root = i > 1 ? 0 : limit((day - 2) / 6, 0, 1);
    if (root > 0) g.add('path', { d: `M${cx} ${SOIL + 18}V${SOIL + 18 + 28 * root}M${cx} ${SOIL + 26}l${-16 * root} ${16 * root}M${cx} ${SOIL + 28}l${17 * root} ${14 * root}`, class: 'f bold' });
    // The seed. Without water it stays as small as it was. It gets smaller as its food goes into the plant.
    const swell = dry ? 1 : 1 + 0.35 * limit(day / 3, 0, 1), used = i > 1 ? 1 : 1 - 0.75 * limit((day - 4) / 9, 0, 1);
    if (l > 1) {
      // The stem, bent to the right as it falls, and its leaves.
      const bend = (p) => { const [u, v] = arc(l, angle, p); return [cx + u, top - v]; }, at = Array.from({ length: 17 }, (_, k) => bend(k / 16));
      const stem = `stroke:color-mix(in srgb, var(--${dark ? 'warn' : 'good'}) ${dark ? 55 : 100}%, var(--card));stroke-width:${dark ? 3 : 6}`;
      g.add('path', { d: `M${cx} ${SOIL + 14}V${top}L${at.slice(1).map((p) => p.map((v) => round(v, 1)).join(' ')).join('L')}`, style: stem });
      const pairs = dark ? [1] : [0.45, 0.72, 1].filter((_, k) => l > 24 + 40 * k || k === 2), size = dark ? 9 : 10 + Math.min(20, l * 0.2);
      for (const p of pairs) {
        const [u, v] = bend(p), tilt = angle * p * 57;
        for (const s of [-1, 1]) g.add('path', { d: `M0 0Q${s * size * 0.6} ${-size * 0.9} ${s * size * 1.5} ${-size * 0.25}Q${s * size * 0.7} ${size * 0.45} 0 0Z`, class: dark ? 'b' : 'd', style: dark ? fill('warn', 30) : fill('good', 65), transform: `translate(${round(u, 1)} ${round(v, 1)}) rotate(${round(tilt, 1)})` });
      }
    }
    if (used > 0.28) g.add('ellipse', { cx, cy: SOIL + 14, rx: 10 * swell * Math.sqrt(used), ry: 6.5 * swell * Math.sqrt(used), class: 'c', style: fill('bad', dry ? 30 : 50) });
  }
  function draw() {
    svg.set(walls[1], { style: lacks === 1 ? 'fill:color-mix(in srgb, var(--card) 76%, #000);stroke:none' : lacks === 3 ? `${fill('info', 18)};stroke:none` : 'fill:var(--tile);stroke:none' });
    extra.clear();
    X.forEach((x, n) => {
      [1, 2, 3].forEach((s, k) => {
        const at = [x - 16 + k * 38, 26];
        SIGNS[s](extra, ...at);
        if (n && lacks === s) extra.add('path', { d: `M${at[0] - 15} ${at[1] + 15}L${at[0] + 15} ${at[1] - 15}`, style: 'stroke:var(--text);stroke-width:4' });
      });
    });
    bean(plants[0], X[0], 0);
    bean(plants[1], X[1], lacks);
  }
  stage.drawn(draw);
  const tall = (i) => { const h = Math.round(high(i)); return h < 1 && long(i) < 1 ? 'nothing to see yet' : `about ${h} cm high`; };
  stage.numbers(() => `Day **${day}** | Left: **${tall(0)}** | Right: **${tall(lacks)}**`);
  stage.slider({ label: 'Day', min: 0, max: DAYS, get: () => day, set: (v) => { day = v; } });
  stage.choice({ label: 'What the right bean lacks', options: ['All', 'Dark', 'Dry', 'Cold'], get: () => lacks, set: (i) => { if (i !== lacks) day = 0; lacks = i; } });
  const set = (i, d) => () => { [lacks, day] = [i, d]; stage.update(); };
  return {
    checks: { both: () => lacks === 0 && day >= 10, dark: () => lacks === 1 && day >= 9 && day <= 11, fallen: () => lacks === 1 && day >= 19, dry: () => lacks === 2 && day >= 15 },
    solve: { both: set(0, 10), dark: set(1, 10), fallen: set(1, 20), dry: set(2, 20) },
  };
});
