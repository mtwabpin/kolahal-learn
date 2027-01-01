// Two qubits, A and B, and a few gates that are put on their lines one after another. After each gate stand the four amplitudes, for 00, 01, 10 and 11: upward is plus, downward is minus.
visual('physics-spin-gates', (stage) => {
  const W = 360, H = 292, MOST = 5, LEFT = 66, STEP = 56, WIRES = [24, 58], ROWS = [112, 156, 200, 244], TALL = 17, NAMES = ['00', '01', '10', '11'];
  let gates = [];
  // ---- The numbers: the amplitudes of 00, 01, 10 and 11, with A as the first digit ----
  const h = Math.SQRT1_2, ACT = { X: ([a, b, c, d]) => [c, d, a, b], Z: ([a, b, c, d]) => [a, b, -c, -d], H: ([a, b, c, d]) => [(a + c) * h, (b + d) * h, (a - c) * h, (b - d) * h], CNOT: ([a, b, c, d]) => [a, b, d, c] };
  const states = () => gates.reduce((l, g) => [...l, ACT[g](l.at(-1))], [[1, 0, 0, 0]]), shares = () => states().at(-1).map((v) => v * v), close = (a, b) => Math.abs(a - b) < 1e-6;
  const one = () => { const p = shares(); return p[2] + p[3]; }, oneB = () => { const p = shares(); return p[1] + p[3]; };
  const svg = stage.svg(W, H, 'Two lines for the qubits A and B with gates on them, and under them the four amplitudes after each gate');
  const X = (i) => LEFT + i * STEP, G = (i) => X(i) + STEP / 2;
  const last = svg.add('rect', { y: ROWS[0] - 24, width: 40, height: ROWS[3] - ROWS[0] + 48, rx: 10, class: 'e area plain', style: 'fill-opacity:.18' });
  WIRES.forEach((y, i) => { svg.add('path', { class: 'f bold', d: `M${X(0) - 18} ${y}H354` }); svg.add('text', { x: 10, y: y + 5, class: 'strong' }, 'AB'[i]); svg.add('text', { x: 38, y: y + 5, class: 'end' }, '0'); });
  ROWS.forEach((y, i) => { svg.add('text', { x: 10, y: y + 5, class: 'strong' }, NAMES[i]); svg.add('path', { class: 'grid', d: `M${X(0) - 18} ${y}H354` }); });
  const bars = Array.from({ length: MOST + 1 }, (_, i) => ROWS.map(() => svg.add('rect', { x: X(i) - 11, width: 22, rx: 3 })));
  const boxes = Array.from({ length: MOST }, (_, i) => { const g = svg.group(); return { g, box: g.add('rect', { x: G(i) - 15, y: WIRES[0] - 15, width: 30, height: 30, rx: 7, class: 'd', style: 'fill:var(--card);stroke-width:2' }), text: g.add('text', { x: G(i), y: WIRES[0] + 5, class: 'middle strong d' }), pair: g.add('path', { class: 'd bold', style: 'fill:var(--card)', d: `M${G(i)} ${WIRES[0]}V${WIRES[1] - 11}M${G(i) - 11} ${WIRES[1]}a11 11 0 1 0 22 0a11 11 0 1 0 -22 0M${G(i) - 11} ${WIRES[1]}h22M${G(i)} ${WIRES[1] - 11}v22` }), dot: g.add('circle', { cx: G(i), cy: WIRES[0], r: 6, class: 'd dot' }), free: svg.add('rect', { x: G(i) - 15, y: WIRES[0] - 15, width: 30, height: 30, rx: 7, class: 'f dashed', style: 'stroke-opacity:.5' }) }; });
  const foot = svg.add('text', { x: 354, y: H - 4, class: 'end' });
  stage.drawn(() => {
    const all = states();
    bars.forEach((col, i) => col.forEach((e, k) => { const v = all[i]?.[k] ?? 0, t = Math.abs(v) * TALL; svg.show(e, t > 0.01); svg.set(e, { y: v > 0 ? ROWS[k] - t : ROWS[k], height: t, class: `${v > 0 ? 'a' : 'c'} solid plain`, style: i === gates.length ? null : 'fill-opacity:.55' }); }));
    boxes.forEach((b, i) => { const g = gates[i], c = g === 'CNOT'; svg.show(b.g, Boolean(g)); svg.show(b.free, !g); svg.show(b.box, !c); svg.show(b.text, !c); svg.show(b.pair, c); svg.show(b.dot, c); svg.set(b.text, {}, g ?? ''); });
    svg.set(last, { x: X(gates.length) - 20 });
    svg.set(foot, {}, gates.length === MOST ? 'full: take one away with Undo' : 'up: plus, down: minus');
  });
  const part = (v) => `**${Math.round(v * 100)}%**`;
  stage.numbers(() => { const p = shares(); return `A is 1: ${part(one())} | B is 1: ${part(oneB())} | A and B the same: ${part(p[0] + p[3])}`; });
  const add = (g) => () => { if (gates.length < MOST) gates = [...gates, g]; };
  stage.buttons(['X', 'Z', 'H', 'CNOT'].map((g) => [g, add(g)]));
  stage.buttons([['Undo', () => { gates = gates.slice(0, -1); }], ['Clear', () => { gates = []; }]]);
  const go = (...list) => () => { gates = list; stage.update(); }, many = (g) => gates.filter((q) => q === g).length;
  return {
    checks: { even: () => close(one(), 0.5) && close(oneB(), 0), back: () => many('H') >= 2 && gates.at(-1) === 'H' && close(one(), 0), flip: () => !many('X') && close(one(), 1), pair: () => { const p = shares(); return close(p[0], 0.5) && close(p[3], 0.5); } },
    solve: { even: go('H'), back: go('H', 'H'), flip: go('H', 'Z', 'H'), pair: go('H', 'CNOT') },
    film: {
      flip: async (film) => { if (gates.length) await film.press('Clear'); for (const g of ['H', 'Z', 'H']) await film.press(g, 0.8); },
      pair: async (film) => { if (gates.length) await film.press('Clear'); await film.press('H', 0.8); await film.press('CNOT'); },
    },
  };
});
