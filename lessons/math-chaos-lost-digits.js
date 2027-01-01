// The same calculation twice: exactly, and with each result rounded to some digits, as every computer does. The rounding error doubles with each step, until nothing of the result is right.
visual('math-chaos-lost-digits', (stage) => {
  const W = 360, H = 300, L = 30, R = 350, LAST = 60, SHOWN = 16, FAR = 0.1, FIRST = 35n; // FIRST: 0.35, in hundredths
  let digits = 4, step = 8;
  // x → 4 · x · (1 − x), in whole numbers of any length. For the exact row 120 digits are kept: each step loses about a third of a digit, so after 60 steps about 100 are right.
  function run(places, count = LAST) {
    const one = 10n ** BigInt(places), list = [FIRST * one / 100n];
    for (let k = 0; k < count; k++) { const x = list[k]; list.push((4n * x * (one - x) + one / 2n) / one); }
    return list;
  }
  const KEPT = 120, real = run(KEPT), text = (x, places, shown) => { const s = x.toString().padStart(places + 1, '0'); return `${s.slice(0, -places)}.${s.slice(-places).slice(0, shown)}`; };
  const value = (x, places) => Number(text(x, places, 18)), exact_ = real.map((x) => value(x, KEPT));
  const known = new Map();
  const rounded = () => {
    if (!known.has(digits)) { const list = run(digits), values = list.map((x) => value(x, digits)); known.set(digits, { list, values, lost: values.findIndex((v, k) => Math.abs(v - exact_[k]) > FAR) }); }
    return known.get(digits);
  };
  /** How many digits after the point are the same in both, from the left. Once the two have parted, an equal digit is only by chance and doesn't count. */
  const parted = () => rounded().lost >= 0 && step >= rounded().lost;
  const right = () => { if (parted()) return 0; const a = text(real[step], KEPT, SHOWN), b = text(rounded().list[step], digits, SHOWN); let n = 0; while (n < b.length && a[n] === b[n]) n++; return Math.max(0, n - 2); };

  const svg = stage.svg(W, H, 'Two jagged lines, the exact numbers and the rounded ones, and below both numbers digit by digit');
  const X = (k) => L + k / LAST * (R - L), Y = (v) => 176 - v * 160;
  svg.add('path', { d: `M${L} 16V176H${R}`, class: 'axis' });
  for (const [v, w] of [[1, '1'], [0, '0']]) svg.add('text', { x: L - 8, y: Y(v) + 5, class: 'end' }, w);
  const gaps = svg.add('path', { class: 'c', style: 'stroke-opacity:.5' }), mark = svg.add('path', { class: 'c dashed' });
  const lines = [svg.add('path', { class: 'a bold', style: 'stroke-linejoin:round' }), svg.add('path', { class: 'b', style: 'stroke-width:2;stroke-dasharray:5 3;stroke-linejoin:round' })];
  const ends = ['a', 'b'].map((c) => svg.add('circle', { r: 5, class: `${c} dot` }));
  svg.add('path', { d: `M${L} 194H${R}`, class: 'grid', style: 'stroke-width:4;stroke-linecap:round' });
  for (const k of [0, 20, 40, 60]) svg.add('text', { x: X(k), y: 224, class: k === 60 ? 'end' : 'middle' }, k ? k : 'step 0');
  const halo = svg.add('circle', { cy: 194, r: 14, class: 'e halo' }), grip = svg.add('circle', { cy: 194, r: 8, class: 'e grip' });
  const rows = [['exact', 'a', 254], ['rounded', 'b', 282]].map(([name, c, y]) => { svg.add('text', { x: 8, y, class: `${c} strong` }, name); return Array.from({ length: SHOWN + 2 }, (_, k) => svg.add('text', { x: 84 + k * 15.4 - (k > 1 ? 7 : 0), y, class: 'strong middle' })); });
  stage.drawn(() => {
    const { list, values, lost } = rounded(), draw = (v) => v.slice(0, step + 1).map((y, k) => `${k ? 'L' : 'M'}${X(k).toFixed(1)} ${Y(y).toFixed(1)}`).join('');
    svg.set(lines[0], { d: draw(exact_) });
    svg.set(lines[1], { d: draw(values) });
    svg.set(gaps, { d: values.slice(0, step + 1).map((v, k) => `M${X(k).toFixed(1)} ${Y(v).toFixed(1)}V${Y(exact_[k]).toFixed(1)}`).join('') });
    svg.set(mark, { d: lost >= 0 && step >= lost ? `M${X(lost)} 10V184` : '' });
    [exact_, values].forEach((v, i) => svg.set(ends[i], { cx: X(step), cy: Y(v[step]) }));
    for (const e of [halo, grip]) svg.set(e, { cx: X(step) });
    const same = right() + 2, a = text(real[step], KEPT, SHOWN), b = text(list[step], digits, SHOWN);
    [a, b].forEach((s, i) => rows[i].forEach((e, k) => svg.set(e, { class: `${!parted() && k < same && k < b.length ? 'd' : i && k < s.length ? 'c' : 'f'} strong middle` }, s[k] ?? '')));
  });
  stage.numbers(() => `step ${step} | ${parted() ? `[c:apart since step ${rounded().lost}]` : `[d:${right()} right ${right() === 1 ? 'digit' : 'digits'}] | together`}`);
  const set = (v) => { step = limit(Math.round(v), 0, LAST); };
  stage.handle({ at: () => [X(step), 194], to: (x) => set((x - L) / (R - L) * LAST), way: 'sideways', axes: [{ label: 'Step of the calculation', min: 0, max: LAST, step: 1, get: () => step, set, say: (v) => `${v}, ${right()} right digits` }] });
  stage.stepper({ label: 'Digits after the point', color: 'b', min: 3, max: SHOWN, get: () => digits, set: (v) => { digits = v; } });
  /** The step is where the two part, or up to two farther. */
  const at = (n) => digits === n && step >= rounded().lost && step <= rounded().lost + 2;
  const go = (n, k) => () => { digits = n; step = k ?? rounded().lost; stage.update(); };
  return {
    checks: { four: () => at(4) && !stage.held, eight: () => at(8) && !stage.held, forty: () => step >= 40 && step < rounded().lost && digits <= 11 && !stage.held },
    solve: { four: go(4), eight: go(8), forty: go(11, 40) },
  };
});
