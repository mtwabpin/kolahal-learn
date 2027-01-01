// Four flip-flops with one clock. How they are joined decides what they do: count, count to 9, or pass bits along. The time is pulled through their timing diagram.
visual('engineering-logic-counter', (stage) => {
  const DATA = [1, 0, 1, 1, 0, 0, 1, 0, 1, 1, 1, 0, 0, 1, 0, 0], EDGES = 16, TO_9 = 1, SHIFT = 2;
  const xor = (a, b) => (a !== b ? 1 : 0), and = (...l) => (l.every(Boolean) ? 1 : 0);
  /** What is at the input D of each flip-flop, from the four outputs: this is all the wiring. */
  function inputs(q, mode, n) {
    if (mode === SHIFT) return [DATA[n], q[0], q[1], q[2]];
    const on = mode === TO_9 && and(q[0], !q[1], !q[2], q[3]) ? 0 : 1; // at 9 the next number is 0
    return [and(on, xor(q[0], 1)), and(on, xor(q[1], q[0])), and(on, xor(q[2], and(q[0], q[1]))), and(on, xor(q[3], and(q[0], q[1], q[2])))];
  }
  /** The four outputs after each rising edge: every flip-flop takes what was at its input before the edge. */
  const runs = [0, 1, 2].map((mode) => { const all = [[0, 0, 0, 0]]; for (let n = 0; n < EDGES; n++) all.push(inputs(all[n], mode, n)); return all; });
  let mode = 0, edges = 3;
  const number = (q) => q.reduce((n, b, i) => n + b * 2 ** i, 0);

  const W = 360, H = 318, LEFT = 46, STEP = 18, X = (t) => LEFT + t * STEP, BOX = (i) => 240 - i * 66, COLORS = ['a', 'b', 'c', 'd'];
  const svg = stage.svg(W, H, 'Four flip-flops with their outputs, and below them a timing diagram'), shapes = svg.group(), waves = svg.group();
  const shade = svg.add('rect', { x: LEFT, y: 104, width: 0, height: 206, class: 'e area plain', style: 'fill-opacity:.1' });
  const line = svg.add('path', { class: 'e bold' }), knob = [svg.add('circle', { cy: 296, r: 14, class: 'e halo' }), svg.add('circle', { cy: 296, r: 8, class: 'e grip' })];
  const here = () => X(edges + 0.5);
  /** A wave of 0 and 1: value(n) holds from edge n to the next. */
  const wave = (value, foot, high, c) => { let d = ''; for (let n = 0; n <= EDGES; n++) d += `${n ? 'V' : `M${X(0)} `}${foot - value(n) * high}H${n === EDGES ? X(n + 0.75) : X(n + 1)}`; waves.add('path', { d, class: `${c} bold` }); };
  let drawn = -1;
  function diagram() {
    if (drawn === mode) return;
    drawn = mode;
    waves.clear();
    const rows = mode === SHIFT ? 6 : 5, gap = 176 / rows, high = gap * 0.58, foot = (k) => 104 + gap * (k + 0.85);
    let c = `M${X(0)} ${foot(0)}`;
    for (let n = 1; n <= EDGES; n++) c += `H${X(n)}V${foot(0) - high}H${X(n + 0.5)}V${foot(0)}`;
    waves.add('path', { d: `${c}H${X(EDGES + 0.75)}`, class: 'f' });
    const names = ['Clock', ...(mode === SHIFT ? ['Data'] : []), 'Q0', 'Q1', 'Q2', 'Q3'];
    names.forEach((n, k) => waves.add('text', { x: LEFT - 5, y: foot(k) - high / 2 + 5, class: `end ${/^Q/.test(n) ? `${COLORS[n[1]]} strong` : ''}` }, n));
    if (mode === SHIFT) wave((n) => DATA[Math.min(n, EDGES - 1)], foot(1), high, 'e');
    for (let i = 0; i < 4; i++) wave((n) => runs[mode][n][i], foot(rows - 4 + i), high, COLORS[i]);
  }
  stage.drawn(() => {
    diagram();
    shapes.clear();
    const q = runs[mode][edges];
    for (let i = 0; i < 4; i++) {
      const x = BOX(i), c = COLORS[i];
      if (mode === SHIFT) shapes.add('path', { d: `M${i ? x + 41 : 302} 46H${x + 31}M${x + 37} 41L${x + 30} 46L${x + 37} 51`, class: 'f bold' });
      shapes.add('rect', { x: x - 25, y: 22, width: 50, height: 48, rx: 8, class: `${c} ${q[i] ? 'solid' : 'bold'}`, style: q[i] ? '' : 'fill:var(--card)' });
      shapes.add('text', { x, y: 54, class: `middle strong ${q[i] ? 'on' : ''}`, style: 'font-size:22px' }, q[i]);
      shapes.add('text', { x, y: 88, class: `middle strong ${c}` }, `Q${i}`);
      if (mode !== SHIFT) shapes.add('text', { x, y: 14, class: 'middle' }, `worth ${2 ** i}`);
    }
    if (mode === SHIFT) { shapes.add('text', { x: 318, y: 52, class: 'middle e strong', style: 'font-size:22px' }, edges < EDGES ? DATA[edges] : 0); shapes.add('text', { x: 318, y: 88, class: 'middle e' }, 'next bit'); } else shapes.add('text', { x: 318, y: 58, class: 'middle strong', style: 'font-size:34px' }, number(q));
    svg.set(shade, { width: here() - LEFT });
    svg.set(line, { d: `M${here()} 104V310` });
    for (const k of knob) svg.set(k, { cx: here() });
  });
  stage.numbers(() => `${edges} rising edge${edges === 1 ? '' : 's'} | ${[3, 2, 1, 0].map((i) => `[${COLORS[i]}:${runs[mode][edges][i]}]`).join(' ')}${mode === SHIFT ? '' : ` = ${number(runs[mode][edges])}`}`);
  const set = (n) => { edges = limit(Math.round(n), 0, EDGES); };
  stage.handle({ at: () => [here(), 296], to: (x) => set((x - LEFT) / STEP - 0.5), way: 'sideways', axes: [{ label: 'Rising edges of the clock so far', min: 0, max: EDGES, step: 1, get: () => edges, set }] });
  stage.choice({ label: 'How the flip-flops are joined', options: ['Counter', 'To 9', 'Shift register'], get: () => mode, set: (i) => { if (i !== mode) edges = 0; mode = i; } });
  const solve = (m, n) => () => { [mode, edges] = [m, n]; stage.update(); }, is_ = (m, n) => () => !stage.held && mode === m && edges === n;
  return { checks: { ten: is_(0, 10), nine: is_(TO_9, 10), shift: is_(SHIFT, 4) }, solve: { ten: solve(0, 10), nine: solve(TO_9, 10), shift: solve(SHIFT, 4) } };
});
