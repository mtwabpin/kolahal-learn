// Why the crust is brown: a loaf cut open, in an oven or over steam, and a thermometer that is pushed into it. What is wet
// doesn't get hotter than boiling water. Only the crust, which has dried out, gets hot enough to turn brown.
visual('chemistry-loaf-probe', (stage) => {
  const X = 180, TOP = 116, BASE = 268, LONG = 98, DEEP = 50, PX = 1.55, LAST = 50, BROWN = 140;
  let place = 0, depth = 25;
  const time = [0, 0];
  /** The temperature on the outside after t minutes: up to 100 °C at first, and higher once the crust is dry. Over steam never. */
  const outside = (t, where) => (where ? Math.min(100, 20 + 16 * t) : t <= 10 ? 20 + 8 * t : 100 + 2.5 * (t - 10));
  const middle = (t) => 20 + 78 * (1 - Math.exp(-((t / 17) ** 2)));
  /** How thick the dry crust is, in mm. */
  const crust = (t, where) => (where || t <= 10 ? 0 : (t - 10) * 0.2);
  function degrees(mm, t, where) {
    const c = crust(t, where), out = outside(t, where), edge = Math.min(100, out);
    if (mm < c) return out + (edge - out) * mm / c;
    return middle(t) + (edge - middle(t)) * (1 - (mm - c) / (DEEP - c)) ** 2;
  }
  // Dough is pale and crust is brown in every theme: these colors are what the lesson is about.
  const DOUGH = 'color-mix(in srgb, var(--warn) 22%, white)', CRUST = 'color-mix(in srgb, var(--warn) 62%, #4a2500)';
  const t = () => time[place], reading = () => Math.round(degrees(depth, t(), place));

  const svg = stage.svg(360, 302, 'A loaf of bread, cut open, and a thermometer that is pushed into it from above');
  const around = svg.group(), loaf = svg.add('path'), crumb = svg.add('path', { class: 'plain' }), holes = svg.group(), stick = svg.group();
  /** The outline of the loaf, and the same one further in by [by]. */
  const shape = (by) => { const l = 44 + by, r = 316 - by, y = TOP + by, b = BASE - by; return `M${l + 22} ${b}Q${l} ${b} ${l} ${b - 44}C${l} ${y + 30} ${l + 60} ${y} ${X} ${y}S${r} ${y + 30} ${r} ${b - 44}Q${r} ${b} ${r - 22} ${b}Z`; };
  for (let i = 0; i < 26; i++) { const u = (i * 0.755 + 0.1) % 1, v = (i * 0.57 + 0.2) % 1; holes.add('ellipse', { cx: X + (u * 2 - 1) * 105 * Math.sqrt(0.3 + 0.7 * v), cy: TOP + 32 + v * 98, rx: 4 + i % 3 * 2, ry: 3 + i % 2, style: 'stroke:var(--muted);stroke-opacity:.5' }); }
  svg.add('line', { x1: 24, x2: 336, y1: 273, y2: 273, class: 'heavy', style: 'stroke:var(--muted)' });
  const where = svg.add('text', { x: 14, y: 24, class: 'strong' });
  stick.add('line', { y1: -LONG, y2: -3, style: 'stroke:var(--card);stroke-width:9' });
  stick.add('line', { y1: -LONG, y2: -3, style: 'stroke:var(--text);stroke-width:4.5' });
  stick.add('circle', { r: 5.5, class: 'c dot' });
  stick.add('circle', { cy: -LONG, r: 10, class: 'c grip' });
  stick.add('circle', { cy: -LONG, r: 17, class: 'c halo' });
  const reads = stick.add('text', { x: 25, y: -LONG + 7, class: 'c strong', style: 'font-size:19px' });
  function draw() {
    const brown = limit((outside(t(), place) - 110) / 80, 0, 1);
    svg.set(loaf, { d: shape(0), style: `fill:color-mix(in srgb, ${CRUST} ${Math.round(100 * brown)}%, ${DOUGH});stroke:${CRUST};stroke-width:2` });
    svg.set(crumb, { d: shape(Math.max(1, crust(t(), place) * PX)), style: `fill:${DOUGH}` });
    svg.set(stick.root, { transform: `translate(${X} ${round(TOP + depth * PX, 1)})` });
    svg.set(reads, {}, `${reading()} °C`);
    svg.set(where, {}, place ? 'steam, 100 °C' : 'oven, 220 °C');
    around.clear();
    for (let k = 0; k < 9; k++) {
      const x = 36 + k * 36;
      around.add('path', place ? { d: `M${x} 300q-7 -5 0 -10t0 -10`, class: 'a bold' } : { d: `M${x - 12} 290h24`, class: 'c heavy' });
    }
  }
  stage.drawn(draw);
  stage.handle({ at: () => [X, TOP + depth * PX - LONG], way: 'upright', to: (x, y) => { depth = limit(snap((y + LONG - TOP) / PX, 5), 0, DEEP); }, axes: [{ label: 'How deep the thermometer is', min: 0, max: DEEP, step: 5, get: () => depth, set: (v) => { depth = snap(v, 5); }, say: (v) => (v === 0 ? 'on the outside' : v === DEEP ? 'in the middle' : `${v} millimeters`) }] });
  stage.numbers(() => `${depth === 0 ? 'On the outside' : depth === DEEP ? 'In the middle' : `${depth} mm deep`}: **${reading()} °C** | the outside is ${outside(t(), place) >= BROWN ? '**brown**' : '**pale**'}`);
  stage.choice({ label: 'Where the dough is', options: ['In the oven', 'Over steam'], get: () => place, set: (v) => { place = v; } });
  stage.slider({ label: 'Time', min: 0, max: LAST, step: 5, get: t, set: (v) => { time[place] = v; }, say: (v) => `${v} min` });
  const baked = () => place === 0 && outside(t(), 0) >= BROWN;
  return {
    checks: { brown: baked, crumb: () => baked() && depth === DEEP, steam: () => place === 1 && t() >= 30 },
    solve: {
      brown: () => { [place, time[0]] = [0, 40]; stage.update(); },
      crumb: () => { [place, time[0], depth] = [0, Math.max(30, time[0]), DEEP]; stage.update(); },
      steam: () => { [place, time[1]] = [1, 40]; stage.update(); },
    },
  };
});
