// Defense: first a finger takes a germ to the one cell whose tips fit on it. Then it pulls the days along, through a first
// and a second meeting with the same germ, and sees what the antibodies and the germs do. The first one can be a vaccine.
visual('biology-antibodies-fit', (stage) => {
  const W = 360, H = 326, DAYS = 20;
  let fits = false, germ = [180, 172], day = 0, vaccine = 0;

  // ---- How many there are ----

  const rise = (d, mid, k) => 1 / (1 + Math.exp(-(d - mid) * k)), fall = (d, mid, k) => 1 - rise(d, mid, k);
  // Parts of the most there can be, on a day of the first and of the second meeting.
  const MEETINGS = [
    { germs: (d) => rise(d, 5, 0.9) * fall(d, 11.5, 1.4) / 0.95, own: (d) => 0.62 * rise(d, 11, 1), cells: (d) => 1 + 7 * rise(d, 7.5, 1) * (1 - 0.5 * rise(d, 16, 1)) },
    { germs: (d) => 0.3 * rise(d, 1.6, 2.2) * fall(d, 4, 2.4), own: (d) => 0.12 + 0.86 * rise(d, 3.4, 1.7), cells: (d) => 4 + 6 * rise(d, 2.4, 1.6) },
  ];
  const germs = (m, d) => (vaccine && m === 0 ? 0 : MEETINGS[m].germs(d));
  const own = (m, d) => MEETINGS[m].own(d) * (vaccine && m === 0 ? 0.85 : 1);
  const now = () => (day <= DAYS ? [0, day] : [1, day - DAYS - 1]);

  // ---- Shapes ----

  const svg = stage.svg(W, H, 'Cells of the defense with tips of different shapes, and a germ');
  const mix = (part) => `fill:color-mix(in srgb, var(--c) ${part}%, var(--card))`;
  /** A tip for a cell or an antibody: a block with a cut of its own shape. Drawn upwards from 0 0. */
  const CUTS = ['L-3 -12V-20H-9', 'L0 -10L-9 -20', 'L9 -20C8 -8 -8 -8 -9 -20', 'L4.5 -12L0 -20L-4.5 -12L-9 -20', 'L-9 -11'];
  const TIP = CUTS.map((c, i) => (i === 0 ? 'M-9 0V-20H-4V-11H4V-20H9V0Z' : `M-9 0H9V-20${c}Z`)), RIGHT = 1;
  function cell(into, x, y, r, kind, turn, count = 3) {
    const g = into.group({ transform: `translate(${x} ${y})` });
    for (let i = 0; i < count; i++) {
      const a = turn + (i - (count - 1) / 2) * (count > 4 ? 360 / count : 42), k = r / 32;
      g.add('path', { d: `M0 ${-r}v${-7 * k}`, class: 'a', style: `stroke-width:${4 * k}`, transform: `rotate(${a})` });
      g.add('path', { d: TIP[kind], class: 'a', style: mix(60), transform: `rotate(${a}) translate(0 ${-r - 6 * k}) scale(${k})` });
    }
    g.add('circle', { cx: 0, cy: 0, r, class: 'a', style: mix(20) });
    g.add('circle', { cx: 0, cy: 0, r: r * 0.5, class: 'a', style: `${mix(38)};stroke-opacity:.5` });
  }
  function bug(into, x, y, r) {
    const g = into.group({ transform: `translate(${x} ${y})` }), k = r / 24;
    for (let i = 0; i < 8; i++) g.add('path', { d: `M0 ${-r}v${-8 * k}M${-7 * k} ${-r - 6 * k}h${14 * k}L0 ${-r - 14.5 * k}Z`, class: 'c solid', style: `stroke-width:${2 * k}`, transform: `rotate(${i * 45})` });
    g.add('circle', { cx: 0, cy: 0, r, class: 'c', style: mix(34) });
  }
  /** An antibody: a Y with the tips of the cell that made it. tip is where it holds on, turn the way it points. */
  function antibody(into, x, y, turn, k = 0.42) {
    const g = into.group({ transform: `translate(${x} ${y}) rotate(${turn}) scale(${k})` });
    g.add('path', { d: 'M0 34V14L-15 -4M0 14L15 -4', class: 'a', style: 'stroke-width:8' });
    for (const s of [-1, 1]) g.add('path', { d: TIP[RIGHT], class: 'a solid', style: 'stroke-width:2', transform: `translate(${s * 16} -4) scale(.95)` });
  }

  // The first picture: which cell fits.
  const CELLS = [[58, 62, 0], [182, 50, 2], [304, 62, 3], [70, 268, 4], [290, 268, RIGHT]];
  const first = svg.group(), second = svg.group();
  for (const [x, y, kind] of CELLS) cell(first, x, y, 32, kind, Math.atan2(172 - y, 180 - x) * 180 / Math.PI + 90);
  first.add('text', { x: 180, y: 268, class: 'middle' }, 'five cells of');
  first.add('text', { x: 180, y: 284, class: 'middle' }, 'the defense');
  const loose = first.group();
  bug(loose, 0, 0, 24);
  const halo = first.add('circle', { r: 14, class: 'c halo' }), grip = first.add('circle', { r: 8, class: 'c grip' });

  // The second one: what is in the body, and the days below.
  second.add('rect', { x: 6, y: 4, width: 348, height: 134, rx: 14, class: 'f', style: 'stroke-opacity:.6' });
  const scene = second.group(), LEFT = [[14, 172], [188, 346]], BASE = 290, HIGH = 104;
  LEFT.forEach(([a, b]) => {
    second.add('path', { d: `M${a} ${BASE - HIGH - 8}V${BASE}H${b}`, class: 'axis' });
    second.add('path', { d: `M${a} ${BASE - HIGH * 0.42}H${b}`, class: 'c dashed', style: 'stroke-opacity:.7' });
  });
  const heads = LEFT.map(([a]) => second.add('text', { x: a, y: 164, style: 'fill:var(--text)' }));
  second.add('text', { x: 346, y: BASE - HIGH * 0.42 - 5, class: 'c end' }, 'ill above this');
  const curves = LEFT.map(() => ({ c: second.add('path', { class: 'c', style: 'stroke-width:3' }), a: second.add('path', { class: 'a', style: 'stroke-width:3' }) }));
  const mark = second.add('path', { style: 'stroke:var(--text);stroke-width:1.5' }), dot = second.add('circle', { cy: BASE, r: 8, class: 'e grip' }), ring = second.add('circle', { cy: BASE, r: 14, class: 'e halo' });
  LEFT.forEach(([a, b]) => { for (const d of [5, 10, 15]) second.add('text', { x: a + d / DAYS * (b - a), y: 320, class: 'middle' }, d === 10 ? 'day 10' : d); });
  const xOf = (m, d) => LEFT[m][0] + d / DAYS * (LEFT[m][1] - LEFT[m][0]), yOf = (v) => BASE - v * HIGH;
  const GERMS = Array.from({ length: 12 }, (_, i) => [158 + (i * 5 % 12) % 6 * 34 + (i % 2) * 6, 34 + Math.floor((i * 5 % 12) / 6) * 60 + (i % 3) * 7]);

  let handles = [];
  function draw() {
    // Let go near the cell that fits, the germ is caught.
    const target = CELLS.at(-1);
    if (!fits && !stage.held) { if (Math.hypot(germ[0] - target[0], germ[1] - target[1]) < 82) { fits = true; day = 0; } else germ = [180, 172]; }
    svg.show(first, !fits);
    svg.show(second, fits);
    handles[0]?.show(!fits);
    handles[1]?.show(fits);
    choice?.show(fits);
    if (!fits) {
      svg.set(loose.root, { transform: `translate(${germ[0]} ${germ[1]})` });
      for (const e of [halo, grip]) svg.set(e, { cx: germ[0], cy: germ[1] });
      return;
    }
    const [m, d] = now(), g = germs(m, d), a = own(m, d);
    scene.clear();
    const cells = Math.round(MEETINGS[m].cells(d));
    for (let i = 0; i < cells; i++) cell(scene, 32 + (i % 4) * 28, 30 + Math.floor(i / 4) * 40, 8.5, RIGHT, 0, 5);
    const count = g < 0.02 ? 0 : Math.max(1, Math.round(g * 12)), many = Math.round(a * 20);
    for (let i = 0; i < count; i++) bug(scene, ...GERMS[i], 8.5);
    // Germs of a vaccine that can't multiply, or only parts of them.
    if (vaccine && m === 0 && d < 9) for (let i = 0; i < 4; i++) scene.add('path', { d: `M${GERMS[i][0] - 6} ${GERMS[i][1]}h12l-6 -9Z`, class: 'c solid', style: 'stroke-width:1' });
    for (let i = 0; i < many; i++) {
      if (i < count * 3) { const [x, y] = GERMS[i % count], t = Math.floor(i / count) * 2.1 + 0.4; antibody(scene, x + 19 * Math.cos(t), y + 19 * Math.sin(t), t * 180 / Math.PI - 90, 0.34); } else antibody(scene, 150 + (i * 47) % 192, 22 + (i * 31) % 100, i * 50, 0.34);
    }
    svg.set(heads[0], {}, vaccine ? 'First: a vaccine' : 'First time');
    svg.set(heads[1], {}, vaccine ? 'Then the germ itself' : 'Same germ, a year on');
    curves.forEach((c, k) => {
      const to = k < m ? DAYS : k === m ? d : -1, path = (f) => (to < 0 ? '' : Array.from({ length: 61 }, (_, i) => { const v = i / 60 * to; return `${i ? 'L' : 'M'}${xOf(k, v).toFixed(1)} ${yOf(f(k, v)).toFixed(1)}`; }).join(''));
      svg.set(c.c, { d: vaccine && k === 0 ? '' : path(germs) });
      svg.set(c.a, { d: path(own) });
    });
    const x = xOf(m, d);
    svg.set(mark, { d: `M${x} ${BASE}V${BASE - HIGH - 6}` });
    svg.set(dot, { cx: x });
    svg.set(ring, { cx: x });
  }
  let choice;
  stage.drawn(draw);
  stage.numbers(() => {
    if (!fits) return 'Which cell has tips that fit on the [c:germ]?';
    const [m, d] = now(), g = germs(m, d), few = (v) => (v < 0.02 ? 'none' : v < 0.2 ? 'few' : v < 0.5 ? 'many' : 'very many');
    return `Day **${say(d, 0)}** | [c:germs]: **${few(g)}** | [a:antibodies]: **${few(own(m, d))}**`;
  });
  const take = (x, y) => { germ = [limit(x, 40, 320), limit(y, 40, 286)]; };
  const put = (v) => { day = limit(v, 0, DAYS * 2 + 1); };
  handles = [
    stage.handle({
      at: () => germ, to: take,
      axes: [{ label: 'The germ: to which cell', min: 0, max: 5, step: 1, get: () => 0, set: (i) => { if (i) take(CELLS[i - 1][0], CELLS[i - 1][1]); }, say: (i) => (i ? `cell ${i}` : 'in the middle') }],
    }),
    stage.handle({
      at: () => { const [m, d] = now(); return [xOf(m, d), BASE]; }, way: 'sideways',
      to: (x) => put(x < 182 ? limit((x - 14) / 158 * DAYS, 0, DAYS) : DAYS + 1 + limit((x - 188) / 158 * DAYS, 0, DAYS)),
      axes: [{ label: 'The day', min: 0, max: DAYS * 2 + 1, step: 1, get: () => day, set: put, say: () => { const [m, d] = now(); return `${m ? 'second' : 'first'} time, day ${say(d, 0)}`; } }],
    }),
  ];
  choice = stage.choice({ label: 'What comes first', options: ['The germ first', 'A vaccine first'], get: () => vaccine, set: (i) => { vaccine = i; day = 0; } });
  draw();
  const go = (v, d) => () => { fits = true; vaccine = v; day = d; stage.update(); };
  return {
    checks: { fit: () => fits, first: () => fits && !vaccine && day >= 15, second: () => fits && !vaccine && day >= DAYS + 7, vaccine: () => vaccine === 1 && day >= DAYS + 7 },
    solve: { fit: go(0, 0), first: go(0, 15.5), second: go(0, DAYS + 8), vaccine: go(1, DAYS + 8) },
    // One that doesn't fit, then the one that does.
    film: { fit: async (film) => { await film.move(germ, [126, 219], 0.9); await film.move(germ, [234, 219]); await film.wait(0.4); } },
  };
});
