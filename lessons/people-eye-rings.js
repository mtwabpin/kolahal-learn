// Two rings of leaning strokes around a dot. A finger makes the picture larger and smaller, and the rings seem to turn against each other. Spokes show that each stroke only moves straight out and in.
visual('people-eye-rings', (stage) => {
  const CX = 180, CY = 132, RINGS = [[30, 110, 1], [22, 76, -1]], ROW = 288, LESS = 0.55, FROM = 84, TO = 276;
  let size = 0.78, lean = 30, spokes = false, low = false, high = false; // low and high: whether this picture was pulled small, and large
  const svg = stage.svg(360, 310, 'Two rings of short leaning strokes, each half white and half black, around a dot');
  svg.add('rect', { x: 20, y: 2, width: 320, height: 260, rx: 16, class: 'plain', style: 'fill:#8a8a8a' });
  const ways = svg.add('path', { style: 'stroke:#ffe08a;stroke-width:1.2' });
  const white = svg.add('path'), black = svg.add('path');
  svg.add('circle', { cx: CX, cy: CY, r: 5, class: 'plain', style: 'fill:#b4002f' });
  svg.add('path', { d: `M${FROM} ${ROW}H${TO}`, class: 'f', style: 'stroke-width:4;stroke-opacity:.4' });
  const halo = svg.add('circle', { cy: ROW, r: 14, class: 'e halo' }), grip = svg.add('circle', { cy: ROW, r: 8, class: 'e grip' });
  const at = () => FROM + (size - LESS) / (1 - LESS) * (TO - FROM);
  const strokes = RINGS.flatMap(([n, far, way]) => Array.from({ length: n }, (_, k) => [(k + 0.5) / n * TAU, far, way]));
  stage.drawn(() => {
    const d = ['', ''], LONG = 11 * size, WIDE = 5.6 * size;
    for (const [angle, far, way] of strokes) {
      const x = CX + far * size * Math.cos(angle), y = CY + far * size * Math.sin(angle), a = angle + way * lean * TAU / 360, [c, s] = [Math.cos(a), Math.sin(a)];
      [-1, 1].forEach((side, i) => { const [u, v] = [x - s * side * WIDE / 2, y + c * side * WIDE / 2]; d[i] += `M${round(u - c * LONG)} ${round(v - s * LONG)}L${round(u + c * LONG)} ${round(v + s * LONG)}`; });
    }
    svg.set(white, { d: d[0], style: `stroke:#fff;stroke-linecap:butt;stroke-width:${round(WIDE)}` });
    svg.set(black, { d: d[1], style: `stroke:#111;stroke-linecap:butt;stroke-width:${round(WIDE)}` });
    svg.set(ways, { d: spokes ? strokes.map(([a, far]) => { const [c, s] = [Math.cos(a), Math.sin(a)], r0 = far * LESS - 4, r1 = far + 9; return `M${round(CX + c * r0)} ${round(CY + s * r0)}L${round(CX + c * r1)} ${round(CY + s * r1)}`; }).join('') : '' });
    for (const e of [halo, grip]) svg.set(e, { cx: at() });
  });
  const pull = (v) => { size = limit(round(v, 3), LESS, 1); if (size < LESS + 0.06) low = true; if (size > 0.95) high = true; }, fresh = () => { low = high = false; };
  stage.handle({ at: () => [at(), ROW], way: 'sideways', to: (x) => pull(LESS + (x - FROM) / (TO - FROM) * (1 - LESS)), axes: [{ label: 'Size of the picture', min: LESS, max: 1, step: 0.01, get: () => size, set: pull, say: (v) => `${say(v * 100, 0)}%` }] });
  stage.slider({ label: 'How far the strokes lean', color: 'a', min: -45, max: 45, step: 5, get: () => lean, set: (v) => { lean = v; fresh(); }, say: (v) => `${say(v)}°` });
  stage.buttons([[() => (spokes ? 'Hide the spokes' : 'Show the spokes'), () => { spokes = !spokes; fresh(); }]]);
  const both = () => !stage.held && low && high, go = (s, l) => () => { spokes = s; lean = l; size = 1; low = high = true; stage.update(); };
  const swing = async (film) => { await film.set(0, LESS); await film.set(0, 1); await film.set(0, LESS); await film.set(0, 1); };
  return {
    checks: { turn: () => both() && !spokes && Math.abs(lean) >= 25, spokes: () => both() && spokes && Math.abs(lean) >= 25, straight: () => both() && lean === 0 },
    solve: { turn: go(false, 30), spokes: go(true, 30), straight: go(false, 0) },
    film: { turn: swing, spokes: async (film) => { await film.press('Show the spokes', 0.4); await swing(film); }, straight: async (film) => { if (spokes) await film.press('Hide the spokes', 0.3); await film.set(1, 0); await swing(film); } },
  };
});
