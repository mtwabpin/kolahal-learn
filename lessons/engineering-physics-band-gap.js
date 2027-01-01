// Why some solids conduct: a full band, an empty one over it, and the gap between them, which a finger makes wider or closes.
// Heat lifts electrons over the gap. How many there are is read on a scale of powers of ten.
visual('engineering-physics-band-gap', (stage) => {
  const W = 360, H = 300, EDGE = 226, UP = 30, LEFT = 92, RIGHT = 250, DEEP = 62, TALL = 40, SCALE = 292, LOW = 10, HIGH = 28, K = 8.617e-5;
  const KNOWN = [['Diamond', 5.5], ['GaN', 3.4], ['Silicon', 1.12]];
  let gap = 5.5, warm = 300; // in eV and K. A gap under 0 stands for bands that overlap
  /** The power of ten of the free electrons in a m³, with 2.5 · 10²⁵ places that count at 300 K in each band. */
  const power = () => (gap <= 0 ? 28.5 : Math.log10(2.5e25 * (warm / 300) ** 1.5) - gap / (2 * K * warm) / Math.LN10);
  const edge = () => EDGE - gap * UP, y = (p) => 284 - (limit(p, LOW, HIGH + 0.5) - LOW) / (HIGH - LOW) * 250;

  const svg = stage.svg(W, H, 'Two bands of energy with a gap between them, and a scale for the number of free electrons');
  for (const [name, e] of KNOWN) {
    svg.add('text', { x: LEFT - 16, y: EDGE - e * UP + 4, class: 'end' }, name);
    svg.add('line', { x1: LEFT - 11, x2: LEFT - 3, y1: EDGE - e * UP, y2: EDGE - e * UP, class: 'bold' });
  }
  svg.add('rect', { x: LEFT, y: EDGE, width: RIGHT - LEFT, height: DEEP, rx: 4, class: 'a area', style: 'fill-opacity:.55' });
  const upper = svg.add('rect', { x: LEFT, width: RIGHT - LEFT, height: TALL, rx: 4, class: 'f area' });
  svg.add('text', { x: (LEFT + RIGHT) / 2, y: EDGE + 46, class: 'middle strong' }, 'full');
  const above = svg.add('text', { x: (LEFT + RIGHT) / 2, class: 'middle strong' }, 'empty');
  const between = svg.add('path', { class: 'b bold' }), size = svg.add('text', { x: LEFT + 32, class: 'b strong' });
  const dots = svg.group();
  // The scale of powers of ten.
  svg.add('rect', { x: SCALE, y: y(HIGH), width: 14, height: y(LOW) - y(HIGH), rx: 7, class: 'f area plain', style: 'fill-opacity:.2' });
  const full = svg.add('rect', { x: SCALE, width: 14, rx: 7, class: 'd solid plain' });
  for (const p of [10, 16, 22, 28]) {
    svg.add('text', { x: SCALE + 20, y: y(p) + 5 }, '10');
    svg.add('text', { x: SCALE + 35, y: y(p) - 1, style: 'font-size:11px' }, String(p));
  }
  svg.add('text', { x: W, y: 14, class: 'end' }, 'free, per m³');
  const halo = svg.add('circle', { cx: 222, r: 14, class: 'e halo' }), grip = svg.add('circle', { cx: 222, r: 8, class: 'e grip' });
  stage.drawn(() => {
    const e = edge(), p = power();
    svg.set(upper, { y: e - TALL });
    svg.set(above, { y: e - TALL + 16 }, gap <= 0 ? '' : p > LOW ? 'nearly empty' : 'empty');
    svg.set(between, { d: gap > 0.3 ? `M${LEFT + 16} ${EDGE - 3}V${e + 3}M${LEFT + 11} ${EDGE - 3}h10M${LEFT + 11} ${e + 3}h10` : '' });
    svg.set(size, { y: (EDGE + e) / 2 + 5 }, gap > 0.8 ? `${say(gap)} eV` : '');
    const tall = y(LOW) - y(p);
    svg.show(full, tall > 1);
    svg.set(full, { y: y(p), height: tall });
    // One dot more for each power of ten: electrons above the gap, and the places they left below it.
    dots.clear();
    const count = limit(Math.round(p - LOW), 0, 18);
    for (let i = 0; i < count; i++) {
      const x = LEFT + 10 + (i % 9) * 12.5, row = Math.floor(i / 9) * 10;
      dots.add('circle', { cx: x, cy: e - 7 - row, r: 4, class: 'a solid plain' });
      if (gap > 0) dots.add('circle', { cx: x, cy: EDGE + 8 + row, r: 4, class: 'c', style: 'fill:var(--card)' });
    }
    for (const c of [halo, grip]) svg.set(c, { cy: e });
  });
  const kind = () => (gap <= 0 ? 'metal' : gap > 4 ? 'insulator' : 'semiconductor');
  stage.numbers(() => `${gap <= 0 ? 'No [b:gap]' : `[b:Gap] ${say(gap)} eV`}: **${kind()}** | [d:Free] electrons: ${gap <= 0 ? 'over $10^{28}$' : power() < LOW ? 'almost none' : `about $10^{${Math.round(power())}}$`}`);
  const put = (v, near) => { gap = limit(snap(v, 0.02), -0.4, 5.9); for (const [, e] of KNOWN) if (Math.abs(gap - e) < near) gap = e; };
  stage.handle({
    at: () => [222, edge()], way: 'upright', to: (_, py) => put((EDGE - py) / UP, 0.11),
    axes: [{ label: 'The gap', min: -0.4, max: 5.9, step: 0.1, get: () => gap, set: (v) => put(v, 0.05), say: () => `${say(gap)} electronvolts, ${kind()}` }],
  });
  stage.slider({ label: 'Temperature', color: 'c', min: 200, max: 800, step: 20, get: () => warm, set: (v) => { warm = v; }, say: (v) => `${v} K` });
  const silicon = () => !stage.held && gap === 1.12, go = (g, t) => () => { [gap, warm] = [g, t]; stage.update(); };
  return {
    checks: { silicon: () => silicon() && warm === 300, hot: () => silicon() && power() >= 20, metal: () => !stage.held && gap <= 0 },
    solve: { silicon: go(1.12, 300), hot: go(1.12, 500), metal: go(-0.2, 500) },
  };
});
