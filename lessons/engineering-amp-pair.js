// Two transistors that share one current, drawn as heights: 10 V at the top, 0 V below. Two fingers, or one after the other, pull the two gates. Together they change nothing, apart they move the current from one side to the other.
visual('engineering-amp-pair', (stage) => {
  const SUPPLY = 10, VTH = 1, K = 8, R = 3, TAIL = 2, MOST = Math.sqrt(2 * TAIL / K); // V, V, mA/V², kΩ, mA, V
  const gates = [3, 3];
  /** The two currents in mA: they add up to TAIL, and each follows the square law. */
  function split() {
    const d = limit(gates[0] - gates[1], -MOST, MOST), more = K / 2 * d * Math.sqrt(4 * TAIL / K - d * d);
    return [(TAIL + more) / 2, (TAIL - more) / 2].map((i) => round(i, 6));
  }
  const output = (i) => SUPPLY - R * i;
  function source() { const i = split(), k = i[0] >= i[1] ? 0 : 1; return gates[k] - VTH - Math.sqrt(2 * i[k] / K); }

  const W = 360, H = 318, Y = (v) => 296 - v * 26.5, svg = stage.svg(W, H, 'Two gates, two outputs and the common source as heights on a scale from 0 to 10 volts');
  svg.add('path', { d: `M34 ${Y(0)}V${Y(10)}`, class: 'axis' });
  for (const v of [0, 5, 10]) { svg.add('path', { d: `M34 ${Y(v)}H350`, class: 'grid' }); svg.add('text', { x: 28, y: Y(v) + 5, class: 'end' }, v); }
  svg.add('text', { x: 8, y: 14 }, 'V');
  svg.add('text', { x: 192, y: 20, class: 'middle' }, 'outputs');
  const X = [112, 272], O = [156, 228], COLOR = ['b', 'a'], NAME = ['A', 'B'];
  const drops = COLOR.map((c) => svg.add('rect', { class: `${c} area` })), bars = COLOR.map((c) => svg.add('path', { class: `${c} heavy` })), texts = COLOR.map((c) => svg.add('text', { class: `middle strong ${c}` }));
  const common = svg.add('path', { class: 'd heavy' }), down = svg.add('path', { class: 'd dashed' }), word = svg.add('text', { x: 192, class: 'd middle' }, 'source');
  const names = COLOR.map((c, i) => svg.add('text', { x: i ? X[1] + 20 : X[0] - 20, class: `strong ${c} ${i ? '' : 'end'}` }));
  const wires = COLOR.map((c) => svg.add('path', { class: `${c} dashed` })), grips = COLOR.map((c, i) => [svg.add('circle', { cx: X[i], r: 14, class: `${c} halo` }), svg.add('circle', { cx: X[i], r: 8, class: `${c} grip` })]);
  stage.drawn(() => {
    const now = split(), s = source();
    [0, 1].forEach((i) => {
      const w = 2 + now[i] * 16, y = Y(output(now[i])), g = Y(gates[i]);
      // The drop over each resistor: as wide as its current.
      svg.set(drops[i], { x: O[i] - w / 2, y: Y(10), width: w, height: Math.max(0.5, y - Y(10)) });
      svg.set(bars[i], { d: `M${O[i] - 20} ${y}H${O[i] + 20}` });
      svg.set(texts[i], { x: O[i], y: y + 19 }, say(output(now[i]), 1));
      svg.set(names[i], { y: g + 5 }, `${NAME[i]} ${gates[i].toFixed(1)}`);
      svg.set(wires[i], { d: `M${X[i]} ${g}L${i ? 246 : 138} ${Y(s)}` });
      svg.show(wires[i], now[i] > 0.001);
      for (const c of grips[i]) svg.set(c, { cy: g });
    });
    svg.set(common, { d: `M138 ${Y(s)}H246` });
    svg.set(down, { d: `M192 ${Y(s)}V${Y(0)}` });
    // The word keeps clear of the line that goes down.
    svg.set(word, { y: Y(s) - 7 });
  });
  stage.numbers(() => { const [a, b] = split(); return `[b:A] ${say(a, 2)} mA | [a:B] ${say(b, 2)} mA | outputs ${say(Math.abs(output(a) - output(b)), 1)} V apart`; });
  [0, 1].forEach((i) => {
    const set = (v) => { gates[i] = limit(snap(v, 0.1), 2, 4.5); };
    stage.handle({ at: () => [X[i], Y(gates[i])], to: (x, y) => set((296 - y) / 26.5), way: 'upright', axes: [{ label: `Gate ${NAME[i]}`, min: 2, max: 4.5, step: 0.1, get: () => gates[i], set, say: (v) => `${say(v, 1)} V` }] });
  });
  const near = (a, b) => Math.abs(a - b) < 0.01, solve = (a, b) => () => { [gates[0], gates[1]] = [a, b]; stage.update(); };
  return {
    checks: { both: () => !stage.held && near(gates[0], 4) && near(gates[1], 4), all: () => !stage.held && gates[1] - gates[0] > 0.69, little: () => !stage.held && near(gates[0] - gates[1], 0.2) },
    solve: { both: solve(4, 4), all: solve(3.2, 4), little: solve(4.2, 4) },
  };
});
