// One amount with three names: a part of a circle as a fraction, as a decimal and as a percentage. The ring around it has 100 marks.
visual('primary-decimal-ring', (stage) => {
  const C = [180, 146], R = 100, STEP = 5; // it goes in steps of 5 percent, all of which are short fractions too
  let v = 10;
  const point = (p, r) => { const a = p / 100 * TAU - TAU / 4; return [C[0] + r * Math.cos(a), C[1] + r * Math.sin(a)]; }, at = (p, r) => point(p, r).map((n) => round(n, 1)).join(' ');
  const gcd = (a, b) => (b ? gcd(b, a % b) : a), setV = (n) => { v = limit(snap(n, STEP), 0, 100); };
  const short = () => { const k = gcd(v, 100); return [v / k, 100 / k]; };

  const svg = stage.svg(360, 292, 'A circle with a part of it filled, and a ring of 100 marks around it');
  const g = svg.group(), grip = svg.group({ class: 'b' });
  grip.add('circle', { r: 14, class: 'halo' });
  grip.add('circle', { r: 8, class: 'grip' });
  for (const p of [0, 25, 50, 75]) { const [x, y] = point(p, R + 32); svg.add('text', { x, y: y + 5, class: 'middle' }, p || '0, 100'); }
  stage.drawn(() => {
    g.clear();
    const [, parts] = short();
    g.add('path', { d: v === 100 ? `M${at(0, R)}A${R} ${R} 0 1 1 ${at(50, R)}A${R} ${R} 0 1 1 ${at(0, R)}Z` : v ? `M${C.join(' ')}L${at(0, R)}A${R} ${R} 0 ${v > 50 ? 1 : 0} 1 ${at(v, R)}Z` : '', class: 'b area plain', style: 'fill-opacity:.45' });
    // The equal parts that the fraction counts.
    if (parts > 1) for (let k = 0; k < parts; k++) g.add('line', { x1: C[0], y1: C[1], x2: point(k * 100 / parts, R)[0], y2: point(k * 100 / parts, R)[1], class: k * 100 / parts <= v ? 'b' : 'f', style: k * 100 / parts <= v ? '' : 'stroke-opacity:.5' });
    g.add('circle', { cx: C[0], cy: C[1], r: R, class: 'bold', style: 'stroke:var(--text)' });
    for (const [c, from, to] of [['b bold', 0, v], ['f', v, 100]]) { let d = ''; for (let p = from; p < to; p++) d += `M${at(p + 0.5, R + 8)}L${at(p + 0.5, R + 16)}`; g.add('path', { d, class: c }); }
    grip.root.setAttribute('transform', `translate(${at(v, R)})`);
  });
  const line = stage.numbers(() => { const [p, q] = short(); return `$${q === 1 ? p : `\\frac{${p}}{${q}}`}$ | = | ${v / 100} | = | [b:${v}%]`; });
  line.style.cssText += 'font-size:26px;line-height:60px;column-gap:12px';
  stage.handle({
    at: () => point(v, R),
    to: (x, y) => { const p = (Math.atan2(y - C[1], x - C[0]) / TAU * 100 + 125) % 100, to = Math.abs(p - v) > 50 ? (v > 50 ? 100 : 0) : p; setV(to); }, // never past the top from one end to the other
    axes: [{ label: 'The filled part, in percent', min: 0, max: 100, step: STEP, get: () => v, set: setV, say: (n) => `${n}%` }],
  });
  const set = (n) => () => { setV(n); stage.update(); };
  return { checks: { half: () => v === 50, quarter: () => v === 25, fifth: () => v === 20 }, solve: { half: set(50), quarter: set(25), fifth: set(20) } };
});
