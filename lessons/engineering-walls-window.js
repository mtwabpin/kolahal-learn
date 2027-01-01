// A window cut open. The temperature against the thickness, and below it against the resistance, where it is one straight line.
visual('engineering-walls-window', (stage) => {
  const IN = 20, OUT = -10, INSIDE = 0.1, OUTSIDE = 0.025; // °C, and the two films of air, 1/10 and 1/40 m²·K/W
  const GLASS = 0.78, AIR = 0.026, BARE = 0.89, COATED = 0.1, DEW = 9.3; // W/(m·K), emissivities, and where 20 °C and 50% humidity give drops
  let kind = 0, glass = 4, gap = 4; // one pane, two, two with a coating; mm
  // Through the gap heat goes two ways at once: through still air, and as radiation from pane to pane, taken at a mean of 5 °C.
  const radiation = () => 4 * 5.67e-8 * 278.15 ** 3 / (1 / BARE + 1 / (kind === 2 ? COATED : BARE) - 1);
  const gapR = () => 1 / (AIR / (gap / 1000) + radiation());
  /** The layers from the room to the outside: what, thickness in mm, resistance. */
  const layers = () => {
    const pane = (mm) => ['glass', mm, mm / 1000 / GLASS];
    return [['film', 0, INSIDE], ...(kind ? [pane(4), ['gap', gap, gapR()], pane(4)] : [pane(glass)]), ['film', 0, OUTSIDE]];
  };
  const total = () => layers().reduce((s, l) => s + l[2], 0), loss = () => (IN - OUT) / total(), face = () => IN - loss() * INSIDE;

  const W = 360, H = 318, LEFT = 112, MM = 6, TOP = 16, FOOT = 142, Y = (t) => 26 + (IN - t) * 3.4, RX = 28, RS = 590, Y2 = (t) => 204 + (IN - t) * 2.9;
  const svg = stage.svg(W, H, 'A window cut open, with the temperature from the warm room to the cold outside. Below, the same against the resistance');
  svg.add('path', { d: `M0 ${Y(DEW)}H${LEFT}`, class: 'a dashed' });
  svg.add('text', { x: 4, y: Y(DEW) + 17, class: 'a' }, '9.3 °C: drops');
  const body = svg.group(), drops = svg.group(), line = svg.add('path', { class: 'c bold' }), dot = svg.add('circle', { cx: LEFT, r: 5, class: 'c dot' });
  svg.add('text', { x: 4, y: Y(IN) - 7 }, 'room 20 °C');
  svg.add('text', { x: 356, y: Y(OUT) + 18, class: 'end' }, 'outside −10 °C');
  const heat = svg.add('path', { class: 'c area' });
  svg.add('text', { x: 318, y: 92, class: 'middle c' }, 'heat');
  const halo = svg.add('circle', { r: 14, cy: FOOT + 12, class: 'e halo' }), grip = svg.add('circle', { r: 8, cy: FOOT + 12, class: 'e grip' });
  svg.add('text', { x: RX, y: 192 }, 'the same, against the resistance');
  const chain = svg.group(), straight = svg.add('path', { class: 'c bold' }), dot2 = svg.add('circle', { r: 5, cx: RX + INSIDE * RS, class: 'c dot' });
  const LOOK = { film: 'b', glass: 'f', gap: 'd' };
  function draw() {
    const q = loss(), t1 = face();
    for (const g of [body, chain, drops]) g.clear();
    let x = LEFT, t = IN, r = RX;
    const way = [];
    layers().forEach(([what, mm, res], i, all) => {
      const next = t - q * res, wide = mm * MM;
      if (what === 'film') {
        // Against the surface the air is cooled or warmed over a thin layer. Its shape is only sketched.
        const from = i ? x : x - 46, side = i ? 1 : -1;
        body.add('rect', { x: from, y: TOP, width: 46, height: FOOT - TOP, class: 'b area plain', style: 'fill-opacity:.12' });
        const pts = Array.from({ length: 13 }, (_, k) => { const d = k / 12 * 46, e = Math.exp(-d / 9), wall = i ? t : next, air = i ? next : t; return [x + side * d, Y(air + (wall - air) * e)]; });
        way.push(...(i ? pts : pts.reverse()));
      } else {
        body.add('rect', { x, y: TOP, width: wide, height: FOOT - TOP, class: what === 'glass' ? 'f area' : 'd area plain', style: what === 'glass' ? '' : 'fill-opacity:.16' });
        x += wide;
        way.push([x, Y(next)]);
      }
      chain.add('rect', { x: r, y: 202, width: res * RS, height: 92, class: `${LOOK[what]} area plain` });
      if (res * RS > 40) chain.add('text', { x: r + res * RS / 2, y: 311, class: 'middle' }, what === 'gap' ? 'gap' : 'room air');
      t = next;
      r += res * RS;
      if (i < all.length - 1) chain.add('path', { d: `M${round(r, 1)} 202V294`, class: 'f', style: 'stroke-opacity:.5;stroke-width:1' });
    });
    svg.set(line, { d: `M0 ${Y(IN)}L${way.map((p) => p.map((v) => round(v, 1)).join(' ')).join('L')}L360 ${Y(OUT)}` });
    svg.set(straight, { d: `M${RX} ${Y2(IN)}L${round(r, 1)} ${Y2(OUT)}` });
    svg.set(dot, { cy: Y(t1) });
    svg.set(dot2, { cy: Y2(t1) });
    const h = q / 231 * 20;
    svg.set(heat, { d: `M288 ${58 - h / 2}H328V${58 - h / 2 - 7}L350 58L328 ${58 + h / 2 + 7}V${58 + h / 2}H288Z` });
    if (t1 < DEW) for (let k = 0; k < 9; k++) drops.add('path', { d: `M${LEFT - 5 - k % 2 * 5} ${TOP + 8 + k * 13.5}q-4 7 0 8q4 -1 0 -8Z`, class: 'a solid' });
    const at = kind ? LEFT + (4 + gap) * MM : LEFT + glass * MM;
    for (const e of [halo, grip]) svg.set(e, { cx: at });
  }
  stage.drawn(draw);
  stage.numbers(() => `[c:Heat] ${is(loss(), 0)} W/m² | [c:●] surface in the room ${is(face(), 1)} °C | R ≈ ${total().toFixed(3)} m²·K/W`);
  const set = (mm) => { if (kind) gap = limit(Math.round(mm), 2, 12); else glass = limit(Math.round(mm), 4, 24); };
  stage.handle({
    at: () => [LEFT + (kind ? 4 + gap : glass) * MM, FOOT + 12], way: 'sideways', to: (x) => set((x - LEFT) / MM - (kind ? 4 : 0)),
    axes: [{ label: 'Thickness of the glass, or of the gap, in millimeters', min: 2, max: 24, step: 1, get: () => (kind ? gap : glass), set, say: (v) => `${say(v)} mm of ${kind ? 'gap' : 'glass'}` }],
  });
  stage.choice({ label: 'The window', options: ['One pane', 'Two', 'Two, coated'], get: () => kind, set: (i) => { kind = i; } });
  const go = (k, mm) => () => { kind = k; set(mm); stage.update(); };
  return {
    checks: {
      thick: () => !stage.held && kind === 0 && glass === 12,
      dry: () => !stage.held && kind === 1 && face() > DEW,
      coat: () => !stage.held && kind === 2 && loss() < 65,
    },
    solve: { thick: go(0, 12), dry: go(1, 12), coat: go(2, 12) },
  };
});
