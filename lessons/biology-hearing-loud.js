// A loud machine, and a person who works near it. A finger carries the person away from it, and another lets years pass. Below is what half of such people
// have lost at each pitch, as the international standard ISO 1999 gives it, and the hair cells along the unrolled snail.
visual('biology-hearing-loud', (stage) => {
  const W = 360, H = 318, AT1 = 100, SOUTH = 96, MX = 46;
  let far = 1, years = 0;

  // ---- The rule (ISO 1999: the median loss from noise alone, for 8 hours on each working day) ----

  /** For each pitch: two factors, and the level under which nothing is expected, in dB. */
  const TABLE = [[500, -0.033, 0.11, 93], [1000, -0.02, 0.07, 89], [2000, -0.045, 0.066, 80], [3000, 0.012, 0.037, 77], [4000, 0.025, 0.025, 75], [6000, 0.019, 0.024, 77]];
  const level = () => AT1 - 20 * Math.log10(far); // twice as far is 6 dB less, out of doors
  function loss([, u, v, from], t = years) {
    if (level() <= from || t <= 0) return 0;
    const ten = (y) => Math.max(0, (u + v * Math.log10(y)) * (level() - from) ** 2);
    return t >= 10 ? ten(t) : Math.log10(t + 1) / Math.log10(11) * ten(10);
  }
  const worst = () => Math.max(...TABLE.map((r) => loss(r)));
  /** Between the six pitches of the table: straight lines. [p] is the place, from 0 (500 Hz) to 1 (6000 Hz), in octaves. */
  const place = (hz) => Math.log2(hz / 500) / Math.log2(12);
  function between(p) {
    const k = TABLE.findIndex((r, i) => i && place(r[0]) >= p - 1e-9), i = k < 1 ? TABLE.length - 1 : k, [a, b] = [TABLE[i - 1], TABLE[i]], q = (p - place(a[0])) / (place(b[0]) - place(a[0]));
    return loss(a) + (loss(b) - loss(a)) * q;
  }

  // ---- The drawing ----

  const svg = stage.svg(W, H, 'A person at some distance from a loud machine, hair cells in a row, and a curve of the hearing that is lost at each pitch');
  const X = (m) => 92 + Math.log2(m) * 60;
  const waves = svg.add('path', { class: 'c' });
  svg.add('path', { d: `M8 ${SOUTH}H${W - 8}`, class: 'f bold' });
  svg.add('path', { d: `M14 ${SOUTH}V58H30V40H40V58H62V${SOUTH}Z`, class: 'f solid' });
  svg.add('circle', { cx: 46, cy: 76, r: 11, style: 'fill:var(--card);stroke:none' });
  svg.add('path', { d: 'M46 76L46 67M46 76L54 80M46 76L38 80', class: 'c heavy' });
  for (const m of [1, 2, 4, 8, 16]) { svg.add('path', { d: `M${X(m)} ${SOUTH}v5`, class: 'axis' }); svg.add('text', { x: X(m), y: SOUTH + 18, class: 'middle' }, `${m}${m === 16 ? ' m' : ''}`); }
  const person = svg.group();
  person.add('circle', { cx: 0, cy: -44, r: 7.5, style: 'fill:var(--text);stroke:none' });
  person.add('path', { d: 'M-8 -34H8L9 -12H5L4 0H-4L-5 -12H-9Z', class: 'e solid' });
  const halo = svg.add('circle', { r: 15, class: 'e halo' });
  const loud = svg.add('text', { y: 24, class: 'c strong middle' });
  // The hair cells, one tuft for each part of the row.
  const L = 44, R = W - 16, P = (p) => L + p * (R - L), TUFTS = 24, HY = 146;
  const row = Array.from({ length: TUFTS }, (_, k) => { const p = (k + 0.5) / TUFTS; svg.add('rect', { x: P(p) - 5, y: HY, width: 10, height: 11, rx: 3, class: 'b solid', style: 'stroke:none' }); return { p, hair: svg.add('path', { class: 'b bold' }) }; });
  // The curve: the more is lost, the lower.
  const T = 178, B = 284, Y = (v) => T + v / 45 * (B - T);
  for (const v of [0, 10, 20, 30, 40]) { svg.add('path', { d: `M${L} ${Y(v)}H${R}`, class: v ? 'grid' : 'axis' }); svg.add('text', { x: L - 6, y: Y(v) + 5, class: 'end' }, v ? `−${v}` : '0'); }
  for (const [hz, t] of [[500, '500'], [1000, '1000'], [2000, '2000'], [4000, '4000']]) svg.add('text', { x: P(place(hz)), y: B + 18, class: hz === 500 ? '' : 'middle' }, t);
  svg.add('text', { x: R, y: B + 18, class: 'end' }, 'Hz');
  svg.add('text', { x: 6, y: T - 8, class: '' }, 'dB');
  const lost = svg.add('path', { class: 'c area plain' }), curve = svg.add('path', { class: 'c heavy' }), dot = svg.add('circle', { r: 5, class: 'c dot' });

  function draw() {
    const x = X(far), l = level();
    svg.set(person.root, { transform: `translate(${round(x, 1)} ${SOUTH})` });
    svg.set(halo, { cx: x, cy: SOUTH - 24 });
    svg.set(loud, { x: limit(x, 92, 320) }, `${say(l, 0)} dB`);
    let w = '';
    for (let k = 0; k < 7; k++) { const r = 26 + k * 20; if (MX + r > x - 14) break; w += `M${round(MX + r * 0.82, 1)} ${round(76 - r * 0.57 * 0.6, 1)}Q${MX + r * 1.05} 76 ${round(MX + r * 0.82, 1)} ${round(76 + Math.min(18, r * 0.34), 1)}`; }
    svg.set(waves, { d: w });
    // A tuft leans, and at a loss of more than 20 dB it lies flat. That is a sign for the loss, not a count of cells.
    for (const { p, hair } of row) {
      const v = between(p), lean = Math.min(1, v / 24), px = P(p), s = lean * 11, h = 13 * (1 - 0.8 * lean);
      svg.set(hair, { d: [-3.4, 0, 3.4].map((o) => `M${px + o} ${HY}Q${round(px + o, 1)} ${round(HY - h * 0.7, 1)} ${round(px + o + s * 0.6, 1)} ${round(HY - h, 1)}`).join(''), class: v > 10 ? 'c bold' : 'b bold' });
    }
    const pts = TABLE.map((r) => `${round(P(place(r[0])), 1)} ${round(Y(loss(r)), 1)}`);
    svg.set(curve, { d: `M${pts.join('L')}` });
    svg.set(lost, { d: `M${P(0)} ${Y(0)}L${pts.join('L')}L${P(1)} ${Y(0)}Z` });
    svg.set(dot, { cx: P(place(4000)), cy: Y(loss(TABLE[4])) });
  }
  stage.drawn(draw);
  stage.numbers(() => `Lost at 4000 Hz: [c:${say(loss(TABLE[4]), 0)} dB] | at 500 Hz: [c:${say(loss(TABLE[0]), 0)} dB]`);
  const walk = (m) => { far = limit(2 ** (Math.round(Math.log2(Math.max(0.5, m)) * 8) / 8), 1, 16); };
  stage.handle({ at: () => [X(far), SOUTH - 24], way: 'sideways', to: (x) => walk(2 ** ((x - 92) / 60)), axes: [{ label: 'Distance from the machine', min: 0, max: 4, step: 0.125, get: () => Math.log2(far), set: (v) => walk(2 ** v), say: () => `${say(far, 1)} meters` }] });
  stage.slider({ label: 'Years of work there, 8 hours a day', color: 'e', min: 0, max: 40, step: 1, get: () => years, set: (v) => { years = v; }, say: (v) => `${v} ${v === 1 ? 'year' : 'years'}` });
  const go = (m, y) => () => { far = m; years = y; stage.update(); }, still = (f) => () => !stage.held && f();
  return {
    checks: { ten: still(() => far < 1.05 && years >= 10 && years <= 12), forty: still(() => far < 1.05 && years === 40), away: still(() => years >= 20 && worst() < 5) },
    solve: { ten: go(1, 10), forty: go(1, 40), away: go(8, 40) },
  };
});
