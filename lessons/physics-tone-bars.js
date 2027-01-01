// Why a flute and a violin differ: six bars say how strong each overtone is, and above them is the wave that they make together.
visual('physics-tone-bars', (stage) => {
  const FIRST = 220, VIOLIN = [100, 50, 35, 25, 20, 15];
  const bars = [100, 40, 15, 5, 0, 0]; // in percent
  const wave = (list) => (p) => list.reduce((s, v, i) => s + v / 100 * Math.sin((i + 1) * p * TAU), 0);
  const both = (a, b) => (b ? both(b, a % b) : a);
  /** How many times as often as the first tone the whole thing repeats. 0 when nothing sounds. */
  const beat = () => bars.reduce((g, v, i) => (v ? both(g, i + 1) : g), 0);

  const W = 360, H = 304, L = 12, R = 348, MID = 62, TALL = 30, MOST = 54, FOOT = 276, HIGH = 112, X = (i) => 36 + i * 57.6, Y = (v) => FOOT - v / 100 * HIGH;
  const svg = stage.svg(W, H, 'Six bars, one for each overtone, and the wave that the tones make together');
  svg.add('line', { x1: L, x2: R, y1: MID, y2: MID, class: 'axis' });
  const target = svg.add('path', { class: 'f dashed bold' }), line = svg.add('path', { class: 'e heavy' }), span = svg.add('path', { class: 'f bold' });
  svg.add('line', { x1: L, x2: R, y1: FOOT, y2: FOOT, class: 'axis' });
  const shapes = bars.map((_, i) => {
    svg.add('text', { x: X(i), y: FOOT + 25, class: 'middle' }, i ? `${i + 1} ×` : '220 Hz');
    const bar = svg.add('rect', { x: X(i) - 12, width: 24, rx: 3, class: 'a area' });
    svg.add('line', { x1: X(i) - 20, x2: X(i) + 20, y1: Y(VIOLIN[i]), y2: Y(VIOLIN[i]), class: 'f dashed bold' });
    return { bar, dots: [svg.add('circle', { cx: X(i), r: 14, class: 'a halo' }), svg.add('circle', { cx: X(i), r: 8, class: 'a grip' })] };
  });
  /** Two rounds of a wave, in smooth pieces. Too high a wave is drawn smaller, as a whole. */
  function path(list) {
    const f = wave(list), n = 72, step = 2 / n;
    let top = 0;
    for (let k = 0; k < n; k++) top = Math.max(top, Math.abs(f(k * step)));
    const size = Math.min(TALL, MOST / (top || 1)), x = (p) => round(L + p / 2 * (R - L), 1), y = (p) => MID - size * f(p), lean = (p) => (y(p + 1e-3) - y(p - 1e-3)) / 2e-3 * step / 3;
    let d = `M${L} ${round(y(0), 1)}`;
    for (let k = 0; k < n; k++) { const p = k * step, q = p + step; d += `C${x(p + step / 3)} ${round(y(p) + lean(p), 1)} ${x(q - step / 3)} ${round(y(q) - lean(q), 1)} ${x(q)} ${round(y(q), 1)}`; }
    return d;
  }
  svg.set(target, { d: path(VIOLIN) });
  function draw() {
    svg.set(line, { d: path(bars) });
    shapes.forEach(({ bar, dots }, i) => { svg.set(bar, { y: Y(bars[i]), height: FOOT - Y(bars[i]) }); for (const e of dots) svg.set(e, { cy: Y(bars[i]) }); });
    const b = beat();
    svg.show(span, b > 0);
    svg.set(span, { d: `M${L} 124v8H${round(L + (R - L) / 2 / (b || 1), 1)}v-8` });
  }
  stage.drawn(draw);
  stage.numbers(() => (beat() ? `The pattern repeats **${FIRST * beat()} times** each second` : 'Silence'));
  bars.forEach((_, i) => {
    const put = (v) => { bars[i] = snap(limit(v, 0, 100), 5); };
    stage.handle({
      at: () => [X(i), Y(bars[i])], way: 'upright', to: (x, y) => put((FOOT - y) / HIGH * 100),
      axes: [{ label: `Strength of the tone with ${FIRST * (i + 1)} hertz`, min: 0, max: 100, step: 5, get: () => bars[i], set: put, say: (v) => `${v}%` }],
    });
  });
  const set = (...list) => () => { list.forEach((v, i) => { bars[i] = v; }); stage.update(); };
  const like = (from) => VIOLIN.every((v, i) => i < from || Math.abs(bars[i] - v) <= 5);
  return {
    checks: {
      pure: () => bars[0] >= 50 && bars.every((v, i) => !i || v === 0),
      violin: () => like(0),
      without: () => bars[0] === 0 && like(1),
    },
    solve: { pure: set(100, 0, 0, 0, 0, 0), violin: set(...VIOLIN), without: set(0, ...VIOLIN.slice(1)) },
  };
});
