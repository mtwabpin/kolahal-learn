// How many seeds for ten plants? 40 pots side by side, and a finger pulls up how many seeds go into each. Every seed has a number of its own that
// decides whether it comes up, drawn once with a fixed start: so more seeds only add to what is there. The chance itself is calculated, not counted.
visual('math-bell-seeds', (stage) => {
  const draws = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
  const POTS = 40, LOW = 8, HIGH = 26, NEED = 10, FLOOR = 282, ROW = 9.6, LEFT = 56, WIDE = 7.1, CHANCES = [0.8, 0.6];
  let n = 10, which = 0, start = 4, luck;
  const sow = () => { const random = draws(start); luck = Array.from({ length: POTS }, () => Array.from({ length: HIGH }, random)); };
  sow();
  const p = () => CHANCES[which], grown = () => luck.map((pot) => pot.slice(0, n).filter((v) => v < p()).length);
  /** The chance that at least NEED of n seeds come up. */
  const enough = () => { let c = (1 - p()) ** n, sum = 0; for (let k = 0; k <= n; k++) { if (k >= NEED) sum += c; c = c * (n - k) / (k + 1) * p() / (1 - p()); } return sum; };
  const Y = (k) => FLOOR - k * ROW, X = (i) => LEFT + (i + 0.5) * WIDE;
  const svg = stage.svg(360, 312, '40 pots with seeds. In each, the plants that came up are a column, and a line marks ten');
  const sown = svg.add('path', { class: 'f', style: `stroke-width:5.4;stroke-opacity:.28;stroke-dasharray:${ROW - 2} 2` });
  const fine = svg.add('path', { class: 'd', style: `stroke-width:5.4;stroke-dasharray:${ROW - 2} 2` }), short = svg.add('path', { class: 'c', style: `stroke-width:5.4;stroke-dasharray:${ROW - 2} 2` });
  svg.add('line', { x1: LEFT - 4, x2: LEFT + POTS * WIDE + 2, y1: FLOOR, y2: FLOOR, class: 'axis' });
  svg.add('line', { x1: LEFT - 4, x2: LEFT + POTS * WIDE + 2, y1: Y(NEED), y2: Y(NEED), class: 'bold', style: '--c:var(--text)' });
  svg.add('text', { x: 359, y: Y(NEED) + 4, class: 'end' }, NEED);
  svg.add('text', { x: LEFT + POTS * WIDE / 2, y: 303, class: 'middle' }, '40 pots, each with the same number of seeds');
  const top = svg.add('line', { x1: 24, x2: LEFT + POTS * WIDE + 2, class: 'e bold dashed' }), halo = svg.add('circle', { cx: 24, r: 14, class: 'e halo' }), grip = svg.add('circle', { cx: 24, r: 8, class: 'e grip' });
  const name = svg.add('text', { x: 24, class: 'e strong middle' });
  function draw() {
    const counts = grown(), columns = (test) => counts.map((k, i) => (k && test(k) ? `M${round(X(i), 1)} ${FLOOR - 1}V${round(Y(k), 1)}` : '')).join('');
    svg.set(sown, { d: counts.map((_, i) => `M${round(X(i), 1)} ${FLOOR - 1}V${round(Y(n), 1)}`).join('') });
    svg.set(fine, { d: columns((k) => k >= NEED) });
    svg.set(short, { d: columns((k) => k < NEED) });
    svg.set(top, { y1: Y(n) - 1, y2: Y(n) - 1 });
    for (const g of [halo, grip]) svg.set(g, { cy: Y(n) - 1 });
    svg.set(name, { y: Y(n) + 30 }, n);
  }
  stage.drawn(draw);
  stage.numbers(() => `[e:${n} seeds] | [c:too few] in ${grown().filter((k) => k < NEED).length} of ${POTS} pots | chance of [d:10 or more] ≈ ${say(enough() * 100, 1)}%`);
  const set = (v) => { n = limit(Math.round(v), LOW, HIGH); };
  stage.handle({ at: () => [24, Y(n) - 1], way: 'upright', to: (_x, y) => set((FLOOR - 1 - y) / ROW), axes: [{ label: 'Seeds in each pot', min: LOW, max: HIGH, step: 1, get: () => n, set }] });
  stage.choice({ label: 'Which seeds', options: ['Fresh, 80%', 'Old, 60%'], get: () => which, set: (v) => { which = v; } });
  stage.buttons([['Sow 40 other pots', () => { start++; sow(); }]]);
  const at = (w, m) => () => !stage.held && which === w && n === m, go = (w, m) => () => { [which, n] = [w, m]; stage.update(); };
  return { checks: { mean: at(0, 13), sure: at(0, 16), old: at(1, 23) }, solve: { mean: go(0, 13), sure: go(0, 16), old: go(1, 23) } };
});
