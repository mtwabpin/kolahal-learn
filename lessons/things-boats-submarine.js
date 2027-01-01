// A submarine cut open. Water in the large tanks takes it down, and the small tank inside decides whether it sinks, rises or hangs. The deeper it is, the more its hull is squeezed, and the less water it pushes away.
visual('things-boats-submarine', (stage) => {
  // In tonnes. With [EVEN] t in the small tank it weighs as much as the water it pushes away at the surface, and for each 20 m of depth it is squeezed by 1 t. Invented, but of the right kind.
  const MAIN = 150, EVEN = 12, SQUEEZE = 1 / 20, FLOOR = 220, MOST = 16, QUICK = 1.7;
  let depth = 0, full = 0, water = 15, flood = false, speed = 0, time = 0;
  const extra = () => water - EVEN + depth * SQUEEZE - MAIN * (1 - full); // more weight than the water it pushes away: it sinks
  function step(s) {
    for (let left = s; left > 1e-6; left -= 0.02) {
      const dt = Math.min(left, 0.02);
      time += dt;
      full = limit(full + (flood ? 1 : -1) * dt / 2.6, 0, 1);
      speed = limit(extra() * QUICK, -45, 24);
      const was = depth;
      depth = limit(depth + speed * dt, 0, FLOOR);
      if (depth === was) speed = 0;
    }
  }
  const moves = () => Math.abs(speed) > 0.01 || (flood ? full < 1 : full > 0);

  const W = 360, H = 312, CX = 158, CY = 166, M = 2.1;
  const svg = stage.svg(W, H, 'A submarine cut open, with a tank at each end and a small one in the middle, and a scale for its depth');
  const SEA = `sea${Stage.count = (Stage.count ?? 0) + 1}`, ENDS = `ends${Stage.count = Stage.count + 1}`, sea = svg.add('rect', { x: 2, width: 312, class: 'a area plain', style: 'fill-opacity:.15' });
  svg.add('clipPath', { id: SEA }).append(svg.add('rect', { x: 2, y: 48, width: 312, height: H - 50 }));
  const view = svg.group({ 'clip-path': `url(#${SEA})` }), specks = view.add('path', { class: 'f', style: 'stroke-width:3.5;stroke-linecap:round;stroke-opacity:.55' }), top = view.add('path', { class: 'a bold' }), ground = view.add('path', { class: 'f area bold' });
  // The boat. Outside the thin hull with the large tanks, open to the sea below; inside the strong one.
  const SHELL = `M${CX - 142} ${CY + 2}C${CX - 138} ${CY - 34} ${CX - 104} ${CY - 46} ${CX - 72} ${CY - 46}H${CX + 76}C${CX + 110} ${CY - 46} ${CX + 138} ${CY - 20} ${CX + 142} ${CY + 2}C${CX + 138} ${CY + 24} ${CX + 110} ${CY + 46} ${CX + 76} ${CY + 46}H${CX - 72}C${CX - 104} ${CY + 46} ${CX - 138} ${CY + 38} ${CX - 142} ${CY + 2}Z`;
  const boat = svg.group();
  boat.add('path', { d: `M${CX - 22} ${CY - 46}V${CY - 78}H${CX + 22}L${CX + 30} ${CY - 46}`, class: 'f area bold', style: 'fill:color-mix(in srgb, var(--muted) 30%, var(--card));fill-opacity:1' });
  boat.add('path', { d: SHELL, style: 'fill:var(--card);stroke:none' });
  svg.add('clipPath', { id: ENDS }).append(svg.add('path', { d: SHELL }));
  const inEnds = boat.group({ 'clip-path': `url(#${ENDS})` }), wet = [0, 1].map((i) => inEnds.add('rect', { x: i ? CX + 84 : CX - 144, width: 60, height: 100, class: 'a area plain', style: 'fill-opacity:.5' }));
  boat.add('path', { d: SHELL, class: 'f bold' });
  const strong = boat.add('rect', { x: CX - 84, width: 168, rx: 20, class: 'e bold', style: 'fill:var(--card)' });
  for (const s of [-1, 1]) boat.add('path', { d: `M${CX + s * 112 - 9} ${CY + 42}h18`, style: 'stroke:var(--card);stroke-width:9' });
  const vents = [0, 1].map(() => boat.add('path', { class: 'b bold' })), bubbles = svg.add('path', { class: 'f', style: 'stroke-width:5;stroke-linecap:round' });
  boat.add('text', { x: CX - 113, y: CY + 6, class: 'middle' }, 'tank');
  boat.add('text', { x: CX + 113, y: CY + 6, class: 'middle' }, 'tank');
  const TX = CX - 27, TW = 54, LOW = CY + 32, PER = 58 / MOST, tank = boat.add('rect', { x: TX, width: TW, class: 'a area plain', style: 'fill-opacity:.55' }), line = boat.add('path', { class: 'a bold' });
  boat.add('path', { d: `M${TX} ${CY - 30}V${LOW}H${TX + TW}V${CY - 30}`, class: 'f bold' });
  boat.add('path', { d: `M${CX - 66} ${CY + 30}v-16h10v16M${CX - 66} ${CY + 22}h-8M${CX + 46} ${CY + 30}h22v-10h-22z`, class: 'f' });
  const halo = boat.add('circle', { cx: CX, r: 14, class: 'a halo' }), grip = boat.add('circle', { cx: CX, r: 8, class: 'a grip' });
  const arrow = svg.arrow('c heavy');
  // The depth, at the right.
  const DX = 330, D = (d) => 62 + d * (236 / FLOOR), mark = svg.add('path', { class: 'e solid' });
  svg.add('path', { d: `M${DX} ${D(0)}V${D(FLOOR)}${[0, 50, 100, 150, 200].map((d) => `M${DX} ${D(d)}h7`).join('')}`, class: 'axis' });
  const marks = [0, 100, 200].map((d) => svg.add('text', { x: W - 2, y: D(d) - 5, class: 'end' }, d));
  const says = svg.add('text', { x: 6, y: 20, class: 'strong' }), more = svg.add('text', { x: 6, y: 39 });
  const level = () => LOW - water * PER, float = () => (depth > 0 ? 0 : 1 - full);
  function draw() {
    const x = extra(), surface = CY - 54 - depth * M + float() * 27;
    svg.set(sea, { y: Math.max(48, surface), height: H - 2 - Math.max(48, surface) });
    svg.set(top, { d: `M2 ${round(surface, 1)}H314` });
    svg.show(top, surface > 48);
    svg.set(ground, { d: `M0 ${CY + 48 + (FLOOR - depth) * M}l60 -3l70 4l80 -3l110 3V${H + 40}H0Z` });
    let s = '';
    for (let i = 0; i < 16; i++) { const px = 12 + (i * 83) % 296, py = ((i * 131 - depth * M) % 290 + 290) % 290 + 40; if (py > surface + 5) s += `M${px} ${round(py, 1)}h.01`; }
    svg.set(specks, { d: s });
    for (const e of wet) svg.set(e, { y: CY + 48 - full * 96 });
    const slim = depth / FLOOR * 7; // squeezed: drawn far larger than it is
    svg.set(strong, { y: CY - 38 + slim / 2, height: 76 - slim });
    vents.forEach((v, i) => { const vx = CX + (i ? 100 : -100); svg.set(v, { d: flood ? `M${vx - 8} ${CY - 41}l6 -12` : `M${vx - 9} ${CY - 42}h18`, style: 'stroke-width:4' }); });
    const air = flood ? full < 1 : full > 0;
    svg.show(bubbles, air);
    svg.set(bubbles, { d: air ? [-112, 112].flatMap((o) => [0, 1, 2, 3].map((k) => { const r = (time * 1.6 + k / 4) % 1; return `M${round(CX + o + 5 * Math.sin(k * 2 + time * 5), 1)} ${round(flood ? CY - 54 - r * 34 : CY + 54 + r * 30, 1)}h.01`; })).join('') : '' });
    svg.set(tank, { y: level(), height: LOW - level() });
    svg.set(line, { d: `M${TX} ${level()}h${TW}` });
    for (const e of [halo, grip]) svg.set(e, { cy: level() });
    const long = full === 1 ? limit(x * 9, -58, 58) : 0;
    if (Math.abs(long) < 2) arrow.to(0, 0, 0, 0); else if (long > 0) arrow.to(CX + 56, CY + 54, CX + 56, CY + 54 + Math.max(14, long)); else arrow.to(CX + 56, CY - 52, CX + 56, CY - 52 + Math.min(-14, long));
    svg.set(mark, { d: `M${DX - 2} ${D(depth)}l-12 -7v14Z` });
    marks.forEach((m, i) => svg.show(m, Math.abs(D(depth) - D([0, 100, 200][i])) > -1));
    const lies = depth >= FLOOR - 0.01, hangs = full === 1 && depth > 0 && !lies && Math.abs(x) <= 0.3;
    svg.set(says, { class: `${hangs ? 'd' : 'f'} strong`, style: hangs ? null : 'fill:var(--text)' }, depth === 0 && full < 1 ? (flood ? 'the tanks fill' : full > 0 ? 'the tanks empty' : 'it floats') : lies && speed <= 0 && x > 0 ? 'it lies on the ground' : hangs ? 'it hangs' : x > 0 ? 'it sinks' : depth === 0 ? 'it stays up' : 'it rises');
    svg.set(more, {}, full < 1 ? '' : Math.abs(x) < 0.05 ? 'as heavy as the water it pushes away' : `${say(Math.abs(x), 1)} t ${x > 0 ? 'heavier' : 'lighter'} than the water it pushes away`);
  }
  step(0);
  stage.drawn(draw);
  stage.numbers(() => `Depth **${Math.round(depth)} m** | In the small tank [a:${say(water, 1)} t]`);
  const run = stage.motion((s) => { step(s); if (moves()) { stage.update(); } else { run.rest(); stage.update(); } }, { go: false, held: false });
  const on = () => { if (stage.calm) step(6); else run.go(); };
  const fill = (v) => { const next = limit(snap(v, 0.5), 0, MOST); if (next !== water) { water = next; on(); } };
  stage.handle({ at: () => [CX, level()], way: 'upright', to: (_, y) => fill((LOW - y) / PER), axes: [{ label: 'Water in the small tank', min: 0, max: MOST, step: 0.5, get: () => water, set: fill, say: (v) => `${say(v, 1)} tonnes` }] });
  stage.buttons([[() => (flood ? 'Blow the tanks empty' : 'Flood the tanks'), () => { flood = !flood; on(); }]]);
  const calmly = (d) => full === 1 && Math.abs(depth - d) <= 25 && Math.abs(extra()) <= 0.3;
  const at = (d, w) => () => { run.rest(); [flood, full, depth, water] = [true, 1, d, w]; step(0.02); stage.update(); };
  const sinkTo = async (f, d) => { for (let k = 0; k < 40 && depth < d; k++) await f.wait(0.6); }; // a wait of 0.5 or less lets no time pass while the film is tried out
  return {
    checks: { dive: () => full === 1 && depth >= 20, hang: () => calmly(100), deep: () => calmly(175), up: () => depth === 0 && full === 0 && !flood && time > 3 },
    solve: { dive: at(45, 15), hang: at(100, 7), deep: at(170, 3.5), up: () => { at(20, 10)(); flood = false; step(9); stage.update(); } },
    film: {
      dive: async (f) => { await f.press('Flood the tanks', 2.5); await sinkTo(f, 21); },
      hang: async (f) => { if (full < 1) { await f.press('Flood the tanks', 2.5); } await sinkTo(f, 76); await f.set(0, round((EVEN - depth * SQUEEZE - 1) * 2) / 2); await f.set(0, snap(EVEN - depth * SQUEEZE, 0.5)); await f.wait(1); },
      deep: async (f) => { await f.set(0, 10); await sinkTo(f, 150); await f.set(0, snap(EVEN - depth * SQUEEZE - 1, 0.5)); await f.set(0, snap(EVEN - depth * SQUEEZE, 0.5)); await f.wait(1); },
      up: async (f) => { await f.press('Blow the tanks empty', 4.5); },
    },
  };
});
