// The glass of a phone with its grid of lines, from above and cut open. A finger brings a finger down on it, and the phone works out the place from what each crossing loses.
visual('things-phone-touch', (stage) => {
  // All lengths in mm. A line every 5 mm; a fingertip takes most where it is nearest, and hardly anything from 2 mm away.
  const PITCH = 5, COLS = 8, ROWS = 4, WIDE = 3.5, REACH = 0.8, ENOUGH = 0.3;
  let x = 12, y = 6, high = 1.5, pen = false;
  /** Which part of its signal the crossing in column i and row j loses. */
  const loss = (i, j) => (pen ? 0 : Math.exp(-((i * PITCH - x) ** 2 + (j * PITCH - y) ** 2) / (2 * WIDE ** 2) - high / REACH));
  const all = () => Array.from({ length: COLS * ROWS }, (_, n) => ({ i: n % COLS, j: Math.floor(n / COLS), v: loss(n % COLS, Math.floor(n / COLS)) }));
  const most = () => Math.max(...all().map((c) => c.v)), noticed = () => most() >= ENOUGH;
  /** The middle of all changes, each counted by its size: this is how the phone finds a place between its lines. */
  function found() {
    const list = all().map((c) => ({ ...c, v: Math.max(0, c.v - most() * 0.12) })), sum = list.reduce((s, c) => s + c.v, 0);
    return ['i', 'j'].map((k) => list.reduce((s, c) => s + c[k] * PITCH * c.v, 0) / sum);
  }

  const W = 360, H = 318, U = 8.8, X = (mm) => 26 + mm * U, Y = (mm) => 26 + mm * U, LOW = 186, TOP = 284, CUT = 206;
  const svg = stage.svg(W, H, 'The grid of lines in a phone\'s glass from above with a finger on it, and the same finger from the side, over the cut glass');
  const upper = svg.add('clipPath', { id: 'touch-upper' }), lower = svg.add('clipPath', { id: 'touch-lower' });
  upper.append(svg.add('rect', { x: 3, y: 3, width: W - 6, height: LOW - 3, rx: 14 }));
  lower.append(svg.add('rect', { x: 3, y: CUT, width: W - 6, height: H - CUT }));
  svg.add('rect', { x: 3, y: 3, width: W - 6, height: LOW - 3, rx: 14, class: 'f area', style: 'fill-opacity:.1' });
  const top = svg.group({ 'clip-path': 'url(#touch-upper)' });
  top.add('path', { class: 'e', style: 'stroke-width:5;stroke-opacity:.45', d: Array.from({ length: ROWS }, (_, j) => `M3 ${Y(j * PITCH)}H${W - 3}`).join('') });
  top.add('path', { class: 'a', style: 'stroke-width:5;stroke-opacity:.45', d: Array.from({ length: COLS }, (_, i) => `M${X(i * PITCH)} 3V${LOW}`).join('') });
  const hand = top.add('path', { class: 'f area', style: 'fill-opacity:.22' }), nail = top.add('path', { class: 'f', style: 'stroke-opacity:.7' });
  const dots = all().map(({ i, j }) => top.add('circle', { cx: X(i * PITCH), cy: Y(j * PITCH), class: 'b solid plain' }));
  const mark = top.add('path', { class: 'd heavy' }), markText = top.add('text', { class: 'd strong', style: 'paint-order:stroke;stroke:var(--card);stroke-width:5;stroke-linejoin:round' });
  const halo = svg.add('circle', { r: 14, class: 'f halo' }), grip = svg.add('circle', { r: 8, class: 'f grip' });

  // The cut: glass, the listening lines end on, and the sending line along under them.
  const side = svg.group({ 'clip-path': 'url(#touch-lower)' });
  const body = side.add('path', { class: 'f area', style: 'fill-opacity:.22' });
  side.add('rect', { x: 3, y: TOP, width: W - 6, height: 12, class: 'f area plain', style: 'fill-opacity:.35' });
  const whole = side.add('path', { class: 'a' }), caught = side.add('path', { class: 'b bold' });
  for (let i = 0; i < COLS; i++) side.add('rect', { x: X(i * PITCH) - 7, y: TOP + 13, width: 14, height: 5, rx: 1, class: 'a solid plain' });
  side.add('rect', { x: 3, y: TOP + 24, width: W - 6, height: 6, rx: 1, class: 'e solid plain' });
  const halo2 = svg.add('circle', { r: 14, class: 'f halo' }), grip2 = svg.add('circle', { r: 8, class: 'f grip' });
  const word = svg.add('text', { y: CUT + 14, class: 'strong' });
  const wide = () => (pen ? 5 : 32), bottom = () => TOP - high * U;
  const edge = (px) => { const d = Math.abs(px - X(x)) / wide(); return d >= 1 ? CUT : bottom() - (pen ? d * 20 : 30 * (1 - Math.sqrt(1 - d * d))); }; // the underside of the finger

  function draw() {
    const cx = X(x), cy = Y(y), w = wide(), b = bottom();
    svg.set(hand, { d: pen ? `M${cx} ${cy}L${cx - 11} ${cy + 26}V${LOW + 9}H${cx + 11}V${cy + 26}Z` : `M${cx - w} ${LOW + 9}V${cy - 4}A${w} ${w + 6} 0 0 1 ${cx + w} ${cy - 4}V${LOW + 9}Z` });
    svg.set(nail, { d: pen ? '' : `M${cx - 18} ${cy + 2}V${cy - 16}Q${cx} ${cy - 44} ${cx + 18} ${cy - 16}V${cy + 2}Q${cx} ${cy + 12} ${cx - 18} ${cy + 2}Z` });
    all().forEach(({ v }, n) => svg.set(dots[n], { r: v > 0.004 ? 17 * Math.sqrt(v) : 0 }));
    const on = noticed();
    svg.show(mark, on); svg.show(markText, on);
    if (on) {
      const [px, py] = found().map((v) => v), a = X(px), c = Y(py), left = a > 210;
      svg.set(mark, { d: `M${a - 13} ${c}h26M${a} ${c - 13}v26` });
      svg.set(markText, { x: left ? a - 40 : a + 40, y: limit(c + (c > 120 ? -26 : 30), 20, LOW - 8), class: `d strong ${left ? 'end' : ''}` }, 'found');
    }
    for (const e of [halo, grip]) svg.set(e, { cx, cy: cy + (pen ? 34 : 34) });
    svg.set(body, { d: pen ? `M${cx} ${b}L${cx - 11} ${b - 26}V${CUT - 9}H${cx + 11}V${b - 26}Z` : `M${cx - w} ${CUT - 9}V${b - 30}A${w} 30 0 0 0 ${cx + w} ${b - 30}V${CUT - 9}Z` });
    for (const e of [halo2, grip2]) svg.set(e, { cx, cy: b - 30 });
    // Field lines go from the sending line up over the glass and down to a listening line. One that meets the finger ends there.
    let good = '', gone = '';
    for (let i = 0; i < COLS; i++) for (const s of [-1, 1]) for (const [out, up] of [[13, 9], [20, 19]]) {
      const from = X(i * PITCH) + s * out, to = X(i * PITCH) + s * 4, mid = (from + to) / 2, peak = TOP - up, e = edge(mid);
      if (!pen && e > peak - 7) gone += `M${from} ${TOP + 24}C${from} ${TOP - 4} ${from} ${round(e + 8, 1)} ${mid} ${round(Math.min(e, TOP), 1)}`;
      else good += `M${from} ${TOP + 24}C${from} ${peak - 6} ${to} ${peak - 6} ${to} ${TOP + 13}`;
    }
    svg.set(whole, { d: good }); svg.set(caught, { d: gone });
    const right = cx > 190;
    svg.set(word, { x: right ? cx - w - 12 : cx + w + 12, class: `strong ${right ? 'end' : ''} ${on ? 'd' : ''}` }, pen && !high ? 'not noticed' : on ? 'noticed' : high ? `${say(high, 1)} mm over the glass` : 'not noticed');
  }
  const setX = (v) => { x = limit(snap(v, 0.5), 3, 32); }, setY = (v) => { y = limit(snap(v, 0.5), 1, 10); }, setHigh = (v) => { high = limit(snap(v, 0.5), 0, 4); };
  stage.drawn(draw);
  const mm = (v) => `${say(v, 1)} mm`;
  stage.handle({ at: () => [X(x), Y(y) + 34], to: (px, py) => { setX((px - 26) / U); setY((py - 34 - 26) / U); },
    axes: [{ label: 'Finger from left to right', min: 3, max: 32, step: 0.5, get: () => x, set: setX, say: mm }, { label: 'Finger from top to bottom', min: 1, max: 10, step: 0.5, get: () => y, set: setY, say: mm }] });
  stage.handle({ at: () => [X(x), bottom() - 30], way: 'upright', to: (_, py) => setHigh((TOP - 30 - py) / U),
    axes: [{ label: 'Height over the glass', min: 0, max: 4, step: 0.5, get: () => high, set: setHigh, say: mm }] });
  stage.numbers(() => `[e:Sending lines] | [a:Listening lines] | [b:Signal lost] ${say(most() * 100, 0)}% | a touch from ${say(ENOUGH * 100)}%`);
  stage.choice({ label: 'What touches', options: ['Finger', 'Plastic pen'], get: () => (pen ? 1 : 0), set: (v) => { pen = v === 1; } });
  const between = (v) => Math.abs((v % PITCH) - PITCH / 2) <= 0.5;
  const put = (a, b, h, p) => () => { [x, y, high, pen] = [a, b, h, p]; stage.update(); };
  return {
    checks: { down: () => !pen && noticed(), between: () => noticed() && between(x) && between(y), pen: () => pen && high === 0 },
    solve: { down: put(12, 6, 0, false), between: put(17.5, 7.5, 0, false), pen: put(17.5, 7.5, 0, true) },
  };
});
