// A fraction of a fraction: a strip of paper is folded, and the folded strip is folded again. Opened, it shows how many parts there are.
visual('primary-fraction-folded-strip', (stage) => {
  const X0 = 14, L = 308, BASE = 124, DEEP = [24, -34], FLAT = 0.5, OPEN = 176, TALL = 40, MOST = 12; // FLAT: a flap that stands up is drawn lower, so that it fits
  let folds = [], into = 2, turn = 0; // turn: how far the flap has been turned, from 0 to 1
  const parts = () => folds.reduce((a, b) => a * b, 1), long = () => L / parts(), can = () => parts() * into <= MOST;
  /** Where the end of the strip is when the flap is turned that far. In thirds it is folded like a Z. */
  const end = (t) => { const c = Math.cos(t * Math.PI), s = Math.sin(t * Math.PI), part = long() / into; return [X0 + part * (into === 2 ? 1 + c : 2 + c), BASE - part * s * FLAT]; };
  const setFolds = (n) => { turn = 0; while (folds.length > n) folds.pop(); while (folds.length < n && can()) folds.push(into); };

  let handle = null;
  const svg = stage.svg(360, 244, 'A strip of paper that is folded, and under it the same strip opened, with its folds');
  const g = svg.group(), grip = svg.group({ class: 'b' });
  grip.add('circle', { r: 14, class: 'halo' });
  grip.add('circle', { r: 8, class: 'grip' });
  /** A piece of the strip between two points of its front edge. */
  const sheet = (a, b, c) => {
    const d = `M${a[0]} ${a[1]}L${b[0]} ${b[1]}l${DEEP[0]} ${DEEP[1]}L${a[0] + DEEP[0]} ${a[1] + DEEP[1]}Z`;
    g.add('path', { d, style: 'fill:var(--card);stroke:none' });
    g.add('path', { d, class: `${c} area bold` });
  };
  const hold = () => { const [x, y] = end(turn); return [x + DEEP[0] / 2, y + DEEP[1] / 2]; };
  function draw() {
    if (stage.calm && !stage.held && turn) { if (turn > 0.5) folds.push(into); turn = 0; }
    g.clear();
    // The whole strip, as long as it was.
    g.add('path', { d: `M${X0} ${BASE}H${X0 + L}l${DEEP[0]} ${DEEP[1]}H${X0 + DEEP[0]}Z`, class: 'f dashed' });
    const n = parts(), part = long() / into, e = end(turn), y = BASE - (n - 1) * 1.5; // folded paper lies in layers
    for (let k = 0; k < n - 1; k++) g.add('path', { d: `M${X0} ${BASE - k * 1.5}h${long()}l${DEEP[0]} ${DEEP[1]}`, class: 'b' });
    const up = y - BASE;
    if (!turn) sheet([X0, y], [X0 + long(), y], n > 1 ? 'b' : 'a');
    else {
      const hinge = [X0 + part, y], tip = [e[0], e[1] + up];
      sheet([X0, y], hinge, 'b');
      if (into === 2) sheet(hinge, tip, 'a');
      else { const top = [tip[0] - part, tip[1]]; sheet(hinge, top, 'a'); sheet(top, tip, 'a'); }
    }
    // Before it is pulled: the way that its end goes.
    if (!turn && can() && long() > 90) {
      const way = Array.from({ length: 13 }, (_, k) => end(0.14 + k * 0.06)).map(([a, b]) => [a + DEEP[0] / 2, b + DEEP[1] / 2 + up - 4]), [[a, b], [c, d]] = way.slice(-2), size = Math.min(9, long() / 7), u = Math.atan2(d - b, c - a);
      const wing = (w) => `${round(c - size * Math.cos(u + w), 1)} ${round(d - size * Math.sin(u + w), 1)}`;
      g.add('path', { d: `M${way.map((p) => p.map((v) => round(v, 1)).join(' ')).join('L')}`, class: 'f dashed' });
      g.add('path', { d: `M${wing(0.5)}L${round(c, 1)} ${round(d, 1)}L${wing(-0.5)}`, class: 'f' });
    }
    // Opened: all folds are seen.
    g.add('text', { x: X0, y: OPEN - 10 }, 'The same strip, opened');
    g.add('rect', { x: X0, y: OPEN, width: L, height: TALL, class: 'a area plain' });
    if (n > 1) { g.add('rect', { x: X0, y: OPEN, width: long(), height: TALL, style: 'fill:var(--card);stroke:none' }); g.add('rect', { x: X0, y: OPEN, width: long(), height: TALL, class: 'b area plain', style: 'fill-opacity:.5' }); }
    for (let k = 1; k < n; k++) g.add('line', { x1: X0 + k * long(), x2: X0 + k * long(), y1: OPEN, y2: OPEN + TALL, class: 'a bold', style: 'stroke-dasharray:4 5' });
    g.add('rect', { x: X0, y: OPEN, width: L, height: TALL, class: 'a bold' });
    if (n > 1) g.add('rect', { x: X0, y: OPEN, width: long(), height: TALL, class: 'b bold' });
    for (let k = 0; k < n; k++) g.add('text', { x: X0 + (k + 0.5) * long(), y: OPEN + TALL + 18, class: k || n === 1 ? 'middle' : 'b strong middle' }, k + 1);
    svg.show(grip, can());
    const [x, h] = hold();
    grip.root.setAttribute('transform', `translate(${round(x, 1)} ${round(h + up, 1)})`);
    handle?.show(can());
  }
  // A flap that was let go falls to the nearer side.
  const fall = stage.motion((s) => {
    if (!turn) return fall.rest();
    turn += Math.sign(turn - 0.5001) * s * 2.5;
    if (turn >= 1) { turn = 0; folds.push(into); fall.rest(); } else if (turn <= 0) { turn = 0; fall.rest(); }
    stage.update();
  }, { go: false });
  stage.drawn(() => { draw(); if (!stage.held && turn && !stage.calm) fall.go(); });
  const line = stage.numbers(() => {
    const n = parts(), k = folds.at(-1);
    return folds.length < 2 ? (k ? `$\\b{\\frac{1}{${k}}}$ of the strip` : 'The whole strip') : `$\\frac{1}{${k}}$ of $\\frac{1}{${n / k}}$ is $\\b{\\frac{1}{${n}}}$`;
  });
  line.style.cssText += 'font-size:20px;line-height:52px';
  handle = stage.handle({
    at: hold,
    to: (x) => { if (can()) turn = Math.acos(limit((x - DEEP[0] / 2 - X0) / (long() / into) - (into - 1), -1, 1)) / Math.PI; },
    axes: [{ label: 'Folds', min: 0, max: 3, step: 1, get: () => folds.length, set: setFolds, say: () => `folded to 1/${parts()} of the strip` }],
  });
  stage.choice({ label: 'How to fold', options: ['Fold in half', 'Fold in thirds'], get: () => into - 2, set: (i) => { into = i + 2; turn = 0; } });
  stage.buttons([['Open the strip', () => { folds = []; turn = 0; }]]);
  stage.update();
  const is_ = (...list) => () => folds.join() === list.join(), set = (...list) => () => { folds = [...list]; into = list.at(-1); turn = 0; stage.update(); };
  /** The film: the end of the strip is carried over. */
  const fold = async (film) => { const a = hold(), b = end(0.97); await film.move(a, [b[0] + DEEP[0] / 2, a[1]], 1.1); await film.wait(0.3); };
  const both = (...words) => async (film) => { await film.press('Open the strip'); for (const w of words) { await film.press(w); await fold(film); } };
  return {
    checks: { half: is_(2), quarter: is_(2, 2), sixth: is_(3, 2) },
    solve: { half: set(2), quarter: set(2, 2), sixth: set(3, 2) },
    film: { half: fold, quarter: fold, sixth: both('Fold in thirds', 'Fold in half') },
  };
});
