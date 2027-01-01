// The terms of a sequence as dots, on an axis where each power of ten has the same width. A band of ε around 0 is given, and a finger pulls the start line N:
// from N on, each dot has to be in the band. Green dots are in it, red ones are not, gray ones are before N.
visual('math-epsilon-tail', (stage) => {
  const LAST = 1100, MOST = 1000, SIZES = [0.5, 0.2, 0.1], L = 34, R = 346, T = 12, B = 238, HIGH = 2.1;
  let which = 0, size = 0, n = 3;

  // ---- The numbers ----
  const power = (k) => Number.isInteger(Math.log2(k));
  const TERMS = [(k) => 2 * (k % 2 ? -1 : 1) / Math.sqrt(k), (k) => (power(k) ? 1.5 : 0)];
  const e = () => SIZES[size], inside = (k) => Math.abs(TERMS[which](k)) < e() - 1e-9;
  /** How many terms from N on are outside. The first sequence has none after the last one that is, and the second has no last one. */
  const outside = () => { let c = 0; for (let k = n; k <= LAST; k++) if (!inside(k)) c++; return which ? Infinity : c; };

  const svg = stage.svg(360, 290, 'Dots for the terms of a sequence, a level band around 0, and an upright line from which on the terms count');
  const X = (k) => L + Math.log10(k) / Math.log10(LAST) * (R - L), Y = (v) => (T + B) / 2 - v / HIGH * (B - T) / 2;
  const band = svg.add('rect', { x: L, width: R - L, class: 'b area plain' }), edges = svg.add('path', { class: 'b' });
  const after = svg.add('rect', { y: T, height: B - T, class: 'a area plain', style: 'fill-opacity:.12' });
  svg.add('path', { d: `M${L} ${Y(0)}H${R}`, class: 'axis' });
  for (const v of [-2, -1, 0, 1, 2]) svg.add('text', { x: L - 6, y: Y(v) + 5, class: 'end' }, say(v));
  for (const k of [1, 10, 100, 1000]) { svg.add('path', { d: `M${X(k)} ${B}v5`, class: 'axis' }); svg.add('text', { x: X(k), y: B + 18, class: 'middle' }, String(k)); }
  const dots = ['f', 'd', 'c'].map((c) => svg.add('path', { class: c, style: `stroke-width:${c === 'f' ? 5 : 6}` })), line = svg.add('path', { class: 'a bold' });
  const halo = svg.add('circle', { cy: 272, r: 14, class: 'a halo' }), grip = svg.add('circle', { cy: 272, r: 8, class: 'a grip' }), name = svg.add('text', { y: 277, class: 'a strong middle' }, 'N');
  stage.drawn(() => {
    const d = ['', '', ''];
    for (let k = 1; k <= LAST; k++) d[k < n ? 0 : inside(k) ? 1 : 2] += `M${X(k).toFixed(1)} ${Y(TERMS[which](k)).toFixed(1)}h.01`;
    dots.forEach((p, i) => svg.set(p, { d: d[i] }));
    svg.set(band, { y: Y(e()), height: Y(-e()) - Y(e()) });
    svg.set(edges, { d: `M${L} ${Y(e())}H${R}M${L} ${Y(-e())}H${R}` });
    const x = X(n - 0.5 < 1 ? 1 : n - 0.5);
    svg.set(after, { x, width: R - x });
    svg.set(line, { d: `M${x} ${T}V${B + 4}` });
    for (const g of [halo, grip]) svg.set(g, { cx: x });
    svg.set(name, { x: x > 60 ? x - 26 : x + 26 });
  });
  stage.numbers(() => { const c = outside(); return `[a:N] = ${n} | ${c === 0 ? '[d:From N on, all are inside]' : `[c:outside from N on: ${c === Infinity ? 'infinitely many' : c}]`}`; });
  const put = (v) => { n = limit(Math.round(v), 1, MOST); };
  stage.choice({ label: 'The sequence', options: ['Swings', 'Rare jumps'], get: () => which, set: (i) => { which = i; } });
  stage.choice({ label: 'ε, half the height of the band', options: SIZES.map((s) => `ε = ${s}`), get: () => size, set: (i) => { size = i; } });
  stage.handle({ at: () => [X(n - 0.5 < 1 ? 1 : n - 0.5), 272], way: 'sideways', to: (x) => put(10 ** ((x - L) / (R - L) * Math.log10(LAST)) + 0.5),
    axes: [{ label: 'N, where the terms begin to count', min: 1, max: MOST, step: 1, get: () => n, set: put }] });
  const go = (...v) => () => { [which, size, n] = v; stage.update(); };
  return {
    checks: {
      half: () => !stage.held && !which && size === 0 && outside() === 0,
      fifth: () => !stage.held && !which && size === 1 && outside() === 0 && n <= 200,
      jumps: () => !stage.held && which === 1 && n >= 800,
    },
    solve: { half: go(0, 0, 20), fifth: go(0, 1, 108), jumps: go(1, 1, 900) },
  };
});
