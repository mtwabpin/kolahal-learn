// The life of an insect as a ring of days: a finger goes round it, and the animal in the middle changes. It is to scale.
visual('biology-life-ring', (stage) => {
  // from is the first day of each stage, and days the length of a whole life.
  const LIVES = [
    { name: 'Butterfly', days: 60, stages: [{ name: 'Egg', from: 0, color: 'f' }, { name: 'Caterpillar', from: 4, color: 'd' }, { name: 'Pupa', from: 18, color: 'b' }, { name: 'Butterfly', from: 30, color: 'e' }] },
    { name: 'Grasshopper', days: 120, stages: [{ name: 'Egg', from: 0, color: 'f' }, { name: 'Nymph', from: 14, color: 'd' }, { name: 'Adult', from: 50, color: 'e' }] },
  ];
  const X = 180, Y = 158, R = 132, MM = 1.7; // MM: units for a millimeter
  let kind = 0, day = 12;
  const life = () => LIVES[kind], phase = (d = day) => life().stages.findLastIndex((s) => s.from <= d);

  // ---- The numbers ----
  /** What a monarch weighs, in mg: 0.5 when it hatches, 1000 when it stops eating. */
  const weight = (d) => (d < 4 ? 0.5 : d < 18 ? 0.5 * 2000 ** ((d - 4) / 13) : d < 30 ? 900 - 100 * (d - 18) / 11 : 500);
  const longCaterpillar = (d) => 45 * Math.cbrt(weight(d) / 1000);
  /** A grasshopper grows when it sheds its skin: five times until it is an adult. Its length in mm, and how long its wings are, from 0 to 1. */
  const HOPPER = [[7, 0], [11, 0.06], [17, 0.14], [25, 0.26], [36, 0.42], [52, 1]];
  const shed = (d) => (d >= 50 ? 5 : Math.min(4, Math.floor((d - 14) / 7.2)));

  const svg = stage.svg(360, 312, 'A ring of the days of a life, with the animal as it looks on that day in the middle');
  const arcs = svg.group(), middle = svg.group({ transform: `translate(${X} ${Y})` });
  const halo = svg.add('circle', { r: 14, class: 'halo', style: 'stroke:var(--text)' }), grip = svg.add('circle', { r: 9, class: 'grip' });
  const point = (d, r = R) => { const a = d / life().days * TAU; return [X + r * Math.sin(a), Y - r * Math.cos(a)]; };
  const P = (d) => point(d).map((v) => round(v, 1)).join(' ');
  const EGG = { x: 206, y: 12, class: '' }, TOP = { x: 358, y: 52 }, LOW = { x: 358, y: 288 }, LEFT = { x: 2, y: 288, class: '' };
  const LABELS = [[EGG, TOP, LOW, LEFT], [EGG, LOW, LEFT]];

  const ANIMAL = {
    egg(g) { // on a leaf or in the ground, which isn't to scale
      if (kind) g.add('path', { d: 'M-80 -12C-40 -18 40 -8 80 -12V34H-80Z', class: 'b area plain' });
      else g.add('path', { d: 'M-70 14C-30 -14 30 -14 70 10C30 30 -30 34 -70 14ZM-70 14C-20 8 20 8 70 10', class: 'd area' });
      if (kind) g.add('ellipse', { cx: 0, cy: 12, rx: 2, ry: 6, style: 'fill:var(--text);stroke:none' });
      else g.add('circle', { cx: 0, cy: 4, r: 1.6, style: 'fill:var(--text);stroke:none' });
      g.add('path', { d: 'M0 -34V-6M-4 -12l4 6l4 -6', style: 'stroke:var(--text)' });
      g.add('text', { x: 0, y: -42, class: 'middle' }, kind ? 'an egg, 7 mm' : 'an egg, 1 mm');
    },
    caterpillar(g, l) {
      const n = 12, r = l / n * 0.95;
      g.add('path', { d: `M-80 ${r + 3}C-30 ${r + 1} 30 ${r + 5} 80 ${r - 1}`, class: 'd heavy' });
      ANIMAL.segments(g, l, n, r);
    },
    segments(g, l, n, r) {
      for (let i = 0; i < n; i++) {
        const x = l * (i / (n - 1) - 0.5) * 0.93;
        g.add('ellipse', { cx: x, cy: 0, rx: r * 0.8, ry: r, style: `stroke:var(--text);stroke-width:${Math.min(1.5, r / 3)};fill:color-mix(in srgb, var(--${i % 2 ? 'warn' : 'good'}) 55%, var(--card))` });
      }
      g.add('path', { d: `M${l * 0.47} ${-r}l${r * 1.1} ${-r * 1.4}M${-l * 0.46} ${-r}l${-r} ${-r}`, style: `stroke:var(--text);stroke-width:${Math.min(2.5, r / 2)}` });
    },
    pupa(g) {
      g.add('path', { d: 'M-50 -32C-20 -36 20 -28 50 -34', class: 'b heavy' });
      g.add('path', { d: 'M0 -32v5', style: 'stroke:var(--text);stroke-width:3' });
      g.add('path', { d: 'M0 -27C10 -27 14 -16 13 -4C12 8 6 18 0 20C-6 18 -12 8 -13 -4C-14 -16 -10 -27 0 -27Z', class: 'd', style: 'fill:color-mix(in srgb, var(--good) 40%, var(--card));stroke-width:2' });
      g.add('path', { d: 'M-12 -14H12', class: 'b bold' });
    },
    butterfly(g) { // 95 mm from tip to tip
      const wing = 'fill:color-mix(in srgb, var(--warn) 50%, var(--card));stroke:var(--text);stroke-width:3';
      for (const s of [-1, 1]) {
        g.add('path', { d: `M${s * 2} -8C${s * 22} -44 ${s * 66} -54 ${s * 80} -44C${s * 82} -24 ${s * 52} -2 ${s * 2} 2Z`, style: wing });
        g.add('path', { d: `M${s * 2} 0C${s * 40} -4 ${s * 58} 12 ${s * 48} 32C${s * 36} 46 ${s * 12} 36 ${s * 2} 8Z`, style: wing });
        g.add('path', { d: `M${s * 4} -6L${s * 72} -40M${s * 4} -3L${s * 58} -18M${s * 4} 3L${s * 46} 20M${s * 3} 6L${s * 28} 36M${s * 1.5} -20Q${s * 5} -34 ${s * 13} -40`, style: 'stroke:var(--text)' });
      }
      g.add('path', { d: 'M0 -18V22', style: 'stroke:var(--text);stroke-width:6' });
    },
    hopper(g, [long, wing]) { // drawn 100 long, looking to the right
      const k = long * MM / 100, h = g.group({ transform: `scale(${k})` }), thin = `stroke-width:${Math.min(8, 1.6 / k)}`, fill = `fill:color-mix(in srgb, var(--good) 40%, var(--card));${thin}`;
      h.add('path', { d: 'M-50 2C-30 -12 10 -14 24 -12V10C0 14 -34 10 -50 2Z', class: 'd', style: fill });
      h.add('path', { d: 'M22 -14C34 -18 48 -12 48 0C46 12 38 14 24 11Z', class: 'd', style: fill });
      if (wing) h.add('path', { d: `M18 -13C${18 - 30 * wing} -20 ${18 - 66 * wing} -14 ${18 - 76 * wing} ${-10 + 10 * wing}C${18 - 50 * wing} ${-6 + 6 * wing} ${18 - 20 * wing} -4 18 -3Z`, class: 'e', style: `fill:color-mix(in srgb, var(--accent) 55%, var(--card));${thin}` });
      h.add('path', { d: 'M4 6L-30 -32L-42 26H-50M12 10L4 26H10M26 10L32 26H38M42 -10Q52 -28 66 -32', class: 'd', style: `stroke-width:${Math.min(9, 2.5 / k)}` });
      h.add('circle', { cx: 40, cy: -6, r: 3, style: 'fill:var(--text);stroke:none' });
    },
  };

  /** A small animal once more, enlarged, above itself. act(g) draws it about 46 long. */
  function enlarged(act) {
    const g = middle.group({ transform: 'translate(0 -56)' });
    g.add('path', { d: 'M0 33V48', class: 'dashed' });
    g.add('circle', { r: 32, style: 'fill:var(--card);stroke:var(--muted)' });
    act(g);
    middle.add('text', { x: 40, y: -52 }, 'enlarged');
  }

  let ringOf = -1;
  function draw() {
    const { stages, days } = life();
    if (ringOf !== kind) {
      ringOf = kind;
      arcs.clear();
      stages.forEach((s, i) => {
        const end = stages[i + 1]?.from ?? days, gap = days / 150, { x, y, class: side = 'end' } = LABELS[kind][i];
        arcs.add('path', { d: `M${P(s.from + gap)}A${R} ${R} 0 ${end - s.from > days / 2 ? 1 : 0} 1 ${P(end - gap)}`, class: s.color, style: 'stroke-width:9;stroke-linecap:butt' });
        arcs.add('text', { x, y, class: `${s.color} strong ${side}` }, s.name);
      });
      arcs.add('path', { d: `M${X - 5 * MM} 258v5h${10 * MM}v-5`, style: 'stroke:var(--text)' });
      arcs.add('text', { x: X, y: 252, class: 'middle' }, '1 cm');
    }
    middle.clear();
    const { name } = stages[phase()];
    if (name === 'Egg') ANIMAL.egg(middle);
    else if (kind) ANIMAL.hopper(middle, HOPPER[shed(day)]);
    else if (name === 'Caterpillar') ANIMAL.caterpillar(middle, longCaterpillar(day) * MM);
    else if (name === 'Pupa') ANIMAL.pupa(middle);
    else ANIMAL.butterfly(middle);
    if (!kind && name === 'Caterpillar' && longCaterpillar(day) < 20) enlarged((g) => ANIMAL.segments(g, 46, 12, 3.6));
    if (kind && name === 'Nymph' && shed(day) < 3) enlarged((g) => ANIMAL.hopper(g, [26, HOPPER[shed(day)][1]]));
    const [x, y] = point(day);
    for (const c of [halo, grip]) svg.set(c, { cx: x, cy: y });
  }
  stage.drawn(draw);
  const grams = (w) => (w < 10 ? `${say(w, 1)} mg` : w < 950 ? `${say(Math.round(w / 10) * 10)} mg` : `${say(w / 1000, 1)} g`);
  stage.numbers(() => {
    const { name } = life().stages[phase()], start = `Day **${day}**`;
    if (kind) return name === 'Egg' ? `${start} | in the ground` : `${start} | ${HOPPER[shed(day)][0]} mm long, eats leaves | ${name === 'Adult' ? 'can fly' : 'can\'t fly'}`;
    const heavy = `${start} | about ${grams(weight(day))}`;
    return { Egg: heavy, Caterpillar: `${heavy}, eats leaves`, Pupa: `${heavy}, eats nothing`, Butterfly: `${heavy}, drinks nectar` }[name];
  });
  stage.handle({
    at: () => point(day),
    to: (x, y) => { const a = Math.atan2(x - X, Y - y); day = Math.round((a < 0 ? a + TAU : a) / TAU * life().days) % life().days; },
    axes: [{ label: 'Day', min: 0, max: 119, step: 1, get: () => day, set: (v) => { day = Math.min(v, life().days - 1); }, say: (v) => `day ${v}, ${life().stages[phase()].name}` }],
  });
  stage.choice({ label: 'Which insect', options: LIVES.map((l) => l.name), get: () => kind, set: (i) => { if (i !== kind) { kind = i; day = i ? 24 : 12; } } });
  const go = (k, d) => () => { kind = k; day = d; stage.update(); };
  return {
    checks: { heavy: () => kind === 0 && day === 17, pupa: () => kind === 0 && phase() === 2, fly: () => kind === 1 && phase() === 2 },
    solve: { heavy: go(0, 17), pupa: go(0, 24), fly: go(1, 60) },
    film: { fly: async (f) => { await f.set(1, 1); await f.set(0, 36); await f.set(0, 60); await f.wait(0.5); } },
  };
});
