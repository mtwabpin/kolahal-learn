// The resistance of a wire: it is made of equal blocks, one behind the other and side by side. A finger pulls its corner.
visual('physics-wire-blocks', (stage) => {
  // One block is 1 m long and 1 mm² thick. Its resistance in ohms is then the material's number in Ω·mm²/m.
  const KINDS = [['Toaster wire', 1], ['Copper', 0.017]], LONG = 10, THICK = 5;
  let kind = 0, long = 3, thick = 1, moved = 0;
  const block = () => KINDS[kind][1], ohms = () => block() * long / thick;

  const LEFT = 46, WIDE = 27, HIGH = 19, BASE = 160, LOW = 212, X = () => LEFT + long * WIDE, Y = () => BASE - thick * HIGH;
  const svg = stage.svg(360, 252, 'A wire of blocks between the two ends of a battery. Its corner can be pulled to make it longer or thicker');
  const loop = svg.add('path', { class: 'f heavy' }), shape = svg.group(), dots = Array.from({ length: 50 }, () => svg.add('circle', { r: 3.5, class: 'c dot', style: 'stroke-width:1' }));
  const blocks = Array.from({ length: LONG * THICK }, () => shape.add('rect', { width: WIDE - 2, height: HIGH - 2, rx: 3, class: 'b area' }));
  const grip = [svg.add('circle', { r: 14, class: 'b halo' }), svg.add('circle', { r: 8, class: 'b grip' })];
  const size = svg.add('text', { x: LEFT, y: BASE + 21, class: 'strong' });
  const sum = svg.add('text', { x: 180, y: 22, class: 'b strong middle' });
  // The battery.
  svg.add('rect', { x: 128, y: LOW - 12, width: 104, height: 24, rx: 6, style: 'fill:var(--card);stroke:none' });
  svg.add('rect', { x: 128, y: LOW - 12, width: 104, height: 24, rx: 6, class: 'f area bold' });
  svg.add('text', { x: 180, y: LOW + 5, class: 'middle' }, 'battery');
  svg.add('text', { x: 120, y: LOW - 7, class: 'strong end' }, '+');
  svg.add('text', { x: 240, y: LOW - 7, class: 'strong' }, '−');
  const key = svg.add('text', { x: 180, y: 244, class: 'middle' });

  function draw() {
    const x = X(), y = Y(), mid = (y + BASE) / 2;
    svg.set(loop, { d: `M${LEFT} ${BASE - HIGH / 2}H18V${LOW}H128M232 ${LOW}H342V${mid}H${x}` });
    blocks.forEach((b, i) => {
      const col = i % LONG, row = Math.floor(i / LONG), on = col < long && row < thick;
      svg.show(b, on);
      if (on) svg.set(b, { x: LEFT + col * WIDE + 1, y: BASE - (row + 1) * HIGH + 1 });
    });
    // The dots keep their distance. In a longer wire the same battery drives them more slowly.
    dots.forEach((d, i) => {
      const row = i % THICK, k = Math.floor(i / THICK), on = row < thick && k < long;
      svg.show(d, on);
      if (on) svg.set(d, { cx: LEFT + ((k + 0.5) * WIDE + moved) % (long * WIDE), cy: BASE - (row + 0.5) * HIGH });
    });
    for (const g of grip) svg.set(g, { cx: x, cy: y });
    svg.set(size, {}, `${long} m long, ${thick} mm² thick`);
    svg.set(sum, {}, `${long} in a row, ${thick} side by side: ${say(ohms(), 3)} Ω`);
    svg.set(key, {}, `One block: 1 m long, 1 mm² thick, ${block()} Ω`);
  }
  stage.drawn(draw);
  const setLong = (v) => { long = limit(Math.round(v), 1, LONG); }, setThick = (v) => { thick = limit(Math.round(v), 1, THICK); };
  stage.handle({
    at: () => [X(), Y()], to: (x, y) => { setLong((x - LEFT) / WIDE); setThick((BASE - y) / HIGH); },
    axes: [
      { label: 'Length', min: 1, max: LONG, step: 1, get: () => long, set: setLong, say: (v) => `${v} meters` },
      { label: 'Thickness', min: 1, max: THICK, step: 1, get: () => thick, set: setThick, say: (v) => `${v} square millimeters` },
    ],
  });
  stage.choice({ label: 'Material', options: KINDS.map((k) => k[0]), get: () => kind, set: (i) => { kind = i; } });
  stage.motion((s) => { moved += s * (kind ? 110 : 90 / long); draw(); }, { held: false });
  const solve = (k, l, t) => () => { kind = k; setLong(l); setThick(t); stage.update(); };
  return {
    checks: { long: () => !stage.held && !kind && long === 6 && thick === 1, thick: () => !stage.held && !kind && long === 6 && thick === 3, copper: () => !stage.held && kind === 1 && long === 6 && thick === 3 },
    solve: { long: solve(0, 6, 1), thick: solve(0, 6, 3), copper: solve(1, 6, 3) },
  };
});
