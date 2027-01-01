// Five results as a calculator shows them, one under the other. The digits on the left are the same each time, those on the right are
// different each time. A cut says how many are kept, and below is how coarse the steps are that are left.
visual('physics-sure-digits', (stage) => {
  const WAYS = [{ u: 0.04, name: 'By hand' }, { u: 0.002, name: 'Light gate' }], G = 9.81, PLACES = 7, W = 25, LEFT = 52, ROW = 25, TOP = 22, LINE = 226;
  let way = 0, keep = 5, round5 = 0; // how it is timed, how many decimals are kept, and which five measurements

  // ---- The numbers ----
  /** Five results of the same pendulum: independent, from a bell curve. */
  function five() {
    let s = 991 + round5 * 7919 + way * 104729;
    const next = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    return Array.from({ length: 5 }, () => G + WAYS[way].u * limit(Math.sqrt(-2 * Math.log(1 - next())) * Math.cos(TAU * next()), -2.2, 2.2));
  }
  const places = () => (way ? 3 : 2); // where the uncertainty has its digit
  const X = (decimals) => LEFT + (decimals ? 1.5 + decimals : 1) * W; // the right end of so many decimals

  const svg = stage.svg(360, 262, 'Five results with many digits, a cut through them, and a line of numbers with the steps that are left');
  const gone = svg.add('rect', { y: 2, height: 5 * ROW + 8, class: 'f area plain', style: 'fill-opacity:.14' });
  const g = svg.group(), cut = svg.add('line', { y1: 2, y2: 5 * ROW + 24, class: 'c heavy' });
  const halo = svg.add('circle', { cy: 5 * ROW + 24, r: 14, class: 'c halo' }), grip = svg.add('circle', { cy: 5 * ROW + 24, r: 8, class: 'c grip' });
  const low = svg.group();
  svg.add('text', { x: 4, y: 184 }, 'In m/s²');
  const around = () => (way ? [9.8, 9.82] : [9.6, 10.02]), NX = (v) => { const [a, b] = around(); return 16 + (v - a) / (b - a) * 328; };

  function draw() {
    const list = five(), x = X(keep), step = 10 ** -keep;
    g.clear();
    low.clear();
    svg.set(gone, { x, width: LEFT + 9.5 * W - x });
    list.forEach((v, i) => {
      const y = TOP + i * ROW, kept = v.toFixed(keep), raw = v.toFixed(PLACES + 2);
      const put = (char, at, name) => g.add('text', { x: at, y, class: `middle ${name}`, style: name ? 'font-size:18px' : 'font-size:18px;fill:var(--muted);fill-opacity:.75' }, char);
      const [whole, part = ''] = kept.split('.');
      put(whole, LEFT + W * (whole.length > 1 ? 0.3 : 0.5), 'a strong');
      put('.', LEFT + W * 1.25, part ? 'a strong' : '');
      for (let d = 0; d < PLACES; d++) put(d < keep ? part[d] : raw[2 + d], LEFT + W * (2 + d), d < keep ? 'a strong' : '');
    });
    for (const e of [halo, grip]) svg.set(e, { cx: x });
    svg.set(cut, { x1: x, x2: x });
    // The line of numbers: how far the results are spread, and the steps of the last digit that is kept.
    const [a, b] = around(), u = WAYS[way].u;
    low.add('rect', { x: NX(G - u), y: LINE - 32, width: NX(G + u) - NX(G - u), height: 32, class: 'b area plain' });
    const wide = NX(a + step) - NX(a);
    if (wide < 2.5) low.add('rect', { x: 16, y: LINE - 8, width: 328, height: 16, class: 'a area plain' });
    else for (let k = Math.ceil(a / step - 1e-6); k * step <= b + 1e-9; k++) low.add('line', { x1: NX(k * step), x2: NX(k * step), y1: LINE - 9, y2: LINE + 9, class: 'a bold' });
    low.add('line', { x1: 8, x2: 352, y1: LINE, y2: LINE, class: 'axis' });
    for (const v of way ? [9.8, 9.805, 9.81, 9.815, 9.82] : [9.6, 9.7, 9.8, 9.9, 10]) low.add('text', { x: NX(v), y: LINE + 27, class: 'middle' }, String(v));
    for (const v of list) {
      const to = limit(NX(Number(v.toFixed(keep))), 8, 352);
      low.add('path', { d: `M${round(NX(v), 1)} ${LINE - 24}L${round(to, 1)} ${LINE}`, class: 'f' });
      low.add('circle', { cx: NX(v), cy: LINE - 24, r: 4, class: 'f solid plain' });
      low.add('circle', { cx: to, cy: LINE, r: 5.5, class: 'a dot' });
    }
  }
  stage.drawn(draw);
  stage.numbers(() => `Kept: [a:${keep === 1 ? '1 decimal' : `${keep} decimals`}] | [b:the results are spread] by about ± ${WAYS[way].u}`);
  const put = (v) => { keep = limit(Math.round(v), 0, 7); };
  stage.handle({ at: () => [X(keep), 5 * ROW + 24], to: (x) => { const d = (x - LEFT) / W - 1.5; put(d < 0.25 ? 0 : Math.max(1, d)); }, way: 'sideways', axes: [{ label: 'How many decimals are kept', min: 0, max: 7, step: 1, get: () => keep, set: put }] });
  stage.choice({ label: 'How the time is taken', options: WAYS.map((w) => w.name), get: () => way, set: (v) => { way = v; } });
  stage.buttons([['Measure five more', () => { round5 = (round5 + 1) % 12; }]]);
  const at = (w, k) => () => way === w && keep === k && !stage.held, go = (w, k) => () => { [way, keep] = [w, k]; stage.update(); };
  return { checks: { same: at(0, 0), hand: at(0, 2), gate: at(1, 3) }, solve: { same: go(0, 0), hand: go(0, 2), gate: go(1, 3) } };
});
