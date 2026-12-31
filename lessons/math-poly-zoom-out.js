// The ends of a polynomial: a number on the x axis is pulled toward 0, so more and more of the axis comes into the picture. The height
// is fitted to the highest power, so that power alone always looks the same (dashed), and the whole curve closes in on it.
visual('math-poly-zoom-out', (stage) => {
  const W = 360, H = 306, CX = 180, CY = 153, WIDE = 150, HIGH = 128, MARK = 4, FAR = 40;
  // The numbers before the powers, the highest first, for a positive and a negative highest power. All bends lie between −4 and 4.
  const ALL = {
    2: [[1, -3, -4], [-1, -3, 4]],
    3: [[1, -2, -11, 12], [-1, -2, 11, 12]],
    4: [[1, -2, -13, 14, 24], [-1, -2, 13, 14, -24]],
    5: [[1, -2, -13, 14, 24, 0], [-1, -2, 13, 14, -24, 0]],
  };
  let degree = 3, minus = 0, far = MARK; // far: the picture goes from −far to far
  const list = () => ALL[degree][minus], value = (x) => list().reduce((sum, c) => sum * x + c, 0), first = (x) => list()[0] * x ** degree;
  const up = (side) => first(side) > 0; // whether the end on the side −1 or 1 goes up

  const svg = stage.svg(W, H, 'A curve whose axes can be zoomed out, and the curve of its highest power alone');
  svg.add('line', { x1: CX - WIDE, x2: CX + WIDE, y1: CY, y2: CY, class: 'axis' });
  svg.add('line', { x1: CX, x2: CX, y1: CY - HIGH, y2: CY + HIGH, class: 'axis' });
  const clip = svg.add('clipPath', { id: 'poly-zoom-clip' });
  clip.append(svg.add('rect', { x: CX - WIDE, y: CY - HIGH - 6, width: WIDE * 2, height: HIGH * 2 + 12 }));
  const inside = svg.group({ 'clip-path': 'url(#poly-zoom-clip)' });
  const alone = inside.add('path', { class: 'b heavy dashed' }), curve = inside.add('path', { class: 'e bold' });
  const marks = svg.group(), top = svg.add('text', { x: CX + 7, y: CY - HIGH + 2 });
  const ends = [-1, 1].map((side) => [side, svg.arrow('d heavy')]);
  const halo = svg.add('circle', { r: 14, cy: CY, class: 'a halo' }), grip = svg.add('circle', { r: 8, cy: CY, class: 'a grip' });
  const name = svg.add('text', { y: CY + 32, class: 'a strong middle' }, MARK);

  const X = (x) => CX + x / far * WIDE, Y = (y) => limit(CY - y / far ** degree * HIGH, -900, 1200);
  const path = (f) => Array.from({ length: 241 }, (_, i) => (i / 120 - 1) * far).map((x, i) => `${i ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(f(x)).toFixed(1)}`).join('');
  const big = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, '\u202f').replace('-', '−');
  stage.drawn(() => {
    svg.set(alone, { d: path(first) });
    svg.set(curve, { d: path(value) });
    svg.set(top, {}, big(far ** degree));
    marks.clear();
    const step = [1, 2, 5, 10, 20].find((s) => s / far * WIDE >= 34), mark = X(MARK);
    for (let x = step; x <= far; x += step) {
      for (const v of [x, -x]) {
        marks.add('line', { x1: X(v), x2: X(v), y1: CY - 4, y2: CY + 4, class: 'axis' });
        if (Math.abs(X(v) - mark) > 26) marks.add('text', { x: X(v), y: CY + 18, class: 'middle' }, say(v));
      }
    }
    for (const [side, arrow] of ends) {
      const x = CX + side * (WIDE + 16), y = CY - (up(side) ? 1 : -1) * 88;
      arrow.to(x, y, x, y - (up(side) ? 36 : -36), 14);
    }
    for (const e of [halo, grip]) svg.set(e, { cx: mark });
    svg.set(name, { x: mark });
  });
  const term = (c, power) => {
    const n = Math.abs(c), x = power ? `x${power > 1 ? `^${power}` : ''}` : '';
    return c ? `${n === 1 && power ? '' : n}${x}` : '';
  };
  stage.numbers(() => {
    const [lead, ...rest] = list();
    return `$\\b{${lead < 0 ? '-' : ''}${term(lead, degree)}} ${rest.map((c, i) => (c ? `${c < 0 ? '-' : '+'} ${term(c, degree - 1 - i)}` : '')).join(' ')}$ | at ${say(far)}: [b:highest power] ${big(first(far))} | all the rest ${big(value(far) - first(far))}`;
  });
  const setFar = (v) => { far = limit(snap(v, 0.5), MARK, FAR); };
  stage.handle({
    at: () => [X(MARK), CY], to: (x) => setFar(MARK * WIDE / Math.max(x - CX, 1)), way: 'sideways',
    axes: [{ label: 'How far the picture goes to both sides', min: MARK, max: FAR, step: 0.5, get: () => far, set: setFar }],
  });
  stage.stepper({ label: 'Highest power', color: 'b', min: 2, max: 5, get: () => degree, set: (v) => { degree = v; } });
  stage.choice({ label: 'The number before the highest power', options: ['1 before it', '−1 before it'], get: () => minus, set: (i) => { minus = i; } });
  const go = (...v) => () => { [degree, minus, far] = v; stage.update(); };
  return {
    checks: { out: () => far >= 30, both: () => up(-1) && up(1), falls: () => up(-1) && !up(1) },
    solve: { out: go(3, 0, 40), both: go(4, 0, 40), falls: go(3, 1, 20) },
  };
});
