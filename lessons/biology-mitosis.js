// Mitosis: a finger takes one chromosome to the middle of the cell and then half of it to the side. Everything else in the
// cell goes along, forwards and back.
visual('biology-mitosis', (stage) => {
  const W = 360, H = 232, X = 180, Y = 116, START = 238, END = 66, REST = 9;
  // Four chromosomes, two long and two short, one of each from either parent (its color). from: in the nucleus; row: where
  // it lines up; to: where its left half ends. The first is the one with the grip.
  const ALL = [
    { arm: 19, color: 'a', from: [START, 100], row: 90, to: [END, 104], turn: 0.5 },
    { arm: 19, color: 'c', from: [150, 78], row: 40, to: [88, 88], turn: -0.7 },
    { arm: 12, color: 'a', from: [138, 138], row: 136, to: [100, 118], turn: 1.1 },
    { arm: 12, color: 'c', from: [196, 158], row: 174, to: [82, 140], turn: 0.1 },
  ];
  let x = START; // where the finger has the chromosome
  const ease = (v, from, to) => { const t = limit((v - from) / (to - from), 0, 1); return t * t * (3 - 2 * t); };
  const mid = (a, b, t) => a + (b - a) * t;
  /** How far it is: up goes to 1 until they are lined up, and apart from there to 1 for two cells. */
  function state() {
    // Around the middle it stays lined up for a bit.
    return { up: limit((START - x) / (START - X - REST), 0, 1), apart: limit((X - REST - x) / (X - REST - END), 0, 1) };
  }
  function phase() {
    const { up, apart } = state();
    if (up < 0.12) return 'before';
    if (up < 1) return 'prophase';
    if (!apart) return 'metaphase';
    if (apart < 0.62) return 'anaphase';
    return apart < 0.96 ? 'telophase' : 'two';
  }
  const WORDS = {
    before: '**Before it divides** | 4 chromosomes, each copied', prophase: '**Prophase** | 4 chromosomes, each with 2 halves',
    metaphase: '**Metaphase** | 4 chromosomes in the middle', anaphase: '**Anaphase** | 8 chromosomes, 4 on each side',
    telophase: '**Telophase** | 4 chromosomes on each side', two: '**Two cells** | 4 chromosomes in each',
  };

  const svg = stage.svg(W, H, 'A cell with four chromosomes that divides into two');
  const body = svg.add('path', { class: 'e bold', style: 'fill:color-mix(in srgb, var(--c) 10%, var(--card))' });
  const middle = svg.add('line', { x1: X, x2: X, y1: 24, y2: 208, class: 'f dashed' });
  const shells = [svg.add('circle', { cx: X, cy: Y, r: 80, class: 'b', style: 'fill:color-mix(in srgb, var(--c) 12%, var(--card))' }),
    ...[88, W - 88].map((cx) => svg.add('ellipse', { cx, cy: Y - 2, rx: 44, ry: 50, class: 'b', style: 'fill:color-mix(in srgb, var(--c) 12%, var(--card))' }))];
  const threads = svg.group(), rods = svg.group();

  /**
   * One half of a chromosome: two arms from its waist (cx, cy). open: how far the ends are to the side of the waist;
   * packed: 0 for a thin thread, 1 for a thick rod.
   */
  function half(c, cx, cy, open, packed, turn, side) {
    const arm = mid(c.arm * 1.35, c.arm, packed), points = [];
    for (let i = -12; i <= 12; i++) {
      const t = i / 12, wave = (1 - packed) * 6 * Math.sin(t * 9 + c.arm + side);
      const a = open * Math.abs(t) ** 1.4 + wave + side * (1 - packed) * 2.5, b = t * arm;
      points.push([cx + a * Math.cos(turn) - b * Math.sin(turn), cy + a * Math.sin(turn) + b * Math.cos(turn)]);
    }
    const d = points.map(([a, b], i) => `${i ? 'L' : 'M'}${a.toFixed(1)} ${b.toFixed(1)}`).join('');
    if (packed > 0.5) rods.add('path', { d, style: `stroke:var(--card);stroke-width:${mid(2, 10, packed)}` });
    rods.add('path', { d, class: c.color, style: `stroke-width:${mid(2, 7, packed)}` });
  }
  function draw() {
    const { up, apart } = state(), pinch = ease(apart, 0.62, 1), packed = Math.min(ease(up, 0, 0.6), 1 - 0.75 * ease(apart, 0.85, 1));
    threads.clear();
    rods.clear();
    // The cell: one oval, that is tied off in the middle.
    const tall = 104 * (1 - pinch), side = mid(57, 98, pinch), cx = mid(X - 92, X, pinch), over = Y - tall - pinch * 102;
    const line = (sx, sy) => `${X + sx * (X - cx)} ${Y + sy * (Y - over)}`, end = (sx, sy) => `${X + sx * 168} ${Y + sy * side}`;
    svg.set(body, { d: `M12 ${Y}C${end(-1, -1)} ${line(-1, -1)} ${X} ${Y - tall}C${line(1, -1)} ${end(1, -1)} 348 ${Y}C${end(1, 1)} ${line(1, 1)} ${X} ${Y + tall}C${line(-1, 1)} ${end(-1, 1)} 12 ${Y}Z` });
    const one = 1 - ease(up, 0.45, 0.85), two = ease(apart, 0.75, 1), spindle = ease(up, 0.5, 0.95) * (1 - ease(apart, 0.7, 0.9));
    shells.forEach((s, i) => { s.style.opacity = i ? two : one; svg.show(s, (i ? two : one) > 0.01); });
    svg.show(middle, up > 0.4 && apart < 0.6);
    threads.root.style.opacity = spindle;
    const poles = [30, W - 30];
    if (spindle > 0.01) {
      for (const p of poles) threads.add('circle', { cx: p, cy: Y, r: 4.5, class: 'f solid' });
      for (const bend of [-92, 92]) threads.add('path', { d: `M30 ${Y}Q${X} ${Y + bend * 2} ${W - 30} ${Y}`, class: 'f', style: 'stroke-width:1;stroke-opacity:.7' });
    }
    for (const c of ALL) {
      // The one with the grip is where the finger is. The others keep pace with it.
      const px = c === ALL[0] && up < 1 ? mid(START, X, up) : mid(c.from[0], X, up), py = mid(c.from[1], c.row, up), turn = c.turn * (1 - up);
      const left = [mid(px, c.to[0], apart), mid(py, c.to[1], apart)], places = [left, [W - left[0], left[1]]];
      const waist = apart ? places : [[px - 3.4, py], [px + 3.4, py]];
      if (spindle > 0.01) waist.forEach(([a, b], i) => threads.add('line', { x1: poles[i], y1: Y, x2: a, y2: b, class: 'f', style: 'stroke-width:1.2' }));
      // The waist goes first and the arms trail behind.
      const open = mid(-7, 11, ease(apart, 0, 0.18)) * packed;
      waist.forEach(([a, b], i) => half(c, a, b, i ? -open : open, packed, turn, i ? 1 : -1));
    }
    const [gx, gy] = grip();
    rods.add('circle', { cx: gx, cy: gy, r: 15, style: 'stroke:var(--text);stroke-opacity:.6' });
    rods.add('circle', { cx: gx, cy: gy, r: 6.5, style: 'fill:var(--text);stroke:var(--card);stroke-width:3' });
  }
  const grip = () => { const { up, apart } = state(), c = ALL[0]; return [mid(mid(START, X, up), END, apart), mid(mid(c.from[1], c.row, up), c.to[1], apart)]; };
  const pull = (v) => { x = limit(v, END, START); };
  stage.drawn(draw);
  stage.numbers(() => WORDS[phase()]);
  stage.handle({
    at: () => [x, grip()[1]], to: pull, way: 'sideways',
    axes: [{ label: 'How far the cell has divided', min: 0, max: START - END, step: 4, get: () => START - x, set: (v) => pull(START - v), say: () => WORDS[phase()].replace(/\*\*/g, '').replace(' | ', ': ') }],
  });
  const go = (v) => () => { x = v; stage.update(); };
  return {
    // Reached when the finger lets go, not on the way past it.
    checks: { line: () => !stage.held && phase() === 'metaphase', part: () => state().apart > 0.35 && !stage.held && phase() === 'anaphase', two: () => phase() === 'two' },
    solve: { line: go(X), part: go(122), two: go(END) },
  };
});
