// Right for 99%, and of no use. 1000 made-up parcels by their hardest bump and their rattle; in 10 something is broken. A finger pulls the corner of a net:
// for what lies in it there is a warning. Below is the table of the four things that can happen. An empty net is right for 990 of 1000.
visual('learning-machines-model-rare', (stage) => {
  const draws = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
  const ALL = 1000, BAD = 10, MOST = 10, random = draws(390); // one of many draws, picked because it shows the point well
  const bell = () => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(TAU * random());
  /** Most parcels had a quiet journey; the broken ones mostly a hard bump and a loud rattle, but not all. */
  const PARCELS = Array.from({ length: ALL }, (_, i) => {
    const broken = i < BAD, near = (m, s) => Math.abs(m + s * bell() - 0.1) + 0.1;
    return broken ? [near(6, 1.2), near(5.8, 1.2), 1] : [near(3.3, 1.5), near(3.1, 1.5), 0];
  });
  let corner = [3.6, 6];
  function count([x, y] = corner) {
    let found = 0, alarms = 0;
    for (const p of PARCELS) if (p[0] > x && p[1] > y) { alarms++; found += p[2]; }
    return { found, wrong: alarms - found, missed: BAD - found, quiet: ALL - BAD - alarms + found, right: ALL - BAD - alarms + 2 * found };
  }
  const svg = stage.svg(360, 326, 'A cloud of 1000 parcels with ten broken ones, a net over its upper right corner, and a table with four numbers');
  const [LEFT, TOP, RIGHT, FLOOR] = [30, 24, 346, 196], X = (v) => LEFT + v / MOST * (RIGHT - LEFT), Y = (v) => FLOOR - v / MOST * (FLOOR - TOP);
  svg.add('path', { d: `M${LEFT} ${TOP}V${FLOOR}H${RIGHT}`, class: 'axis' });
  const net = svg.add('path', { class: 'e area bold' });
  svg.add('path', { d: PARCELS.filter((p) => !p[2]).map(([x, y]) => `M${round(X(x), 1)} ${round(Y(y), 1)}h0`).join(''), class: 'f', style: 'stroke-width:3.2;stroke-opacity:.75' });
  for (const [x, y] of PARCELS.filter((p) => p[2])) svg.add('path', { d: `M${X(x)} ${Y(y) - 7}l7 7l-7 7l-7 -7Z`, class: 'c dot' });
  svg.add('text', { x: RIGHT, y: FLOOR + 16, class: 'end' }, 'hardest bump');
  svg.add('text', { x: 4, y: 12 }, 'rattle'); // above the axis, where the corner never comes
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  // The table.
  const COLUMNS = [[86, 'broken'], [220, 'whole']], ROWS = [[238, 'warning'], [283, 'silent']];
  for (const [x, t] of COLUMNS) svg.add('text', { x: x + 63, y: 231, class: 'middle' }, t);
  for (const [y, t] of ROWS) svg.add('text', { x: 78, y: y + 26, class: 'end' }, t);
  const cells = [['found', 'd', 0, 0], ['false alarms', 'b', 1, 0], ['missed', 'c', 0, 1], ['let through', 'd', 1, 1]].map(([name, color, c, r]) => {
    const x = COLUMNS[c][0], y = ROWS[r][0];
    svg.add('rect', { x, y, width: 126, height: 41, rx: 8, class: `${color} area plain` });
    svg.add('text', { x: x + 63, y: y + 35, class: 'middle' }, name);
    return svg.add('text', { x: x + 63, y: y + 19, class: `${color} strong middle` });
  });
  stage.drawn(() => {
    const t = count(), [x, y] = [X(corner[0]), Y(corner[1])];
    svg.set(net, { d: `M${x} ${y}H${RIGHT}V${TOP}H${x}Z` });
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
    [t.found, t.wrong, t.missed, t.quiet].forEach((v, i) => svg.set(cells[i], null, v));
  });
  stage.numbers(() => { const t = count(); return `Right: [d:${t.found} + ${t.quiet}] = ${t.right} of 1000, or ${say(t.right / 10, 1)}% | broken ones found: ${t.found} of 10`; });
  const put = (x, y) => { corner = [limit(snap(x, 0.1), 0.5, MOST), limit(snap(y, 0.1), 0.5, MOST)]; };
  stage.handle({
    at: () => [X(corner[0]), Y(corner[1])], to: (x, y) => put((x - LEFT) / (RIGHT - LEFT) * MOST, (FLOOR - y) / (FLOOR - TOP) * MOST),
    axes: [
      { label: 'Warn from this bump on', min: 0.5, max: MOST, step: 0.1, get: () => corner[0], set: (v) => put(v, corner[1]), say: (v) => say(v, 1) },
      { label: 'Warn from this rattle on', min: 0.5, max: MOST, step: 0.1, get: () => corner[1], set: (v) => put(corner[0], v), say: (v) => say(v, 1) },
    ],
  });
  const still = (test) => () => !stage.held && test(count()), set = (x, y) => () => { put(x, y); stage.update(); };
  return {
    checks: { silent: still((t) => t.found + t.wrong === 0), eight: still((t) => t.found >= 8 && t.wrong <= 40), all: still((t) => t.found === BAD) },
    solve: { silent: set(10, 10), eight: set(4.4, 5.2), all: set(3.6, 4.6) },
  };
});
