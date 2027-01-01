// A wave is written down in steps. A finger pulls how loud it is, the number of bits says how many steps there are, and below is what the rounding did wrong.
visual('programming-sound-steps', (stage) => {
  const W = 360, H = 308, L = 8, R = 300, TOP = 22, HALF = 84, MID = TOP + HALF, LOW = 262, DOTS = 48;
  let bits = 3, loud = 0.86; // loud: the top of the wave, 1 is the most there is
  const step = () => 2 / 2 ** bits;
  /** The wave at a place from 0 to 1, two tones together so that it isn't the same twice. */
  const shape = (p) => 0.72 * Math.sin(2 * Math.PI * 2 * p) + 0.28 * Math.sin(2 * Math.PI * 5 * p + 1.1), TALL = Math.max(...Array.from({ length: 1000 }, (_, k) => Math.abs(shape(k / 1000)))), wave = (p) => loud * shape(p) / TALL;
  /** The nearest step. The highest one lies a step below 1, since 0 is one of them. */
  const rounded = (v) => limit(Math.round(v / step()), -(2 ** (bits - 1)), 2 ** (bits - 1) - 1) * step() || 0;
  const places = Array.from({ length: DOTS }, (_, k) => (k + 0.5) / DOTS), values = () => places.map(wave), off = () => Math.max(...values().map((v) => Math.abs(v - rounded(v)))), used = () => new Set(values().map(rounded)).size;
  const svg = stage.svg(W, H, 'A wave with the steps it is rounded to, and below it how far the rounding is off');
  const X = (p) => L + p * (R - L), Y = (v) => MID - v * HALF;
  const levels = svg.group(), line = svg.add('path', { class: 'a bold' }), stairs = svg.add('path', { class: 'd bold' });
  svg.add('text', { x: L, y: 14, class: 'a' }, 'the wave');
  svg.add('text', { x: L + 70, y: 14, class: 'd' }, 'what is written down');
  svg.add('text', { x: L, y: LOW - 46, class: 'c' }, 'rounding error, same scale');
  svg.add('path', { d: `M${L} ${LOW}H${R}`, class: 'axis' });
  const error = svg.add('path', { class: 'c area' });
  const GX = 328, rail = svg.add('path', { d: `M${GX} ${Y(1)}V${MID}`, class: 'f' }), halo = svg.add('circle', { r: 14, class: 'a halo' }), grip = svg.add('circle', { r: 8, class: 'a grip' }), link = svg.add('path', { class: 'a dashed' });
  svg.add('text', { x: GX, y: MID + 22, class: 'a middle' }, 'loud');
  function draw() {
    const n = 2 ** bits, s = step();
    levels.clear();
    if (bits <= 5) for (let k = -n / 2; k < n / 2; k++) levels.add('path', { d: `M${L} ${Y(k * s)}H${R}`, class: k ? 'grid' : 'axis', style: bits > 4 ? 'stroke-opacity:.6' : '' });
    else { levels.add('rect', { x: L, y: Y(1), width: R - L, height: 2 * HALF, class: 'grid', style: 'fill:var(--line);fill-opacity:.35' }); levels.add('path', { d: `M${L} ${MID}H${R}`, class: 'axis' }); }
    let d = '', e = `M${L} ${LOW}`;
    for (let k = 0; k <= 240; k++) d += `${k ? 'L' : 'M'}${X(k / 240).toFixed(1)} ${Y(wave(k / 240)).toFixed(1)}`;
    svg.set(line, { d });
    d = '';
    places.forEach((p, k) => {
      const v = rounded(wave(p)), a = X(k / DOTS).toFixed(1), b = X((k + 1) / DOTS).toFixed(1), q = (LOW - (v - wave(p)) * HALF).toFixed(1);
      d += `${k ? 'V' : `M${a} `}${Y(v).toFixed(1)}H${b}`;
      e += `L${a} ${q}H${b}`;
    });
    svg.set(stairs, { d });
    svg.set(error, { d: `${e}V${LOW}Z` });
    for (const g of [halo, grip]) svg.set(g, { cx: GX, cy: Y(loud) });
    svg.set(link, { d: `M${R} ${Y(loud)}H${GX - 15}` });
  }
  stage.drawn(draw);
  const set = (v) => { loud = limit(snap(v, 0.02), 0.04, 0.86); };
  stage.handle({ at: () => [GX, Y(loud)], way: 'upright', to: (x, y) => set((MID - y) / HALF), axes: [{ label: 'How loud the wave is', min: 0.04, max: 0.86, step: 0.02, get: () => loud, set, say: (v) => `${Math.round(v * 100)}%` }] });
  stage.numbers(() => `${2 ** bits} steps, ${used()} in use | [c:off] by ${off() < 0.0995 ? round(off() * 100, 1) : Math.round(off() * 100)}%`);
  stage.stepper({ label: 'Bits', color: 'd', min: 3, max: 10, get: () => bits, set: (v) => { bits = v; } });
  const go = (b, v) => () => { [bits, loud] = [b, v]; stage.update(); }, quiet = () => loud <= 0.1;
  return {
    checks: { fine: () => !stage.held && bits >= 6 && loud > 0.5, gone: () => !stage.held && bits === 4 && used() === 1, back: () => !stage.held && quiet() && used() >= 16 },
    solve: { fine: go(6, 0.86), gone: go(4, 0.06), back: go(8, 0.06) },
    test: { off, used, go },
  };
});
