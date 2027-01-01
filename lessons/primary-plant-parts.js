// A plant with roots that a finger pulls deeper and leaves that it pulls longer. Roots bring water, leaves use it and make food with it.
// The scarcer of the two decides: too few roots and the leaves hang, too few leaves and the flower stays shut.
visual('primary-plant-parts', (stage) => {
  const MID = 180, GROUND = 196, MOST = 10;
  const fill = (color, part, on = 'card') => `fill:color-mix(in srgb, var(--${color}) ${part}%, var(--${on}))`;
  const random = (n) => Math.abs(Math.sin(n * 12.9898 + 4) * 43758.5453) % 1; // the same each time
  let roots = 2, leaves = 5, time = 0;

  // ---- The numbers: cups of water in a day, as many as the roots are long, and as many as the leaves are long ----

  const brings = () => roots, needs = () => leaves, food = () => Math.min(roots, leaves);
  const thirst = () => Math.max(0, needs() - brings()) / needs();
  const open = () => limit((food() - 5) / 3, 0, 1);

  // ---- The picture ----

  const svg = stage.svg(360, 322, 'A plant with roots in the soil, a stem, two leaves and a flower');
  svg.add('rect', { x: 0, y: GROUND, width: 360, height: 126, rx: 14, class: 'b plain', style: fill('warn', 22) });
  for (let i = 0; i < 34; i++) svg.add('circle', { cx: 14 + random(i) * 332, cy: GROUND + 14 + random(i + 50) * 102, r: 2.4, class: 'a solid plain', style: 'opacity:.55' });
  const below = svg.group(), stem = svg.add('path', { class: 'd', style: 'stroke-width:9' }), blades = svg.group(), flower = svg.group(), flow = svg.group();
  const grips = [0, 1].map(() => [svg.add('circle', { r: 15, class: 'e halo' }), svg.add('circle', { r: 9, class: 'e grip' })]);
  const words = [['flower', 'c'], ['leaf', 'd'], ['stem', 'd'], ['roots', '']].map(([t, c]) => svg.add('text', { class: `${c} strong` }, t));

  const top = () => GROUND - 92 - 5 * food(), joint = () => GROUND - 70;
  /** A leaf starts at the stem and goes up when it has water, and hangs when it hasn't. Gives its tip. */
  const long = () => 30 + leaves * 9.5;
  const slope = () => Math.min((-24 + Math.min(1, thirst() * 1.7) * 76) * Math.PI / 180, Math.asin(Math.min(1, 58 / long()))); // not into the soil
  const tip = (side = 1) => [MID + side * long() * Math.cos(slope()), joint() + long() * Math.sin(slope())];
  const deep = () => GROUND + 12 + roots * 9.6;
  /** The side roots: where each leaves the main one, and where it ends. */
  const sides = () => Array.from({ length: Math.round(roots) }, (_, i) => {
    const y = GROUND + 14 + i * 9.2, s = i % 2 ? 1 : -1, l = 14 + (roots - i) * 8;
    return [[MID, y], [MID + s * l, Math.min(y + 8 + l * 0.18, 314)]];
  });
  function draw() {
    below.clear();
    below.add('path', { d: `M${MID} ${GROUND - 2}V${deep()}`, class: 'f', style: 'stroke-width:6' });
    for (const [[x, y], [u, v]] of sides()) below.add('path', { d: `M${x} ${y}Q${(x + u) / 2} ${y + 2} ${u} ${v}`, class: 'f', style: 'stroke-width:3' });
    svg.set(stem, { d: `M${MID} ${GROUND}V${top()}` });
    blades.clear();
    for (const side of [-1, 1]) {
      const [x, y] = tip(side), j = joint(), w = 8 + leaves * 2.1, l = long(), [ux, uy] = [(x - MID) / l, (y - j) / l], a = [(MID + x) / 2 + uy * w * 1.5, (j + y) / 2 - ux * w * 1.5], b = [(MID + x) / 2 - uy * w * 1.5, (j + y) / 2 + ux * w * 1.5];
      blades.add('path', { d: `M${MID} ${j}Q${a} ${x} ${y}Q${b} ${MID} ${j}Z`, class: 'd', style: fill('good', 60 - 30 * thirst()) });
      blades.add('path', { d: `M${MID} ${j}L${x} ${y}`, class: 'd' });
    }
    flower.clear();
    const y = top(), o = open();
    if (o > 0.05) for (let i = 0; i < 9; i++) flower.add('ellipse', { cx: 0, cy: -11 - 8 * o, rx: 4 + 4 * o, ry: 6 + 9 * o, class: 'c', style: fill('bad', 45), transform: `translate(${MID} ${y}) rotate(${(i - 4) * 40 * (0.3 + 0.7 * o)})` });
    flower.add('circle', { cx: MID, cy: y, r: 8 + 3 * o, class: o > 0.05 ? 'b' : 'd', style: o > 0.05 ? fill('warn', 75) : fill('good', 70) });
    // Water goes up from the roots to the leaves, food from the leaves to the flower and the roots: one dot for each cup.
    flow.clear();
    const t = tip(), water = [[MID, deep()], [MID, joint()], [MID + (t[0] - MID) * 0.8, joint() + (t[1] - joint()) * 0.8]], sugar = [[MID + (t[0] - MID) * -0.8, joint() + (t[1] - joint()) * 0.8], [MID, joint()]];
    const along = (path, p) => {
      const parts = path.slice(1).map((q, i) => Math.hypot(q[0] - path[i][0], q[1] - path[i][1]));
      let rest = p * parts.reduce((a, b) => a + b, 0), i = 0;
      while (i < parts.length - 1 && rest > parts[i]) rest -= parts[i++];
      return [0, 1].map((k) => path[i][k] + (path[i + 1][k] - path[i][k]) * rest / parts[i]);
    };
    const count = Math.round(food());
    for (let i = 0; i < count; i++) {
      const [x, v] = along(water, ((i + 0.5) / count + time) % 1);
      flow.add('circle', { cx: x, cy: v, r: 4, class: 'a dot', style: 'stroke-width:1.5' });
    }
    for (let i = 0; i < count; i++) {
      const [x, v] = along([...sugar, i % 2 ? [MID, y + 14] : [MID, deep()]], ((i + 0.3) / count + time * 0.7) % 1);
      flow.add('rect', { x: x - 3.5, y: v - 3.5, width: 7, height: 7, class: 'b dot', style: 'stroke-width:1.5' });
    }
    const spots = [[MID, deep()], t];
    grips.forEach((g, i) => { for (const e of g) svg.set(e, { cx: spots[i][0], cy: spots[i][1] }); });
    svg.set(words[0], { x: MID + (o > 0.05 ? 40 : 18), y: y - 6 });
    svg.set(words[0], {}, o > 0.05 ? 'flower' : 'bud');
    svg.set(words[1], { x: t[0] + 20, y: t[1] + 5 });
    svg.set(words[2], slope() > 0.44 ? { x: MID + 10, y: joint() - 14 } : { x: MID + 12, y: GROUND - 12 });
    svg.set(words[3], { x: 16, y: GROUND + 24 });
  }
  stage.drawn(draw);
  stage.numbers(() => `[a:●] Water from the roots: **${say(brings(), 0)}** | Water the leaves want: **${say(needs(), 0)}** | [b:■] Food: **${say(food(), 0)}**`);
  const dig = (v) => { roots = limit(Math.round(v), 1, MOST); }, grow = (v) => { leaves = limit(Math.round(v), 1, MOST); };
  stage.handle({ at: () => [MID, deep()], to: (x, y) => dig((y - GROUND - 12) / 9.6), way: 'upright', axes: [{ label: 'The length of the roots', min: 1, max: MOST, step: 1, get: () => roots, set: dig }] });
  stage.handle({ at: () => tip(), to: (x, y) => grow((Math.hypot(x - MID, y - joint()) - 30) / 9.5), axes: [{ label: 'The length of the leaves', min: 1, max: MOST, step: 1, get: () => leaves, set: grow }] });
  stage.motion((s) => { time = (time + s * 0.16) % 70; draw(); });
  const set = (r, l) => () => { [roots, leaves] = [r, l]; stage.update(); };
  return {
    checks: { roots: () => roots >= 5 && roots >= leaves, flower: () => food() >= 8, small: () => leaves <= 2 && roots >= 6 },
    solve: { roots: set(6, 5), flower: set(9, 9), small: set(9, 2) },
  };
});
