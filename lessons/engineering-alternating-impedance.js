// A resistor, a coil and a capacitor at an alternating voltage. The wave is pulled longer or shorter, and the arrow of each one's impedance grows, shrinks or stays.
visual('engineering-alternating-impedance', (stage) => {
  // Ω, H and F. At 100 Hz the coil and the capacitor have 100 Ω each. The period is in ms, the voltage's peak in V.
  const R = 150, L = 1 / TAU, C = 1e-4 / TAU, PEAK = 10, LOW = 4.5, HIGH = 22, WHAT = ['R', 'L', 'C', 'All three'];
  let what = 1, period = 10;
  const omega = () => TAU * 1000 / period, coil = () => omega() * L, cap = () => 1 / (omega() * C), has = (k) => what === k || what === 3;
  /** The impedance of the loop, as [real, imaginary]: in a row they add up. */
  const z = () => [has(0) ? R : 0, (has(1) ? coil() : 0) - (has(2) ? cap() : 0)], size = () => Math.hypot(...z()), angle = () => (size() ? Math.atan2(z()[1], z()[0]) : 0);
  const amps = () => PEAK / size(); // peak, in A

  const W = 360, H = 322, X = 58, Y = 101, PX = 0.385, svg = stage.svg(W, H, 'On the left the impedance as an arrow, on the right the circuit, and below the waves of voltage and current');
  svg.add('path', { d: `M14 ${Y}H150M${X} 8V194`, class: 'axis' });
  svg.add('text', { x: 152, y: Y + 17, class: 'end' }, 'real');
  svg.add('text', { x: X - 8, y: 17, class: 'end' }, 'j');
  const arrows = { r: svg.arrow('b heavy'), l: svg.arrow('d heavy'), c: svg.arrow('f heavy'), z: svg.arrow('e bold') }, words = Object.fromEntries([['r', 'b'], ['l', 'd'], ['c', ''], ['z', 'e strong']].map(([k, c]) => [k, svg.add('text', { class: c })]));
  const circuit = svg.group();
  const plot = stage.plot({ svg, x: [0, 23], y: [-1.15, 1.15], box: [12, 214, 350, 304], xStep: 5, yStep: 9, numbers: false });
  for (const t of [5, 10, 15, 20]) svg.add('text', { x: plot.X(t), y: 319, class: 'middle' }, t === 20 ? '20 ms' : t);
  const volt = plot.curve(() => 0, 'a bold'), amp = plot.curve(() => 0, 'c bold');
  const grip = [svg.add('circle', { r: 14, class: 'a halo' }), svg.add('circle', { r: 8, class: 'a grip' })];

  function wires() {
    circuit.clear();
    const [x1, x2, y1, y2] = [206, 326, 42, 160], ym = (y1 + y2) / 2, xm = (x1 + x2) / 2 + 6, hide = 'fill:var(--card)';
    circuit.add('path', { d: `M${x1} ${y1}H${x2}V${y2}H${x1}Z`, class: 'f bold' });
    circuit.add('circle', { cx: x1, cy: ym, r: 17, class: 'a bold', style: hide });
    circuit.add('path', { d: `M${x1 - 9} ${ym}q4.5 -9 9 0t9 0`, class: 'a bold' });
    circuit.add('text', { x: x1 - 13, y: ym - 19, class: 'a middle' }, '+');
    circuit.add('text', { x: x1 - 13, y: ym + 28, class: 'a middle' }, '−');
    circuit.add('text', { x: x1 + 23, y: ym + 5, class: 'a' }, '10 V peak');
    if (has(0)) { circuit.add('rect', { x: xm - 22, y: y1 - 9, width: 44, height: 18, rx: 2, class: 'b bold', style: hide }); circuit.add('text', { x: xm, y: y1 - 17, class: 'b middle' }, 'R  150 Ω'); }
    if (has(1)) {
      circuit.add('path', { d: `M${x2} ${ym - 24}V${ym + 24}`, style: 'stroke:var(--card);stroke-width:6' });
      circuit.add('path', { d: `M${x2} ${ym - 24}${'a9 6 0 0 1 0 12'.repeat(4)}`, class: 'd bold' });
      circuit.add('text', { x: x2 + 16, y: ym + 5, class: 'd' }, 'L');
    }
    if (has(2)) {
      circuit.add('path', { d: `M${xm - 5} ${y2}h10`, style: 'stroke:var(--card);stroke-width:6' });
      circuit.add('path', { d: `M${xm - 5} ${y2 - 15}v30M${xm + 5} ${y2 - 15}v30`, class: 'f heavy' });
      circuit.add('text', { x: xm, y: y2 + 31, class: 'middle' }, 'C');
    }
    const long = limit(amps() * 190, 7, 44);
    circuit.arrow('c bold').to(x1 + 16, y1 - 12, x1 + 16 + long * 0.7, y1 - 12, 9);
  }
  function draw() {
    const [re, im] = z(), r = has(0) ? R * PX : 0, l = has(1) ? coil() * PX : 0, c = has(2) ? cap() * PX : 0, all = what === 3, x = X + r;
    arrows.r.to(X, Y, x, Y);
    arrows.l.to(x, Y, x, Y - l);
    // Back down beside the coil's arrow, so that both are seen.
    arrows.c.to(x + (all ? 8 : 0), Y - l, x + (all ? 8 : 0), Y - l + c);
    svg.show(words.z, all);
    // At resonance it lies on the resistor's arrow, so it is drawn a little above.
    const up = Math.abs(im) < 1 ? 7 : 0;
    if (all) arrows.z.to(X, Y - up, X + re * PX, Y - up - im * PX, 13); else arrows.z.show(false);
    for (const k of ['r', 'l', 'c']) svg.show(words[k], has('rlc'.indexOf(k)));
    svg.set(words.r, { x: X + r / 2, y: Y + (im < -20 && all ? -9 : 19), class: 'b middle' }, 'R');
    svg.set(words.l, { x: x + (all ? -8 : 11), y: Y - l + 12, class: all ? 'd end' : 'd' }, all ? 'L' : `${say(coil(), 0)} Ω`);
    // Beside its tip, or beside its middle where the word "real" is.
    const low = Y - l + c - 2;
    svg.set(words.c, { x: x + (all ? 18 : 11), y: all && Math.abs(low - Y - 17) < 15 ? Y - l + c / 2 + 3 : low }, all ? 'C' : `${say(cap(), 0)} Ω`);
    svg.set(words.z, { x: X - 10, y: Y - im * PX / 2 + (Math.abs(im) < 20 ? -10 : 5), class: 'e strong end' }, 'Z');
    wires();
    volt.redo((t) => Math.cos(TAU * t / period));
    // The current is drawn so that 250 mA is as high as the voltage.
    amp.redo((t) => amps() / 0.25 * Math.cos(TAU * t / period - angle()));
    for (const g of grip) svg.set(g, { cx: plot.X(period), cy: plot.Y(1) });
  }
  stage.drawn(draw);
  const lag = () => Math.round(angle() * 180 / Math.PI);
  stage.numbers(() => `${is(1000 / period, 0).replace('= ', '')} Hz, |Z| ${is(size(), 0)} Ω | [c:current] ${is(amps() * 1000, 0)} mA peak, ${lag() ? `${Math.abs(lag())}° ${lag() > 0 ? 'behind' : 'ahead'}` : 'in step'}`);
  const put = (t) => { period = snap(limit(t, LOW, HIGH), 0.5); };
  stage.handle({
    at: () => [plot.X(period), plot.Y(1)], way: 'sideways', to: (x) => put(plot.xAt(x)),
    axes: [{ label: 'Period of the voltage, in milliseconds', min: LOW, max: HIGH, step: 0.5, get: () => period, set: put, say: (n) => `${say(n)} ms` }],
  });
  stage.choice({ label: 'What is in the circuit', options: WHAT, get: () => what, set: (i) => { what = i; } });
  const solve = (k, t) => () => { what = k; put(t); stage.update(); };
  return {
    checks: { coil: () => what === 1 && period === 5, cap: () => what === 2 && period === 20, all: () => what === 3 && period === 10 },
    solve: { coil: solve(1, 5), cap: solve(2, 20), all: solve(3, 10) },
  };
});
