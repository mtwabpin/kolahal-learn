// The way of a bite: a finger pushes it along the tube from the mouth to the end. It gets smaller, and its parts leave the tube one after another.
visual('primary-bite-way', (stage) => {
  const W = 360, H = 330, USEFUL = 12, REST = 6, WATER = 9;
  const mix = (name, part, on = 'var(--card)') => `color-mix(in srgb, var(--${name}) ${part}%, ${on})`;
  // The parts of the way: how wide the tube is, and the hours at which a bite gets in and out of it.
  const WAY = [
    { name: 'Mouth', d: 'M84 40Q104 36 116 46', wide: 20, hours: [0, 1 / 60] },
    { name: 'Food pipe', d: 'M116 46Q120 52 120 62V112', wide: 13, hours: [1 / 60, 1.2 / 60] },
    { name: 'Stomach', d: 'M120 112Q124 126 140 130Q160 140 148 158Q136 172 112 166', wide: 36, hours: [1.2 / 60, 3] },
    { name: 'Small gut', d: 'M112 166Q92 166 86 180Q82 194 100 196H142Q156 196 156 206Q156 217 142 217H94Q80 217 80 227Q80 238 94 238H142Q156 238 156 248Q156 259 142 259H84Q74 259 66 262', wide: 14, hours: [3, 8] },
    { name: 'Large gut', d: 'M66 262Q48 262 48 244V196Q48 181 64 181Q76 184 90 180H160Q182 178 182 198V262Q182 282 160 282H132Q120 282 120 296V318', wide: 21, hours: [8, 32] },
  ];
  const svg = stage.svg(W, H, 'The way of food through the body: mouth, food pipe, stomach, small gut and large gut. Beside it the bite is shown large, and below that the blood');
  // The body around it.
  svg.add('path', { d: 'M74 22Q84 4 114 6Q148 10 146 44Q146 62 136 70V84Q140 92 170 96Q206 102 208 136V330H22V136Q24 102 62 96Q92 92 96 84V74Q82 76 78 68L76 52L66 48Z', style: `fill:${mix('warn', 20)};stroke:none` });
  const path = (d, color, width) => svg.add('path', { d, style: `stroke:${color};stroke-width:${width};fill:none` });
  // The large gut lies behind the small one, and each part has its edge.
  const order = [4, 3, 2, 1, 0];
  for (const i of order) { path(WAY[i].d, mix('bad', 75), WAY[i].wide + 3); path(WAY[i].d, mix('bad', i === 2 ? 34 : 26), WAY[i].wide); }
  const tubes = WAY.map((w) => svg.add('path', { d: w.d, style: 'stroke:none;fill:none' }));
  const long = tubes.map((p) => p.getTotalLength()), starts = long.map((_, i) => long.slice(0, i).reduce((a, b) => a + b, 0)), ALL = long.reduce((a, b) => a + b, 0);

  let s = 0; // how far the bite is, in units along the way
  const part = () => { let i = 0; while (i < 4 && s >= starts[i + 1]) i++; return i; };
  const spot = (v) => { let i = 0; while (i < 4 && v >= starts[i + 1]) i++; const p = tubes[i].getPointAtLength(limit(v - starts[i], 0, long[i])); return [p.x, p.y]; };
  /** How far it is through part i, from 0 to 1. */
  const through = (i) => limit((s - starts[i]) / long[i], 0, 1);
  const gone = { useful: () => Math.min(USEFUL, Math.floor(through(3) / 0.92 * USEFUL + 1e-9)), water: () => Math.min(6, Math.floor(through(3) / 0.9 * 6 + 1e-9)) + Math.min(2, Math.floor(through(4) / 0.8 * 2 + 1e-9)) };
  /** Into how many lumps the bite has come apart. */
  const lumps = () => (s < 6 ? 1 : through(0) < 1 && s < starts[1] ? 1 + Math.round(through(0) * 5) : part() < 2 ? 6 : 6 + Math.round(through(2) * 21));

  // The bite, large.
  const LENS = [286, 82, 64];
  svg.add('circle', { cx: LENS[0], cy: LENS[1], r: LENS[2], style: `fill:${mix('bad', 14)};stroke:${mix('bad', 75)};stroke-width:2.5` });
  const thread = svg.add('path', { class: 'f dashed' });
  const inside = svg.group();
  // The blood.
  svg.add('rect', { x: 226, y: 216, width: 122, height: 62, rx: 31, style: `fill:${mix('bad', 50)};stroke:none` });
  svg.add('text', { x: 287, y: 298, class: 'c strong middle' }, 'blood');
  const arrived = svg.group(), flow = svg.arrow('d bold');
  const name = svg.add('text', { x: 286, y: 168, class: 'strong middle' });
  const bite = svg.group();

  const KINDS = [...Array(USEFUL).fill('d'), ...Array(REST).fill('f'), ...Array(WATER).fill('a')];
  // Mixed: the kinds are spread over all places.
  const PLACE = KINDS.map((_, i) => { const k = (i * 11) % KINDS.length, r = 52 * Math.sqrt((k + 0.5) / KINDS.length); return [r * Math.cos(k * 2.39996), r * Math.sin(k * 2.39996), k]; });
  const left = (i) => { const n = gone.useful(), w = gone.water(); return i < USEFUL ? i >= n : i < USEFUL + REST ? true : i - USEFUL - REST >= w; };
  function draw() {
    inside.clear(); arrived.clear(); bite.clear();
    const [x, y] = spot(s), i = part(), n = lumps(), useful = gone.useful(), water = gone.water();
    svg.set(thread, { d: `M${x} ${y}L${LENS[0] - 62} ${LENS[1] + 14}` });
    // The lumps: parts that still hold together lie close around one middle.
    const whole = n >= KINDS.length, size = whole ? 0 : 52 / Math.sqrt(n);
    [...PLACE.keys()].sort((a, b) => PLACE[a][2] - PLACE[b][2]).forEach((j) => {
      const [px, py, k] = PLACE[j];
      if (!left(j)) return;
      let [ax, ay] = [px, py];
      if (!whole) {
        const l = k % n, r = n === 1 ? 0 : 38 * Math.sqrt((l + 0.5) / n), a = l * 2.39996, q = Math.floor(k / n), qr = size * 0.5 * Math.sqrt(q / Math.ceil(KINDS.length / n)), qa = q * 2.39996 + l;
        [ax, ay] = [r * Math.cos(a) + qr * Math.cos(qa) * 1.4, r * Math.sin(a) + qr * Math.sin(qa) * 1.4];
      }
      inside.add('circle', { cx: LENS[0] + ax, cy: LENS[1] + ay, r: whole ? 5 : limit(size * 0.42, 6, 13), class: `${KINDS[j]} dot` });
    });
    for (let k = 0; k < useful + water; k++) {
      const green = k < useful, q = green ? k : k - useful;
      arrived.add('circle', { cx: 247 + (green ? q % 6 : q) * (green ? 16 : 11.5), cy: green ? 231 + Math.floor(q / 6) * 15 : 263, r: 5, class: `${green ? 'd' : 'a'} dot` });
    }
    flow.show(false);
    if (i === 3 || (i === 4 && through(4) < 0.85)) flow.to(x + 15, y, Math.max(x + 34, 216), 242);
    svg.set(flow.line, { class: `${i === 3 ? 'd' : 'a'} bold` }); svg.set(flow.head, { class: `${i === 3 ? 'd' : 'a'} bold solid` });
    svg.set(name, {}, WAY[i].name);
    bite.add('circle', { cx: x, cy: y, r: 14, class: 'b halo' });
    bite.add('circle', { cx: x, cy: y, r: 8, class: 'b grip' });
  }
  stage.drawn(draw);
  const clock = () => {
    const i = part(), [a, b] = WAY[i].hours, h = a + (b - a) * through(i);
    return h < 0.03 ? (h < 1 / 120 ? 'The meal begins' : 'After about **1 minute**') : h < 0.95 ? `After about **${Math.max(5, Math.round(h * 12) * 5)} minutes**` : `After about **${Math.round(h)} ${Math.round(h) === 1 ? 'hour' : 'hours'}**`;
  };
  stage.numbers(clock);
  const go = (v) => { s = limit(v, 0, ALL); };
  stage.handle({
    at: () => spot(s),
    to: (x, y) => {
      // The nearest place on the way, but only a little ahead or behind: the bite can't jump from one loop to the next.
      let best = s, least = Infinity;
      for (let v = Math.max(0, s - 26); v <= Math.min(ALL, s + 26); v += 2) { const p = spot(v), d = Math.hypot(p[0] - x, p[1] - y); if (d < least) [best, least] = [v, d]; }
      go(ALL - best < 2 ? ALL : best);
    },
    axes: [{ label: 'The way of the bite', min: 0, max: 100, step: 1, get: () => round(s / ALL * 100, 1), set: (v) => go(v / 100 * ALL), say: () => WAY[part()].name }],
  });
  const STOPS = { stomach: () => starts[2] + long[2] * 0.97, blood: () => starts[3] + long[3] * 0.96, end: () => ALL };
  const solve = (k) => () => { go(STOPS[k]()); stage.update(); };
  return {
    checks: { stomach: () => s >= starts[2] + long[2] * 0.9, blood: () => gone.useful() === USEFUL, end: () => s >= ALL - 3 },
    solve: { stomach: solve('stomach'), blood: solve('blood'), end: solve('end') },
  };
});
