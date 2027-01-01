// From percent to a formula: 100 g of a substance, its elements turned into moles as bars, and one piece that a finger makes longer or
// shorter until it fits a whole number of times into each bar.
visual('chemistry-gas-common-piece', (stage) => {
  // Grams of each element in 100 g, its molar mass; px for a mole; the longest piece that fits; the molar mass of one formula unit.
  const THINGS = [
    { parts: [['C', 40, 12, 'f'], ['H', 6.7, 1, 'a'], ['O', 53.3, 16, 'c']], px: 44, fits: 3.33, start: 1.2, unit: 30, low: 0.6, high: 6 },
    { parts: [['Fe', 69.9, 56, 'b'], ['O', 30.1, 16, 'c']], px: 156, fits: 0.625, start: 1.05, unit: 160, low: 0.2, high: 1.6 },
  ];
  let kind = 0, piece = 1.2, times = 1;
  const now = () => THINGS[kind], amounts = () => now().parts.map((p) => p[1] / p[2]), counts = () => amounts().map((n) => n / piece);
  const whole = (v) => Math.round(v) > 0 && Math.abs(v - Math.round(v)) < 0.06, fits = () => counts().every(whole), best = () => Math.abs(piece - now().fits) < 1e-6;
  const pull = (v) => { const { fits: f, px, low, high } = now(); piece = Math.abs(v - f) * px < 5 ? f : limit(round(v, 2), low, high); };
  const SMALL = '₀₁₂₃₄₅₆₇₈₉', low = (n) => (n === 1 ? '' : String(n).replace(/\d/g, (d) => SMALL[d]));
  const formula = () => now().parts.map((p, i) => p[0] + low(Math.round(counts()[i]) * (kind ? 1 : times))).join('');

  const L = 12, svg = stage.svg(360, 306, '100 grams of a substance, and a bar for the moles of each element, divided into equal pieces');
  const top = svg.group(), ruler = svg.add('path', { class: 'e bold' }), rows = svg.group();
  const halo = svg.add('circle', { cy: 262, r: 14, class: 'e halo' }), grip = svg.add('circle', { cy: 262, r: 8, class: 'e grip' }), name = svg.add('text', { y: 296, class: 'e' });
  function draw() {
    const { parts, px } = now();
    top.clear();
    rows.clear();
    top.add('text', { x: L, y: 16 }, 'in 100 g');
    let x = L;
    for (const [symbol, grams, , c] of parts) {
      const wide = grams * 3.36;
      top.add('rect', { x, y: 24, width: wide, height: 26, class: `${c} area` });
      top.add('text', { x: x + wide / 2, y: 42, class: `${c} strong middle` }, symbol);
      x += wide;
    }
    parts.forEach(([symbol, grams, molar, c], i) => {
      const n = grams / molar, y = 82 + i * 58, count = n / piece, end = L + n * px;
      rows.add('text', { x: L, y }, `${symbol}: ${grams.toFixed(1)} g ÷ ${molar} g/mol ≈ ${n.toFixed(2)} mol`);
      rows.add('rect', { x: L, y: y + 8, width: n * px, height: 20, class: `${c} area` });
      // The line of a last piece that fits is the end of the bar.
      for (let k = 1; k * piece < n - piece * 0.06; k++) rows.add('path', { d: `M${L + k * piece * px} ${y + 8}v20`, class: 'e bold' });
      rows.add('text', { x: end + 8, y: y + 23, class: `${whole(count) ? 'd' : 'f'} strong` }, `${whole(count) ? '' : '≈ '}${say(whole(count) ? Math.round(count) : count, 1)}`);
    });
    const at = L + piece * px;
    svg.set(ruler, { d: `M${L} 250v12H${at - 8}M${at} 254V${110 + (parts.length - 1) * 58}`, style: 'stroke-opacity:.6' });
    for (const e of [halo, grip]) svg.set(e, { cx: at });
    svg.set(name, { x: limit(at, 62, 290), class: 'e middle' }, `one piece: ${piece.toFixed(2)} mol`);
  }
  stage.drawn(draw);
  stage.numbers(() => (!fits() ? 'not yet whole numbers' : `**${formula()}** | ${now().unit * (kind ? 1 : times) * (best() ? 1 : Math.round(now().fits / piece))} g/mol`));
  stage.handle({
    at: () => [L + piece * now().px, 262], way: 'sideways', to: (x) => pull((x - L) / now().px),
    axes: [{ label: 'The length of one piece', min: 0.2, max: 6, step: 0.01, get: () => piece, set: pull, say: (v) => `${round(v)} moles` }],
  });
  const more = stage.stepper({ label: 'Units in a molecule', color: 'd', min: 1, max: 8, get: () => times, set: (v) => { times = v; } });
  const begin = (v) => { kind = v; piece = now().start; times = 1; more.show(!v); };
  stage.choice({ label: 'The substance', options: ['A sugar', 'Iron oxide'], get: () => kind, set: begin });
  const set = (k, n) => () => { if (k !== kind) begin(k); [piece, times] = [now().fits, n]; stage.update(); };
  return {
    checks: { unit: () => kind === 0 && best(), molecule: () => kind === 0 && best() && times === 6, rust: () => kind === 1 && best() },
    solve: { unit: set(0, 1), molecule: set(0, 6), rust: set(1, 1) },
  };
});
