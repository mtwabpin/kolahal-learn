// The terms of a series as dots on an axis where each line up is ten times as much. A geometric series is a straight line there. The finger lays the line over the dots.
visual('engineering-math-sums-line', (stage) => {
  // The logarithms (base 10) of the terms.
  const factorial = [0];
  for (let n = 1; n <= 3000; n++) factorial[n] = factorial[n - 1] + Math.log10(n);
  const SERIES = [
    { name: '$\\frac{n^2}{2^n}$', at: (n) => 2 * Math.log10(n) - n * Math.log10(2), far: 20, start: [-0.4, 0.85] },
    { name: '$\\frac{3^n}{n!}$', at: (n) => n * Math.log10(3) - factorial[n], far: 20, start: [0, 0.8] },
    { name: '$\\frac{1}{n^2}$', at: (n) => -2 * Math.log10(n), far: 200, start: [0.5, 0.98] },
  ];
  let which = 0, [first, r] = SERIES[0].start; // the line's height at n = 1, as a logarithm, and its factor from n to n + 1

  // ---- The numbers ----
  const line = (n) => first + (n - 1) * Math.log10(r), over = () => { const s = SERIES[which], out = []; for (let n = 1; n <= 3000; n++) if (s.at(n) > line(n) + 1e-9) out.push(n); return out; };
  const total = () => (r < 1 ? 10 ** first / (1 - r) : Infinity), grip2 = () => SERIES[which].far / 2;
  const tilt = (v) => { const m = grip2() - 1; r = limit(snap(v, 0.01), Math.ceil(10 ** ((-5.9 - first) / m) * 100) / 100, Math.min(1.1, Math.floor(10 ** ((2 - first) / m) * 100) / 100)); };
  const lift = (v) => { first = snap(limit(v, -1, 2), 0.05); tilt(r); };

  const svg = stage.svg(360, 300, 'Falling dots and a straight line, on an axis in powers of ten');
  const plot = stage.plot({ svg, x: [0, 20.6], y: [-6.3, 2.5], box: [48, 8, 352, 270], xStep: 100, yStep: 2, numbers: false });
  for (const [v, t] of [[2, '100'], [0, '1'], [-2, '0.01'], [-4, '0.0001'], [-6, '10⁻⁶']]) svg.add('text', { x: 43, y: plot.Y(v) + 4, class: 'end' }, t);
  const marks = [0.25, 0.5, 0.75, 1].map((k) => [k, svg.add('text', { y: 288, class: 'middle' })]);
  const X = (n) => plot.X(n * 20 / SERIES[which].far), dots = plot.inside.add('path', { class: 'a', style: 'stroke-linecap:round' }), high = plot.inside.add('path', { class: 'c', style: 'stroke-linecap:round' });
  const rod = plot.inside.add('path', { class: 'd heavy' }), grips = [0, 1].map(() => [svg.add('circle', { r: 14, class: 'd halo' }), svg.add('circle', { r: 8, class: 'd grip' })]);
  const word = svg.add('text', { class: 'd strong end', x: 346, y: 26 });
  const at = (i) => { const n = i ? grip2() : 1; return [X(n), plot.Y(line(n))]; };

  stage.drawn(() => {
    const s = SERIES[which], d = ['', ''];
    for (let n = 1; n <= s.far; n++) { const y = plot.Y(s.at(n)); if (y < 272) d[s.at(n) > line(n) + 1e-9 ? 1 : 0] += `M${X(n).toFixed(1)} ${y.toFixed(1)}h0`; }
    const size = `stroke-linecap:round;stroke-width:${s.far > 20 ? 4 : 8}`;
    svg.set(dots, { d: d[0], style: size });
    svg.set(high, { d: d[1], style: size });
    svg.set(rod, { d: `M${X(0)} ${plot.Y(line(0))}L${X(s.far * 1.03)} ${plot.Y(line(s.far * 1.03))}` });
    grips.forEach((g, i) => { for (const e of g) svg.set(e, { cx: at(i)[0], cy: at(i)[1] }); });
    for (const [k, t] of marks) svg.set(t, { x: X(k * s.far) }, k === 1 ? `n = ${s.far}` : k * s.far);
    for (const [, t] of marks) if (t.textContent.startsWith('n')) svg.set(t, { x: X(s.far) - 8 });
    svg.set(word, {}, `each step × ${say(r)}`);
  });
  const where = () => { const o = over(); return !o.length ? 'none' : o.at(-1) === 3000 ? (o.length === 3000 ? 'all' : `all from ${o.find((n, i) => o.length - i === 3001 - n)} on`) : `the last is number ${o.at(-1)}`; };
  stage.numbers(() => `[c:Dots over the line]: ${where()} | [d:all of the line] ${r < 1 ? is(total()) : 'has no end'}`);
  [0, 1].forEach((i) => stage.handle({
    at: () => at(i), way: 'upright',
    to: (_, y) => { const v = plot.yAt(y); if (i) tilt(10 ** ((v - first) / (grip2() - 1))); else lift(v); },
    axes: [i ? { label: 'The factor of the line', min: 0.2, max: 1.1, step: 0.01, get: () => r, set: tilt } : { label: 'The height of the line, as a power of ten', min: -1, max: 2, step: 0.05, get: () => first, set: lift }],
  }));
  const choose = (i) => { if (i !== which) { which = i; [first, r] = SERIES[i].start; } };
  stage.choice({ label: 'The series', options: SERIES.map((s) => s.name), get: () => which, set: choose });
  const go = (i, a, b) => () => { choose(i); first = a; r = b; stage.update(); };
  return {
    checks: {
      over: () => !stage.held && which === 0 && r < 1 && !over().length,
      steep: () => !stage.held && which === 1 && r <= 0.5 && !over().length,
      never: () => !stage.held && which === 2 && r <= 0.9,
    },
    solve: { over: go(0, 0.5, 0.75), steep: go(1, 1.7, 0.5), never: go(2, 0.5, 0.9) },
  };
});
