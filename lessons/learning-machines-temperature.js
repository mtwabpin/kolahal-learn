// The next word by chance: five words with their scores as slices of a wheel (softmax of the score divided by the temperature), and 24 spins whose angles stay
// where they are while the slices under them change.
visual('learning-machines-temperature', (stage) => {
  const W = 360, H = 318, CX = 138, CY = 132, R = 122, TX = 318, HOT = 30, COLD = 226, LOW = 0.1, HIGH = 3, SPINS = 24;
  const WORDS = [['hot', 4, 'c'], ['warm', 3, 'b'], ['good', 2.5, 'd'], ['cold', 2, 'a'], ['loud', 0, 'e']];
  const draws = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
  let heat = 1, turn = 4, spins = [];
  const spin = () => { const r = draws(turn++); spins = Array.from({ length: SPINS }, r); };
  spin();
  const softmax = (s) => { const m = Math.max(...s), e = s.map((v) => Math.exp(v - m)), all = e.reduce((a, b) => a + b); return e.map((v) => v / all); };
  const chances = () => softmax(WORDS.map(([, score]) => score / heat));
  /** How many spins ended on each word. */
  function counts() { const p = chances(), n = WORDS.map(() => 0); for (const u of spins) { let k = 0, sum = p[0]; while (k < 4 && u >= sum) sum += p[++k]; n[k]++; } return n; }

  const svg = stage.svg(W, H, 'A wheel with a slice for each of five words, 24 dots where it stopped, a thermometer beside it, and the chance of each word below');
  const at = (u, r) => [CX + r * Math.sin(u * TAU), CY - r * Math.cos(u * TAU)];
  const slices = WORDS.map(([, , c]) => svg.add('path', { class: `${c} area`, style: 'stroke-width:1.5' })), names = WORDS.map(([w, , c]) => svg.add('text', { class: `${c} strong middle`, style: 'font-size:17px' }, w));
  const dots = Array.from({ length: SPINS }, () => svg.add('circle', { r: 4.5, style: 'fill:var(--text);stroke:var(--card);stroke-width:1.5' }));
  // The thermometer.
  const Y = (t) => COLD - (t - LOW) / (HIGH - LOW) * (COLD - HOT);
  svg.add('rect', { x: TX - 9, y: HOT - 12, width: 18, height: COLD - HOT + 30, rx: 9, class: 'f' });
  const fill = svg.add('path', { class: 'c', style: 'stroke-width:10' });
  svg.add('circle', { cx: TX, cy: COLD + 24, r: 13, class: 'c solid' });
  for (const t of [1, 2, 3]) { svg.add('line', { x1: TX - 15, x2: TX - 9, y1: Y(t), y2: Y(t), class: 'axis' }); svg.add('text', { x: TX - 20, y: Y(t) + 5, class: 'end' }, t); }
  const halo = svg.add('circle', { cx: TX, r: 14, class: 'e halo' }), grip = svg.add('circle', { cx: TX, r: 8, class: 'e grip' });
  const list = WORDS.map(([w, , c], i) => {
    const x = 36 + i * 72;
    svg.add('text', { x, y: 280, class: `${c} strong middle` }, w);
    return svg.add('text', { x, y: 298, class: 'middle', style: 'stroke:none;fill:var(--text)' });
  });
  const tally = WORDS.map((_, i) => svg.add('text', { x: 36 + i * 72, y: 315, class: 'middle' }));
  stage.drawn(() => {
    const p = chances(), n = counts();
    let from = 0;
    p.forEach((v, i) => {
      const to = from + v, [x1, y1] = at(from, R), [x2, y2] = at(Math.min(to, from + 0.99999), R), [nx, ny] = v > 0.995 ? [CX, CY] : at(from + v / 2, R * 0.58);
      svg.set(slices[i], { d: v < 0.0005 ? null : v > 0.9995 ? `M${CX - R} ${CY}a${R} ${R} 0 1 1 ${2 * R} 0a${R} ${R} 0 1 1 ${-2 * R} 0Z` : `M${CX} ${CY}L${round(x1, 2)} ${round(y1, 2)}A${R} ${R} 0 ${v > 0.5 ? 1 : 0} 1 ${round(x2, 2)} ${round(y2, 2)}Z` });
      svg.show(names[i], v >= 0.1);
      svg.set(names[i], { x: nx, y: ny + 6 });
      svg.set(list[i], {}, v < 0.0005 ? '< 0.1%' : v > 0.9995 ? '> 99.9%' : `${say(v * 100, v < 0.0995 ? 1 : 0)}%`);
      svg.set(tally[i], {}, `${n[i]} of ${SPINS}`);
      from = to;
    });
    spins.forEach((u, k) => { const [x, y] = at(u, R - 11); svg.set(dots[k], { cx: x, cy: y }); });
    svg.set(fill, { d: `M${TX} ${COLD + 20}V${round(Y(heat), 1)}` });
    for (const c of [halo, grip]) svg.set(c, { cy: Y(heat) });
  });
  const set = (v) => { heat = limit(snap(v, 0.05), LOW, HIGH); };
  stage.handle({ at: () => [TX, Y(heat)], way: 'upright', to: (x, y) => set(LOW + (COLD - y) / (COLD - HOT) * (HIGH - LOW)), axes: [{ label: 'Temperature', min: LOW, max: HIGH, step: 0.05, get: () => heat, set, say: (v) => say(v) }] });
  stage.numbers(() => `"The soup is …" | temperature **${say(heat)}**`);
  stage.buttons([['24 new spins', spin]]);
  const go = (v) => () => { heat = v; stage.update(); };
  return {
    checks: { same: () => !stage.held && counts()[0] === SPINS, wild: () => !stage.held && chances()[4] >= 0.05, half: () => !stage.held && Math.abs(chances()[0] - 0.5) < 0.03 },
    solve: { same: go(0.1), wild: go(3), half: go(1.25) },
  };
});
