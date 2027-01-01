// A cooktop that heats with a magnet: a flat coil under glass, and a pan above it that a finger lifts. How much heat the pan gets is worked out from the
// field at its bottom and from what its metal does with the ring currents there.
visual('things-induction-pan', (stage) => {
  const FULL = 1800, REACH = 30, MOST = 60, WATER = 4186 * 80; // W for an example; mm in which the field falls to a third; mm; J for a liter from 20 to 100 °C
  // What the bottom's surface resists, compared with steel: at 24 kHz copper lets the same current pass with a 56th of the heat. Glass leads none.
  const POTS = [{ name: 'Steel', heat: 1, ring: 1 }, { name: 'Copper', heat: 1 / 56, ring: 1 }, { name: 'Glass', heat: 0, ring: 0 }];
  let up = 50, kind = 0, phase = 0.9;
  const field = () => Math.exp(-up / REACH), ring = () => field() * POTS[kind].ring, power = () => FULL * field() ** 2 * POTS[kind].heat, minutes = () => WATER / power() / 60;

  const W = 360, H = 318, CX = 150, GLASS = 232, COIL = 272, MM = 1.55, svg = stage.svg(W, H, 'A pan over a cooktop that is cut open: below the glass lies a flat coil');
  const bottom = () => GLASS - 14 - up * MM;
  const oval = (x, y, rx) => `M${x - rx} ${round(y, 1)}A${rx} ${round(rx * 0.24, 1)} 0 0 0 ${x + rx} ${round(y, 1)}A${rx} ${round(rx * 0.24, 1)} 0 0 0 ${x - rx} ${round(y, 1)}Z`;
  // The coil: a flat spiral of copper wire.
  svg.add('path', { d: `M${Array.from({ length: 145 }, (_, k) => { const a = k * Math.PI / 18, r = 20 + k / 144 * 76; return `${round(CX + r * Math.cos(a), 1)} ${round(COIL + r * 0.24 * Math.sin(a), 1)}`; }).join('L')}`, class: 'b', style: 'stroke-width:3.5' });
  const coilWay = svg.add('path', { class: 'b solid' });
  svg.add('text', { x: CX + 118, y: COIL + 12, class: 'b' }, 'coil');
  const back = svg.add('path', { class: 'a' });
  svg.add('path', { d: `M14 ${GLASS + 12}L44 ${GLASS - 22}H300L330 ${GLASS + 12}Z`, class: 'f area', style: 'fill-opacity:.2' });
  svg.add('path', { d: `M14 ${GLASS + 12}v6H330v-6`, class: 'f' });
  svg.add('text', { x: 356, y: GLASS - 8, class: 'end' }, 'glass');
  const pan = svg.group(), HIGH = 74, RX = 100;
  pan.add('path', { d: oval(CX, 0, RX), class: 'f area bold' });
  const hot = pan.add('path', { d: oval(CX, 0, RX - 2), class: 'c solid plain' });
  const rings = [84, 62, 40].map((r) => ({ r, line: pan.add('path', { d: oval(CX, 0, r), class: 'c' }), heads: (r === 62 ? [] : [0, 1]).map(() => pan.add('path', { class: 'c solid' })) }));
  pan.add('path', { d: `M${CX - RX} 0V${-HIGH}M${CX + RX} 0V${-HIGH}`, class: 'f bold' });
  pan.add('path', { d: `M${CX - RX} ${-HIGH + 20}A${RX} ${RX * 0.24} 0 0 0 ${CX + RX} ${-HIGH + 20}A${RX} ${RX * 0.24} 0 0 0 ${CX - RX} ${-HIGH + 20}V0A${RX} ${RX * 0.24} 0 0 0 ${CX + RX} 0V${-HIGH + 20}`, class: 'd area plain', style: 'fill-opacity:.1' });
  pan.add('path', { d: oval(CX, -HIGH, RX), class: 'f bold' });
  pan.add('path', { d: `M${CX + RX} ${-HIGH + 22}H${CX + RX + 62}`, class: 'f', style: 'stroke-width:11' });
  const bubbles = [[-60, -20], [-30, -34], [5, -16], [34, -30], [64, -22], [-8, -44], [50, -46], [-46, -46]].map(([x, y]) => pan.add('circle', { cx: CX + x, cy: y, r: 3.5, class: 'd' }));
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const name = svg.add('text', { x: 346, y: 24, class: 'strong end' }), why = svg.add('text', { x: 346, y: 43, class: 'end' });
  const at = () => [CX + RX + 50, bottom() - HIGH + 22];

  function draw() {
    const y = bottom(), s = Math.sin(phase), k = ring();
    svg.set(pan.root, { transform: `translate(0 ${round(y, 1)})` });
    for (const e of [halo, grip]) svg.set(e, { cx: at()[0], cy: at()[1] });
    // Field lines: up through the middle of the coil, out and down again. Steel gathers them in its bottom, currents in copper keep them below it, glass does nothing.
    const line = (x, r, tall, side) => `M${CX + side * x} ${COIL}C${CX + side * x} ${round(COIL - tall * 1.25, 1)} ${CX + side * (x + r)} ${round(COIL - tall * 1.25, 1)} ${CX + side * (x + r)} ${COIL}C${CX + side * (x + r)} ${COIL + 26} ${CX + side * x} ${COIL + 26} ${CX + side * x} ${COIL}`;
    const room = COIL - y, free = [66, 98, 132], most = POTS[kind].ring ? room - (kind === 1 ? 7 : -3) : 1e3;
    const lines = free.map((f, i) => [22 - i * 8, 66 + i * 22, Math.min(f, most + i * 1.5)]);
    svg.set(back, { d: lines.flatMap(([x, r, t]) => [line(x, r, t, 1), line(x, r, t, -1)]).join(''), style: `stroke-opacity:${round(0.25 + 0.6 * Math.abs(s), 2)};stroke-width:2` });
    const way = s > 0 ? 1 : -1, arrow = (x, yy, d, z = 7) => `M${round(x + d * z, 1)} ${round(yy, 1)}L${round(x - d * z * 0.6, 1)} ${round(yy - z * 0.75, 1)}V${round(yy + z * 0.75, 1)}Z`;
    svg.set(coilWay, { d: arrow(CX, COIL + 96 * 0.24, way, 8) + arrow(CX, COIL - 60 * 0.24, -way, 7), style: `fill-opacity:${round(Math.abs(s), 2)};stroke-opacity:${round(Math.abs(s), 2)}` });
    for (const g of rings) {
      const on = k > 0.03;
      svg.show(g.line, on);
      svg.set(g.line, { style: `stroke-width:${round(0.6 + 4 * k * Math.abs(s), 1)}` });
      // The ring current runs against the one in the coil.
      g.heads.forEach((h, i) => { svg.show(h, on); svg.set(h, { d: arrow(CX, (i ? -1 : 1) * g.r * 0.24, (i ? 1 : -1) * way, 3 + 3 * k), style: `fill-opacity:${round(Math.abs(s), 2)};stroke-opacity:${round(Math.abs(s), 2)}` }); });
    }
    const p = power() / FULL;
    svg.set(hot, { style: `fill-opacity:${round(0.6 * Math.sqrt(p) * (p > 0.02 ? 1 : 0.4), 2)};stroke:none` });
    bubbles.forEach((b, i) => svg.show(b, p > 0.12 + i * 0.1));
    svg.set(name, {}, POTS[kind].name.toLowerCase() + ' bottom');
    svg.set(why, {}, k < 0.03 ? 'no ring currents' : p < 0.03 && kind ? 'currents, hardly heat' : p < 0.1 ? 'too far away' : '');
  }
  stage.motion((s) => { phase += s * 2.2; draw(); }, { held: false });
  stage.drawn(draw);
  stage.numbers(() => `Heat in this pan: **${say(power(), 0)} W** | 1 L of water boils ${power() < 300 ? '**not at all**' : `in **${say(minutes(), 0)} min**`}`);
  const lift = (v) => { up = limit(v, 0, MOST); };
  stage.handle({
    at, way: 'upright', to: (x, y) => lift((GLASS - 14 - (y + HIGH - 22)) / MM),
    axes: [{ label: 'How high the pan is', min: 0, max: MOST, step: 2, get: () => up, set: lift, say: (v) => `${say(v)} mm over the glass` }],
  });
  stage.choice({ label: 'The bottom of the pan', options: POTS.map((p) => p.name), get: () => kind, set: (i) => { kind = i; } });
  const set = (k, v) => () => { kind = k; up = v; stage.update(); };
  return {
    checks: { down: () => kind === 0 && up <= 1, lift: () => kind === 0 && power() < FULL / 10, copper: () => kind === 1 && up <= 1, glass: () => kind === 2 && up <= 1 },
    solve: { down: set(0, 0), lift: set(0, 40), copper: set(1, 0), glass: set(2, 0) },
  };
});
