// A buffer: 100 molecules of a weak acid, some with their H and some without. A finger moves the border between the two, which is
// what added acid or base does, and a scale shows what the pH makes of it, and what it would be in water.
visual('chemistry-buffer-border', (stage) => {
  // pKa, and the names of the two partners. The second is the buffer of the blood.
  const KINDS = [{ pKa: 4.76, acid: 'CH₃COOH', base: 'CH₃COO⁻' }, { pKa: 6.1, acid: 'H₂CO₃', base: 'HCO₃⁻' }];
  const ALL = 100, START = 50, PART = 0.001; // a molecule stands for 0.001 mol/L
  let kind = 0, whole = START;
  const pH = (n = whole) => KINDS[kind].pKa + Math.log10((ALL - n) / n);
  /** The same H⁺ or OH⁻ in pure water. */
  const water = () => { const n = (whole - START) * PART; return Math.abs(n) < PART / 2 ? 7 : n > 0 ? -Math.log10(n) : 14 + Math.log10(-n); };
  const W = 360, H = 286, X0 = 20, STEP = 16, ROW = 17, TOP = 40, BAR = 148, P = (v) => 24 + (v - 1) * 26, LINE = 226;
  const svg = stage.svg(W, H, 'A hundred molecules of a buffer, a border between two kinds of them, and a scale of the pH');
  const names = [svg.add('text', { x: X0, y: 20, class: 'c strong' }), svg.add('text', { x: W - X0, y: 20, class: 'a strong end' })];
  const things = Array.from({ length: ALL }, (_, i) => {
    const cx = X0 + STEP * (Math.floor(i / 5) + 0.5), cy = TOP + ROW * (i % 5 + 0.5);
    return { ring: svg.add('circle', { cx, cy, r: 6 }), h: svg.add('circle', { cx, cy, r: 3.2, class: 'c solid plain' }) };
  });
  const left = svg.add('rect', { x: X0, y: BAR, height: 10, rx: 5, class: 'c solid plain' }), right = svg.add('rect', { y: BAR, height: 10, rx: 5, class: 'a solid plain' });
  const halo = svg.add('circle', { cy: BAR + 5, r: 16, class: 'e halo' }), grip = svg.add('circle', { cy: BAR + 5, r: 10, class: 'e grip' });
  svg.add('line', { x1: P(1), x2: P(13), y1: LINE, y2: LINE, class: 'axis bold' });
  for (let v = 1; v <= 13; v++) { svg.add('line', { x1: P(v), x2: P(v), y1: LINE - 5, y2: LINE + 5, class: 'axis' }); if (v % 2) svg.add('text', { x: P(v), y: LINE + 20, class: 'middle' }, v); }
  const zone = svg.add('rect', { y: LINE - 5, height: 10, class: 'd area plain' });
  const mark = svg.add('path', { class: 'e solid' }), words = svg.add('text', { y: LINE - 24, class: 'e strong' });
  const other = svg.add('path', { class: 'f solid' }), otherWords = svg.add('text', { y: LINE + 48, class: 'middle' });
  const X = (n) => X0 + n / ALL * (W - 2 * X0);
  function draw() {
    const k = KINDS[kind], v = pH(), w = water();
    svg.set(names[0], {}, `${whole} ${k.acid}`);
    svg.set(names[1], {}, `${ALL - whole} ${k.base}`);
    things.forEach((t, i) => { const on = i < whole; svg.set(t.ring, { class: on ? 'c area' : 'a area' }); svg.show(t.h, on); });
    svg.set(left, { width: Math.max(X(whole) - X0, 0) });
    svg.set(right, { x: X(whole), width: W - X0 - X(whole) });
    for (const e of [halo, grip]) svg.set(e, { cx: X(whole) });
    svg.set(zone, { x: P(k.pKa - 1), width: P(k.pKa + 1) - P(k.pKa - 1) });
    svg.set(mark, { d: `M${P(v)} ${LINE - 6}l-7 -13h14Z` });
    svg.set(words, { x: P(v) + 13 }, `buffer: pH ${say(v, 2)}`);
    svg.set(other, { d: `M${P(w)} ${LINE + 25}l-6 10h12Z` });
    svg.set(otherWords, { x: limit(P(w), 66, 294) }, `in water: pH ${say(w, 1)}`);
  }
  stage.drawn(draw);
  stage.numbers(() => { const n = whole - START; return n ? `[${n > 0 ? 'c:acid' : 'a:base'}] added: **${Math.abs(n)}** | ratio [a:A⁻] : [c:HA] = ${say(ALL - whole)} : ${whole}` : `nothing added | ratio [a:A⁻] : [c:HA] = ${ALL - whole} : ${whole}`; });
  const to = (n) => { whole = limit(Math.round(n), 1, ALL - 1); };
  stage.handle({
    at: () => [X(whole), BAR + 5], way: 'sideways', to: (x) => to((x - X0) / (W - 2 * X0) * ALL),
    axes: [{ label: 'Molecules that have their H', min: 1, max: ALL - 1, step: 1, get: () => whole, set: to }],
  });
  const choose = (i) => { if (i !== kind) [kind, whole] = [i, START]; };
  stage.choice({ label: 'Which buffer', options: ['Acetic acid', 'Blood'], get: () => kind, set: choose });
  const go = (i, n) => () => { choose(i); to(n); stage.update(); };
  return {
    checks: { ten: () => !kind && !stage.held && Math.abs(pH() - 3.76) < 0.06, end: () => !kind && !stage.held && whole >= 99, blood: () => kind === 1 && !stage.held && Math.abs(pH() - 7.4) < 0.11 },
    solve: { ten: go(0, 91), end: go(0, 99), blood: go(1, 5) },
  };
});
