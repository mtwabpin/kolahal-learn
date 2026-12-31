// A key goes through two moves, one tap for each. Its places on the way stay as outlines, and two locks show where the same two
// moves lead in one order and in the other.
visual('math-matrix-order-of-moves', (stage) => {
  const W = 360, H = 290, U = 40, CX = 180, CY = 145;
  const ring = Array.from({ length: 25 }, (_, k) => [0.85 + 0.35 * Math.cos(TAU * (k + 1.2) / 27.4), 0.5 + 0.35 * Math.sin(TAU * (k + 1.2) / 27.4)]);
  // A ring with a hole, a stem, and teeth on one side only, so that a mirrored key is told from a turned one.
  const KEY = [[...ring, [1.17, 0.4], [1.9, 0.4], [1.9, 0.1], [2.1, 0.1], [2.1, 0.4], [2.3, 0.4], [2.3, 0.1], [2.5, 0.1], [2.5, 0.6], [1.17, 0.6]], Array.from({ length: 16 }, (_, k) => [0.8 + 0.14 * Math.cos(k * TAU / 16), 0.5 + 0.14 * Math.sin(k * TAU / 16)])];
  const MOVES = { R: [0, -1, 1, 0], M: [-1, 0, 0, 1], S: [2, 0, 0, 1] }, NONE = [1, 0, 0, 1];
  /** The product p · q: first q, then p. */
  const times = (p, q) => [p[0] * q[0] + p[1] * q[2], p[0] * q[1] + p[1] * q[3], p[2] * q[0] + p[3] * q[2], p[2] * q[1] + p[3] * q[3]];
  /** A move that has only come a part of its way, for the motion: a turn turns, the others slide. */
  const part = (m, t) => (m === 'R' ? [Math.cos(t * TAU / 4), -Math.sin(t * TAU / 4), Math.sin(t * TAU / 4), Math.cos(t * TAU / 4)] : MOVES[m].map((v, k) => NONE[k] + (v - NONE[k]) * t));
  let done = [], shown = 0; // the moves in their order, and how many of them the picture has made, with fractions
  const after = (n) => done.slice(0, n).reduce((m, k) => times(MOVES[k], m), NONE);
  const path = (m) => KEY.map((s) => `M${s.map(([x, y]) => `${(CX + (m[0] * x + m[1] * y) * U).toFixed(1)} ${(CY - (m[2] * x + m[3] * y) * U).toFixed(1)}`).join('L')}Z`).join('');

  const svg = stage.svg(W, H, 'A key, and the two places it can be brought to');
  let d = '';
  for (let k = -4; k <= 4; k++) d += `M${CX + k * U} 2V${H - 2}` + (Math.abs(k) < 4 ? `M6 ${CY + k * U}H${W - 6}` : '');
  svg.add('path', { d, class: 'grid' });
  svg.add('path', { d: `M6 ${CY}H${W - 6}M${CX} 2V${H - 2}`, class: 'axis' });
  const goals = [['M', 'R', '1', 60, -62], ['R', 'M', '2', -58, 66]].map(([p, q, name, x, y]) => {
    svg.add('path', { d: path(times(MOVES[p], MOVES[q])), class: 'd dashed bold' });
    svg.add('text', { x: CX + x, y: CY + y, class: 'd strong middle' }, name);
    return times(MOVES[p], MOVES[q]).join();
  });
  // Twice as wide, and twice more, the key is longer than the picture.
  const cut = svg.add('clipPath', { id: 'key-sheet' });
  cut.append(svg.add('rect', { x: 0, y: 0, width: W, height: H }));
  const inside = svg.group({ 'clip-path': 'url(#key-sheet)' });
  const trail = [inside.add('path', { class: 'f' }), inside.add('path', { class: 'f' })];
  const key = inside.add('path', { class: 'e area bold', 'fill-rule': 'evenodd' });

  function draw() {
    const n = Math.floor(shown), rest = shown - n;
    svg.set(key, { d: path(rest ? times(part(done[n], rest), after(n)) : after(n)) });
    trail.forEach((e, k) => { svg.show(e, shown > k); svg.set(e, { d: path(after(k)) }); });
  }
  stage.drawn(draw);
  const run = stage.motion((s) => {
    shown = Math.min(done.length, shown + s * 1.8);
    draw();
    if (shown === done.length) run.rest();
  }, { go: false });
  const start = () => { if (stage.calm) { shown = done.length; draw(); } else run.go(); };
  const tap = (m) => () => {
    if (done.length === 2) { done = []; shown = 0; }
    done.push(m);
    start();
  };
  const set = (list) => () => { done = [...list]; shown = 0; start(); };
  const box = (m, c = '') => { const t = `\\matrix{${m[0]} & ${m[1]} \\\\ ${m[2]} & ${m[3]}}`; return c ? `\\${c}{${t}}` : t; };
  stage.numbers(() => {
    const [p, q] = done;
    if (!p) return `No move yet: $${box(NONE)}$`;
    if (!q) return `First [a:${p}]: | $\\a{${p}} = ${box(MOVES[p], 'a')}$`;
    return `First [a:${p}], then [b:${q}]: the product $\\b{${q}} \\cdot \\a{${p}}$ | $${box(MOVES[q], 'b')} \\cdot ${box(MOVES[p], 'a')} = ${box(after(2))}$`;
  });
  stage.buttons([['R turn', tap('R')], ['M flip', tap('M')], ['S wide', tap('S')]]);
  stage.buttons([['Swap order', () => { if (done.length === 2) set([done[1], done[0]])(); }], ['Start again', set([])]]);
  const is2 = (m) => done.length === 2 && after(2).join() === m, go = (...list) => () => { set(list)(); stage.update(); };
  return {
    checks: { lockA: () => is2(goals[0]), lockB: () => is2(goals[1]), columns: () => is2('0,-2,1,0') },
    solve: { lockA: go('R', 'M'), lockB: go('M', 'R'), columns: go('R', 'S') },
  };
});
