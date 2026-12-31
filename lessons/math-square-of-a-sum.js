// (a + b)² as a square of four parts, and a² − b² as a rectangle: the pieces are moved by hand, and turn by themselves
// near the place where they fit.
visual('math-square-of-a-sum', (stage) => {
  const A = 5, SUM = { x: 34, y: 34, u: 22 }, LESS = { x: 48, y: 34, u: 32 };
  let mode = 0, b = 2;
  // A piece is { gap } when it lies in one, { x, y } where it was left, or {} at its first place.
  let pieces = [{}, {}], strip = {};
  const svg = stage.svg(360, 246, 'A square made of pieces that can be moved');
  const under = svg.group(), over = svg.group();

  /** The gaps of the large square: beside a² (upright), and below it. */
  const gap = (g) => (g === 0
    ? { x: SUM.x + (A + b / 2) * SUM.u, y: SUM.y + A / 2 * SUM.u, up: true }
    : { x: SUM.x + A / 2 * SUM.u, y: SUM.y + (A + b / 2) * SUM.u, up: false });
  const far = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
  function piece(i) {
    const p = pieces[i];
    if (p.gap !== undefined) return gap(p.gap);
    if (p.x !== undefined) {
      const up = far(p, gap(0)) < 80, tall = (up ? A : b) * SUM.u / 2, wide = (up ? b : A) * SUM.u / 2;
      return { x: limit(p.x, wide + 2, 358 - wide), y: limit(p.y, tall + 2, 244 - tall), up };
    }
    return { x: 295, y: SUM.y + b * SUM.u / 2 + i * Math.max(b * SUM.u + 14, 58), up: false };
  }
  /** Where the strip above ends up: beside the rest, turned. */
  const beside = () => ({ x: LESS.x + (A + b / 2) * LESS.u, y: LESS.y + (A + b) / 2 * LESS.u, turned: true });
  function moved() {
    if (strip.joined) return beside();
    if (strip.x !== undefined) {
      const turned = far(strip, beside()) < 80, tall = (turned ? A - b : b) * LESS.u / 2, wide = (turned ? b : A - b) * LESS.u / 2;
      return { x: limit(strip.x, wide + 2, 358 - wide), y: limit(strip.y, tall + 2, 244 - tall), turned };
    }
    return { x: LESS.x + (A - b) / 2 * LESS.u, y: LESS.y + b / 2 * LESS.u, turned: false };
  }

  const box = (g, x, y, w, h, className) => g.add('rect', { x, y, width: w, height: h, class: className });
  const word = (g, x, y, text, color) => g.add('text', { x, y: y + 5, class: `${color} strong middle` }, text);
  /** A piece around its middle, with its name at one end and the point to pull in the middle. */
  function loose(p, w, h, text) {
    // Its ground hides the names under it.
    over.add('rect', { x: p.x - w / 2, y: p.y - h / 2, width: w, height: h, class: 'plain', style: 'fill:var(--card)' });
    box(over, p.x - w / 2, p.y - h / 2, w, h, 'd area');
    box(over, p.x - w / 2, p.y - h / 2, w, h, 'd bold');
    if (w >= h) word(over, p.x - w / 2 + 16, p.y, text, 'd');
    else word(over, p.x, p.y - h / 2 + 14, text, 'd');
    over.add('circle', { cx: p.x, cy: p.y, r: 14, class: 'e halo' });
    over.add('circle', { cx: p.x, cy: p.y, r: 8, class: 'e grip' });
  }
  function drawSum() {
    const { x, y, u } = SUM, a = A * u, c = b * u;
    box(under, x, y, a + c, a + c, 'f dashed');
    box(under, x, y, a, a, 'a area');
    box(under, x, y, a, a, 'a bold');
    word(under, x + a / 2, y + a / 2, 'a²', 'a');
    box(under, x + a, y + a, c, c, 'b area');
    box(under, x + a, y + a, c, c, 'b bold');
    word(under, x + a + c / 2, y + a + c / 2, 'b²', 'b');
    word(under, x + a / 2, y - 14, 'a', 'a');
    word(under, x + a + c / 2, y - 14, 'b', 'b');
    word(under, x - 16, y + a / 2, 'a', 'a');
    word(under, x - 16, y + a + c / 2, 'b', 'b');
    for (const i of [0, 1]) {
      const p = piece(i);
      loose(p, p.up ? c : a, p.up ? a : c, 'ab');
    }
  }
  function drawLess() {
    const { x, y, u } = LESS, a = A * u, c = b * u, rest = a - c, p = moved();
    box(under, x + rest, y, c, c, 'b dashed');
    word(under, x + rest + c / 2, y + c / 2, 'b²', 'b');
    if (!strip.joined) box(under, x + a, y + c, c, rest, 'f dashed');
    box(under, x, y + c, a, rest, 'a area');
    box(under, x, y + c, a, rest, 'a bold');
    word(under, x + a / 2, y + c + rest / 2, A * (A - b), 'a');
    word(under, x - 24, y + c + rest / 2, 'a − b', 'f');
    word(under, x + a / 2, y + a + 16, 'a', 'a');
    word(under, x + a + c / 2, y + a + 16, 'b', 'b');
    if (strip.x === undefined && !strip.joined) word(under, x - 16, y + c / 2, 'b', 'b');
    loose(p, p.turned ? c : rest, p.turned ? rest : c, b * (A - b));
  }
  stage.drawn(() => {
    under.clear();
    over.clear();
    (mode ? drawLess : drawSum)();
  });

  const inside = (x, y) => ({ x: limit(x, 24, 336), y: limit(y, 24, 222) });
  const put = (i, x, y) => {
    const p = inside(x, y), g = [0, 1].find((k) => far(p, gap(k)) < 46 && pieces[1 - i].gap !== k);
    pieces[i] = g === undefined ? p : { gap: g };
  };
  const handles = [0, 1].map((i) => stage.handle({
    at: () => { const p = piece(i); return [p.x, p.y]; }, to: (x, y) => put(i, x, y),
    axes: [{
      label: `Place of green piece ${i + 1}`, min: 0, max: 2, step: 1, get: () => (pieces[i].gap ?? -1) + 1,
      set: (v) => { if (!v) pieces[i] = {}; else if (pieces[1 - i].gap !== v - 1) pieces[i] = { gap: v - 1 }; }, say: (v) => ['outside', 'in the right gap', 'in the lower gap'][v],
    }],
  }));
  handles.push(stage.handle({
    at: () => { const p = moved(); return [p.x, p.y]; },
    to: (x, y) => { const p = inside(x, y); strip = far(p, beside()) < 48 ? { joined: true } : p; },
    axes: [{ label: 'Place of the green piece', min: 0, max: 1, step: 1, get: () => (strip.joined ? 1 : 0), set: (v) => { strip = v ? { joined: true } : {}; }, say: (v) => ['on top', 'at the side'][v] }],
  }));
  const only = () => handles.forEach((h, i) => h.show((i === 2) === (mode === 1)));
  only();

  const filled = () => pieces.every((p) => p.gap !== undefined);
  stage.numbers(() => {
    const ab = `\\d{${A * b}}`, a2 = `\\a{${A * A}}`, b2 = `\\b{${b * b}}`;
    if (mode) return strip.joined ? `$${A}^2 - ${b}^2 = (${A} + ${b}) \\cdot (${A} - ${b}) = ${A * A - b * b}$` : `$${A}^2 - ${b}^2 = ${A * A} - ${b * b} = ${A * A - b * b}$`;
    return filled() ? `$(${A} + ${b})^2 = ${a2} + ${ab} + ${ab} + ${b2} = ${(A + b) ** 2}$` : `$(${A} + ${b})^2 = ${(A + b) ** 2}$, but $${a2} + ${b2} = ${A * A + b * b}$`;
  });
  const turn = (v) => { mode = v; only(); };
  stage.choice({ label: 'What to build', options: ['$(a + b)^2$', '$a^2 - b^2$'], get: () => mode, set: turn });
  stage.slider({ letter: 'b', label: `with a = ${A}`, color: 'b', min: 1, max: 4, get: () => b, set: (v) => { b = v; } });
  return {
    checks: { four: () => mode === 0 && filled(), side: () => mode === 1 && !!strip.joined, nine: () => mode === 1 && !!strip.joined && b === 4 },
    solve: {
      four: () => { turn(0); pieces = [{ gap: 0 }, { gap: 1 }]; stage.update(); },
      side: () => { turn(1); strip = { joined: true }; stage.update(); },
      nine: () => { turn(1); strip = { joined: true }; b = 4; stage.update(); },
    },
  };
});
