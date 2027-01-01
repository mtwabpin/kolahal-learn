// A machine that is wired by hand: from each circle one arrow goes out for a and one for b. A letter is pulled onto the circle its arrow should lead to, and the machine is tried with every text.
visual('programming-machine-build', (stage) => {
  const W = 360, H = 318, Y = 96, R = 20, UP = 54, MOST = 7, MONO = 'font-family:var(--mono);font-variant-ligatures:none;stroke:none;fill:var(--text);font-weight:600';
  // at: where the circles are. end: the circle in which a text has to stop. is(): which texts should fit. Ten of them are shown.
  const JOBS = [
    { name: 'b at the end', at: [105, 255], end: 1, is: (t) => t.endsWith('b'), shown: [['b', 'ab', 'bb', 'abab', 'bbaab'], ['a', 'ba', 'aba', 'bbba', 'abbaa']] },
    { name: 'even number of b', at: [105, 255], end: 0, is: (t) => [...t].filter((c) => c === 'b').length % 2 === 0, shown: [['a', 'bb', 'abab', 'aabba', 'bbabb'], ['b', 'ab', 'bbb', 'abaa', 'babab']] },
    { name: 'ab at the end', at: [62, 180, 298], end: 2, is: (t) => t.endsWith('ab'), shown: [['ab', 'aab', 'bab', 'abab', 'bbaab'], ['a', 'b', 'abb', 'aba', 'babba']] },
  ];
  const ALL = []; // every text of 1 to 7 letters, the short ones first
  for (let n = 1; n <= MOST; n++) for (let i = 0; i < 2 ** n; i++) ALL.push([...Array(n)].map((_, k) => 'ab'[i >> (n - 1 - k) & 1]).join(''));
  let which = 0, read = 0, pull = null; // pull: { i, c, x, y } while a letter is held
  const ways = JOBS.map(({ at }) => at.map(() => [0, 0])); // for each circle where a and b lead
  const job = () => JOBS[which], run = (text, w = ways[which]) => [...text].reduce((s, c) => w[s]['ab'.indexOf(c)], 0);
  const right = (text) => (run(text) === job().end) === job().is(text), wrong = () => ALL.find((t) => !right(t)), score = () => ALL.filter(right).length;
  const walked = () => wrong() ?? job().shown[0].at(-1); // the text that the slider reads
  const svg = stage.svg(W, H, 'Circles with an arrow for the letter a and one for the letter b each, and ten texts that are tried');
  const g = svg.group(), port = (i, c) => [job().at[i], Y + (c ? UP : -UP)];
  const near = (x, y) => { const d = job().at.map((a) => Math.hypot(a - x, Y - y)), best = d.indexOf(Math.min(...d)); return d[best] < 50 ? best : -1; };
  /** The arrow for letter c of circle i: up to the letter, and from there to the circle it leads to. */
  function arrow(i, c, hot) {
    const { at } = job(), [x, y] = port(i, c), to = ways[which][i][c], s = c ? -1 : 1, cls = hot ? 'e bold' : 'f', far = Math.abs(to - i), dir = Math.sign(to - i);
    const up = (v) => y - s * v, side = (v) => x + dir * v; // up: away from the circles
    let d, tip, from;
    if (!far) {
      tip = [x + 9, Y - s * (R + 2)]; from = [x + 15, up(-16)];
      d = `M${x + 8} ${up(-10)}Q${x + 15} ${up(-18)} ${tip[0]} ${tip[1]}`;
    } else if (far === 1) {
      tip = [at[to] - dir * 18, Y - s * 11];
      d = `M${side(14)} ${y}C${side(50)} ${y} ${tip[0] - dir * 30} ${tip[1] - s * 22} ${tip[0]} ${tip[1]}`; from = [tip[0] - dir * 30, tip[1] - s * 22];
    } else {
      tip = [at[to] - dir * 20, Y - s * 9]; from = [tip[0] - dir * 14, up(20)];
      d = `M${side(10)} ${up(10)}C${side(60)} ${up(38)} ${from[0]} ${up(38)} ${tip[0]} ${tip[1]}`;
    }
    const l = Math.hypot(tip[0] - from[0], tip[1] - from[1]), ux = (tip[0] - from[0]) / l, uy = (tip[1] - from[1]) / l, p = (a, b) => `${round(tip[0] - ux * a - uy * b, 1)} ${round(tip[1] - uy * a + ux * b, 1)}`;
    g.add('path', { d: `M${x} ${Y - s * R}V${up(-14)}`, class: cls });
    g.add('path', { d, class: cls });
    g.add('path', { d: `M${p(-1, 0)}L${p(9, 4.5)}L${p(9, -4.5)}Z`, class: `${cls} solid` });
  }
  function draw() {
    if (pull && !stage.held) { const to = near(pull.x, pull.y); if (to >= 0) ways[which][pull.i][pull.c] = to; pull = null; read = 0; }
    g.clear();
    const { at, end, shown } = job(), text = walked(), now = run(text.slice(0, read)), before = read ? run(text.slice(0, read - 1)) : -1, last = read ? 'ab'.indexOf(text[read - 1]) : -1;
    at.forEach((_, i) => [0, 1].forEach((c) => { if (!pull || pull.i !== i || pull.c !== c) arrow(i, c, i === before && c === last); }));
    if (pull) g.add('path', { d: `M${at[pull.i]} ${Y}L${pull.x} ${pull.y}`, class: 'e bold dashed' });
    const aim = pull ? near(pull.x, pull.y) : -1;
    at.forEach((x, i) => {
      if (i === aim) g.add('circle', { cx: x, cy: Y, r: R + 7, class: 'e area' });
      g.add('circle', { cx: x, cy: Y, r: R, class: i === end ? 'd bold' : 'f bold', style: 'fill:var(--card)' });
      if (i === end) g.add('circle', { cx: x, cy: Y, r: R - 5, class: 'd' });
      if (i === now) g.add('circle', { cx: x, cy: Y, r: 8, class: `${i === end ? 'd' : 'e'} solid` });
    });
    g.add('path', { d: `M${at[0] - R - 24} ${Y}h16m-6 -5l6 5l-6 5`, class: 'f bold' });
    if (end) g.add('text', { x: at[end] + R + 8, y: Y + 5, class: 'd' }, 'end');
    else g.add('text', { x: at[0] - R - 8, y: Y + 26, class: 'd end' }, 'start and end');
    at.forEach((_, i) => [0, 1].forEach((c) => {
      const held = pull && pull.i === i && pull.c === c, [x, y] = held ? [pull.x, pull.y] : port(i, c);
      g.add('circle', { cx: x, cy: y, r: 14, style: 'fill:var(--card)' });
      g.add('circle', { cx: x, cy: y, r: 14, class: `${c ? 'b' : 'a'} area bold` });
      g.add('text', { x, y: y + 5, class: 'middle', style: `${MONO};font-size:16px` }, 'ab'[c]);
    }));
    ['Should fit', 'Shouldn\'t fit'].forEach((words, row) => {
      const y = 214 + row * 56;
      g.add('text', { x: 6, y }, words);
      shown[row].forEach((t, i) => {
        const x = 5 + i * 71, good = right(t);
        g.add('rect', { x, y: y + 8, width: 66, height: 28, rx: 7, class: good ? 'd area' : 'c area' });
        g.add('text', { x: x + 7, y: y + 27, style: `${MONO};font-size:13px` }, t);
        g.add('path', { d: good ? `M${x + 51} ${y + 22}l3 4l6 -8` : `M${x + 52} ${y + 18}l8 8m0 -8l-8 8`, class: good ? 'd bold' : 'c bold' });
      });
    });
  }
  stage.drawn(draw);
  const grips = [0, 1, 2].flatMap((i) => [0, 1].map((c) => stage.handle({
    at: () => (pull && pull.i === i && pull.c === c ? [pull.x, pull.y] : i < job().at.length ? port(i, c) : [0, 0]),
    to: (x, y) => { pull = { i, c, x: limit(x, 14, W - 14), y: limit(y, 14, 190) }; },
    axes: [{ label: `Circle ${i + 1}, letter ${'ab'[c]}: leads to circle`, min: 1, max: 3, step: 1, get: () => (ways[which][i]?.[c] ?? 0) + 1, set: (v) => { if (i < job().at.length) ways[which][i][c] = Math.min(Math.round(v), job().at.length) - 1; read = 0; } }],
  })));
  const show = () => grips.forEach((h, k) => h.show(k < job().at.length * 2));
  stage.again.push(show);
  show();
  stage.numbers(() => { const w = wrong(); return `**${score()}** of ${ALL.length} texts right${w ? ` | shortest mistake: **${w}**` : ' | [d:no mistake]'}`; });
  stage.slider({ label: 'Read a text', min: 0, max: 5, get: () => Math.min(read, walked().length), set: (v) => { read = Math.min(v, walked().length); }, say: (v) => `${walked().slice(0, v)}|${walked().slice(v)}` });
  stage.choice({ label: 'Which texts should fit', options: JOBS.map((j) => j.name), get: () => which, set: (i) => { which = i; read = 0; } });
  const GOAL = [[[0, 1], [0, 1]], [[0, 1], [1, 0]], [[1, 0], [1, 2], [1, 0]]], NAMES = ['last', 'even', 'two'];
  const solve = (w) => () => { which = w; read = 0; ways[w] = GOAL[w].map((r) => [...r]); stage.update(); };
  const film = (w) => async (f) => {
    if (which !== w) await f.press(JOBS[w].name, 0.3);
    for (let i = 0; i < GOAL[w].length; i++) for (const c of [0, 1]) if (ways[w][i][c] !== GOAL[w][i][c]) await f.move(port(i, c), [job().at[GOAL[w][i][c]], Y], 0.9);
    await f.wait(0.5);
  };
  return {
    checks: Object.fromEntries(NAMES.map((n, w) => [n, () => which === w && !stage.held && !wrong()])),
    solve: Object.fromEntries(NAMES.map((n, w) => [n, solve(w)])),
    film: Object.fromEntries(NAMES.map((n, w) => [n, film(w)])),
  };
});
