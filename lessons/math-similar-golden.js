// Where the golden ratio is, and where it isn't: a rectangle that loses a square, the side and the diagonal of a pentagon, and a spiral laid on the shell of a nautilus.
visual('math-similar-golden', (stage) => {
  const PHI = (1 + Math.sqrt(5)) / 2, GOLD = PHI ** 4, SHELL = 3; // GOLD: how much a golden spiral grows in a full turn. SHELL: a round value for measured shells, see "more"
  const HIGH = 176, LEFT = 14, TOP = 40, R = 118, MID = [180, 146], TURN = 36 * Math.PI / 180;
  let mode = 0, wide = 1.3, swing = 0, grow = round(GOLD, 2);
  const setWide = (v) => { wide = limit(stage.held ? Math.round(v * 100) / 100 : v, 1.2, 1.9); if (Math.abs(wide - PHI) < (stage.held ? 0.021 : 0.0034)) wide = PHI; };
  const setSwing = (v) => { swing = limit(v, 0, 1); if (swing > (stage.held ? 0.93 : 0.995)) swing = 1; };
  const ratio = (a, b) => Math.max(a, b) / Math.min(a, b);

  const svg = stage.svg(360, 276, 'A rectangle that loses one square after the other');
  const boxes = svg.group(), five = svg.group(), sea = svg.group();
  const grip = svg.group(); grip.add('circle', { r: 14, class: 'e halo' }); grip.add('circle', { r: 8, class: 'e grip' });
  // ---- The pentagon ----
  const P = Array.from({ length: 5 }, (_, i) => [MID[0] + R * Math.sin(i * TAU / 5), MID[1] - R * Math.cos(i * TAU / 5)]), side = 2 * R * Math.sin(Math.PI / 5), from = P[3], toward = Math.atan2(P[2][1] - from[1], P[2][0] - from[0]);
  five.add('path', { d: `M${P.map((p) => p.map((v) => round(v, 1)).join(' ')).join('L')}Z`, class: 'a area bold' });
  for (const [i, j] of [[0, 2], [0, 3], [1, 3], [1, 4], [2, 4]]) five.add('line', { x1: P[i][0], y1: P[i][1], x2: P[j][0], y2: P[j][1], class: i === 1 && j === 3 ? 'b heavy' : 'f' });
  const stick = five.add('line', { x1: from[0], y1: from[1], class: 'e heavy' }), rest = five.add('line', { x2: P[1][0], y2: P[1][1], class: 'd heavy' });
  const end = () => { const a = toward - swing * TURN; return [from[0] + side * Math.cos(a), from[1] + side * Math.sin(a)]; };
  // ---- The shell ----
  const AT = [196, 150], OUT = 124, FROM = -0.35;
  /** A spiral that grows [g] times in each turn, from its outer end inward. */
  const spiral = (g, turns, k = 1) => Array.from({ length: turns * 40 + 1 }, (_, i) => { const a = i / 40, r = OUT * k * g ** -a, t = FROM + a * TAU; return [AT[0] + r * Math.cos(t), AT[1] - r * Math.sin(t)]; });
  const path = (list) => `M${list.map((p) => p.map((v) => round(v, 1)).join(' ')).join('L')}`;
  const hull = spiral(SHELL, 1);
  sea.add('path', { d: `${path(hull)}L${hull.at(-1)}L${path(hull.slice(0, 1)).slice(1)}Z`, class: 'f area plain' });
  // The walls between the chambers: each bends from one turn to the next one inside.
  for (let i = 12; i < 84; i += 4) {
    const a = i / 40, t = FROM + a * TAU, r = OUT * SHELL ** -a, q = OUT * SHELL ** -(a + 1), t2 = t + 0.34, m = (r + q) / 2;
    const at = (d, x) => `${round(AT[0] + d * Math.cos(x), 1)} ${round(AT[1] - d * Math.sin(x), 1)}`;
    sea.add('path', { d: `M${at(r, t)}Q${at(m, t2)} ${at(q * 1.02, t)}`, class: 'f' });
  }
  sea.add('path', { d: path(spiral(SHELL, 4)), class: 'f heavy' });
  const line = sea.add('path', { class: 'b bold' });

  stage.drawn(() => {
    for (const [i, g] of [boxes, five, sea].entries()) svg.show(g, mode === i);
    svg.show(grip, mode < 2);
    if (mode === 0) {
      boxes.clear();
      let [x, y, w, h] = [LEFT, TOP, wide * HIGH, HIGH];
      boxes.add('rect', { x, y, width: w, height: h, class: 'a area bold' });
      const restBox = [x + h, y, w - h, h];
      boxes.add('rect', { x: restBox[0], y: restBox[1], width: restBox[2], height: restBox[3], class: 'd area plain' });
      // One square after the other, from the left, from above, from the right and from below.
      for (let i = 0; i < 9 && Math.min(w, h) > 3; i++) {
        const s = Math.min(w, h), flat = w > h, back = i % 4 > 1, sx = flat && back ? x + w - s : x, sy = !flat && back ? y + h - s : y;
        boxes.add('rect', { x: sx, y: sy, width: s, height: s, class: i ? 'd' : 'a bold' });
        if (flat) { w -= s; if (!back) x += s; } else { h -= s; if (!back) y += s; }
        if (Math.min(w, h) < 0.5) break;
      }
      boxes.add('text', { x: LEFT + HIGH / 2, y: TOP + HIGH / 2 + 5, class: 'a strong middle' }, 'square');
      boxes.add('text', { x: LEFT + HIGH + (wide - 1) * HIGH / 2, y: TOP - 12, class: 'd strong middle' }, 'rest');
    } else if (mode === 1) {
      const e = end();
      svg.set(stick, { x2: e[0], y2: e[1] });
      svg.show(rest, swing === 1);
      svg.set(rest, { x1: e[0], y1: e[1] });
    } else svg.set(line, { d: path(spiral(grow, 4)) });
    const g = mode ? end() : [LEFT + wide * HIGH, TOP + HIGH];
    svg.set(grip.root, { transform: `translate(${g[0]} ${g[1]})` });
  });
  stage.numbers(() => [
    () => `[a:Whole]: long ÷ short ${wide === PHI ? '≈ **1.618**' : is(wide)} | [d:rest]: long ÷ short ${wide === PHI ? '≈ **1.618**' : is(ratio(HIGH, (wide - 1) * HIGH))}`,
    () => (swing === 1 ? '[b:diagonal] ÷ [e:side] ≈ **1.618** | [e:side] ÷ [d:rest] ≈ **1.618**' : 'Lay the [e:side] on the [b:diagonal]'),
    () => `In one turn, the [b:line] gets ${say(grow)} times as far from the middle${grow === round(GOLD, 2) ? ': golden' : ''}`,
  ][mode]());
  const pull = stage.handle({
    at: () => (mode ? end() : [LEFT + wide * HIGH, TOP + HIGH]),
    to: (x, y) => { if (mode) setSwing((toward - Math.atan2(y - from[1], x - from[0])) / TURN); else setWide((x - LEFT) / HIGH); },
    axes: [{ label: 'The width of the rectangle, or how far the side is turned', min: 0, max: 1, step: 0.01, get: () => (mode ? swing : (wide - 1.2) / 0.7), set: (v) => { if (mode) setSwing(v); else setWide(1.2 + v * 0.7); } }],
  });
  let show = () => {};
  stage.choice({ label: 'What', options: ['Rectangle', 'Pentagon', 'Shell'], get: () => mode, set: (v) => { mode = v; show(); } });
  // Under the buttons, so that it doesn't come up under the finger that chose the shell.
  const slide = stage.slider({ label: 'Growth of the line in one turn', color: 'b', min: 2, max: 8, step: 0.05, get: () => grow, set: (v) => { grow = round(v, 2); }, say: (v) => `${say(v)} times` });
  show = () => { pull.show(mode < 2); slide.show(mode === 2); };
  show();
  const go = (m, act) => () => { mode = m; show(); act(); stage.update(); };
  return {
    checks: { rectangle: () => !stage.held && mode === 0 && wide === PHI, pentagon: () => !stage.held && mode === 1 && swing === 1, shell: () => !stage.held && mode === 2 && Math.abs(grow - SHELL) < 0.16 },
    solve: { rectangle: go(0, () => { wide = PHI; }), pentagon: go(1, () => { swing = 1; }), shell: go(2, () => { grow = SHELL; }) },
  };
});
