// Bits as soft pulses through a band of 1 kHz. Above, the finger pulls the next pulse closer. Below, all pieces of a long signal lie on each other: the eye.
visual('engineering-radio-eye', (stage) => {
  const BAND = 1; // kHz; times in ms
  let rate = 1000, look = 0.3; // bits a second; when it is read, in bits from the middle

  // ---- The numbers ----
  /**
   * A pulse that holds no frequency above BAND. Up to 2 · BAND bits a second it is the raised cosine that fills the band and is 0 at all
   * other bits' moments. For more bits there is none, and it stays the narrowest, sin(x)/x.
   */
  function pulse(t) {
    const r = Math.min(rate / 1000, 2 * BAND), x = t * r, extra = 2 * BAND / r - 1, s = x ? Math.sin(Math.PI * x) / (Math.PI * x) : 1, low = 1 - (2 * extra * x) ** 2;
    if (Math.abs(low) < 1e-6) { const u = Math.PI / (2 * extra); return Math.PI / 4 * Math.sin(u) / u; }
    return s * Math.cos(Math.PI * extra * x) / low;
  }
  let seed = 277165;
  const lot = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const AROUND = 14, bits = Array.from({ length: 90 }, () => (lot() < 0.5 ? -1 : 1)), SHOWN = [1, 1, -1, 1, -1, -1, 1, 1, -1, 1, -1, -1, 1];
  const inner = bits.slice(AROUND, -AROUND).map((_, k) => k + AROUND);
  /** The whole signal, [at] bits after the middle of bit k. */
  const level = (k, at) => { const gap = 1000 / rate; let s = 0; for (let j = -AROUND; j <= AROUND; j++) s += bits[k + j] * pulse((at - j) * gap); return s; };
  /** The gap between the lowest 1 and the highest 0, from 1 for wide open. Below 0 it is shut. */
  const ends = (at) => { let low = 9, high = -9; for (const k of inner) { const v = level(k, at); if (bits[k] > 0) low = Math.min(low, v); else high = Math.max(high, v); } return [low, high]; };
  const open = (at = look) => { const [low, high] = ends(at); return (low - high) / 2; };

  const svg = stage.svg(360, 326, 'Above a row of pulses and their sum over time. Below the eye: all pieces of the signal, two bits long, on each other');
  const time = stage.plot({ svg, x: [-0.7, 3], y: [-2.1, 2.1], box: [14, 8, 346, 112], xStep: 1, yStep: 5, grid: false, numbers: false });
  for (const v of [0, 1, 2, 3]) svg.add('text', { x: time.X(v) - (v === 3 ? 14 : 0), y: 128, class: 'middle' }, v === 3 ? '3 ms' : v);
  const sum = time.points([[0, 0]], 'e bold'), one = time.points([[0, 0]], 'a dashed'), two = time.points([[0, 0]], 'b bold');
  const reads = SHOWN.map(() => time.inside.add('circle', { r: 3.5, class: 'e dot' }));
  const gripsA = [svg.add('circle', { r: 14, class: 'b halo' }), svg.add('circle', { r: 8, class: 'b grip' })];
  const eye = stage.plot({ svg, x: [-1, 1], y: [-2.1, 2.1], box: [44, 146, 316, 284], xStep: 0.5, yStep: 1, numbers: false });
  const traces = eye.inside.add('path', { class: 'e', style: 'stroke-opacity:.6;stroke-width:1.2' });
  const line = svg.add('path', { class: 'd' }), gap = svg.add('path', { class: 'd heavy' });
  const gripsB = [svg.add('circle', { r: 14, cy: 302, class: 'd halo' }), svg.add('circle', { r: 8, cy: 302, class: 'd grip' })];
  const at = () => [time.X(1000 / rate), time.Y(1)];
  let drawn = 0;

  stage.drawn(() => {
    const step = 1000 / rate;
    if (drawn !== rate) {
      drawn = rate;
      const over = (f) => Array.from({ length: 149 }, (_, k) => { const t = -0.7 + k / 40; return [t, f(t)]; });
      one.redo(over(pulse));
      two.redo(over((t) => pulse(t - step)));
      sum.redo(over((t) => SHOWN.reduce((s, b, k) => s + b * pulse(t - k * step), 0)));
      SHOWN.forEach((_, n) => svg.set(reads[n], { cx: Math.min(999, time.X(n * step)), cy: time.Y(SHOWN.reduce((s, b, k) => s + b * pulse((n - k) * step), 0)) }));
      // All traces need the pulse at the same places, a twelfth of a bit apart, so it is worked out once for each.
      const MOST = 12 * (AROUND + 1), table = Array.from({ length: 2 * MOST + 1 }, (_, k) => pulse((k - MOST) / 12 * step));
      let d = '';
      for (const k of inner) for (let i = 0; i <= 24; i++) {
        let s = 0;
        for (let j = -AROUND; j <= AROUND; j++) s += bits[k + j] * table[i - 12 - 12 * j + MOST];
        d += `${i ? 'L' : 'M'}${eye.X(i / 12 - 1).toFixed(1)} ${eye.Y(s).toFixed(1)}`;
      }
      svg.set(traces, { d });
    }
    for (const g of gripsA) svg.set(g, { cx: at()[0], cy: at()[1] });
    const x = eye.X(look), [low, high] = ends(look);
    svg.set(line, { d: `M${x} 146V288` });
    svg.show(gap, low > high);
    svg.set(gap, { d: `M${x} ${eye.Y(low)}V${eye.Y(high)}` });
    for (const g of gripsB) svg.set(g, { cx: x });
  });
  stage.numbers(() => `${rate} bits a second | [d:eye] ${open() > 0 ? `${say(open() * 100, 0)}% open` : 'shut'}`);
  const setRate = (v) => { rate = snap(limit(v, 1000, 3000), 100); }, setLook = (v) => { look = snap(limit(v, -0.8, 0.8), 0.05); };
  stage.handle({ at, way: 'sideways', to: (x) => setRate(1000 / Math.max(0.3, time.xAt(x))), axes: [{ label: 'Bits a second', min: 1000, max: 3000, step: 100, get: () => rate, set: setRate }] });
  stage.handle({ at: () => [eye.X(look), 302], way: 'sideways', to: (x) => setLook(eye.xAt(x)), axes: [{ label: 'When each bit is read, in bits from its middle', min: -0.8, max: 0.8, step: 0.05, get: () => look, set: setLook }] });
  const put = (r, l) => () => { setRate(r); setLook(l); stage.update(); };
  return {
    checks: { middle: () => !stage.held && rate <= 1500 && open() > 0.99, fast: () => !stage.held && rate >= 1800 && open() > 0.99, shut: () => !stage.held && rate > 2000 && Math.abs(look) < 0.01 && open() <= 0 },
    solve: { middle: put(1000, 0), fast: put(2000, 0), shut: put(2800, 0) },
    test: { open, put },
  };
});
