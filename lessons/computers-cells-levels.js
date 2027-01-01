// The charge of many cells as hills, one for each value that a cell can have. More bits make more hills in the same width, wear makes them broader, and time lets them sink. A finger pulls the lines that part one value from the next.
visual('computers-cells-levels', (stage) => {
  // In volts. All numbers of this model are chosen. SPAN: from the lowest hill to the highest. The middle hills are as broad as all others.
  const LOW = 0.5, SPAN = 5, SINK = 0.3, LIMIT = 50, AGES = ['At once', 'A year later'];
  let bits = 1, wear = 0, age = 0, pull = 0; // pull: by how much the highest line was moved down
  const count = () => 2 ** bits, broad = () => 0.04 + wear / 3000 * 0.1, part = (i) => i / (count() - 1);
  const hill = (i) => LOW + SPAN * part(i) - age * SINK * part(i), line = (i) => LOW + SPAN * part(i + 0.5) - pull * part(i + 0.5) / part(count() - 1.5);
  /** The share of a bell curve beyond [z] of its widths (Abramowitz and Stegun 7.1.26). */
  function tail(z) {
    if (z < 0) return 1 - tail(-z);
    const x = z / Math.SQRT2, k = 1 / (1 + 0.3275911 * x), p = k * (0.254829592 + k * (-0.284496736 + k * (1.421413741 + k * (-1.453152027 + k * 1.061405429))));
    return p * Math.exp(-x * x) / 2;
  }
  /** Of 10 000 cells, those that lie on the wrong side of a line beside them. */
  function wrong() { let sum = 0; for (let i = 0; i < count() - 1; i++) sum += tail((line(i) - hill(i)) / broad()) + tail((hill(i + 1) - line(i)) / broad()); return Math.round(sum / count() * 10000); }

  const W = 360, H = 268, LEFT = 10, RIGHT = 350, FOOT = 190, HIGH = 130, X = (v) => LEFT + v / 6 * (RIGHT - LEFT), GRIP = 226;
  const svg = stage.svg(W, H, 'Hills of charge, one for each value of a cell, with lines between them'), shapes = svg.group(), INK = 'stroke:none;fill:var(--text)';
  const COLORS = ['a', 'd'];
  stage.drawn(() => {
    shapes.clear();
    const n = count(), s = broad(), tall = HIGH * Math.min(1, 0.04 / s * 1.6 + 0.1), top = line(n - 2), bad = wrong() > LIMIT;
    shapes.add('text', { x: LEFT, y: 16, style: INK }, `${n} values in one cell`);
    shapes.add('text', { x: RIGHT, y: 16, class: `end strong ${bad ? 'c' : 'd'}` }, `wrong: ${say(wrong())} of 10\u00a0000`);
    for (let i = 0; i < n; i++) {
      const c = COLORS[i % 2], m = hill(i);
      let d = '';
      for (let k = -14; k <= 14; k++) { const v = m + k / 4 * s; d += `${k > -14 ? 'L' : 'M'}${round(X(v), 1)} ${round(FOOT - tall * Math.exp(-((k / 4) ** 2) / 2), 1)}`; }
      shapes.add('path', { d: `${d}Z`, class: `${c} area plain`, style: 'fill-opacity:.35' });
      shapes.add('path', { d, class: `${c} bold`, style: 'fill:none;stroke-linejoin:round' });
      if (n < 9) shapes.add('text', { x: X(m), y: FOOT - tall - 8, class: `middle ${c}`, style: n > 4 ? 'font-size:12px' : '' }, i);
    }
    for (let i = 0; i < n - 1; i++) shapes.add('path', { d: `M${X(line(i))} ${FOOT - HIGH - 8}V${i === n - 2 ? GRIP : FOOT + 8}`, class: `e ${i === n - 2 ? 'bold' : ''}`, style: i === n - 2 ? '' : 'stroke-opacity:.7' });
    shapes.add('path', { d: `M${LEFT} ${FOOT}H${RIGHT}`, class: 'axis' });
    shapes.add('text', { x: LEFT, y: 262 }, 'few electrons');
    shapes.add('text', { x: RIGHT, y: 262, class: 'end' }, 'many electrons');
    shapes.add('circle', { cx: X(top), cy: GRIP, r: 14, class: 'e halo' });
    shapes.add('circle', { cx: X(top), cy: GRIP, r: 8, class: 'e grip' });
  });
  const set = (v) => { pull = limit(snap(v, 0.02), -0.3, 0.6); };
  stage.handle({ at: () => [X(line(count() - 2)), GRIP], to: (x) => set(LOW + SPAN * part(count() - 1.5) - (x - LEFT) / (RIGHT - LEFT) * 6), way: 'sideways', axes: [{ label: 'Lines moved down, in volts', min: -0.3, max: 0.6, step: 0.02, get: () => pull, set }] });
  stage.choice({ label: 'Bits in a cell', options: ['1 bit', '2 bits', '3 bits', '4 bits'], get: () => bits - 1, set: (i) => { bits = i + 1; } });
  stage.slider({ label: 'Written and cleared', min: 0, max: 3000, step: 250, get: () => wear, set: (v) => { wear = v; }, say: (v) => `${v} times` });
  stage.choice({ label: 'When it is read', options: AGES, get: () => age, set: (i) => { age = i; } });
  const go = (b, w, a, p) => () => { [bits, wear, age, pull] = [b, w, a, p]; stage.update(); }, good = () => !stage.held && wrong() <= LIMIT;
  return {
    checks: { four: () => !stage.held && bits === 4, worn: () => good() && !age && wear === 2000 && bits === 3, later: () => good() && age === 1 && wear === 2000 && bits === 3 },
    solve: { four: go(4, 0, 0, 0), worn: go(3, 2000, 0, 0), later: go(3, 2000, 1, 0.28) },
  };
});
