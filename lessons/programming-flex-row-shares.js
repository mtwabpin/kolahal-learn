// Filling a row: three boxes keep the width they need, and the room that is left is shared by the numbers in the CSS. The row and the numbers are pulled.
visual('programming-flex-row-shares', (stage) => {
  const W = 360, H = 290, L = 8, Y = 14, TALL = 74, GAP = 10, LEAST = 200, WIDEST = 340, FIRST = 150, ROW = 50, X0 = 232, STEP = 34, GRIP = Y + TALL - 10;
  const MONO = 'font-family:var(--mono);font-variant-ligatures:none;stroke:none;fill:var(--text);font-size:14px;white-space:pre';
  const BOXES = [{ name: '.photo', own: 40, c: 'a' }, { name: '.name', own: 80, c: 'b' }, { name: '.call', own: 60, c: 'd' }];
  let row = 320, grow = [0, 0, 0];

  // ---- The numbers ----
  const left = () => row - BOXES.reduce((n, b) => n + b.own, 0) - 2 * GAP;
  const shares = () => grow.reduce((a, b) => a + b, 0);
  const extra = (i) => (shares() ? left() * grow[i] / shares() : 0);
  const wide = (i) => BOXES[i].own + extra(i);

  const svg = stage.svg(W, H, 'A row with a photo, a name and a button, and under it the CSS number of each');
  const shapes = svg.group();
  const words = 'stroke:none;fill:var(--text);font-weight:600;font-size:14px';
  function draw() {
    shapes.clear();
    // The row itself.
    shapes.add('rect', { x: L - 4, y: Y - 6, width: row + 8, height: TALL + 12, rx: 12, class: 'f bold' });
    let x = L;
    BOXES.forEach(({ own, c }, i) => {
      const w = wide(i), mid = x + w / 2;
      shapes.add('rect', { x, y: Y, width: w, height: TALL, rx: 8, class: `${c} area`, style: 'fill-opacity:.16' });
      // What it needs is drawn full, what it got is drawn light.
      shapes.add('rect', { x, y: Y, width: own, height: TALL, rx: 8, class: `${c} area plain`, style: 'fill-opacity:.4' });
      if (extra(i) > 0) shapes.add('line', { x1: x + own, x2: x + own, y1: Y + 3, y2: Y + TALL - 3, class: `${c} dashed` });
      const at = x + own / 2;
      if (i === 0) {
        shapes.add('path', { d: `M${at - 11} ${Y + 34}l1 -15l7 5h6l7 -5l1 15c0 15 -22 15 -22 0Z`, class: 'a bold' });
        for (const s of [-4, 4]) shapes.add('circle', { cx: at + s, cy: Y + 32, r: 1.6, class: 'a solid plain' });
      } else shapes.add('text', { x: at, y: Y + 37, class: 'middle', style: words }, i === 1 ? 'Miso' : 'Call');
      if (extra(i) >= 26) shapes.add('text', { x: x + own + extra(i) / 2, y: Y + 37, class: 'middle', style: words }, `+${round(extra(i), 0)}`);
      shapes.add('text', { x: mid, y: Y + TALL + 22, class: `${c} middle`, style: 'stroke:none;font-weight:600;font-size:14px' }, round(wide(i), 0));
      x += w + GAP;
    });
    // With no number above 0, the room that is left stays at the end.
    if (!shares() && left() > 0) {
      const from = x - GAP;
      shapes.add('rect', { x: from + 3, y: Y + 3, width: left() - 3, height: TALL - 6, rx: 6, class: 'f dashed' });
      if (left() >= 62) shapes.add('text', { x: from + left() / 2 - 4, y: Y + 37, class: 'middle' }, `${left()} left`);
    }
    const e = L + row + 4;
    shapes.add('circle', { cx: e, cy: GRIP, r: 14, class: 'e halo' });
    shapes.add('circle', { cx: e, cy: GRIP, r: 8, class: 'e grip' });
    // The code, with a number to pull in each line.
    BOXES.forEach(({ name, c }, i) => {
      const y = FIRST + i * ROW;
      shapes.add('rect', { x: 4, y: y - 21, width: W - 8, height: 42, rx: 10, class: `${c} area plain`, style: 'fill-opacity:.14' });
      shapes.add('text', { x: 12, y: y + 5, style: MONO }, `${name.padEnd(7)}{ flex-grow: ${grow[i]} }`);
      shapes.add('line', { x1: X0, x2: X0 + 3 * STEP, y1: y, y2: y, class: 'grid', style: 'stroke-width:3;stroke:var(--line)' });
      for (let n = 0; n < 4; n++) shapes.add('circle', { cx: X0 + n * STEP, cy: y, r: 3, class: 'f solid plain' });
      shapes.add('circle', { cx: X0 + grow[i] * STEP, cy: y, r: 13, class: `${c} grip` });
      shapes.add('text', { x: X0 + grow[i] * STEP, y: y + 5, class: 'middle on', style: 'font-size:14px' }, grow[i]);
    });
  }
  stage.drawn(draw);
  stage.numbers(() => `Row [e:${row} px] | ${left()} px left, ${shares() ? `cut into ${shares()} ${shares() === 1 ? 'share' : `shares of ${exact(left() / shares()) ? '' : '≈ '}${say(left() / shares(), 1)}`}` : 'nobody takes it'}`);
  stage.handle({ at: () => [L + row + 4, GRIP], way: 'sideways', to: (x) => { row = limit(snap(x - L - 4, 10), LEAST, WIDEST); }, axes: [{ label: 'Width of the row in pixels', min: LEAST, max: WIDEST, step: 10, get: () => row, set: (v) => { row = v; } }] });
  BOXES.forEach(({ name }, i) => stage.handle({ at: () => [X0 + grow[i] * STEP, FIRST + i * ROW], way: 'sideways', to: (x) => { grow[i] = limit(Math.round((x - X0) / STEP), 0, 3); }, axes: [{ label: `flex-grow of ${name}`, min: 0, max: 3, step: 1, get: () => grow[i], set: (v) => { grow[i] = v; } }] }));
  const set = (r, ...g) => () => { [row, grow] = [r, g]; stage.update(); };
  return {
    checks: {
      one: () => !stage.held && left() > 0 && grow[1] > 0 && !grow[0] && !grow[2],
      same: () => !stage.held && left() > 0 && grow[0] > 0 && grow[0] === grow[1] && grow[1] === grow[2],
      quarter: () => !stage.held && row === 320 && Math.abs(wide(2) - 90) < 1e-9,
    },
    solve: { one: set(320, 0, 1, 0), same: set(320, 1, 1, 1), quarter: set(320, 1, 2, 1) },
  };
});
