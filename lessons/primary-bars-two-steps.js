// Two steps: boxes of pencils make the whole of a second bar, which is cut into what is used and what is left. Pull the boxes and both
// bars change, pull the cut and only the second does: so the boxes have to be worked out first.
visual('primary-bars-two-steps', (stage) => {
  const X = 26, EACH = 6, MOST = 6, U = 8.2, ONE = 34, TWO = 156, HIGH = 48, INK = 'stroke:none;fill:var(--text)';
  let boxes = 4, used = 9;
  const all = () => boxes * EACH, left = () => all() - used, end = () => X + all() * U, cut = () => X + used * U;

  const svg = stage.svg(360, 244, 'A row of boxes with pencils, and under it a bar of the same length, cut in two');
  const shapes = svg.group(), grips = svg.group();
  function draw() {
    shapes.clear();
    grips.clear();
    shapes.add('text', { x: X, y: 20, class: 'a strong' }, `First: ${boxes} ${boxes === 1 ? 'box' : 'boxes'} of ${EACH}`);
    for (let b = 0; b < boxes; b++) {
      const x = X + b * EACH * U;
      for (let p = 0; p < EACH; p++) {
        const px = x + (p + 0.5) * U;
        shapes.add('path', { d: `M${px - 2.4} ${ONE + HIGH - 6}V${ONE + 14}l2.4 -7l2.4 7V${ONE + HIGH - 6}Z`, class: 'a solid plain' });
      }
      shapes.add('path', { d: `M${x + 1.5} ${ONE + 18}v${HIGH - 20}h${EACH * U - 3}v${20 - HIGH}`, class: 'a bold area' });
    }
    // The answer of the first bar is the whole of the second.
    for (const x of [X, end()]) shapes.add('line', { x1: x, x2: x, y1: ONE + HIGH + 4, y2: TWO - 4, class: 'f dashed bold' });
    const mid = (X + end()) / 2, y = (ONE + HIGH + TWO) / 2;
    shapes.add('path', { d: `M${X + 3} ${y}H${end() - 3}`, class: 'f' });
    shapes.add('text', { x: mid, y: y + 8, class: 'strong middle', style: 'fill:var(--text);font-size:22px;stroke-width:12px' }, all());
    for (const [from, n, color, name] of [[X, used, 'c', 'used'], [cut(), left(), 'd', 'left']]) {
      if (!n) continue;
      shapes.add('rect', { x: from + 1, y: TWO, width: n * U - 2, height: HIGH, rx: 6, class: `${color} area bold` });
      if (n < 3) continue;
      shapes.add('text', { x: from + n * U / 2, y: TWO + 20, class: 'middle', style: `${INK};font-size:16px;font-weight:700` }, n);
      if (n > 4) shapes.add('text', { x: from + n * U / 2, y: TWO + 38, class: 'middle', style: INK }, name);
    }
    shapes.add('text', { x: X, y: TWO + HIGH + 32, class: 'strong' }, 'Then: take away the used ones');
    for (const [x, cy, color] of [[end(), ONE + HIGH / 2, 'a'], [cut(), TWO + HIGH - 2, 'c']]) {
      grips.add('circle', { cx: x, cy, r: 14, class: `${color} halo` });
      grips.add('circle', { cx: x, cy, r: 8, class: `${color} grip` });
    }
  }
  stage.drawn(draw);
  const pack = (n) => { boxes = limit(Math.round(n), 1, MOST); used = Math.min(used, all()); }, use = (n) => { used = limit(Math.round(n), 0, all()); };
  stage.handle({ at: () => [end(), ONE + HIGH / 2], to: (x) => pack((x - X) / U / EACH), way: 'sideways', axes: [{ label: 'Boxes', min: 1, max: MOST, step: 1, get: () => boxes, set: pack }] });
  stage.handle({ at: () => [cut(), TWO + HIGH - 2], to: (x) => use((x - X) / U), way: 'sideways', axes: [{ label: 'Pencils used', min: 0, max: MOST * EACH, step: 1, get: () => used, set: use }] });
  stage.numbers(() => `$\\a{${boxes}} \\times 6 = ${all()}$ | $${all()} - \\c{${used}} = \\d{${left()}}$`);
  const set = (...to) => () => { [boxes, used] = to; stage.update(); };
  return {
    checks: { box: () => boxes === 5 && !stage.held, used: () => boxes === 5 && used === 12 && !stage.held, back: () => used === 11 && left() === 25 && !stage.held },
    solve: { box: () => { boxes = 5; stage.update(); }, used: set(5, 12), back: set(6, 11) },
  };
});
