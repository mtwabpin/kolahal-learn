// Simple ratios sound smooth: two tones with their overtones, as two combs of lines. Tone B is stretched like an accordion. Where two lines meet
// exactly nothing beats; where they nearly meet, they beat, and a strip shows one second of it.
visual('physics-twelve-ratios', (stage) => {
  const A = 120, LINES = 6, NEAR = 24, KNOWN = { 180: '3 : 2', 160: '4 : 3', 150: '5 : 4', 144: '6 : 5', 200: '5 : 3', 192: '8 : 5', 240: '2 : 1', 210: '7 : 4' };
  let b = 174;
  /** The pairs of overtones, m of A and n of B, that are less than NEAR apart, the simplest first. */
  function pairs() {
    const list = [];
    for (let m = 1; m <= LINES; m++) for (let n = 1; n <= LINES; n++) { const beats = Math.abs(m * A - n * b); if (beats <= NEAR) list.push({ m, n, beats }); }
    return list.sort((p, q) => p.m + p.n - q.m - q.n);
  }

  const H = 300, X = (f) => 12 + f * 0.44, FAR = 760, MEET = 88, TALL = 34, KNOB = 156, MID = 244, WAVE = 26;
  const svg = stage.svg(360, H, 'The overtones of tone A as lines that hang down, those of tone B as lines that stand below them, and one second of the beating of two lines');
  const top = svg.add('text', { x: 12, y: 16, class: 'a strong' }, `A: ${A} Hz and its overtones`), low = svg.add('text', { x: 12, y: KNOB + 5, class: 'b strong' });
  const glow = svg.add('path', { class: 'd', style: 'stroke-width:16;stroke-opacity:.3;stroke-linecap:round' }), clash = svg.add('path', { class: 'c', style: 'stroke-width:16;stroke-opacity:.3;stroke-linecap:round' });
  svg.add('path', { d: `M${X(0)} ${MEET}H352`, class: 'grid' });
  for (let m = 1; m <= LINES; m++) {
    svg.add('path', { d: `M${X(m * A)} ${MEET}v${-TALL}`, class: 'a heavy' });
    svg.add('text', { x: X(m * A), y: MEET - TALL - 7, class: 'a middle' }, m);
  }
  const comb = Array.from({ length: LINES }, (_, k) => [svg.add('path', { class: 'b heavy' }), svg.add('text', { class: 'b middle', y: MEET + TALL + 17 }, k + 1)]);
  const halo = svg.add('circle', { cy: KNOB, r: 14, class: 'b halo' }), grip = svg.add('circle', { cy: KNOB, r: 8, class: 'b grip' });
  const body = svg.add('path', { class: 'area' }), words = svg.add('text', { x: 12, y: 204 });
  svg.add('text', { x: 12, y: H - 6 }, '0 s');
  svg.add('text', { x: 348, y: H - 6, class: 'end' }, '1 s');

  function draw() {
    const all = pairs(), first = all[0], mark = (list) => list.map(({ m, n }) => `M${round(X((m * A + n * b) / 2), 1)} ${MEET - 16}v32`).join('');
    svg.set(glow, { d: mark(all.filter((p) => !p.beats)) });
    svg.set(clash, { d: mark(all.filter((p) => p.beats)) });
    comb.forEach(([line, text], k) => {
      const f = (k + 1) * b, x = X(f), on = f <= FAR;
      svg.show(line, on);
      svg.show(text, on);
      if (!on) return;
      svg.set(line, { d: `M${round(x, 1)} ${MEET}V${k === 2 ? KNOB - 10 : MEET + TALL}` });
      svg.set(text, { x: k === 2 ? x + 12 : x }); // the third line goes on to the point that is pulled
    });
    for (const e of [halo, grip]) svg.set(e, { cx: X(3 * b) });
    svg.set(low, {}, `B: ${b} Hz`);
    const beats = first?.beats ?? 0;
    let up = '', down = '';
    for (let k = 0; k <= 168; k++) { const h = WAVE * Math.abs(Math.cos(Math.PI * beats * k / 168)), x = 12 + k * 2; up += `${k ? 'L' : 'M'}${x} ${round(MID - h, 1)}`; down = `L${x} ${round(MID + h, 1)}${down}`; }
    svg.set(body, { d: `${up}${down}Z`, class: `${!first ? 'f' : beats ? 'c' : 'd'} area` });
    svg.set(words, { class: `${!first ? '' : beats ? 'c' : 'd'} strong` }, first ? `Line ${first.m} of A with line ${first.n} of B: ${beats ? `${beats} beats a second` : 'no beats'}` : 'No two lines are close');
  }
  stage.drawn(draw);
  stage.numbers(() => `B ÷ A ${is(b / A)}${KNOWN[b] ? ` | **B : A = ${KNOWN[b]}**` : ''}`);
  const set = (v) => { b = limit(Math.round(v / 2) * 2, 126, 246); };
  stage.handle({ at: () => [X(3 * b), KNOB], way: 'sideways', to: (x) => set((x - 12) / 0.44 / 3), axes: [{ label: 'Frequency of tone B', min: 126, max: 246, step: 2, get: () => b, set, say: (v) => `${v} hertz` }] });
  const go = (v) => () => { set(v); stage.update(); }, is_ = (v) => () => !stage.held && b === v;
  return { checks: { fifth: is_(180), fourth: is_(160), octave: is_(240) }, solve: { fifth: go(180), fourth: go(160), octave: go(240) } };
});
