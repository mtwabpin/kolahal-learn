// Handshakes: a line is pulled from one person to another, and each person's number counts the lines that end there. The numbers always add up to
// twice the lines, so the persons with an odd number come in pairs.
visual('math-networks-handshakes', (stage) => {
  const W = 360, H = 286, CX = 180, CY = 150, R = 98, N = 5;
  const NAMES = ['Ada', 'Ben', 'Chi', 'Dia', 'Emil'];
  const spot = (i, r = R) => [CX + 1.25 * r * Math.sin(i * TAU / N), CY - r * Math.cos(i * TAU / N)];
  const pairs = []; for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) pairs.push([i, j]);
  let lines = [[0, 2], [2, 4]], drag = null; // drag: who pulls, and where the finger is
  const same = ([a, b], [c, d]) => (a === c && b === d) || (a === d && b === c);
  const count = (i) => lines.filter((l) => l.includes(i)).length, counts = () => NAMES.map((_, i) => count(i));
  const odd = () => counts().filter((n) => n % 2).length, different = () => new Set(counts()).size;
  const shake = (i, j) => { const l = [i, j]; lines = lines.some((m) => same(l, m)) ? lines.filter((m) => !same(l, m)) : [...lines, l]; };
  const near = (x, y, not) => NAMES.map((_, i) => i).filter((i) => i !== not && Math.hypot(x - spot(i)[0], y - spot(i)[1]) < 36)[0];

  const svg = stage.svg(W, H, 'Five people in a ring, with a line between two who have shaken hands');
  const faint = svg.group(), ropes = svg.group();
  for (const [i, j] of pairs) {
    const [[x1, y1], [x2, y2]] = [spot(i), spot(j)];
    const e = faint.add('line', { x1, y1, x2, y2, class: 'grid', tabindex: 0, role: 'button', 'aria-label': `${NAMES[i]} and ${NAMES[j]} shake hands` });
    e.addEventListener('keydown', (k) => { if (k.key === 'Enter' || k.key === ' ') { k.preventDefault(); shake(i, j); stage.update(); } });
  }
  const pull = svg.add('line', { class: 'e heavy', 'stroke-linecap': 'round' });
  const people = NAMES.map((name, i) => {
    const [x, y] = spot(i), g = svg.group(), [, oy] = spot(i, R + 1);
    const ring = g.add('circle', { cx: x, cy: y, r: 20 }), n = g.add('text', { x, y: y + 6, class: 'middle', style: 'font-size:18px;font-weight:700;stroke:none;fill:var(--text)' });
    const side = i === 0 ? [x, y - 28, 'middle'] : i === 1 || i === 4 ? [x, y - 28, 'middle'] : [x, y + 38, 'middle'];
    g.add('text', { x: side[0], y: side[1], class: side[2] }, name);
    return { ring, n, oy };
  });
  stage.drawn(() => {
    if (!stage.held && drag) { const j = near(drag.x, drag.y, drag.i); if (j !== undefined) shake(drag.i, j); drag = null; }
    ropes.clear();
    for (const [i, j] of lines) {
      const [[x1, y1], [x2, y2]] = [spot(i), spot(j)];
      ropes.add('line', { x1, y1, x2, y2, class: 'a heavy' });
      // Each line has two ends, and each end is one in the number beside it.
      for (const [[p, q], [u, v]] of [[[x1, y1], [x2, y2]], [[x2, y2], [x1, y1]]]) { const l = Math.hypot(u - p, v - q); ropes.add('circle', { cx: p + (u - p) / l * 29, cy: q + (v - q) / l * 29, r: 5, class: 'a solid' }); }
    }
    svg.show(pull, !!drag);
    if (drag) { const j = near(drag.x, drag.y, drag.i), [x2, y2] = j === undefined ? [drag.x, drag.y] : spot(j), [x1, y1] = spot(drag.i); svg.set(pull, { x1, y1, x2, y2 }); }
    people.forEach(({ ring, n }, i) => {
      const c = count(i), o = c % 2;
      svg.set(ring, { class: `${o ? 'c' : 'd'} ${o ? 'bold' : 'bold dashed'}`, style: `fill:color-mix(in srgb, var(--${o ? 'bad' : 'good'}) 24%, var(--card))` });
      svg.set(n, {}, c);
    });
  });
  stage.numbers(() => `[a:${lines.length} ${lines.length === 1 ? 'handshake' : 'handshakes'}] | ${counts().join(' + ')} = **${2 * lines.length}** | [c:${odd()} odd]`);
  NAMES.forEach((_, i) => stage.handle({ at: () => spot(i), to: (x, y) => { drag = { i, x, y }; } }));
  stage.buttons([['Start over', () => { lines = []; }]]);
  const PLAN = { four: [[0, 2], [2, 4], [0, 1], [3, 4]], odd: [[0, 2], [0, 1], [3, 4]], different: [[4, 1], [4, 2], [4, 3], [2, 3]] };
  const film = (name) => async (film) => {
    for (const l of [...lines.filter((m) => !PLAN[name].some((p) => same(p, m))), ...PLAN[name].filter((p) => !lines.some((m) => same(p, m)))]) { await film.move(spot(l[0]), spot(l[1]), 0.5); await film.wait(0.15); }
  };
  const go = (name) => () => { lines = PLAN[name].map((l) => [...l]); drag = null; stage.update(); };
  const names = Object.keys(PLAN);
  return {
    checks: { four: () => !stage.held && lines.length === 4, odd: () => !stage.held && odd() === 4, different: () => !stage.held && different() === 4 },
    solve: Object.fromEntries(names.map((n) => [n, go(n)])), film: Object.fromEntries(names.map((n) => [n, film(n)])),
  };
});
