// An empty box in a sum: a hanging scale with towers as heavy as they are tall. The tower of the box is pulled until both sides weigh the same.
visual('primary-patterns-empty-box', (stage) => {
  // Each: the sum with n in its box, both sides as towers [height, kind] (a kind is a letter for its color, 'box' for the empty box), and how far the box goes.
  const SUMS = [
    { name: 'Plus', say: (n, s) => `8 + 4 ${s} \\e{${n}} + 5`, sides: (n) => [[[8, 'b'], [4, 'a']], [[n, 'box'], [5, 'a']]], least: 0 },
    { name: 'Times', say: (n, s) => `3 \\times \\e{${n}} ${s} 12`, sides: (n) => [[[n, 'box'], [n, 'box'], [n, 'box']], [[12, 'b']]], least: 0 },
    { name: 'Minus', say: (n, s) => `\\e{${n}} - 4 ${s} 9`, sides: (n) => [[[n, 'box', 4]], [[9, 'b']]], least: 4 },
  ];
  const FIRST = [12, 1, 5], U = 9, PIVOT = [180, 22], ARM = 92, FLOOR = 226, WIDE = 40, MOST = 14, INK = 'stroke:none;fill:var(--text)';
  let which = 0, n = FIRST[0], angle = 0, grab = null;
  const sides = () => SUMS[which].sides(n), weigh = (side) => side.reduce((sum, [h, , off = 0]) => sum + h - off, 0);
  const more = () => weigh(sides()[1]) - weigh(sides()[0]), target = () => limit(more() * 2, -9, 9);
  /** The middle of each tower on a side, and the height of its pan. */
  const pan = (s) => { const a = angle * TAU / 360, d = s ? 1 : -1; return [PIVOT[0] + d * ARM * Math.cos(a), FLOOR - 14 + d * ARM * Math.sin(a), PIVOT[1] + 14 + d * ARM * Math.sin(a)]; };
  const spots = (s) => { const all = sides()[s]; return all.map((_, i) => pan(s)[0] + (i - (all.length - 1) / 2) * (WIDE + 6)); };
  /** Where the box is pulled: the first one there is. */
  const held = () => { const s = which ? 0 : 1; return [spots(s)[0], pan(s)[1] - n * U]; };

  const svg = stage.svg(360, 250, 'A hanging scale with towers of blocks on both sides');
  const shapes = svg.group();
  function draw() {
    if (angle !== target()) {
      if (stage.calm) angle = target();
      else if (!swing.on) swing.go();
    }
    if (!stage.held) grab = { y: held()[1], n };
    shapes.clear();
    const level = more() === 0;
    shapes.add('path', { d: `M${PIVOT[0]} 4V${PIVOT[1] + 14}`, class: 'f heavy' });
    shapes.add('path', { d: `M${pan(0)[0]} ${pan(0)[2]}L${pan(1)[0]} ${pan(1)[2]}`, class: `${level ? 'd' : 'f'} heavy` });
    shapes.add('circle', { cx: PIVOT[0], cy: PIVOT[1] + 14, r: 6, class: `${level ? 'd' : 'f'} dot` });
    [0, 1].forEach((s) => {
      const [x, y, hook] = pan(s);
      shapes.add('path', { d: `M${x} ${hook}v14M${x - 74} ${y}V${hook + 14}H${x + 74}V${y}`, class: 'f' });
      shapes.add('path', { d: `M${x - 76} ${y + 2}h152`, class: 'f heavy' });
      sides()[s].forEach(([h, kind, off = 0], i) => {
        const cx = spots(s)[i], box = kind === 'box', color = box ? 'e' : kind, left = h - off;
        if (off) { // taken away: seen, and without weight
          shapes.add('rect', { x: cx - WIDE / 2, y: y - h * U, width: WIDE, height: off * U - 1, rx: 5, class: 'c dashed bold' });
          shapes.add('text', { x: cx + WIDE / 2 + 8, y: y - (h - off / 2) * U + 5, class: 'c strong' }, `− ${off}`);
        }
        if (left > 0) shapes.add('rect', { x: cx - WIDE / 2, y: y - left * U, width: WIDE, height: left * U - 1, rx: 5, class: `${color} area bold` });
        if (off) { // how much is in the box, with what is taken away
          const edge = cx - WIDE / 2 - 7;
          shapes.add('path', { d: `M${edge + 3} ${y - h * U + 1}h-5V${y - 2}h5`, class: 'e' });
          shapes.add('text', { x: edge - 8, y: y - h * U / 2 + 6, class: 'e strong end', style: 'font-size:17px' }, h);
        } else if (h > 1) shapes.add('text', { x: cx, y: y - 6, class: 'middle', style: `${INK};font-size:17px;font-weight:700` }, h);
      });
    });
    const [x, y] = held();
    shapes.add('circle', { cx: x, cy: y, r: 14, class: 'e halo' });
    shapes.add('circle', { cx: x, cy: y, r: 8, class: 'e grip' });
  }
  const swing = stage.motion((s) => {
    angle += (target() - angle) * Math.min(1, s * 7);
    if (Math.abs(target() - angle) < 0.05) { angle = target(); swing.rest(); }
    draw();
    stage.again.forEach((again) => again()); // the place for the finger hangs on the scale too
  }, { go: false, held: false });
  stage.drawn(draw);
  const fill = (v) => { n = limit(Math.round(v), SUMS[which].least, MOST); };
  // By how far the finger went, since the scale tips under it.
  stage.handle({ at: held, to: (_, y) => fill(grab.n + (grab.y - y) / U), way: 'upright', axes: [{ label: 'The number in the box', min: 0, max: MOST, step: 1, get: () => n, set: fill }] });
  stage.numbers(() => {
    const [l, r] = sides().map(weigh);
    return `$${SUMS[which].say(n, more() === 0 ? '=' : more() > 0 ? '<' : '>')}$ | ${more() === 0 ? `both sides ${l}` : `${l} and ${r}`}`;
  });
  stage.choice({ label: 'Sum', options: SUMS.map((s) => s.name), get: () => which, set: (i) => { if (i !== which) { which = i; n = FIRST[i]; } } });
  const set = (i, v) => () => { [which, n] = [i, v]; stage.update(); }, is_ = (i) => () => which === i && more() === 0 && !stage.held;
  return {
    checks: { plus: is_(0), times: is_(1), minus: is_(2) },
    solve: { plus: set(0, 7), times: set(1, 4), minus: set(2, 13) },
  };
});
