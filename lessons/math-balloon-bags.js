// Positive and negative numbers as balloons and sandbags: each balloon lifts the basket by 1, each bag lowers it by 1.
visual('math-balloon-bags', (stage) => {
  const X = 216, ZERO = 168, STEP = 15, MOST = 7, SCALE = 58, ARROW = 104;
  const has = { balloons: 3, bags: 2 };
  // What was done last: steps of the same kind in a row count as one.
  let last = { kind: 'bags', by: 1, from: 2 };
  const height = () => has.balloons - has.bags;
  function change(kind, to) {
    const by = to - has[kind];
    if (!by) return;
    if (last.kind !== kind || last.by * by < 0) last = { kind, by: 0, from: height() };
    last.by += by;
    has[kind] = to;
  }
  /** The last thing done as a sum: "1 − (−3) = 4". */
  const sum = () => {
    const n = Math.abs(last.by), bag = last.kind === 'bags';
    return `${say(last.from)} ${last.by > 0 ? '+' : '−'} ${bag ? `[b:(−${n})]` : `[a:${n}]`} = **${say(height())}**`;
  };

  const svg = stage.svg(360, 306, 'A basket with balloons over it and sandbags under it, beside a scale from minus 7 to 7');
  const Y = (v) => ZERO - v * STEP;
  svg.add('line', { x1: SCALE, x2: SCALE, y1: Y(MOST), y2: Y(-MOST), class: 'axis' });
  svg.add('line', { x1: SCALE, x2: 344, y1: Y(0), y2: Y(0), class: 'axis' });
  for (let v = -MOST; v <= MOST; v++) {
    svg.add('line', { x1: SCALE - 5, x2: SCALE + 5, y1: Y(v), y2: Y(v), class: 'axis' });
    if (v % 2 === 0) svg.add('text', { x: SCALE - 12, y: Y(v) + 5, class: `end ${v ? '' : 'strong'}` }, say(v));
  }
  const arrow = svg.arrow('e bold'), from = svg.add('circle', { cx: ARROW, r: 4, class: 'e dot' });
  const level = svg.add('line', { x1: SCALE + 8, class: 'f dashed' });
  const all = svg.group();
  let shown = height();
  function draw() {
    if (stage.calm) shown = height();
    const y = Y(shown), { balloons, bags } = has;
    svg.set(level, { x2: X - 24, y1: y, y2: y });
    arrow.to(ARROW, Y(last.from), ARROW, Y(height()));
    svg.set(from, { cy: Y(last.from) });
    all.clear();
    const at = (i, n) => X + (i - (n - 1) / 2) * 26;
    for (let i = 0; i < balloons; i++) {
      const x = at(i, balloons), up = y - 50 + Math.abs(i - (balloons - 1) / 2) * 3;
      all.add('path', { d: `M${x} ${up + 14}L${X + limit((x - X) * 0.4, -16, 16)} ${y - 9}`, class: 'f' });
      all.add('ellipse', { cx: x, cy: up, rx: 12, ry: 14, class: 'a dot' });
      all.add('path', { d: `M${x - 4} ${up}h8M${x} ${up - 4}v8`, style: 'stroke:var(--card);stroke-width:2' });
    }
    all.add('path', { d: `M${X - 21} ${y - 9}H${X + 21}L${X + 16} ${y + 9}H${X - 16}Z`, style: 'fill:var(--card)', class: 'bold' });
    all.add('path', { d: `M${X - 19} ${y - 1}H${X + 19}` });
    for (let i = 0; i < bags; i++) {
      const x = at(i, bags), down = y + 27;
      all.add('path', { d: `M${X + limit((x - X) * 0.4, -14, 14)} ${y + 9}L${x} ${down - 8}`, class: 'f' });
      all.add('rect', { x: x - 11, y: down - 8, width: 22, height: 20, rx: 5, class: 'b dot' });
      all.add('path', { d: `M${x - 4} ${down + 2}h8`, style: 'stroke:var(--card);stroke-width:2' });
    }
  }
  const rise = stage.motion((s) => {
    const way = height() - shown;
    shown = Math.abs(way) < 0.02 ? height() : shown + way * Math.min(1, s * 7);
    draw();
    if (shown === height()) rise.rest();
  }, { go: false });
  stage.drawn(draw);
  stage.numbers(sum);
  const put = (kind) => (v) => { change(kind, v); if (!stage.calm) rise.go(); };
  stage.stepper({ label: 'Balloons, +1 each', color: 'a', max: MOST, get: () => has.balloons, set: put('balloons') });
  stage.stepper({ label: 'Sandbags, −1 each', color: 'b', max: MOST, get: () => has.bags, set: put('bags') });
  const set = (...steps) => () => { for (const [kind, v] of steps) put(kind)(v); stage.update(); };
  return {
    checks: {
      below: () => height() === -3,
      lighter: () => last.kind === 'bags' && last.by <= -4,
      cancel: () => height() === 0 && has.balloons >= 5,
    },
    solve: { below: set(['balloons', 3], ['bags', 6]), lighter: set(['bags', 6], ['bags', 2]), cancel: set(['balloons', 5], ['bags', 5]) },
  };
});
