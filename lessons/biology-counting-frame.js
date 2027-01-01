// A frame on a meadow: put where the daisies are thick it says far too much, thrown by chance it is wrong each time, and the average of
// many throws settles. Below, the average after each throw, and how far it may be expected to be off.
visual('biology-counting-frame', (stage) => {
  // Chance from a fixed start, so that it goes the same way each time the lesson is opened.
  const draws = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
  const ALL = 600, WIDE = 20, HIGH = 10, AREA = WIDE * HIGH, M = 17, LEFT = 10, TOP = 6, MOST = 60, TALL = 1200;
  const grow = draws(5), spots = [[4.5, 3], [13, 7.2], [17, 2.5]];
  // Daisies stand in loose clumps, as they do where seeds fall close to their plant: 45% near one of three spots, the others anywhere.
  const bell = () => (grow() + grow() + grow() + grow() - 2) * 1.73;
  const daisies = [];
  while (daisies.length < ALL) {
    const s = spots[daisies.length % 3], near = grow() < 0.45, p = near ? [s[0] + 1.9 * bell(), s[1] + 1.5 * bell()] : [grow() * WIDE, grow() * HIGH];
    if (p[0] > 0.1 && p[0] < WIDE - 0.1 && p[1] > 0.1 && p[1] < HIGH - 0.1) daisies.push(p);
  }
  const inside = ([x, y]) => daisies.filter(([a, b]) => a >= x - 0.5 && a < x + 0.5 && b >= y - 0.5 && b < y + 0.5).length;
  // How much the frames differ, from all 200 places: this gives the width of the funnel.
  const every = [];
  for (let x = 0.5; x < WIDE; x++) for (let y = 0.5; y < HIGH; y++) every.push(inside([x, y]));
  const mid = every.reduce((s, v) => s + v, 0) / every.length, spread = Math.sqrt(every.reduce((s, v) => s + (v - mid) ** 2, 0) / every.length);

  let throwing = draws(220), at = [9.5, 2.5], thrown = [], chance = false;
  const sum = (list) => list.reduce((s, t) => s + t.n, 0), average = (n = thrown.length) => sum(thrown.slice(0, n)) / n;
  // One of the 200 square meters, each with the same chance: so no daisy is counted more often than another, and the average comes out right.
  function toss(times) {
    if (thrown.length >= MOST) thrown = [];
    for (let i = 0; i < times && thrown.length < MOST; i++) { at = [Math.floor(throwing() * WIDE) + 0.5, Math.floor(throwing() * HIGH) + 0.5]; thrown.push({ at, n: inside(at) }); }
    chance = true;
  }

  const svg = stage.svg(360, 322, 'A meadow with daisies seen from above, a square frame on it, and below the number on the meadow worked out after each throw');
  svg.add('rect', { x: LEFT, y: TOP, width: WIDE * M, height: HIGH * M, rx: 8, class: 'd area plain' });
  const X = (x) => LEFT + x * M, Y = (y) => TOP + y * M;
  svg.add('path', { d: daisies.map(([x, y]) => `M${round(X(x), 1)} ${round(Y(y), 1)}h0`).join(''), style: 'stroke:var(--text);stroke-width:3.2' });
  const old = svg.add('path', { class: 'b', style: 'stroke-opacity:.75' });
  const frame = svg.add('rect', { width: M, height: M, class: 'b area bold' }), halo = svg.add('rect', { width: M + 12, height: M + 12, rx: 6, class: 'b halo' });
  const plot = stage.plot({ svg, x: [0, MOST], y: [0, TALL], box: [42, 200, 348, 300], xStep: 10, yStep: 300 });
  svg.add('text', { x: 348, y: 194, class: 'end' }, 'on the whole meadow, after each throw');
  const off = (n) => 2 * spread / Math.sqrt(n) * AREA;
  plot.inside.add('path', { class: 'f area plain', d: `${Array.from({ length: 60 }, (_, i) => `${i ? 'L' : 'M'}${round(plot.X(i + 1), 1)} ${round(plot.Y(Math.min(TALL, ALL + off(i + 1))), 1)}`).join('')}${Array.from({ length: 60 }, (_, i) => `L${round(plot.X(60 - i), 1)} ${round(plot.Y(Math.max(0, ALL - off(60 - i))), 1)}`).join('')}Z` });
  const line = plot.points([], 'b bold'), last = plot.inside.add('circle', { r: 5, class: 'b dot' });
  function draw() {
    svg.set(frame, { x: X(at[0] - 0.5), y: Y(at[1] - 0.5) });
    svg.set(halo, { x: X(at[0] - 0.5) - 6, y: Y(at[1] - 0.5) - 6 });
    svg.set(old, { d: thrown.map(({ at: [x, y] }) => `M${round(X(x - 0.5), 1)} ${round(Y(y - 0.5), 1)}h${M}v${M}h${-M}Z`).join('') });
    line.redo(thrown.map((_, i) => [i + 1, Math.min(TALL, average(i + 1) * AREA)]));
    svg.show(last, thrown.length > 0);
    if (thrown.length) svg.set(last, { cx: plot.X(thrown.length), cy: plot.Y(Math.min(TALL, average() * AREA)) });
  }
  stage.drawn(draw);
  stage.numbers(() => (chance && thrown.length
    ? `Throws: **${thrown.length}** | average [b:${is(average(), 1)}] | on the meadow [b:${is(average() * AREA, 0)}]`
    : `In the frame: [b:${inside(at)}] | on the meadow [b:${inside(at)} · ${AREA} = ${inside(at) * AREA}]`));
  const put = (x, y) => { at = [limit(x, 0.5, WIDE - 0.5), limit(y, 0.5, HIGH - 0.5)]; chance = false; };
  stage.handle({
    at: () => [X(at[0]), Y(at[1])], to: (x, y) => put((x - LEFT) / M, (y - TOP) / M),
    axes: [
      { label: 'The frame, from left to right', min: 0.5, max: WIDE - 0.5, step: 0.25, get: () => at[0], set: (v) => put(v, at[1]), say: (v) => `${round(v, 1)} m, ${inside(at)} daisies in it` },
      { label: 'The frame, from top to bottom', min: 0.5, max: HIGH - 0.5, step: 0.25, get: () => at[1], set: (v) => put(at[0], v), say: (v) => `${round(v, 1)} m, ${inside(at)} daisies in it` },
    ],
  });
  stage.buttons([['Throw once', () => toss(1)], ['10 throws', () => toss(10)], ['Start again', () => { thrown = []; chance = false; }]]);
  const best = () => { let b = at; for (let x = 0.5; x <= WIDE - 0.5; x += 0.25) for (let y = 0.5; y <= HIGH - 0.5; y += 0.25) if (inside([x, y]) > inside(b)) b = [x, y]; return b; };
  return {
    checks: { rich: () => !stage.held && !chance && inside(at) >= 7, few: () => thrown.length >= 5, many: () => thrown.length >= MOST },
    solve: {
      rich: () => { put(...best()); stage.update(); },
      few: () => { toss(10); stage.update(); },
      many: () => { while (thrown.length < MOST) toss(10); stage.update(); },
    },
  };
});
