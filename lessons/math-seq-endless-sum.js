// A sum without end: a square that is filled by half of what is empty, and a row of squares whose factor a finger changes.
visual('math-seq-endless-sum', (stage) => {
  const W = 360, H = 268, SIDE = 244, SX = (W - SIDE) / 2, SY = 12, MOST = 10;
  const LEFT = 20, GROUND = 214, UNIT = 80, RIGHT = 352;
  let mode = 0, pieces = 1, factor = 0.4;
  const svg = stage.svg(W, H, 'A square filled piece by piece, or a row of squares that get smaller by the same factor');

  // The square: each piece is half of what was empty, cut upright and level in turn.
  const square = svg.group(), row = svg.group();
  function fill() {
    square.clear();
    let [x, y, w, h] = [SX, SY, SIDE, SIDE];
    for (let k = 1; k <= pieces; k++) {
      const upright = k % 2 === 1, [pw, ph] = upright ? [w / 2, h] : [w, h / 2];
      square.add('rect', { x, y, width: pw, height: ph, class: `${upright ? 'a' : 'b'} area` });
      if (k <= 4) square.add('text', { x: x + pw / 2, y: y + ph / 2 + 5, class: `${upright ? 'a' : 'b'} strong middle` }, `1/${2 ** k}`);
      if (upright) x += pw; else y += ph;
      [w, h] = upright ? [w - pw, h] : [w, h - ph];
    }
    square.add('rect', { x: SX, y: SY, width: SIDE, height: SIDE, style: 'stroke:var(--text)', class: 'bold' });
  }

  // The row: squares with the sides 1, r, r², … side by side. Their corners are on one line, and it meets the ground where the row ends.
  const cut = svg.add('clipPath', { id: 'seq-endless-sum-cut' });
  cut.append(svg.add('rect', { x: 0, y: 0, width: RIGHT, height: H }));
  const X = (v) => LEFT + v * UNIT, Y = (v) => GROUND - v * UNIT, end = () => (factor < 1 ? 1 / (1 - factor) : Infinity);
  function line() {
    row.clear();
    const inside = row.group({ 'clip-path': 'url(#seq-endless-sum-cut)' });
    for (let k = 0, x = 0, s = 1; k < 80 && X(x) < RIGHT && s * UNIT > 0.4; k++, x += s, s *= factor) {
      inside.add('rect', { x: X(x), y: Y(s), width: s * UNIT, height: s * UNIT, class: `${k % 2 ? 'b' : 'a'} area` });
      if (s * UNIT > 34 && exact(s) && X(x + s) < RIGHT) row.add('text', { x: X(x + s / 2), y: Y(s / 2) + 5, class: `${k % 2 ? 'b' : 'a'} strong middle` }, say(s));
    }
    const far = Math.min(end(), 5);
    inside.add('line', { x1: X(0), y1: Y(1), x2: X(far), y2: Y(1 - (1 - factor) * far), style: 'stroke:var(--text)', class: 'dashed bold' });
    row.add('line', { x1: LEFT, x2: RIGHT, y1: GROUND, y2: GROUND, class: 'axis' });
    for (let v = 0; v <= 4; v++) {
      row.add('line', { x1: X(v), x2: X(v), y1: GROUND, y2: GROUND + 5, class: 'axis' });
      if (Math.abs(v - end()) > 0.15) row.add('text', { x: X(v), y: GROUND + 20, class: 'middle' }, v);
    }
    if (X(end()) <= RIGHT - 4) {
      row.add('path', { d: `M${X(end())} ${GROUND + 26}v-24m-5 7l5 -7l5 7`, class: 'c bold' });
      row.add('text', { x: limit(X(end()), 40, W - 40), y: GROUND + 43, class: 'c strong middle' }, `ends at ${about()}`);
    } else row.add('text', { x: W - 8, y: GROUND + 43, class: 'c strong end' }, factor < 1 ? `ends at ${about()}, further right` : 'never ends');
    for (const [r, className] of [[14, 'b halo'], [8, 'b grip']]) row.add('circle', { cx: X(1), cy: Y(factor), r, class: className });
  }
  /** Where the row ends. A rounded number is said to be one. */
  const about = () => `${exact(end()) ? '' : 'about '}${say(end())}`;
  let grip, stepper;
  function draw() {
    svg.show(square, mode === 0);
    svg.show(row, mode === 1);
    grip?.show(mode === 1);
    stepper?.show(mode === 0);
    if (mode === 0) fill(); else line();
  }
  stage.drawn(draw);
  stage.numbers(() => {
    if (mode === 0) return `filled ${2 ** pieces - 1}/${2 ** pieces} | empty 1/${2 ** pieces}`;
    const sum = `1 + ${say(factor)} + ${say(factor ** 2, 4)} + …`;
    return `[b:factor ${say(factor)}] | ${sum} ${factor < 1 ? is(end()) : 'has no limit'}`;
  });
  stage.choice({ label: 'What to fill', options: ['Half of the rest', 'Any factor'], get: () => mode, set: (i) => { mode = i; } });
  stepper = stage.stepper({ label: 'Pieces', color: 'a', min: 1, max: MOST, get: () => pieces, set: (v) => { pieces = v; } });
  stage.tap((x, y) => {
    if (mode !== 0 || x < SX || x > SX + SIDE || y < SY || y > SY + SIDE || pieces >= MOST) return;
    pieces++;
    stage.update();
  });
  const to = (v) => { factor = limit(snap(v, 0.05), 0.2, 1.25); };
  grip = stage.handle({
    at: () => [X(1), Y(factor)], way: 'upright', to: (x, y) => to((GROUND - y) / UNIT),
    axes: [{ label: 'The factor', min: 0.2, max: 1.25, step: 0.05, get: () => factor, set: to }],
  });
  draw();
  const row4 = (r) => () => { mode = 1; factor = r; stage.update(); };
  return {
    checks: { almost: () => mode === 0 && 2 ** pieces > 100, four: () => mode === 1 && Math.abs(end() - 4) < 1e-6, never: () => mode === 1 && factor >= 1 },
    solve: { almost: () => { mode = 0; pieces = 7; stage.update(); }, four: row4(0.75), never: row4(1) },
  };
});
