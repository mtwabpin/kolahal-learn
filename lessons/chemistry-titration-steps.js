// Why a titration curve jumps: a finger lifts the pH, and beside the curve stands how much base each step of 1 took.
visual('chemistry-titration-steps', (stage) => {
  const ACID = 25, KW = 1e-14, LOW = 1, TOPMOST = 12.4, STRONG = [0.1, 0.01, 0.001], DROP = 0.05;
  let kind = 0, pH = 1;
  const c = () => STRONG[kind], start = () => kind + 1, last = () => [TOPMOST, 11.5, 10.5][kind];
  /** How much base (mL) it takes to this pH, from the balance of the charges: H⁺ + Na⁺ = OH⁻ + Cl⁻. Acid and base are equally strong. */
  const volume = (p) => { const h = 10 ** -p, d = h - KW / h; return Math.max(0, ACID * (c() - d) / (c() + d)); };
  const W = 360, H = 318, RAIL = 20, svg = stage.svg(W, H, 'The curve of a titration, and how much base each step of the pH took');
  const plot = stage.plot({ svg, x: [0, 50], y: [0, 13], box: [64, 22, 216, 288], xStep: 25, yStep: 1, xSay: (v) => (v === 50 ? '50 mL' : v), ySay: (v) => (v % 2 ? '' : v) });
  svg.add('text', { x: 8, y: 12, class: 'e strong' }, 'pH');
  svg.add('text', { x: 226, y: 12, class: 'b strong' }, 'base for this step');
  plot.curve(() => 0, 'f', 0, 0);
  const whole = plot.points([[0, 0]], 'f dashed'), done = plot.points([[0, 0]], 'e bold');
  // A bar for each step from one whole pH to the next, all at the same scale as the axis of the volume.
  const PER = 152 / 50, steps = Array.from({ length: 12 }, (_, i) => ({
    low: i + 1, bar: svg.add('rect', { x: 228, y: plot.Y(i + 2) + 3.5, height: plot.Y(0) - plot.Y(1) - 7, rx: 2, class: 'b area' }), text: svg.add('text', { y: plot.Y(i + 1.5) + 4.5 }),
  }));
  svg.add('line', { x1: RAIL, x2: RAIL, y1: plot.Y(TOPMOST), y2: plot.Y(LOW), class: 'grid' });
  const line = svg.add('line', { class: 'e dashed' }), down = svg.add('line', { class: 'b dashed' }), dot = svg.add('circle', { r: 5, class: 'e dot' });
  const halo = svg.add('circle', { cx: RAIL, r: 16, class: 'e halo' }), grip = svg.add('circle', { cx: RAIL, r: 9, class: 'e grip' });
  const list = (from, to) => Array.from({ length: 120 }, (_, i) => from + (to - from) * i / 119).map((p) => [volume(p), p]);
  const words = (v) => (v < DROP * 0.8 ? '< 1 drop' : v < DROP * 1.5 ? '1 drop' : v < 1 ? `${say(v, 2)} mL` : `${say(v, 1)} mL`);
  function draw() {
    whole.redo(list(start(), last()));
    done.redo(list(start(), pH));
    const v = volume(pH), y = plot.Y(pH);
    svg.set(line, { x1: 66, x2: plot.X(v), y1: y, y2: y });
    svg.set(down, { x1: plot.X(v), x2: plot.X(v), y1: y, y2: plot.Y(0) });
    svg.set(dot, { cx: plot.X(v), cy: y });
    for (const s of steps) {
      const took = volume(Math.min(pH, s.low + 1)) - volume(s.low), wide = took * PER, on = s.low >= start() && pH > s.low + 1e-6;
      for (const e of [s.bar, s.text]) svg.show(e, on);
      svg.set(s.bar, { width: Math.max(wide, 0) });
      // A full step has its number, and one that is under way only its bar.
      svg.set(s.text, { x: 228 + wide + 6 }, pH >= s.low + 1 - 1e-6 ? words(took) : '');
    }
    for (const e of [halo, grip]) svg.set(e, { cy: y });
  }
  stage.drawn(draw);
  stage.numbers(() => { const v = volume(pH); return `**pH ${say(pH, 1)}** | base so far: [b:${say(v, 2)} mL]`; });
  const set = (v) => { pH = round(limit(snap(v, 0.1), start(), last()), 1); };
  stage.handle({
    at: () => [RAIL, plot.Y(pH)], way: 'upright', to: (x, y) => { const p = plot.yAt(y), whole = Math.round(p); set(Math.abs(p - whole) < 0.25 ? whole : p); }, // a finger finds the whole steps
    axes: [{ label: 'pH', min: LOW, max: TOPMOST, step: 0.1, get: () => pH, set, say: (v) => say(v, 1) }],
  });
  const choose = (i) => { if (i !== kind) { kind = i; pH = start(); } };
  stage.choice({ label: 'Acid and base, each in mol/L', options: ['0.1 mol/L', '0.01', '0.001'], get: () => kind, set: choose });
  const put = (i, p) => () => { choose(i); pH = p; stage.update(); }, still = (i, from, to) => () => !stage.held && kind === i && pH >= from && pH <= to;
  return {
    checks: { two: still(0, 2, 2), ten: still(0, 10, 10), thin: still(2, 10, 10) },
    solve: { two: put(0, 2), ten: put(0, 10), thin: put(2, 10) },
  };
});
