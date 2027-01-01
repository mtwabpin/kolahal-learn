// A bit is sent as one of two voltages, and noise spreads each to a bell. What lies beyond the decision line is read wrong. Below, how the errors fall with the signal.
visual('engineering-radio-tails', (stage) => {
  let away = 1.5, edge = 1.2; // both in widths (sigma) of the noise: how far each bell is from 0, and where the line is

  // ---- The numbers ----
  /** The part of a bell beyond x of its widths (the complementary error function of Numerical Recipes, good to 1 in 10 million of its value). */
  function tail(x) {
    const z = Math.abs(x) / Math.SQRT2, t = 1 / (1 + z / 2);
    const v = 0.5 * t * Math.exp(-z * z + [-1.26551223, 1.00002368, 0.37409196, 0.09678418, -0.18628806, 0.27886807, -1.13520398, 1.48851587, -0.82215223, 0.17087277].reduceRight((s, c) => s * t + c, 0));
    return x < 0 ? 1 - v : v;
  }
  const wrong = (a = away, e = edge) => (tail(a + e) + tail(a - e)) / 2;
  /** Energy for each bit over the noise density, in dB: a² / 2. */
  const db = (a = away) => 10 * Math.log10(a * a / 2);
  const one = (p) => { const n = 1 / p, k = 10 ** Math.max(0, Math.floor(Math.log10(n)) - 1); return `1 in ${String(Math.round(n / k) * k).replace(/\B(?=(\d{3})+$)/g, n >= 9999.5 ? '\u00a0' : '')}`; };

  const svg = stage.svg(360, 326, 'Above two bells for the voltages of a sent 0 and a sent 1, with a decision line between. Below the share of wrong bits over the strength of the signal');
  const S = 22, X = (v) => 180 + v * S, Y = 122, TALL = 84, bell = (v, m) => Y - TALL * Math.exp(-((v - m) ** 2) / 2);
  const shape = (m, from, to) => { let d = `M${round(X(from), 1)} ${Y}`; for (let k = 0; k <= 60; k++) { const v = from + (to - from) * k / 60; d += `L${X(v).toFixed(1)} ${bell(v, m).toFixed(1)}`; } return `${d}V${Y}Z`; };
  const hills = [svg.add('path', { class: 'a area bold' }), svg.add('path', { class: 'd area bold' })], bad = [svg.add('path', { class: 'c solid plain', style: 'fill-opacity:.75' }), svg.add('path', { class: 'c solid plain', style: 'fill-opacity:.75' })];
  svg.add('path', { d: `M14 ${Y}H346`, class: 'axis' });
  const names = [svg.add('text', { y: 14, class: 'a strong end' }, '0 sent'), svg.add('text', { y: 14, class: 'd strong' }, '1 sent')];
  const line = svg.add('path', { class: 'b bold' });
  const gripB = [svg.add('circle', { r: 14, cy: 144, class: 'b halo' }), svg.add('circle', { r: 8, cy: 144, class: 'b grip' })], gripA = [svg.add('circle', { r: 14, cy: Y - TALL, class: 'd halo' }), svg.add('circle', { r: 8, cy: Y - TALL, class: 'd grip' })];
  const plot = stage.plot({ svg, x: [-3, 12], y: [-7.3, 0], box: [92, 176, 346, 302], xStep: 3, yStep: 1, numbers: false });
  [[-1, '1 in 10'], [-3, '1 in 1000'], [-5, '1 in 100\u00a0000'], [-7, '1 in 10⁷']].forEach(([v, w]) => svg.add('text', { x: 87, y: plot.Y(v) + 4, class: 'end' }, w));
  for (const v of [0, 3, 6, 9, 12]) svg.add('text', { x: plot.X(v) - (v === 12 ? 12 : 0), y: 320, class: 'middle' }, v === 12 ? '12 dB' : v);
  plot.curve((x) => Math.log10(wrong(Math.sqrt(2 * 10 ** (x / 10)), 0)), 'f bold');
  const here = svg.add('circle', { r: 7, class: 'c dot' });

  stage.drawn(() => {
    svg.set(hills[0], { d: shape(-away, -7.5, 7.5) });
    svg.set(hills[1], { d: shape(away, -7.5, 7.5) });
    svg.set(bad[0], { d: shape(-away, edge, 7.5) });
    svg.set(bad[1], { d: shape(away, -7.5, edge) });
    svg.set(names[0], { x: X(-away) });
    svg.set(names[1], { x: X(away) });
    svg.set(line, { d: `M${X(edge)} 30V144` });
    for (const g of gripB) svg.set(g, { cx: X(edge) });
    for (const g of gripA) svg.set(g, { cx: X(away) });
    svg.set(here, { cx: plot.X(db()), cy: plot.Y(Math.log10(wrong())) });
  });
  stage.numbers(() => `Signal ${is(db(), 1)} dB | [c:wrong] ≈ ${one(wrong())}`);
  const setA = (v) => { away = snap(limit(v, 1, 5), 0.1); }, setE = (v) => { edge = snap(limit(v, -3, 3), 0.1); };
  stage.handle({ at: () => [X(away), Y - TALL], way: 'sideways', to: (x) => setA((x - 180) / S), axes: [{ label: 'How strong the signal is', min: 1, max: 5, step: 0.1, get: () => away, set: setA, say: (v) => `${say(db(v), 1)} dB` }] });
  stage.handle({ at: () => [X(edge), 144], way: 'sideways', to: (x) => setE((x - 180) / S), axes: [{ label: 'Decision line', min: -3, max: 3, step: 0.1, get: () => edge, set: setE, say: (v) => say(v, 1) }] });
  const put = (a, e) => () => { setA(a); setE(e); stage.update(); };
  return {
    checks: { line: () => !stage.held && Math.abs(edge) < 0.15, thousand: () => !stage.held && wrong() <= 1e-3 && wrong() > 1e-4, million: () => !stage.held && wrong() <= 1e-6 },
    solve: { line: put(1.5, 0), thousand: put(3.2, 0), million: put(4.8, 0) },
    test: { wrong, db },
  };
});
