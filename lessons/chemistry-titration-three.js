// Acids with three H⁺ to give: ten molecules and the base that takes H⁺ from them, one from ten molecules for each milliliter, and the curve of the pH.
visual('chemistry-titration-three', (stage) => {
  // 10 mL of acid with 0.1 mol/L, and a base of 0.1 mol/L: so 10 mL of base are one OH⁻ for each molecule.
  const VOL = 10, C = 0.1, KW = 1e-14, MOST = 40, ACIDS = [{ name: 'Phosphoric acid', K: [7.5e-3, 6.2e-8, 4.2e-13] }, { name: 'Citric acid', K: [7.4e-4, 1.7e-5, 4.0e-7] }];
  let kind = 0, base = 0;
  /** The shares of the molecules that have lost none, one, two and three H⁺, at a pH. */
  function shares(p, k = kind) { let t = 1; const h = 10 ** -p, l = [1, ...ACIDS[k].K.map((K) => t *= K / h)], sum = l.reduce((a, b) => a + b); return l.map((x) => x / sum); }
  /** The volume of base at a pH, from the balance of the charges. */
  const volume = (p, k = kind) => { const h = 10 ** -p, d = h - KW / h, s = shares(p, k); return VOL * (C * (s[1] + 2 * s[2] + 3 * s[3]) - d) / (C + d); };
  function pH(v, k = kind) { let low = 0, high = 13; for (let i = 0; i < 44; i++) { const m = (low + high) / 2; if (volume(m, k) < v) low = m; else high = m; } return (low + high) / 2; }
  /** Ten molecules in whole numbers: what is left over from rounding goes to the largest parts. */
  function ten(list) {
    const n = list.map((s) => Math.floor(s * 10 + 1e-9)), rest = list.map((s, i) => [s * 10 - n[i], i]).sort((a, b) => b[0] - a[0]);
    for (let i = 0; n.reduce((a, b) => a + b) < 10; i++) n[rest[i][1]]++;
    return n.flatMap((many, lost) => Array(many).fill(lost)).reverse();
  }
  const W = 360, H = 326, svg = stage.svg(W, H, 'Ten molecules with three H each, and the curve of the pH');
  const molecules = Array.from({ length: 10 }, (_, i) => {
    const cx = 24 + (i % 5) * 46, cy = 26 + Math.floor(i / 5) * 46;
    svg.add('circle', { cx, cy, r: 12, class: 'f area' });
    return [-90, 30, 150].map((a) => { const x = cx + 14 * Math.cos(a * TAU / 360), y = cy + 14 * Math.sin(a * TAU / 360); return [svg.add('circle', { cx: x, cy: y, r: 5.5, class: 'c dot', style: 'stroke-width:1' }), svg.add('circle', { cx: x, cy: y, r: 4, class: 'f dashed', style: 'stroke-dasharray:2 2;stroke-width:1' })]; });
  });
  svg.add('text', { x: 250, y: 20, class: 'c strong' }, 'H⁺ still held');
  const held = svg.add('text', { x: 250, y: 39, class: 'strong' });
  svg.add('text', { x: 250, y: 66, class: 'a strong' }, 'OH⁻ left over');
  const over = svg.add('text', { x: 250, y: 85, class: 'strong' });
  const plot = stage.plot({ svg, x: [0, MOST], y: [0, 14], box: [34, 112, 348, 300], xStep: 10, yStep: 7, xName: 'mL of base' });
  svg.add('text', { x: 42, y: 124, class: 'e strong' }, 'pH');
  const all = plot.points([[0, 0]], 'f dashed'), done = plot.points([[0, 0]], 'e bold');
  const halo = svg.add('circle', { r: 16, class: 'e halo' }), grip = svg.add('circle', { r: 9, class: 'e grip' });
  const list = (to) => { const a = pH(0), b = pH(to); return Array.from({ length: 120 }, (_, i) => a + (b - a) * i / 119).map((p) => [volume(p), p]); };
  const left = () => KW / 10 ** -pH(base) * (VOL + base) / C;
  const lost = () => ten(shares(pH(base)));
  function draw() {
    all.redo(list(MOST));
    done.redo(list(base));
    const now = lost();
    molecules.forEach((hs, i) => hs.forEach(([h, gone], k) => { const on = k >= now[i]; svg.show(h, on); svg.show(gone, !on); }));
    svg.set(held, {}, `${30 - now.reduce((a, b) => a + b, 0)} of 30`);
    svg.set(over, {}, left() < 0.05 ? 'none' : `≈ ${say(left(), left() < 0.95 ? 1 : 0)}`);
    for (const e of [halo, grip]) svg.set(e, { cx: plot.X(base), cy: plot.Y(pH(base)) });
  }
  stage.drawn(draw);
  stage.numbers(() => `[e:pH ${say(pH(base), 1)}] | base: **${say(base, 1)} mL**, so ${say(base, 1)} OH⁻`);
  const set = (v) => { base = limit(snap(v, 0.5), 0, MOST); };
  stage.handle({
    at: () => [plot.X(base), plot.Y(pH(base))], way: 'sideways', to: (x) => { const v = plot.xAt(x), ten = Math.round(v / 10) * 10; set(Math.abs(v - ten) < 0.9 ? ten : v); }, // a finger finds the tens
    axes: [{ label: 'Base that has run in', min: 0, max: MOST, step: 0.5, get: () => base, set, say: (v) => `${say(v, 1)} mL` }],
  });
  const choose = (i) => { if (i !== kind) [kind, base] = [i, 0]; };
  stage.choice({ label: 'Which acid', options: ACIDS.map((a) => a.name), get: () => kind, set: choose });
  const put = (k, v) => () => { choose(k); base = v; stage.update(); }, at = (k, v) => () => !stage.held && kind === k && base === v;
  return {
    checks: { one: at(0, 10), two: at(0, 20), three: at(0, 30), citric: at(1, 30) },
    solve: { one: put(0, 10), two: put(0, 20), three: put(0, 30), citric: put(1, 30) },
  };
});
