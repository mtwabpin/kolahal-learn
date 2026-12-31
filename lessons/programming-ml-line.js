// One neuron: a line between two kinds of mail. A tap on one that is on the wrong side turns the line a little towards it, by the rule of the perceptron.
visual('programming-ml-line', (stage) => {
  const W = 360, H = 300, X = (x) => 184 + x * 164, Y = (y) => 136 - y * 126, STEP = 0.35;
  // x: links, y: capital letters, both from −1 (few) to 1 (many). The third is 1 for spam and −1 for wanted mail.
  const CLOUDS = [[-0.8, -0.2, -1], [-0.55, 0.35, -1], [-0.45, -0.65, -1], [-0.2, -0.15, -1], [-0.85, -0.75, -1], [0.05, -0.75, -1], [-0.9, 0.55, -1], [0.3, 0.05, 1], [0.15, 0.6, 1], [0.6, 0.4, 1], [0.8, -0.2, 1], [0.5, 0.85, 1], [0.9, 0.75, 1], [-0.15, 0.88, 1]];
  const CORNERS = [[-0.8, -0.75, -1], [-0.5, -0.5, -1], [-0.85, -0.4, -1], [0.8, 0.75, -1], [0.5, 0.5, -1], [0.45, 0.85, -1], [-0.8, 0.75, 1], [-0.5, 0.5, 1], [-0.45, 0.85, 1], [0.8, -0.75, 1], [0.5, -0.5, 1], [0.85, -0.4, 1]];
  let set = 0, w, count, turn, said; // w: the two weights and the bias. count: corrections. turn: where the search for the next wrong one goes on
  const start = () => { [w, count, turn, said] = [[-0.55, 0.75, 0.3], 0, 0, '']; };
  start();
  const mails = () => (set ? CORNERS : CLOUDS), sum = ([x, y]) => w[0] * x + w[1] * y + w[2];
  const wrong = (m) => sum(m) * m[2] <= 0, errors = () => mails().filter(wrong).length;
  /** The rule: add the mail to the weights if it is spam, take it away if it isn't. */
  function correct(m) { w = [w[0] + STEP * m[2] * m[0], w[1] + STEP * m[2] * m[1], w[2] + STEP * m[2] * 0.6]; count++; said = ''; }
  function next(times) {
    for (let k = 0; k < times && errors(); k++) {
      while (!wrong(mails()[turn % mails().length])) turn++;
      correct(mails()[turn++ % mails().length]);
    }
  }
  const svg = stage.svg(W, H, 'Mails as points: more links to the right, more capital letters further up. A line cuts the plane in two');
  const BOX = [[-1.02, -1.02], [1.02, -1.02], [1.02, 1.02], [-1.02, 1.02]], side = svg.add('path', { class: 'c area plain', style: 'fill-opacity:.16' });
  svg.add('path', { d: `M${X(-1.02)} ${Y(1.02)}V${Y(-1.02)}H${X(1.02)}`, class: 'axis' });
  const line = svg.add('path', { class: 'e heavy' }), spots = svg.group();
  svg.add('text', { x: X(1.02), y: Y(-1.02) + 17, class: 'end' }, 'more links →');
  svg.add('text', { x: 10, y: Y(1.02) + 2, class: 'end', transform: `rotate(-90 10 ${Y(1.02) + 2})` }, 'more capitals →');
  svg.add('circle', { cx: 24, cy: H - 9, r: 6, class: 'a dot' });
  svg.add('text', { x: 36, y: H - 4, class: 'a' }, 'wanted');
  svg.add('rect', { x: 92, y: H - 15, width: 12, height: 12, class: 'c dot' });
  svg.add('text', { x: 110, y: H - 4, class: 'c' }, 'spam');
  stage.drawn(() => {
    // The side that the neuron calls spam: the corners on it, and where the line cuts the edges.
    const part = [], cuts = [];
    BOX.forEach((p, i) => {
      const q = BOX[(i + 1) % 4], a = sum(p), b = sum(q);
      if (a > 0) part.push(p);
      if (a > 0 !== b > 0) { const t = a / (a - b), c = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; part.push(c); cuts.push(c); }
    });
    const path = (list) => list.map(([x, y], i) => `${i ? 'L' : 'M'}${round(X(x))} ${round(Y(y))}`).join('');
    svg.set(side, { d: part.length ? `${path(part)}Z` : '' });
    svg.set(line, { d: path(cuts) });
    spots.clear();
    for (const m of mails()) {
      const [x, y] = [X(m[0]), Y(m[1])], bad = wrong(m);
      if (bad) spots.add('circle', { cx: x, cy: y, r: 13, class: 'b bold' });
      if (m[2] > 0) spots.add('rect', { x: x - 7, y: y - 7, width: 14, height: 14, class: 'c dot' });
      else spots.add('circle', { cx: x, cy: y, r: 7.5, class: 'a dot' });
    }
  });
  stage.tap((x, y) => {
    const m = [...mails()].sort((p, q) => Math.hypot(X(p[0]) - x, Y(p[1]) - y) - Math.hypot(X(q[0]) - x, Y(q[1]) - y))[0];
    if (Math.hypot(X(m[0]) - x, Y(m[1]) - y) > 26) return;
    if (wrong(m)) correct(m); else said = 'That one is on its right side already';
    stage.update();
  });
  stage.numbers(() => said || `${errors() ? `[b:${errors()} wrong]` : '[d:none wrong]'} of ${mails().length} | ${count} ${count === 1 ? 'correction' : 'corrections'}`);
  stage.buttons([['Correct', () => next(1)], ['10 ×', () => next(10)], ['Restart', start]]);
  stage.choice({ label: 'Which mails', options: ['Two groups', 'Four corners'], get: () => set, set: (i) => { if (i !== set) { set = i; start(); } } });
  const first = () => mails().find(wrong), go = (s, act) => () => { if (set !== s) { set = s; start(); } act(); stage.update(); };
  return {
    checks: { once: () => count > 0 && !set, all: () => !set && errors() === 0, corners: () => set === 1 && count >= 20 && errors() > 0 },
    solve: { once: go(0, () => correct(first())), all: go(0, () => next(500)), corners: go(1, () => next(20)) },
    film: {
      once: async (film) => { const m = first(); await film.tap(X(m[0]), Y(m[1])); },
      all: async (film) => { await film.press('Correct', 0.5); await film.press('Correct', 0.5); await film.press('10 ×', 0.5); if (errors()) await film.press('10 ×', 0.5); },
      corners: async (film) => { await film.press('Four corners', 0.5); await film.press('10 ×', 0.6); await film.press('10 ×', 0.6); },
    },
  };
});
