// Parts in place of kinds: a finger pulls feet and tools onto a robot. Beside it, the parts are the edges of a grid, and the pairs its cells.
visual('programming-object-parts', (stage) => {
  const W = 360, H = 292, MONO = 'font-family:var(--mono);font-variant-ligatures:none;stroke:none;fill:var(--text);font-size:14px';
  const FEET = [['Wheels', 'rolls'], ['Legs', 'steps'], ['Floats', 'swims']], TOOLS = [['Lamp', 'shines'], ['Brush', 'sweeps'], ['Claw', 'grabs']];
  const ROW = (i) => 98 + i * 68, COL = (i) => 206 + i * 60, HEAD = [144, 34];
  let on = [0, 0], many = [2, 2], tried = new Set(['0 0']), pull = null, line = 'robot = Robot(Wheels(), Lamp())'; // on: the feet and the tool of the robot. many: how many kinds of each there are
  const home = (k, i) => (k ? [COL(i), HEAD[1]] : [HEAD[0], ROW(i)]);
  function put(k, i) {
    if (on[k] !== i) line = `robot.${k ? 'tool' : 'feet'} = ${(k ? TOOLS : FEET)[i][0]}()`;
    on[k] = i;
    tried.add(on.join(' '));
  }
  const svg = stage.svg(W, H, 'A robot with feet and a tool, and a grid with the kinds of feet at its side and the kinds of tools along its top'), shapes = svg.group();
  const P = (d, c, more = 'bold') => shapes.add('path', { d, class: `${c} ${more}` }), O = (cx, cy, r, c, more = 'bold') => shapes.add('circle', { cx, cy, r, class: `${c} ${more}` });
  /** Feet [i] around (x, y), [s] times as large. */
  function feet(i, x, y, s) {
    if (i === 0) for (const d of [-9, 9]) { O(x + d * s, y, 6.5 * s, 'a'); O(x + d * s, y, 1.5 * s, 'a', 'solid'); }
    if (i === 1) for (const d of [-8, 8]) P(`M${x + d * s} ${y - 8 * s}v${14 * s}h${6 * s}`, 'a');
    if (i === 2) P(`M${x - 17 * s} ${y - 3 * s}h${34 * s}q${-2 * s} ${9 * s} ${-10 * s} ${9 * s}h${-14 * s}q${-8 * s} 0 ${-10 * s} ${-9 * s}Z`, 'a', 'bold area');
  }
  function tool(i, x, y, s) {
    if (i === 0) { O(x, y - 2 * s, 6 * s, 'b', 'bold area'); P(`M${x - 3 * s} ${y + 8 * s}h${6 * s}M${x - 11 * s} ${y - 6 * s}l${-3 * s} ${-2 * s}M${x + 11 * s} ${y - 6 * s}l${3 * s} ${-2 * s}M${x} ${y - 12 * s}v${-2 * s}`, 'b'); }
    if (i === 1) P(`M${x} ${y + 9 * s}v${-9 * s}M${x - 10 * s} ${y}h${20 * s}M${x - 9 * s} ${y}v${-9 * s}M${x - 3 * s} ${y}v${-9 * s}M${x + 3 * s} ${y}v${-9 * s}M${x + 9 * s} ${y}v${-9 * s}`, 'b');
    if (i === 2) P(`M${x} ${y + 9 * s}v${-7 * s}M${x - 6 * s} ${y - 10 * s}q${-7 * s} ${11 * s} ${6 * s} ${12 * s}q${13 * s} ${-1 * s} ${6 * s} ${-12 * s}`, 'b');
  }
  stage.drawn(() => {
    if (pull && !stage.held) { if (pull.x < 112) put(pull.k, pull.i); pull = null; }
    shapes.clear();
    const near = pull && pull.x < 112;
    // The robot.
    shapes.add('rect', { x: 2, y: 62, width: 106, height: 184, rx: 16, class: near ? 'e bold' : 'f dashed' });
    tool(on[1], 55, 94, 1.3);
    P('M55 108v10', 'f');
    shapes.add('rect', { x: 25, y: 118, width: 60, height: 62, rx: 14, class: 'f bold', style: 'fill:color-mix(in srgb, var(--muted) 22%, var(--card))' });
    for (const x of [43, 67]) shapes.add('circle', { cx: x, cy: 141, r: 4.5, style: 'fill:var(--text);stroke:none' });
    P('M45 161q10 6 20 0', 'f');
    feet(on[0], 55, 194, 1.4);
    shapes.add('text', { x: 55, y: 224, class: 'middle', style: 'fill:var(--text)' }, FEET[on[0]][1]);
    shapes.add('text', { x: 55, y: 239, class: 'middle', style: 'fill:var(--text)' }, TOOLS[on[1]][1]);
    // The grid: every pair of a row and a column.
    for (let r = 0; r < many[0]; r++) for (let c = 0; c < many[1]; c++) {
      const now = on[0] === r && on[1] === c, was = tried.has(`${r} ${c}`), x = COL(c), y = ROW(r);
      shapes.add('rect', { x: x - 27, y: y - 30, width: 54, height: 60, rx: 10, class: now ? 'e heavy' : 'f', style: `fill:${was ? 'color-mix(in srgb, var(--accent) 18%, var(--card))' : 'none'}` });
      tool(c, x, y - 12, 0.75);
      feet(r, x, y + 16, 0.75);
    }
    const part = (k, i, x, y, held) => {
      shapes.add('rect', { x: x - 26, y: y - 28, width: 52, height: 56, rx: 12, class: k ? 'b' : 'a', style: `fill:color-mix(in srgb, var(--c) ${held ? 40 : 20}%, var(--card));stroke-width:${held ? 3 : 1.5}` });
      (k ? tool : feet)(i, x, y - 6, 0.95);
      shapes.add('text', { x, y: y + 22, class: 'middle', style: 'stroke:none;fill:var(--text)' }, (k ? TOOLS : FEET)[i][0]);
    };
    for (const k of [0, 1]) for (let i = 0; i < many[k]; i++) if (!(pull?.k === k && pull.i === i)) part(k, i, ...home(k, i), false);
    if (pull) part(pull.k, pull.i, pull.x, pull.y, true);
    shapes.add('text', { x: W / 2, y: 284, class: 'middle', style: MONO }, line);
  });
  const hold = [0, 1].map((k) => [0, 1, 2].map((i) => stage.handle({
    at: () => (pull?.k === k && pull.i === i ? [pull.x, pull.y] : home(k, i)),
    to: (x, y) => { if (!pull || (pull.k === k && pull.i === i)) pull = { k, i, x: limit(x, 30, W - 30), y: limit(y, 30, H - 40) }; },
    axes: [{ label: `${(k ? TOOLS : FEET)[i][0]}: 1 puts it on the robot`, min: 0, max: 1, step: 1, get: () => Number(on[k] === i), set: (v) => { if (v > 0) put(k, i); }, say: (v) => (v ? 'on the robot' : 'not on it') }],
  })));
  const shown = () => hold.forEach((list, k) => list.forEach((h, i) => h.show(i < many[k])));
  stage.again.push(shown);
  shown();
  stage.numbers(() => `classes for parts: **${many[0]} + ${many[1]} = ${many[0] + many[1]}** | for pairs: **${many[0]} · ${many[1]} = ${many[0] * many[1]}**`);
  const count = (k, v) => { many[k] = v; if (on[k] >= v) put(k, 0); };
  stage.stepper({ label: 'kinds of feet', color: 'a', min: 2, max: 3, get: () => many[0], set: (v) => count(0, v) });
  stage.stepper({ label: 'kinds of tools', color: 'b', min: 2, max: 3, get: () => many[1], set: (v) => count(1, v) });
  const pulls = (k, i) => async (film) => { if (on[k] !== i) await film.move(home(k, i), [55, k ? 92 : 190], 0.9); };
  const all = () => [0, 1].every((r) => [0, 1].every((c) => tried.has(`${r} ${c}`)));
  return {
    checks: { swap: () => !stage.held && on[0] === 1 && on[1] === 1, all: () => !stage.held && all(), more: () => many[0] === 3 && many[1] === 3 },
    solve: {
      swap: () => { put(0, 1); put(1, 1); stage.update(); }, all: () => { for (const r of [0, 1]) for (const c of [0, 1]) { put(0, r); put(1, c); } stage.update(); }, more: () => { many = [3, 3]; stage.update(); },
    },
    film: {
      swap: async (film) => { await pulls(0, 1)(film); await pulls(1, 1)(film); },
      all: async (film) => { for (const [k, i] of [[0, 0], [1, 0], [0, 1]]) if (!all()) await pulls(k, i)(film); if (!all()) for (const [k, i] of [[1, 1], [0, 0]]) await pulls(k, i)(film); },
      more: async (film) => { await film.press('More: kinds of feet', 0.4); await film.press('More: kinds of tools', 0.5); },
    },
  };
});
