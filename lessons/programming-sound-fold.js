// A tone is measured at regular times. A finger pulls it higher along a line that is folded at half the rate: how high the line is there, is what comes back from the numbers.
visual('programming-sound-fold', (stage) => {
  const W = 360, H = 324, L = 30, R = 348, TOP = 24, MID = 66, AMP = 34, SPAN = 2, TONE = 16; // SPAN: milliseconds to be seen. TONE: the highest tone, in kHz
  const RATES = [8, 16];
  let tone = 3, which = 0, filter = 0;
  const rate = () => RATES[which], passes = () => !filter || tone < rate() / 2;
  /** What comes back: the tone nearest to 0 that goes through the same dots. */
  const heard = (f = tone, s = rate()) => Math.abs(f - Math.round(f / s) * s);
  const svg = stage.svg(W, H, 'Above, a wave and the dots where it is measured. Below, a folded line: sideways the tone that is played, upward the tone that comes back');
  const X = (ms) => L + ms / SPAN * (R - L), wave = (f) => { let d = ''; for (let k = 0; k <= 320; k++) d += `${k ? 'L' : 'M'}${(L + k / 320 * (R - L)).toFixed(1)} ${(MID - AMP * Math.cos(2 * Math.PI * f * k / 320 * SPAN)).toFixed(1)}`; return d; };
  svg.add('path', { d: `M${L} ${MID}H${R}`, class: 'axis' });
  const played = svg.add('path', { class: 'a' }), back = svg.add('path', { class: 'c bold' }), dots = svg.group();
  svg.add('text', { x: L, y: 14, class: 'a' }, 'played');
  svg.add('text', { x: L + 56, y: 14, class: 'c' }, 'comes back');
  svg.add('text', { x: R, y: 14, class: 'end' }, '2 thousandths of a second');
  const ROOF = 146, FLOOR = 286, FX = (f) => L + f / TONE * (R - L), FY = (h) => FLOOR - h / 8 * (FLOOR - ROOF);
  for (const h of [2, 4, 6, 8]) { svg.add('path', { d: `M${L} ${FY(h)}H${R}`, class: 'grid' }); svg.add('text', { x: L - 8, y: FY(h) + 4, class: 'end' }, h); }
  for (const f of [0, 4, 8, 12, 16]) { svg.add('path', { d: `M${FX(f)} ${FLOOR}v4`, class: 'axis' }); svg.add('text', { x: FX(f), y: FLOOR + 22, class: f === 16 ? 'end' : 'middle' }, f); }
  svg.add('path', { d: `M${L} ${ROOF - 4}V${FLOOR}H${R}`, class: 'axis' });
  svg.add('text', { x: R, y: ROOF - 8, class: 'c end' }, 'comes back, kHz');
  svg.add('text', { x: FX(10), y: FLOOR + 35, class: 'a middle' }, 'played, kHz');
  const fold = svg.add('path', { class: 'f heavy', style: 'stroke-opacity:.55' }), gone = svg.add('path', { class: 'f dashed' }), half = svg.add('path', { class: 'b bold dashed' }), limitWord = svg.add('text', { class: 'b' }, 'half the rate');
  const across = svg.add('path', { class: 'c dashed bold' }), down = svg.add('path', { class: 'a dashed bold' });
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const at = () => [FX(tone), passes() ? FY(heard()) : FLOOR];
  function draw() {
    const s = rate(), on = passes();
    svg.set(played, { d: wave(tone), style: on && heard() === tone ? 'stroke-width:6;stroke-opacity:.45' : '' }); // seen on both sides of the other when they are one
    svg.set(back, { d: on ? wave(heard()) : `M${L} ${MID}H${R}` });
    dots.clear();
    for (let k = 0; k <= SPAN * s; k++) dots.add('circle', { cx: X(k / s), cy: MID - (on ? AMP * Math.cos(2 * Math.PI * tone * k / s) : 0), r: s > 8 ? 3.6 : 4.6, class: 'dot' });
    const corners = [];
    for (let f = 0; f <= TONE; f += s / 2) corners.push(`${FX(f)} ${FY(heard(f))}`);
    svg.set(fold, { d: `M${(filter ? corners.slice(0, 2) : corners).join('L')}` });
    svg.set(gone, { d: filter ? `M${FX(s / 2)} ${FLOOR}H${R}` : '' });
    svg.set(half, { d: `M${FX(s / 2)} ${ROOF - 4}V${FLOOR}` });
    svg.set(limitWord, { x: FX(s / 2) + 7, y: ROOF + 6 });
    const [x, y] = at();
    svg.set(across, { d: on && y < FLOOR - 15 ? `M${L} ${y}H${x - 15}` : '' });
    svg.set(down, { d: on && y < FLOOR - 15 ? `M${x} ${y + 15}V${FLOOR}` : '' });
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
  }
  stage.drawn(draw);
  const set = (v) => { tone = limit(snap(v, 0.5), 0.5, 15.5); };
  stage.handle({ at, way: 'sideways', to: (x) => set((x - L) / (R - L) * TONE), axes: [{ label: 'The tone that is played', min: 0.5, max: 15.5, step: 0.5, get: () => tone, set, say: (v) => `${say(v)} kHz` }] });
  stage.numbers(() => `[a:played] ${say(tone)} kHz | ${passes() ? `[c:comes back] ${say(heard())} kHz` : '[c:comes back] nothing'}`);
  stage.choice({ label: 'How often it is measured', options: ['8000 a second', '16 000 a second'], get: () => which, set: (i) => { which = i; } });
  stage.choice({ label: 'A filter before it', options: ['No filter', 'With a filter'], get: () => filter, set: (i) => { filter = i; } });
  const go = (f, w, k) => () => { [tone, which, filter] = [f, w, k]; stage.update(); };
  return {
    checks: { wrong: () => !stage.held && passes() && tone > 1 && heard() === 1, filter: () => !stage.held && filter === 1 && !passes() && tone === 7, often: () => !stage.held && tone === 7 && passes() && heard() === 7 },
    solve: { wrong: go(7, 0, 0), filter: go(7, 0, 1), often: go(7, 1, 1) },
    test: { heard, go },
  };
});
