// Moons in the year: each row is a year, with its full and new Moons. A finger unrolls more years, and puts a line on one day of the year to see what the Moon is like on it.
visual('earth-calendar-moons', (stage) => {
  const W = 360, H = 322, LEFT = 12, WIDE = 336, TOP = 72, ROW = 11.5, MOST = 20, YEAR = 365.2424, MOON = 29.530589, FULL = 20; // the first full Moon is on day 20
  let rows = 1, day = 124;
  const X = (d) => LEFT + d / YEAR * WIDE;
  /** Days since the last full Moon on that day in a row, from −14.8 to 14.8: less than 0 means that it is still to come. */
  const off = (row, d = day) => { const t = (row * YEAR + d - FULL) / MOON; return (t - Math.round(t)) * MOON; };

  const svg = stage.svg(W, H, 'Years under each other, each with its full and new Moons, and a line through one day of the year');
  // Where the years go that are still on the roll.
  const empty = svg.add('rect', { x: LEFT - 6, y: TOP - 4, width: WIDE + 12, height: MOST * ROW + 8, class: 'f dashed', rx: 4, style: 'stroke-opacity:.6' });
  const more = svg.add('text', { x: W / 2, class: 'middle' });
  const paper = svg.add('rect', { x: LEFT - 6, y: TOP - 4, width: WIDE + 12, class: 'f area plain', rx: 4, style: 'fill-opacity:.14' });
  const fulls = svg.add('path', { class: 'b solid plain' }), news = svg.add('path', { class: 'f', style: 'stroke-width:1.2' });
  const line = svg.add('path', { class: 'e bold' });
  const roll = svg.add('path', { style: 'stroke:var(--muted);stroke-width:7' });
  const grips = ['e', 'a'].map((c) => { const g = svg.group(); g.add('circle', { r: 15, class: `${c} halo` }); g.add('circle', { r: 9, class: `${c} grip` }); return g; });
  const marks = [0, 1].map(() => svg.add('circle', { r: 7, class: 'e', style: 'stroke-width:2.5' }));
  /** A Moon of its own, as large as one can see its shape. */
  const big = (x) => {
    const g = svg.group();
    g.add('circle', { cx: x, cy: 25, r: 19, style: 'fill:#20263c;stroke:var(--muted)' });
    return { ...g, x, lit: g.add('path', { class: 'plain', style: 'fill:#f2dfae' }), word: g.add('text', { x: x + 27, y: 21 }), when: g.add('text', { x: x + 27, y: 38, style: 'fill:var(--text)' }) };
  };
  const moons = [big(30), big(206)];
  /** The lit part, as it is seen from the northern half of the Earth: the right side first. age: 0 is a new Moon, 0.5 a full one. */
  function shape(x, y, r, age) {
    const c = Math.cos(age * TAU), wax = age < 0.5, k = round(Math.abs(c) * r, 2);
    return `M${x} ${y - r}A${r} ${r} 0 0 ${wax ? 1 : 0} ${x} ${y + r}A${k} ${r} 0 0 ${(c > 0) === wax ? 0 : 1} ${x} ${y - r}Z`;
  }
  const ball = (x, y, r) => `M${round(x - r, 1)} ${round(y, 1)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
  const words = (v) => { const a = round(Math.abs(v), 1); return a <= 0.7 ? 'full Moon' : a >= 14 ? 'new Moon' : `full ${say(a, a < 3 ? 1 : 0)} days ${v > 0 ? 'before' : 'later'}`; };

  function draw() {
    let f = '', n = '';
    for (let r = 0; r < rows; r++) {
      const y = TOP + (r + 0.5) * ROW, first = Math.ceil((r * YEAR - FULL) / MOON * 2) / 2;
      for (let k = first; k * MOON + FULL < (r + 1) * YEAR; k += 0.5) { const x = X(k * MOON + FULL - r * YEAR); if (k % 1) n += ball(x, y, 3.6); else f += ball(x, y, 4.6); }
    }
    svg.set(fulls, { d: f });
    svg.set(news, { d: n });
    const foot = TOP + rows * ROW, x = X(day), left = MOST - rows;
    svg.show(moons[1], rows > 1);
    svg.show(empty, left > 0);
    svg.show(more, left > 4);
    svg.set(more, { y: (foot + TOP + MOST * ROW) / 2 + 14 }, `${left} more years on the roll`);
    svg.set(paper, { height: rows * ROW + 8 });
    svg.set(roll, { d: `M${LEFT - 4} ${foot + 7}H${LEFT + WIDE + 4}` });
    svg.set(line, { d: `M${x} ${TOP - 10}V${foot + 3}` });
    svg.set(grips[0].root, { transform: `translate(${round(x)} ${TOP - 12})` });
    svg.set(grips[1].root, { transform: `translate(334 ${round(foot + 7)})` });
    [0, rows - 1].forEach((r, i) => {
      const m = moons[i], v = off(r), y = TOP + (r + 0.5) * ROW;
      svg.set(m.lit, { d: shape(m.x, 25, 18, ((v / MOON + 0.5) % 1 + 1) % 1) });
      svg.set(m.word, {}, `Year ${r + 1}`);
      svg.set(m.when, {}, words(v));
      svg.set(marks[i], { cx: x, cy: y });
    });
  }
  stage.drawn(draw);
  stage.numbers(() => `[a:Years] ${rows} | [e:Your day] ${day + 1} of 365`);
  stage.handle({
    at: () => [X(day), TOP - 12], to: (x) => { day = limit(Math.round((x - LEFT) / WIDE * YEAR), 5, 295); }, way: 'sideways',
    axes: [{ label: 'Your day in the year', min: 5, max: 295, step: 1, get: () => day, set: (v) => { day = v; }, say: () => `day ${day + 1}, in year 1: ${words(off(0))}` }],
  });
  stage.handle({
    at: () => [334, TOP + rows * ROW + 7], to: (x, y) => { rows = limit(Math.round((y - 7 - TOP) / ROW), 1, MOST); }, way: 'upright',
    axes: [{ label: 'How many years are unrolled', min: 1, max: MOST, step: 1, get: () => rows, set: (v) => { rows = v; }, say: (v) => `year ${v}: ${words(off(v - 1))}` }],
  });
  const exact = () => Math.abs(off(0)) <= 0.6, go = (r) => () => { [rows, day] = [r, 138]; stage.update(); };
  return {
    checks: { full: exact, second: () => exact() && rows === 2, again: () => exact() && rows > 2 && Math.abs(off(rows - 1)) <= 0.7 },
    solve: { full: go(1), second: go(2), again: go(20) },
  };
});
