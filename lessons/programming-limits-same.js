// One hard puzzle dressed as another: every rule about four switches becomes a triangle, a corner for each of its words. Lines join words that
// contradict each other. One corner in each triangle without a line between two of them is a setting that keeps all rules.
visual('programming-limits-same', (stage) => {
  const W = 360, H = 318, R = 24, TOP = 46, LETTERS = 'ABCD';
  const AT = [[[34, 66], [116, 32], [116, 100]], [[326, 66], [244, 32], [244, 100]], [[34, 204], [116, 170], [116, 238]], [[326, 204], [244, 170], [244, 238]]].map((t) => t.map(([x, y]) => [x, y + TOP]));
  // Each word is a switch and whether it has to be on.
  const RULES = [[[3, 1], [1, 1], [2, 1]], [[0, 1], [1, 0], [2, 0]], [[1, 0], [2, 0], [3, 0]], [[0, 0], [2, 1], [3, 1]]];
  const against = ([a, x], [b, y]) => a === b && x !== y;
  const LINES = [];
  RULES.forEach((one, i) => RULES.forEach((two, j) => { if (i < j) one.forEach((p, a) => two.forEach((q, b) => { if (against(p, q)) LINES.push([i, a, j, b]); })); }));
  let picks = [null, null, null, null], first = null; // first: the switches of the first full pick
  const words = () => picks.map((a, i) => (a === null ? null : RULES[i][a])), chosen = () => words().filter(Boolean);
  const clash = ([i, a, j, b]) => picks[i] === a && picks[j] === b;
  const good = () => !picks.includes(null) && !LINES.some(clash);
  /** What a pick says about each switch: on, off, both (they contradict) or nothing. */
  const switches = () => [...LETTERS].map((_, v) => { const s = new Set(chosen().filter(([w]) => w === v).map(([, x]) => x)); return s.size === 2 ? 'both' : s.size ? (s.has(1) ? 'on' : 'off') : 'free'; });

  const svg = stage.svg(W, H, 'Four triangles of three words each, with lines between words that contradict each other, and four switches'), shapes = svg.group();
  const INK = 'stroke:none;fill:var(--text);font-weight:600';
  stage.drawn(() => {
    shapes.clear();
    switches().forEach((s, v) => {
      const x = 4 + v * 89, kind = { on: 'b area bold', off: 'a area bold', both: 'c area bold', free: 'f dashed' }[s];
      shapes.add('rect', { x, y: 2, width: 84, height: 30, rx: 10, class: kind });
      shapes.add('text', { x: x + 42, y: 22, class: 'middle', style: INK }, `${LETTERS[v]}: ${{ on: 'on', off: 'off', both: 'on, off', free: '?' }[s]}`);
    });
    AT.forEach((t) => shapes.add('path', { d: `M${t.map((p) => p.join(' ')).join('L')}Z`, class: 'f area', style: 'fill-opacity:.14;stroke-width:3;stroke-opacity:.5' }));
    for (const line of [...LINES].sort((p, q) => clash(p) - clash(q))) {
      const [i, a, j, b] = line, [[x1, y1], [x2, y2]] = [AT[i][a], AT[j][b]], on = clash(line);
      shapes.add('line', { x1, y1, x2, y2, class: on ? 'c heavy' : 'c', style: on ? null : 'stroke-opacity:.55' });
    }
    AT.forEach((t, i) => t.forEach(([cx, cy], a) => {
      const [v, want] = RULES[i][a], on = picks[i] === a, hit = on && LINES.some((l) => clash(l) && ((l[0] === i && l[1] === a) || (l[2] === i && l[3] === a)));
      shapes.add('circle', { cx, cy, r: R, style: 'fill:var(--card);stroke:none' });
      shapes.add('circle', { cx, cy, r: R, class: on ? (hit ? 'c area heavy' : 'd area heavy') : 'f' });
      shapes.add('text', { x: cx, y: cy + 5, class: 'middle', style: INK }, `${LETTERS[v]} ${want ? 'on' : 'off'}`);
    }));
  });
  const WHERE = ['top left', 'top right', 'bottom left', 'bottom right'], label = (i, a) => `${LETTERS[RULES[i][a][0]]} ${RULES[i][a][1] ? 'on' : 'off'}, ${WHERE[i]}`;
  const take = (i, a) => { picks[i] = picks[i] === a ? null : a; };
  const zones = [];
  AT.forEach((t, i) => t.forEach(([x, y], a) => {
    const b = Object.assign(make('button'), { type: 'button' }), half = 30;
    b.style.cssText = `position:absolute;padding:0;margin:0;min-height:0;border:0;background:none;border-radius:50%;left:${(x - half) / W * 100}%;top:${(y - half) / H * 100}%;width:${2 * half / W * 100}%;height:${2 * half / H * 100}%`;
    b.setAttribute('aria-label', label(i, a));
    press(b, () => { take(i, a); stage.update(); });
    stage.box.append(b);
    zones.push([b, i, a]);
  }));
  const look = () => { for (const [b, i, a] of zones) b.setAttribute('aria-pressed', picks[i] === a); if (good()) first ??= switches().join(); };
  stage.again.push(look);
  look();
  stage.numbers(() => `picked in [d:${chosen().length} of 4] triangles | ${LINES.some(clash) ? '[c:two picks are joined by a line]' : good() ? '[d:all four rules are kept]' : 'no line between picks'}`);
  stage.buttons([['Start again', () => { picks = [null, null, null, null]; }]]);
  const free = () => switches().filter((s) => s === 'free').length;
  const GOAL = { all: [0, 0, 0, 2], other: [1, 2, 1, 0], free: [2, 1, 0, 1] };
  const set = (name) => () => { picks = [...GOAL[name]]; stage.update(); };
  const film = (name) => async (film) => { for (const [i, a] of GOAL[name].entries()) if (picks[i] !== a) await film.press(label(i, a), 0.4); };
  return {
    checks: { all: good, other: () => good() && first !== null && switches().join() !== first, free: () => good() && free() >= 2 },
    solve: { all: set('all'), other: set('other'), free: set('free') },
    film: { all: film('all'), other: film('other'), free: film('free') },
  };
});
