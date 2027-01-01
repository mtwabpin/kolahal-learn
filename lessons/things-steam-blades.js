// A wheel of a steam turbine, unrolled: fixed blades above turn the steam sideways, moving ones below turn it around. A finger pulls the wheel faster or slower.
// The way of the steam is calculated for blades that turn it straight around, as seen from the wheel (an impulse stage without friction).
visual('things-steam-blades', (stage) => {
  const STEAM = 400, DOWN = 150; // meters in a second: along the wheel when it comes out of the fixed blades, and downward all the time
  let wheel = 320, moved = 0;
  const push = (u = wheel) => 2 * (STEAM - u), power = (u = wheel) => push(u) * u / 1000; // newtons and kilowatts, for 1 kg of steam in a second
  const after = (u = wheel) => 2 * u - STEAM; // how fast the steam goes along when it leaves

  const W = 360, H = 318, FIX = 14, GAP = 66, ROW = 78, END = ROW + 62, STEP = 40;
  const svg = stage.svg(W, H, 'Two rows of bent blades with streams of steam between them, an arrow for the speed of the wheel, and bars for push and power');
  const cut = svg.add('clipPath', { id: 'steam-row' });
  cut.append(svg.add('rect', { x: 0, y: 0, width: W, height: 222 }));
  const view = svg.group({ 'clip-path': 'url(#steam-row)' });
  const streams = view.add('path', { class: 'a', style: 'stroke-width:7;stroke-opacity:.28;stroke-linejoin:round' });
  const dots = Array.from({ length: 60 }, () => view.add('circle', { r: 2.3, class: 'a solid plain' }));
  /** A fixed blade: the steam comes from above and leaves it slanted to the right. */
  for (let k = -3; k < 11; k++) view.add('path', { d: `M${k * STEP} ${FIX}C${k * STEP} ${FIX + 30} ${k * STEP + 12} ${GAP - 18} ${k * STEP + 52} ${GAP}C${k * STEP + 16} ${GAP - 10} ${k * STEP - 8} ${FIX + 34} ${k * STEP} ${FIX}Z`, class: 'f solid', style: 'stroke:var(--card);stroke-width:1' });
  const moving = view.group();
  for (let k = -3; k < 13; k++) moving.add('path', { d: `M${k * STEP} ${ROW}Q${k * STEP + 42} ${(ROW + END) / 2} ${k * STEP} ${END}Q${k * STEP + 21} ${(ROW + END) / 2} ${k * STEP} ${ROW}Z`, class: 'e solid', style: 'stroke:var(--card);stroke-width:1' });
  svg.add('text', { x: 354, y: 12, class: 'end' }, 'fixed blades');
  // What steam still has when it leaves.
  const left = svg.arrow('a heavy'), leaves = svg.add('text', { y: 218, class: 'a middle' });
  // The speed of the wheel, as an arrow to pull.
  const A0 = 24, AY = 240, V = 0.62, arrow = svg.arrow('e heavy'), grip = [svg.add('circle', { cy: AY, r: 14, class: 'e halo' }), svg.add('circle', { cy: AY, r: 8, class: 'e grip' })];
  svg.add('path', { d: `M${A0} ${AY - 8}v16M${A0 + STEAM * V} ${AY - 8}v16`, class: 'f' });
  const speed = svg.add('text', { x: A0 + STEAM * V + 24, y: AY + 5, class: 'e strong' });
  const B0 = 84, WIDE = 190, bars = [['c', 'push', 272, 800, 'N'], ['b', 'power', 298, 80, 'kW']].map(([c, name, y, most, unit]) => {
    svg.add('text', { x: B0 - 10, y: y + 5, class: `${c} end` }, name);
    svg.add('rect', { x: B0, y: y - 7, width: WIDE, height: 14, rx: 4, class: 'f', style: 'stroke-opacity:.5' });
    return { bar: svg.add('rect', { x: B0, y: y - 7, height: 14, rx: 4, class: `${c} solid plain` }), text: svg.add('text', { x: B0 + WIDE + 12, y: y + 5, class: 'strong' }), most, unit };
  });

  // Time runs slowly: RATE units in a second for 1 m/s. So the steam needs as long for the moving blades as the picture says.
  const LOW = 205, LASTS = 6.25, RATE = LOW / LASTS / DOWN;
  let shift = 14; // how far the moving blades have come
  /** Where the steam is between the fixed blades and under them: its speed to the side grows from 0. */
  const before = (y) => { const q = limit((y - FIX) / (GAP - FIX), 0, 1); return 20 + 52 * q ** 2.4 + Math.max(Math.min(y, ROW) - GAP, 0) * STEAM / DOWN; };
  /** The middle between two moving blades, as seen from them. */
  const between = (y) => 20 + 16 * Math.sin(Math.PI * limit((y - ROW) / (END - ROW), 0, 1));
  /** The place of a bit of steam at the height y that came through the gap k: it goes with the moving blades while it is between them. */
  function place(k, y) {
    const x = k * STEP + before(y), home = shift - (y - ROW) / (LOW / LASTS) * RATE * wheel; // where the blades were when it came to them, or will be
    const enters = k * STEP + before(ROW), slot = home + Math.round((enters - home - 20) / STEP) * STEP;
    if (y < ROW) return x + (slot + 20 - enters) * limit((y - GAP + 14) / (ROW - GAP + 14), 0, 1);
    return slot + between(y) + (Math.min(y, END) - ROW) / DOWN * wheel + Math.max(y - END, 0) * after() / DOWN;
  }
  function draw() {
    const rail = (from, to, x) => Array.from({ length: 16 }, (_, i) => { const y = from + (to - from) * i / 15; return `${round(x(y), 1)} ${round(y, 1)}`; }).join('L'), d = [];
    for (let k = -3; k < 11; k++) d.push(`M${rail(0, GAP + 2, (y) => k * STEP + before(y))}`, `M${rail(ROW, END, (y) => shift % STEP + k * STEP + between(y))}`);
    svg.set(streams, { d: d.join('') });
    dots.forEach((e, i) => { const y = ((i * 0.618034 + moved / LASTS) % 1) * LOW; svg.set(e, { cx: place((i * 7) % 16 - 6, y), cy: y }); });
    svg.set(moving.root, { transform: `translate(${round(shift % STEP, 1)} 0)` });
    const a = after(), m = 180;
    left.to(m - a * 0.11, 168, m + a * 0.11, 168 + 34, 12);
    svg.set(leaves, { x: 180 }, `leaves ${Math.abs(a) < 6 ? 'straight down' : a > 0 ? `to the right, ${Math.round(a)} m/s` : `to the left, ${Math.round(-a)} m/s`}`);
    const x = A0 + wheel * V;
    arrow.to(A0, AY, x - 8, AY, 12);
    for (const e of grip) svg.set(e, { cx: x });
    svg.set(speed, {}, `${wheel} m/s`);
    [push(), power()].forEach((v, i) => { const b = bars[i]; svg.set(b.bar, { width: WIDE * v / b.most }); svg.set(b.text, {}, `${Math.round(v)} ${b.unit}`); });
  }
  const set = (v) => { wheel = limit(snap(v, 10), 0, STEAM); };
  stage.drawn(draw);
  stage.motion((s) => { moved += s; shift += s * RATE * wheel; draw(); }, { go: !stage.calm });
  stage.handle({ at: () => [A0 + wheel * V, AY], way: 'sideways', to: (x) => set((x - A0) / V), axes: [{ label: 'How fast the wheel turns', min: 0, max: STEAM, step: 10, get: () => wheel, set, say: (v) => `${v} meters in a second` }] });
  const go = (v) => () => { wheel = v; stage.update(); };
  return {
    checks: { still: () => !stage.held && wheel === 0, same: () => !stage.held && wheel === STEAM, best: () => !stage.held && Math.abs(wheel - 200) <= 10 },
    solve: { still: go(0), same: go(STEAM), best: go(200) },
  };
});
