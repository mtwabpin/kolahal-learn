// A pattern that goes back and tries again: each row is one way in which it cut the letters into groups before it looked for the b that isn't there. One letter more, twice as many rows.
visual('programming-machine-forever', (stage) => {
  const W = 360, H = 322, X0 = 12, CELL = 7.6, GRIP = 15, FULL = 336, MOST = 42, ROW = 58, TOP = 106, HIGH = 208, SHOWN = 255, SPEED = 1e7, NB = ' ';
  const PATTERNS = ['(a+)+b', 'a+b'];
  let n = 4, which = 0;
  /**
   * The ways in the order in which a program that goes back tries them, each as a list of groups. (a+)+ takes as many letters as it can into a group and then
   * tries to begin another. Where nothing is left or no way remains, the b is looked for, it isn't there, and the last group gives a letter back.
   */
  function* tries(left, groups = []) {
    for (let size = left; size >= 1; size--) {
      const now = [...groups, size];
      if (!which) yield* tries(left - size, now);
      yield now;
    }
  }
  const count = () => (which ? n : 2 ** n - 1);
  const first = () => { const list = [], all = tries(n); for (let t = all.next(); !t.done && list.length < SHOWN; t = all.next()) list.push(t.value); return list; };
  const big = (v) => { const s = String(v); return s.length < 5 ? s : s.replace(/\B(?=(\d{3})+$)/g, NB); };
  function long(s) {
    if (s < 1) return 'less than a second';
    for (const [name, size] of [['day', 86400], ['hour', 3600], ['minute', 60], ['second', 1]]) if (s >= size) { const v = Math.round(s / size * (s / size < 10 ? 10 : 1)) / (s / size < 10 ? 10 : 1); return `${say(v)} ${name}${v === 1 ? '' : 's'}`; }
  }
  const svg = stage.svg(W, H, 'A row of letters a, and below it the ways in which a program has cut it into groups, one in each row');
  const g = svg.group();
  function draw() {
    g.clear();
    const list = first(), all = count(), high = Math.min(HIGH / Math.min(all, SHOWN), 18), gap = high > 5 ? 2 : high > 1.5 ? 0.4 : 0, cell = Math.min(FULL / n, 48), side = Math.min(2, cell / 8);
    g.add('text', { x: X0, y: 20 }, 'Tries');
    g.add('text', { x: X0 + 40, y: 21, class: `${which ? 'd' : 'c'} strong` }, big(all));
    g.add('text', { x: X0, y: 40 }, `With 10${NB}000${NB}000 tries in a second: ${long(all / SPEED)}`);
    g.add('rect', { x: X0 - 3, y: ROW - 6, width: n * CELL + 6, height: 24, rx: 6, class: 'e area' });
    g.add('text', { x: X0, y: ROW + 10, textLength: n * CELL - 1, lengthAdjust: 'spacing', style: 'font-family:var(--mono);font-variant-ligatures:none;stroke:none;fill:var(--text);font-size:12px' }, 'a'.repeat(n));
    g.add('path', { d: `M${X0} ${ROW + 18}L${X0} ${TOP - 2}H${round(X0 + n * cell, 1)}L${X0 + n * CELL} ${ROW + 18}Z`, class: 'e area plain', style: 'fill-opacity:.1' }); // the same letters, drawn larger
    const d = ['', ''];
    list.forEach((groups, i) => {
      let x = X0;
      groups.forEach((size, k) => { d[k % 2] += `M${round(x + side / 2, 1)} ${round(TOP + i * high, 2)}h${round(size * cell - side, 1)}v${round(high - gap, 2)}h${round(side - size * cell, 1)}Z`; x += size * cell; });
    });
    g.add('path', { d: d[0], class: 'a solid plain', style: 'stroke:none' });
    g.add('path', { d: d[1], class: 'b solid plain', style: 'stroke:none' });
    g.add('text', { x: X0, y: TOP - 7 }, which ? 'One group, one letter shorter each time' : all > SHOWN ? `The first ${SHOWN} ways to cut it into groups` : 'Every way to cut it into groups');
    g.add('circle', { cx: X0 + n * CELL + GRIP, cy: ROW + 6, r: 14, class: 'e halo' });
    g.add('circle', { cx: X0 + n * CELL + GRIP, cy: ROW + 6, r: 8, class: 'e grip' });
  }
  stage.drawn(draw);
  stage.handle({
    at: () => [X0 + n * CELL + GRIP, ROW + 6], way: 'sideways', to: (x) => { n = limit(Math.round((x - GRIP - X0) / CELL), 2, MOST); },
    axes: [{ label: 'Letters', min: 2, max: MOST, step: 1, get: () => n, set: (v) => { n = Math.round(v); } }],
  });
  stage.numbers(() => `Letters: **${n}** | going back: **${big(count())}** tries | a machine: **${n}** letters read`);
  stage.choice({ label: 'Pattern', options: PATTERNS, get: () => which, set: (i) => { which = i; } });
  const put = (w, v) => () => { [which, n] = [w, v]; stage.update(); };
  return {
    checks: { eight: () => !stage.held && which === 0 && n === 8, day: () => !stage.held && which === 0 && count() / SPEED > 86400, short: () => !stage.held && which === 1 && n >= 40 },
    solve: { eight: put(0, 8), day: put(0, 40), short: put(1, 40) },
  };
});
