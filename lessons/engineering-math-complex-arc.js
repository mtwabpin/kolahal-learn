// A closed way: along the real line from −R to R, and back on a half circle through the upper half of the plane. Below, the function over the same line, with the area that the
// line part is. The bars say how both parts add up: to 0, and once the poles are inside to 2πi times their residues, however large R is.
visual('engineering-math-complex-arc', (stage) => {
  const CX = 180, BASE = 180, U = 32, LOW = 272, HIGH = 62, BX = 30, UB = 82, MOST = 5;
  const KINDS = [
    { f: (x) => 1 / (1 + x * x), poles: [Math.PI / 2], total: Math.PI, name: 'π' },
    { f: (x) => 1 / (1 + x ** 4), poles: [Math.PI / 4, Math.PI * 3 / 4], total: Math.PI / Math.SQRT2, name: 'π/√2' },
  ];
  let which = 0, r = 0.6;
  // ---- The numbers ----
  const kind = () => KINDS[which];
  /** The integral along the line, by Simpson's rule. */
  const line = () => { const n = 400, h = 2 * r / n; let s = 0; for (let k = 0; k <= n; k++) s += (k === 0 || k === n ? 1 : k % 2 ? 4 : 2) * kind().f(-r + k * h); return s * h / 3; };
  const total = () => (r > 1 ? kind().total : 0), arc = () => total() - line();

  const svg = stage.svg(360, 330, 'A half circle over the real line with the poles of the function, the curve of the function below it, and two bars');
  const X = (x) => CX + x * U;
  svg.add('path', { d: `M8 ${BASE}H352M${CX} 12V${BASE}`, class: 'axis', style: 'stroke-opacity:.5' });
  const disc = svg.add('path', { class: 'd area plain' }), bow = svg.add('path', { class: 'b heavy' }), floor = svg.add('path', { class: 'a heavy' }), heads = [svg.add('path', { class: 'b solid plain' }), svg.add('path', { class: 'a solid plain' })];
  const poles = [0, 1].map(() => svg.add('path', { class: 'c heavy' }));
  const sheet = svg.add('path', { class: 'a area plain' });
  svg.add('path', { d: `M8 ${LOW}H352`, class: 'axis', style: 'stroke-opacity:.5' });
  const curve = svg.add('path', { class: 'a bold' });
  for (const v of [-4, -2, 0, 2, 4]) svg.add('text', { x: X(v), y: LOW + 16, class: 'middle' }, say(v));
  const bars = ['a', 'b'].map((c, i) => svg.add('path', { class: c, style: 'stroke-width:7;stroke-linecap:butt' })), stop = svg.add('path', { class: 'd heavy' }), word = svg.add('text', { class: 'd strong', y: 318 });
  svg.add('path', { d: `M${BX} 296v28`, class: 'axis' });
  svg.add('text', { x: BX - 7, y: 315, class: 'end' }, '0');
  const halo = svg.add('circle', { cy: BASE, r: 14, class: 'e halo' }), grip = svg.add('circle', { cy: BASE, r: 8, class: 'e grip' }), name = svg.add('text', { class: 'e strong middle', y: BASE + 29 }, 'R');
  stage.drawn(() => {
    const px = r * U, l = line(), c = Math.SQRT1_2 * px;
    svg.set(disc, { d: `M${CX - px} ${BASE}A${px} ${px} 0 0 1 ${CX + px} ${BASE}Z` });
    svg.set(bow, { d: `M${CX - px} ${BASE}A${px} ${px} 0 0 1 ${CX + px} ${BASE}` });
    svg.set(floor, { d: `M${CX - px} ${BASE}H${CX + px}` });
    svg.show(heads[0], r > 0.9);
    svg.set(heads[0], { d: `M${CX - c - 8} ${BASE - c + 8}l3 -14l11 11Z` });
    svg.set(heads[1], { d: `M${CX + 7} ${BASE}l-12 -7v14Z` });
    poles.forEach((p, i) => { const a = kind().poles[i]; svg.show(p, a !== undefined); if (a !== undefined) svg.set(p, { d: `M${X(Math.cos(a)) - 6} ${BASE - Math.sin(a) * U - 6}l12 12m0 -12l-12 12` }); });
    const at = (x) => `${X(x).toFixed(1)} ${(LOW - kind().f(x) * HIGH).toFixed(1)}`, walk = (from, to) => Array.from({ length: 121 }, (_, k) => at(from + (to - from) * k / 120)).join('L');
    svg.set(curve, { d: `M${walk(-5.3, 5.3)}` });
    svg.set(sheet, { d: `M${X(-r)} ${LOW}L${walk(-r, r)}L${X(r)} ${LOW}Z` });
    svg.set(bars[0], { d: `M${BX} 303h${l * UB}` });
    svg.set(bars[1], { d: `M${BX + l * UB} 315H${BX + total() * UB}` });
    const e = BX + total() * UB;
    svg.set(stop, { d: `M${e} 296v26` });
    svg.show(word, r > 1);
    svg.set(word, { x: e + 9 }, kind().name);
    for (const g of [halo, grip]) svg.set(g, { cx: CX + px });
    svg.set(name, { x: CX + px });
  });
  stage.numbers(() => `[e:R] = ${say(r)} | [a:line] ${is(line())} | [b:arc] ${is(arc())} | [d:sum] ${is(total())}`);
  const put = (v) => { r = limit(snap(v, 0.05), 0.4, MOST); if (Math.abs(r - 1) < 0.19) r = v < 1 ? 0.8 : 1.2; }; // never through a pole
  stage.choice({ label: 'The function', options: ['$\\frac{1}{1 + z^2}$', '$\\frac{1}{1 + z^4}$'], get: () => which, set: (i) => { if (i !== which) r = 0.6; which = i; } });
  stage.handle({ at: () => [CX + r * U, BASE], way: 'sideways', to: (x) => put((x - CX) / U), axes: [{ label: 'R, the radius', min: 0.4, max: MOST, step: 0.05, get: () => r,
    set: put, say: (v) => `${say(v)}, line ${say(line())}, arc ${say(arc())}` }] });
  const go = (i, v) => () => { [which, r] = [i, v]; stage.update(); };
  return {
    checks: { over: () => !stage.held && !which && r > 1, large: () => !stage.held && !which && r > 1 && arc() < 0.5, four: () => !stage.held && which === 1 && r > 1 && arc() < 0.05 },
    solve: { over: go(0, 1.5), large: go(0, 4.6), four: go(1, 3.5) },
    film: { four: async (f) => { if (!which) await f.set(0, 1); await f.set(1, 3.5); await f.wait(0.5); } },
  };
});
