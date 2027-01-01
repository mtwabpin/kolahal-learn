// 11 readings in a circle. Below: how much of each wave is in them, and a factor for each wave that the finger pulls. Above: the h that has these factors.
// The curve of the result is made by multiplying wave by wave, and the dots on it by sliding h over the input. They agree.
visual('engineering-convolution-multiply', (stage) => {
  const N = 11, W = 2 * Math.PI / N;
  // The input: how high each wave is, and how far it is turned.
  const IN = [[1, 0], [1.2, 0.8], [0.35, 2], [0, 0], [0.7, 0], [0, 0]];
  let factor = [1, 1, 1, 1, 1, 1];

  // ---- The numbers ----
  const wave = (n, list) => IN.reduce((s, [v, turn], k) => s + v * list[k] * Math.cos(W * k * n - turn), 0);
  const x = Array.from({ length: N }, (_, n) => wave(n, [1, 1, 1, 1, 1, 1]));
  /** h from its factors. Each wave but the constant one counts twice, as it stands for a pair. */
  const h = (n) => factor.reduce((s, v, k) => s + (k ? 2 : 1) * v * Math.cos(W * k * n), 0) / N;
  const slid = (n) => x.reduce((s, v, m) => s + v * h((n - m + N) % N), 0);

  const svg = stage.svg(360, 328, 'Above h and a curve, below bars for each wave with a factor to pull');
  const A = (n) => 20 + (n + 5) * 32, H0 = 62, HU = 46, S0 = 158, SU = 22;
  svg.add('path', { d: `M8 ${H0}H352`, class: 'axis' });
  svg.add('path', { d: `M8 ${S0}H352`, class: 'axis' });
  svg.add('text', { x: 8, y: 18, class: 'b strong' }, 'h');
  const stems = Array.from({ length: N }, () => svg.add('path', { class: 'b heavy' })), tops = stems.map(() => svg.add('circle', { r: 4, class: 'b solid' }));
  const path = (list) => { let d = ''; for (let i = 0; i <= 200; i++) { const n = -5.3 + i / 200 * 10.6; d += `${i ? 'L' : 'M'}${A(n).toFixed(1)} ${(S0 - wave(n, list) * SU).toFixed(1)}`; } return d; };
  svg.add('path', { d: path([1, 1, 1, 1, 1, 1]), class: 'a', style: 'stroke-width:2' });
  const out = svg.add('path', { class: 'e heavy' }), dots = stems.map(() => svg.add('circle', { r: 5, class: 'e dot' }));
  const B0 = 300, ONE = 74, C = (k) => 26 + k * 59;
  svg.add('path', { d: `M4 ${B0}H356`, class: 'axis' });
  svg.add('path', { d: `M4 ${B0 - ONE}H356`, class: 'grid' });
  IN.forEach(([v], k) => { svg.add('rect', { x: C(k) - 20, y: B0 - v * ONE, width: 11, height: v * ONE, class: 'a area' }); svg.add('path', { d: `M${C(k) + 14} ${B0}V${B0 - ONE}`, class: 'f' }); svg.add('text', { x: C(k) - 8, y: 319, class: 'middle' }, k); });
  const bars = IN.map((_, k) => svg.add('rect', { x: C(k) - 7, width: 11, class: 'e area' })), grips = IN.map(() => [svg.add('circle', { r: 14, class: 'b halo' }), svg.add('circle', { r: 8, class: 'b grip' })]);
  const at = (k) => [C(k) + 14, B0 - factor[k] * ONE];

  stage.drawn(() => {
    stems.forEach((e, i) => { const n = i - 5, v = h((n + N) % N); svg.set(e, { d: `M${A(n)} ${H0}V${H0 - v * HU}` }); svg.set(tops[i], { cx: A(n), cy: H0 - v * HU }); svg.set(dots[i], { cx: A(n), cy: S0 - slid((n + N) % N) * SU }); });
    svg.set(out, { d: path(factor) });
    bars.forEach((e, k) => svg.set(e, { y: B0 - IN[k][0] * factor[k] * ONE, height: IN[k][0] * factor[k] * ONE }));
    grips.forEach((g, k) => { for (const e of g) svg.set(e, { cx: at(k)[0], cy: at(k)[1] }); });
  });
  stage.numbers(() => `[b:Factors] ${factor.map((v) => say(v, 1)).join(', ')}`);
  factor.forEach((_, k) => {
    const set = (v) => { factor = factor.map((w, i) => (i === k ? snap(limit(v, 0, 1), 0.1) : w)); };
    stage.handle({ at: () => at(k), way: 'upright', to: (_, y) => set((B0 - y) / ONE), axes: [{ label: `The factor of wave ${k}`, min: 0, max: 1, step: 0.1, get: () => factor[k], set }] });
  });
  const all = (v) => { factor = factor.map(() => v); }, go = (...v) => () => { factor = v; stage.update(); }, are = (...v) => !stage.held && v.every((w, k) => w === null || factor[k] === w);
  stage.buttons([['All to 1', () => all(1)], ['All to 0', () => all(0)]]);
  return {
    checks: { fast: () => are(1, 1, null, null, 0, null), mean: () => are(1, 0, 0, 0, 0, 0), wave: () => are(0, 0.5, 0, 0, 0, 0) },
    solve: { fast: go(1, 1, 1, 1, 0, 1), mean: go(1, 0, 0, 0, 0, 0), wave: go(0, 0.5, 0, 0, 0, 0) },
    film: {
      mean: async (film) => { await film.press('All to 0', 0.5); await film.set(0, 1); },
      wave: async (film) => { await film.set(0, 0); await film.set(1, 0.5); },
    },
  };
});
