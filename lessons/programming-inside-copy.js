// A database and its copy, as two lines through time. Each save travels down to the copy. The farther the copy is pulled away, the longer it takes, and the failure shows what is missing.
visual('programming-inside-copy', (stage) => {
  const W = 360, H = 278, INK = 'stroke:none;fill:var(--text)', MAIN = 78, END = 490, SAVES = Array.from({ length: 8 }, (_, i) => 30 + 60 * i);
  let far = 80, fail = 480, wait = 0; // ms to the copy, when the main computer fails, and whether "saved" waits for the copy
  const X = (t) => 16 + 0.66 * t, Y = () => MAIN + 18 + far * 0.98;
  const answer = () => (wait ? 2 * far : 0);
  const sent = () => SAVES.filter((t) => t <= fail), there = (t) => t + far <= fail, told = (t) => t + answer() <= fail;
  const lost = () => sent().filter((t) => told(t) && !there(t)).length;
  const svg = stage.svg(W, H, 'Two lines through time, the main computer above and the copy below, with an arrow for each save, and a moment at which the main computer fails');
  const g = svg.group();
  const arrows = SAVES.map(() => [svg.arrow('a'), svg.arrow('d')]), over = svg.group();
  const text = (x, y, words, c = '', style = null) => g.add('text', { x, y, class: c, style }, words);
  const grip = (x, y, c) => { over.add('circle', { cx: x, cy: y, r: 13, class: `${c} halo` }); over.add('circle', { cx: x, cy: y, r: 7, class: `${c} grip` }); };
  stage.drawn(() => {
    g.clear();
    over.clear();
    const y = Y(), x = X(fail);
    text(8, 52, 'Main computer', '', INK);
    text(8, y + 24, 'Copy', '', INK);
    g.add('line', { x1: 8, x2: x, y1: MAIN, y2: MAIN, class: 'a heavy' });
    g.add('line', { x1: x, x2: 352, y1: MAIN, y2: MAIN, class: 'c dashed bold' });
    g.add('line', { x1: 8, x2: 352, y1: y, y2: y, class: 'd heavy' });
    SAVES.forEach((t, i) => {
      const [go, back] = arrows[i], on = t <= fail, part = limit((fail - t) / far, 0, 1), home = limit((fail - t - far) / far, 0, 1);
      // An arrow that the failure cuts off ends where it was.
      if (on) go.to(X(t), MAIN + 5, X(t + far * part), MAIN + 5 + (y - MAIN - 9) * part, 9); else go.show(false);
      for (const e of [go.line, go.head]) e.setAttribute('class', `${there(t) ? 'a' : 'c dashed'}${e === go.head ? ' solid' : ''}`);
      if (wait && on && home > 0) back.to(X(t + far), y - 5, X(t + far + far * home), y - 5 - (y - MAIN - 9) * home, 9); else back.show(false);
      if (!on) return;
      const bad = told(t) && !there(t);
      g.add('circle', { cx: X(t), cy: MAIN, r: 6, class: bad ? 'c dot' : told(t) ? 'd dot' : 'f dot' });
      if (bad) g.add('path', { d: `M${X(t) - 5} ${MAIN - 19}l10 10m0 -10l-10 10`, class: 'c bold' });
    });
    over.add('line', { x1: x, x2: x, y1: 30, y2: y + 6, class: 'c bold' });
    text(x < 200 ? x + 20 : x - 20, 29, 'Main fails', x < 200 ? '' : 'end', INK);
    grip(x, 24, 'c');
    grip(40, y, 'd');
  });
  stage.handle({
    at: () => [X(fail), 24], way: 'sideways', to: (x) => { fail = limit(snap((x - 16) / 0.66, 10), 60, END); },
    axes: [{ label: 'When the main computer fails', min: 60, max: END, step: 10, get: () => fail, set: (v) => { fail = v; }, say: (v) => `after ${v} ms` }],
  });
  stage.handle({
    at: () => [40, Y()], way: 'upright', to: (x, y) => { far = limit(snap((y - MAIN - 18) / 0.98, 10), 20, 150); },
    axes: [{ label: 'Way to the copy', min: 20, max: 150, step: 10, get: () => far, set: (v) => { far = v; }, say: (v) => `${v} ms` }],
  });
  stage.numbers(() => `To the copy: **${far} ms** | "saved" after **${answer()} ms** more | lost: **${lost()}**`);
  stage.choice({ label: 'When it says "saved"', options: ['Don\'t wait', 'Wait for the copy'], get: () => wait, set: (v) => { wait = v; } });
  const go = (f, e, w) => () => { [far, fail, wait] = [f, e, w]; stage.update(); };
  return {
    checks: { three: () => !wait && lost() === 3, none: () => wait === 1, near: () => wait === 1 && answer() === 100 },
    solve: { three: go(150, 400, 0), none: go(150, 400, 1), near: go(50, 400, 1) },
  };
});
