// What a wave function says: five points shape the wave of an electron in a box 6 nm wide. Under it is its square, the chance for each place.
// The whole chance stays 1: pull the wave up at one point, and the others shrink.
visual('engineering-physics-wave-shape', (stage) => {
  const W = 360, H = 318, L = 6, LEFT = 30, NM = 50, MID = 78, TALL = 68, FLOOR = 288, HIGH = 92;
  // The wave at 1, 2, 3, 4 and 5 nm, in 1/√nm. At both walls it is 0.
  const START = [1, 2, 3, 4, 5].map((j) => Math.sin(j * Math.PI / 6) / Math.sqrt(3));
  let at = [...START], found = [];

  // ---- The numbers ----
  /** The smooth wave through the five points: five sines that fit into the box. The sum of the squares of the points is then its whole chance. */
  const parts = () => [1, 2, 3, 4, 5].map((n) => at.reduce((sum, v, j) => sum + v * Math.sin(n * (j + 1) * Math.PI / 6), 0) / 3);
  const wave = (a, x) => a.reduce((sum, v, k) => sum + v * Math.sin((k + 1) * Math.PI * x / L), 0);
  /** The chance between two places. */
  function chance(from, to) {
    const a = parts(), N = 120;
    let sum = 0;
    for (let i = 0; i < N; i++) sum += wave(a, from + (i + 0.5) / N * (to - from)) ** 2;
    return sum / N * (to - from);
  }
  /** Puts one point at v, and makes the others smaller or larger, all by the same factor, so that the whole chance is 1 again. */
  function pull(j, v) {
    v = limit(v, -0.96, 0.96);
    const rest = at.reduce((sum, w, k) => sum + (k === j ? 0 : w * w), 0), k = rest > 1e-9 ? Math.sqrt((1 - v * v) / rest) : 0;
    at = at.map((w, i) => (i === j ? v : k ? w * k : Math.sqrt((1 - v * v) / 4)));
    found = [];
  }
  /** Measures the place of one electron. Each is a fresh one with the same wave. */
  function measure() {
    const a = parts();
    for (;;) { const x = Math.random() * L; if (Math.random() * 1.5 < wave(a, x) ** 2) { found.push(x); return; } }
  }

  // ---- The drawing ----
  const X = (x) => LEFT + x * NM;
  const svg = stage.svg(W, H, 'Above, the wave of an electron between two walls, with five points to pull. Below, the square of it: the chance to find the electron at each place');
  svg.add('rect', { x: X(4), y: FLOOR - 104, width: 2 * NM, height: 104, class: 'd area plain', style: 'fill-opacity:.14' });
  svg.add('path', { d: `M${X(0)} ${MID}H${X(6)}M${X(0)} ${FLOOR}H${X(6)}`, class: 'axis' });
  svg.add('path', { d: `M${X(0)} 6V150M${X(6)} 6V150M${X(0)} 184V${FLOOR}M${X(6)} 184V${FLOOR}`, class: 'f heavy' });
  const fill = svg.add('path', { class: 'b area bold' }), bars = svg.add('path', { class: 'e bold' }), line = svg.add('path', { class: 'a heavy' }), dots = svg.add('path', { class: 'e', style: 'stroke-width:5;stroke-opacity:.75' });
  svg.add('text', { x: X(0) + 8, y: 18, class: 'a strong' }, 'ψ');
  svg.add('text', { x: X(0) + 8, y: 196, class: 'b strong' }, 'ψ²');
  for (let x = 0; x <= 6; x++) svg.add('text', { x: X(x), y: H - 4, class: 'middle' }, x === 6 ? '6 nm' : String(x));
  const points = START.map((_, j) => [svg.add('circle', { cx: X(j + 1), r: 14, class: 'a halo' }), svg.add('circle', { cx: X(j + 1), r: 8, class: 'a grip' })]);
  function draw() {
    const a = parts();
    let d = '', s = `M${X(0)} ${FLOOR}`;
    for (let i = 0; i <= 90; i++) {
      const x = i / 90 * L, v = wave(a, x);
      d += `${i ? 'L' : 'M'}${X(x).toFixed(1)} ${(MID - v * TALL).toFixed(1)}`;
      s += `L${X(x).toFixed(1)} ${(FLOOR - v * v * HIGH).toFixed(1)}`;
    }
    svg.set(line, { d });
    svg.set(fill, { d: `${s}Z` });
    points.forEach((two, j) => { for (const c of two) svg.set(c, { cy: MID - at[j] * TALL }); });
    svg.set(dots, { d: found.slice(-400).map((x, i) => `M${X(x).toFixed(1)} ${FLOOR + 4 + (i * 7) % 11}h0`).join('') });
    // With enough electrons, how many were found in each half nanometer, in the same measure as the chance.
    let b = '';
    if (found.length >= 50) for (let k = 0; k < 12; k++) {
      const part = found.filter((x) => Math.floor(x * 2) === k).length / found.length * 2;
      b += `M${X(k / 2) + 2} ${FLOOR}V${(FLOOR - part * HIGH).toFixed(1)}H${X(k / 2 + 0.5) - 2}V${FLOOR}`;
    }
    svg.set(bars, { d: b });
  }
  stage.drawn(draw);
  const third = () => chance(4, 6);
  stage.numbers(() => `Chance in the [d:green] part ≈ ${say(third() * 100, 0)}% | ${found.length ? `[e:Found] there: ${found.filter((x) => x > 4).length} of ${found.length}` : 'Whole chance: 100%'}`);
  START.forEach((_, j) => stage.handle({
    at: () => [X(j + 1), MID - at[j] * TALL], way: 'upright', to: (px, py) => { const v = (MID - py) / TALL; pull(j, Math.abs(v) < 0.06 ? 0 : v); },
    axes: [{ label: `The wave at ${j + 1} nm`, min: -0.95, max: 0.95, step: 0.05, get: () => at[j], set: (v) => pull(j, v) }],
  }));
  const many = (n) => () => { for (let i = 0; i < n; i++) measure(); };
  stage.buttons([['Measure once', many(1)], ['Measure 100 times', many(100)]]);
  const set = (list) => () => { const all = Math.hypot(...list); at = list.map((v) => v / all); found = []; stage.update(); };
  const split = () => {
    const a = parts(), left = chance(0, 3), up = Math.sign(at[0] + at[1]), down = Math.sign(at[3] + at[4]);
    return up * down < 0 && Math.abs(at[2]) < 0.03 && left > 0.35 && left < 0.65;
  };
  return {
    checks: {
      right: () => !stage.held && third() >= 0.8,
      split: () => !stage.held && split(),
      measure: () => found.length >= 100,
    },
    solve: { right: set([0.05, 0.05, 0.1, 0.62, 0.77]), split: set([0.5, 0.5, 0, -0.5, -0.5]), measure: () => { many(100)(); stage.update(); } },
    film: {
      right: async (film) => { await film.set(3, 0.62); await film.set(4, 0.92); },
      split: async (film) => { await film.set(2, 0); await film.set(1, 0.6); await film.set(0, -0.5); await film.set(0, 0.5); await film.set(4, -0.6); await film.set(3, -0.5); },
      measure: async (film) => { await film.press('Measure 100 times', 1.5); },
    },
  };
});
