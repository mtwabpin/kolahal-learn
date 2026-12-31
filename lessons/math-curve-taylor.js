// A curve rebuilt at one place: first its height, then its slope, then its bend, each pulled into place with a point. More terms make the fit reach further.
visual('math-curve-taylor', (stage) => {
  const W = 360, H = 300, SLOPE = 1.6, BEND = -1.6, CLOSE = 0.1; // where the points for the slope and the bend are
  let height = 0.25, slope = 0, bend = 0, more = 0;
  const factorial = (n) => (n < 2 ? 1 : n * factorial(n - 1));
  /** The polynomial: the three numbers that are pulled, and then the terms that eˣ has. All derivatives of eˣ are 1 at x = 0. */
  const p = (x) => { let s = height + slope * x + bend * x * x / 2; for (let k = 3; k < 3 + more; k++) s += x ** k / factorial(k); return s; };
  const line = (x) => height + slope * x, parabola = (x) => line(x) + bend * x * x / 2;
  const exact = () => height === 1 && slope === 1 && bend === 1;

  const svg = stage.svg(W, H, 'The curve of e to the x, and a second curve that is made to fit it at x = 0');
  const plot = stage.plot({ svg, x: [-3, 3], y: [-3, 8], box: [8, 8, 352, 292], xStep: 1, yStep: 2 });
  const { X, Y } = plot;
  const fits = plot.inside.add('path', { class: 'd', style: 'stroke-width:11;stroke-opacity:.4' });
  plot.curve(Math.exp, 'a heavy');
  const tangent = plot.curve(line, 'c dashed'), own = plot.curve(p, 'e bold');
  svg.add('text', { x: X(1.52), y: Y(6.6), class: 'a strong end' }, 'eˣ');
  const NAMES = [['height', -14, -13], ['slope', 0, 30], ['bend', 0, -21]];
  const grips = NAMES.map(() => [svg.add('circle', { r: 14, class: 'e halo' }), svg.add('circle', { r: 8, class: 'e grip' })]);
  const names = NAMES.map(([name], i) => svg.add('text', { class: `strong ${i ? 'middle' : 'end'}` }, name));
  /** The two ends of the part around 0 where both curves are less than 0.1 apart, or null. */
  function reach() {
    const off = (x) => Math.abs(p(x) - Math.exp(x)) >= CLOSE;
    if (off(0)) return null;
    return [-1, 1].map((s) => { let x = 0; while (x < 3 && !off(s * (x + 0.01))) x += 0.01; return s * x; });
  }
  const places = () => [[X(0), Y(height)], [X(SLOPE), Y(line(SLOPE))], [X(BEND), Y(parabola(BEND))]];
  function draw() {
    own.redo(p);
    tangent.redo(line);
    const part = reach();
    let d = '';
    if (part) for (let k = 0; k <= 40; k++) { const x = part[0] + (part[1] - part[0]) * k / 40; d += `${k ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(Math.exp(x)).toFixed(1)}`; }
    svg.set(fits, { d });
    places().forEach(([cx, cy], i) => {
      for (const e of grips[i]) svg.set(e, { cx, cy });
      svg.set(names[i], { x: cx + NAMES[i][1], y: cy + NAMES[i][2] });
    });
  }
  stage.drawn(draw);
  stage.numbers(() => {
    const term = (v, x) => (v ? ` ${v < 0 ? '-' : '+'} ${Math.abs(v) === 1 ? '' : Math.abs(v)}${x}` : '');
    let words = `${height}${term(slope, 'x')}${bend ? ` ${bend < 0 ? '-' : '+'} \\frac{${Math.abs(bend) === 1 ? '' : Math.abs(bend)}x^2}{2}` : ''}`;
    if (more) words += ` + \\frac{x^3}{6}`;
    if (more > 1) words += more > 2 ? ` + \\dots + \\frac{x^${2 + more}}{${factorial(2 + more)}}` : ' + \\frac{x^4}{24}';
    const part = reach();
    return `$\\e{p(x)} = ${words}$ | ${part ? `[d:fits] from ${say(part[0], 1)} to ${say(part[1], 1)}` : 'does not fit yet'}`;
  });
  const quarter = (v, low, high) => limit(snap(v, 0.25), low, high);
  const setHeight = (v) => { height = quarter(v, 0, 2); }, setSlope = (v) => { slope = quarter(v, -0.5, 1.5); }, setBend = (v) => { bend = quarter(v, -0.5, 1.5); };
  stage.handle({ at: () => places()[0], way: 'upright', to: (x, y) => setHeight(plot.yAt(y)), axes: [{ label: 'Height at 0', min: 0, max: 2, step: 0.25, get: () => height, set: setHeight }] });
  stage.handle({ at: () => places()[1], way: 'upright', to: (x, y) => setSlope((plot.yAt(y) - height) / SLOPE), axes: [{ label: 'Slope at 0', min: -0.5, max: 1.5, step: 0.25, get: () => slope, set: setSlope }] });
  stage.handle({ at: () => places()[2], way: 'upright', to: (x, y) => setBend((plot.yAt(y) - line(BEND)) * 2 / BEND ** 2), axes: [{ label: 'Bend at 0', min: -0.5, max: 1.5, step: 0.25, get: () => bend, set: setBend }] });
  stage.stepper({ label: 'More terms', color: 'e', min: 0, max: 5, get: () => more, set: (v) => { more = v; } });
  const go = (h, s, b, n) => () => { [height, slope, bend, more] = [h, s, b, n]; stage.update(); };
  return {
    checks: { tangent: () => height === 1 && slope === 1, bend: exact, far: () => { const part = reach(); return exact() && part !== null && part[0] <= -2 && part[1] >= 2; } },
    solve: { tangent: go(1, 1, 0, 0), bend: go(1, 1, 1, 0), far: go(1, 1, 1, 4) },
  };
});
