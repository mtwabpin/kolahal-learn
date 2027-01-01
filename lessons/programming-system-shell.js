// Tools for one project: a Python from the store is pulled onto the PATH of a terminal, before or behind what is installed. The first hit counts.
visual('programming-system-shell', (stage) => {
  const W = 360, H = 318, INK = 'stroke:none;fill:var(--text)', TOP = [4, 126], TALL = 114, SLOT = [54, 206], HOME = [[30, 288], [210, 288]];
  const MONO = 'font-family:var(--mono);font-variant-ligatures:none;stroke:none;white-space:pre;font-size:13px';
  const TOOLS = [['k5c9', 'a', '3.12'], ['w2n7', 'b', '3.15']], SYSTEM = ['q8f4', 'f', '3.14'], NAMES = ['Terminal 1: shop', 'Terminal 2: weather'];
  let has, left, pull = null; // has: for each terminal null or { n, front }. left: both shells were left after both had one
  const start = () => { [has, left] = [[null, null], false]; };
  start();
  /** The folders of a terminal's PATH, in the order in which they are looked through. */
  const path = (t) => (!has[t] ? [SYSTEM] : has[t].front ? [TOOLS[has[t].n], SYSTEM] : [SYSTEM, TOOLS[has[t].n]]);
  const version = (t) => path(t)[0][2];
  const put = (n, t, front) => { has[t] = { n, front }; left = false; };
  const svg = stage.svg(W, H, 'Two terminals with their PATH, and two versions of Python in the store below them');
  const g = svg.group(), over = svg.group();
  const text = (x, y, words, c = '', style = null, to = g) => to.add('text', { x, y, class: c, style }, words);
  const code = (x, y, words, c = '', to = g, more = '') => text(x, y, words, c, `${MONO};${c ? 'font-weight:700' : 'fill:var(--text)'};${more}`, to);
  function box(to, x, y, [hash, hue, v], c = '') {
    to.add('rect', { x, y: y - 15, width: 142, height: 30, rx: 10, class: `${hue} area ${c}` });
    code(x + 10, y + 4, hash, hue === 'f' ? '' : hue, to);
    text(x + 46, y + 5, `python ${v}`, '', INK, to);
  }
  const where = (x, y) => (y > 246 ? null : [y < 122 ? 0 : 1, x < 180 ? 1 : 0]);
  function draw() {
    if (pull && !stage.held) { const w = where(pull.x, pull.y); if (w) put(pull.n, w[0], !!w[1]); pull = null; }
    g.clear();
    over.clear();
    const aim = pull && where(pull.x, pull.y);
    NAMES.forEach((name, t) => {
      const y = TOP[t], list = path(t);
      g.add('rect', { x: 6, y, width: 348, height: TALL, rx: 10, class: has[t] ? 'e bold' : 'f' });
      text(16, y + 20, name, 'strong');
      if (has[t]) text(344, y + 20, 'in a shell', 'end e');
      code(14, y + 48, 'PATH');
      SLOT.forEach((x, k) => {
        if (list[k]) box(g, x, y + 44, list[k], k ? '' : 'heavy');
        else g.add('rect', { x, y: y + 29, width: 142, height: 30, rx: 8, class: 'f dashed' });
        if (aim && aim[0] === t && aim[1] === 1 - k) g.add('rect', { x: x - 3, y: y + 26, width: 148, height: 36, rx: 10, class: 'e bold' });
      });
      code(14, y + 82, '$ python3 --version');
      code(14, y + 102, `Python ${version(t)}`, 'd');
      if (!t) text(344, y + 82, 'the first hit counts', 'end');
    });
    text(8, 262, 'In the store');
    TOOLS.forEach((tool, n) => {
      if (pull?.n === n) box(g, HOME[n][0] - 18, 288, tool);
      const [x, y] = pull?.n === n ? [pull.x, pull.y] : HOME[n];
      over.add('rect', { x: x - 18, y: y - 17, width: 160, height: 34, rx: 10, style: 'fill:var(--card);stroke:none' });
      over.add('rect', { x: x - 18, y: y - 17, width: 160, height: 34, rx: 10, class: `${tool[1]} area` });
      code(x + 18, y + 4, tool[0], tool[1], over);
      text(x + 54, y + 5, `python ${tool[2]}`, '', INK, over);
      over.add('circle', { cx: x, cy: y, r: 13, class: 'e halo' });
      over.add('circle', { cx: x, cy: y, r: 7, class: 'e grip' });
    });
  }
  stage.drawn(draw);
  const PLACES = [[0, 1], [0, 0], [1, 1], [1, 0]];
  TOOLS.forEach((tool, n) => stage.handle({
    at: () => (pull?.n === n ? [pull.x, pull.y] : HOME[n]), to: (x, y) => { pull = { n, x: limit(x, 24, 214), y: limit(y, 20, 296) }; },
    axes: [{ label: `python-${tool[2]}`, min: 0, max: 4, step: 1, get: () => 1 + PLACES.findIndex(([t, f]) => has[t]?.n === n && Number(has[t].front) === f), set: (v) => { if (v) put(n, PLACES[v - 1][0], !!PLACES[v - 1][1]); },
      say: (v) => ['in the store', 'first on the PATH of terminal 1', 'behind, in terminal 1', 'first on the PATH of terminal 2', 'behind, in terminal 2'][v] }],
  }));
  stage.buttons([['Leave both shells', () => { left = left || (!!has[0] && !!has[1]); has = [null, null]; }]]);
  const go = (a, b, l) => () => { pull = null; [has, left] = [[a, b], l]; stage.update(); };
  const A = { n: 0, front: true }, B = { n: 1, front: true };
  const spot = (t) => [SLOT[0] + 18, TOP[t] + 44];
  return {
    checks: { one: () => !pull && version(0) === '3.12', both: () => !pull && version(0) === '3.12' && version(1) === '3.15', left: () => left && !has[0] && !has[1] },
    solve: { one: go(A, null, false), both: go(A, B, false), left: go(null, null, true) },
    film: {
      one: (film) => film.move(HOME[0], spot(0), 1.3),
      both: (film) => film.move(HOME[1], spot(1), 1.3),
      left: (film) => film.press('Leave both shells', 0.6),
    },
  };
});
