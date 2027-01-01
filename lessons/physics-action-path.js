// The place of a body over time, with both ends fixed. Two handles bend the path. Below is kinetic minus potential energy over time, and its area is the action.
// A thrown ball has its least action on the real path. A weight on a spring, followed for longer than half a swing, has paths with more and paths with less.
visual('physics-action-path', (stage) => {
  const W = 360, H = 324, BOX = [40, 20, 350, 164], LOW = [40, 196, 350, 300], N = 72;
  // ---- The numbers: 1 kg, g = 10 m/s², a spring with a full swing of 2 s ----
  const OM = Math.PI, CASES = [
    { T: 1.2, real: (t) => 5 * t * (1.2 - t), speed: (t) => 6 - 10 * t, V: (x) => 10 * x, span: [0, 3], L: [-32, 32], start: [0, 0], real0: -7.2, name: 'height' },
    { T: 1.5, real: (t) => Math.cos(OM * t), speed: (t) => -OM * Math.sin(OM * t), V: (x) => OM * OM * x * x / 2, span: [-2, 2], L: [-12, 12], start: [0, -1], real0: 0, name: 'place' },
  ];
  let kind = 0, at = [0, 0], least = Infinity, found = false;
  const c = () => CASES[kind];
  /** What is added to the real path: a curve of third degree that is 0 at both ends and goes through both handles. */
  function extra() {
    const { T, real } = c(), p = T * T * 2 / 9, u = (at[0] - real(T / 3)) / p, v = (at[1] - real(T * 2 / 3)) / p, A = (u + v) / 2, B = (v - u) / (T / 3);
    return [(t) => t * (T - t) * (A + B * (t - T / 2)), (t) => (T - 2 * t) * (A + B * (t - T / 2)) + t * (T - t) * B];
  }
  const place = (t) => c().real(t) + extra()[0](t);
  const gap = (t) => { const e = extra(), v = c().speed(t) + e[1](t); return v * v / 2 - c().V(c().real(t) + e[0](t)); };
  const action = () => { const { T } = c(), n = 120; let s = gap(0) + gap(T); for (let k = 1; k < n; k++) s += gap(T * k / n) * (k % 2 ? 4 : 2); const S = s * T / n / 3; return Math.abs(S) < 5e-7 ? 0 : S; };

  const svg = stage.svg(W, H, 'Above, the path of a body over time with two handles. Below, kinetic minus potential energy over time, with its area filled');
  for (const [i, n] of [[0, 'up'], [1, 'low']]) { const b = i ? LOW : BOX; svg.add('clipPath', { id: `action-${n}` }).append(svg.add('rect', { x: b[0], y: b[1] - 8, width: b[2] - b[0], height: b[3] - b[1] + 16 })); }
  const X = (t) => BOX[0] + t / c().T * (BOX[2] - BOX[0]), Y = (v, b, s) => b[3] - (v - s[0]) / (s[1] - s[0]) * (b[3] - b[1]);
  const grid = svg.add('path', { class: 'grid' }), base = svg.add('path', { class: 'axis' }), name = svg.add('text', { x: 40, y: 12 });
  const marks = [0, 1, 2].map(() => svg.add('text', { x: 34, class: 'end' })), times = [0, 1, 2, 3].map(() => svg.add('text', { y: 319, class: 'middle' }));
  const upper = svg.group({ 'clip-path': 'url(#action-up)' }), lower = svg.group({ 'clip-path': 'url(#action-low)' });
  const real = upper.add('path', { class: 'd bold dashed' }), path = upper.add('path', { class: 'a heavy' });
  const plus = lower.add('path', { class: 'd area plain' }), minus = lower.add('path', { class: 'c area plain' }), line = lower.add('path', { class: 'f bold' });
  svg.add('text', { x: 46, y: 206, class: 'd' }, '+'); svg.add('text', { x: 46, y: 298, class: 'c' }, '−');
  svg.add('text', { x: 348, y: 190, class: 'end' }, 'kinetic − potential energy');
  const ends = [0, 1].map(() => svg.add('circle', { r: 5, class: 'f dot' })), grips = [0, 1].map(() => [svg.add('circle', { r: 14, class: 'b halo' }), svg.add('circle', { r: 8, class: 'b grip' })]);
  stage.drawn(() => {
    const { T, span, L } = c(), list = Array.from({ length: N + 1 }, (_, k) => T * k / N), line2 = (f) => `M${list.map((t) => `${X(t).toFixed(1)} ${f(t).toFixed(1)}`).join('L')}`, steps = kind ? [-2, 0, 2] : [0, 1.5, 3];
    svg.set(grid, { d: [1, 2].map((k) => `M${X(T * k / 3)} ${BOX[1]}V${BOX[3]}M${X(T * k / 3)} ${LOW[1]}V${LOW[3]}`).join('') });
    const zero = Y(0, LOW, L);
    svg.set(base, { d: `M40 ${Y(0, BOX, span)}H350M40 ${BOX[1]}V${BOX[3]}M40 ${zero}H350M40 ${LOW[1]}V${LOW[3]}` });
    svg.set(name, {}, `${c().name} in m`);
    marks.forEach((m, i) => svg.set(m, { y: Y(steps[i], BOX, span) + 5 }, say(steps[i])));
    times.forEach((m, i) => svg.set(m, { x: i === 3 ? 338 : X(T * i / 3) }, i === 3 ? `${say(T, 1)} s` : say(T * i / 3, 1)));
    svg.show(real, kind === 1 || found);
    svg.set(real, { d: line2((t) => Y(c().real(t), BOX, span)) }); svg.set(path, { d: line2((t) => Y(place(t), BOX, span)) });
    const y = (t) => limit(Y(gap(t), LOW, L), LOW[1] - 20, LOW[3] + 20), close = `L350 ${zero}L40 ${zero}Z`;
    svg.set(line, { d: line2(y) });
    svg.set(plus, { d: line2((t) => Math.min(y(t), zero)) + close }); svg.set(minus, { d: line2((t) => Math.max(y(t), zero)) + close });
    ends.forEach((e, i) => svg.set(e, { cx: X(i * T), cy: Y(c().real(i * T), BOX, span) }));
    grips.forEach((g, i) => g.forEach((e) => svg.set(e, { cx: X(T * (i + 1) / 3), cy: Y(at[i], BOX, span) })));
  });
  const words = (v) => `${say(round(v, 2), 2)} J s`;
  stage.numbers(() => { const S = action(); least = Math.min(least, S); return `action $S$ = **${words(S)}** | ${kind ? '[d:real path]: 0 J s' : `least so far: ${words(least)}`}`; });
  const put = (i, v) => { at[i] = limit(round(Math.round(v * 10) / 10, 1), ...c().span); if (!kind && Math.abs(at[0] - 1.6) + Math.abs(at[1] - 1.6) < 0.11) found = true; };
  for (const i of [0, 1]) stage.handle({ at: () => [X(c().T * (i + 1) / 3), Y(at[i], BOX, c().span)], way: 'upright', to: (x, y) => { const { span } = c(); put(i, span[0] + (BOX[3] - y) / (BOX[3] - BOX[1]) * (span[1] - span[0])); },
    axes: [{ label: i ? 'Place after two thirds of the time, in meters' : 'Place after one third of the time, in meters', min: -2, max: 3, step: 0.1, get: () => at[i], set: (v) => put(i, v) }] });
  const choose = (k) => { if (k === kind) return; kind = k; at = [...CASES[k].start]; least = Infinity; };
  stage.choice({ label: 'What moves', options: ['Thrown ball', 'On a spring'], get: () => kind, set: choose });
  const go = (k, a, b) => () => { choose(k); put(0, a); put(1, b); stage.update(); };
  return {
    checks: { least: () => !stage.held && kind === 0 && action() < -7.19, less: () => !stage.held && kind === 1 && action() < -0.3, more: () => !stage.held && kind === 1 && action() > 0.3 },
    solve: { least: go(0, 1.6, 1.6), less: go(1, 0.6, -0.4), more: go(1, 0.6, -1.6) },
  };
});
