// Random numbers that repeat: 16 numbers on a ring, and a rule that says which one comes after each. A finger pulls the start, and the path from there runs into a loop.
visual('programming-random-ring', (stage) => {
  const W = 360, H = 296, M = 16, CX = 180, CY = 148, R = 116;
  let times = 3, plus = 4, start = 1;
  const next = (x) => (times * x + plus) % M;
  /** The numbers from a start on, until one comes back: the path, and where in it the loop begins. */
  function run(x) { const path = []; while (!path.includes(x)) { path.push(x); x = next(x); } return { path, loop: path.indexOf(x) }; }
  const at = (n, r = R) => { const a = n / M * TAU - TAU / 4; return [CX + r * Math.cos(a), CY + r * Math.sin(a)]; };
  const svg = stage.svg(W, H, 'The numbers 0 to 15 on a ring, with an arrow from each number to the one that comes next'), g = svg.group();
  /** An arrow between two numbers, bent toward the middle, or a small loop at a number that gives itself. */
  function link(x, y, style, size) {
    if (x === y) { const [a, b] = at(x, R - 25); g.add('circle', { cx: a, cy: b, r: 9, class: style }); return; }
    const p = at(x, R - 17), q = at(y, R - 17), c = [(p[0] + q[0]) / 2 * 0.72 + CX * 0.28, (p[1] + q[1]) / 2 * 0.72 + CY * 0.28], l = Math.hypot(q[0] - c[0], q[1] - c[1]) || 1, [ux, uy] = [(q[0] - c[0]) / l, (q[1] - c[1]) / l];
    const pt = (a, b) => `${round(q[0] - ux * a - uy * b, 1)} ${round(q[1] - uy * a + ux * b, 1)}`;
    g.add('path', { d: `M${round(p[0], 1)} ${round(p[1], 1)}Q${round(c[0], 1)} ${round(c[1], 1)} ${pt(size * 0.8, 0)}`, class: style });
    g.add('path', { d: `M${pt(0, 0)}L${pt(size, size * 0.45)}L${pt(size, -size * 0.45)}Z`, class: `${style} solid`, style: 'stroke-width:1' });
  }
  stage.drawn(() => {
    g.clear();
    const { path, loop } = run(start), on = new Set(path), round_ = new Set(path.slice(loop));
    for (let x = 0; x < M; x++) if (!on.has(x)) link(x, next(x), 'f', 7);
    for (const x of path) link(x, next(x), `${round_.has(x) ? 'a' : 'b'} bold`, 10);
    for (let x = 0; x < M; x++) {
      const [a, b] = at(x), color = round_.has(x) ? 'a' : on.has(x) ? 'b' : 'f';
      g.add('circle', { cx: a, cy: b, r: 15, style: 'fill:var(--card);stroke:none' });
      g.add('circle', { cx: a, cy: b, r: 15, class: on.has(x) ? `${color} solid` : 'f area plain' });
      g.add('text', { x: a, y: b + 5, class: on.has(x) ? 'on middle' : 'middle', style: 'font-size:14px' }, x);
    }
    const [a, b] = at(start);
    g.add('circle', { cx: a, cy: b, r: 20, class: 'e heavy' });
  });
  const pick = (x, y) => { if (Math.hypot(x - CX, y - CY) > 20) start = (Math.round((Math.atan2(y - CY, x - CX) + TAU / 4) / TAU * M) + M) % M; };
  stage.handle({ at: () => at(start), to: pick, axes: [{ label: 'The start', min: 0, max: M - 1, step: 1, get: () => start, set: (v) => { start = v; } }] });
  const loopOf = (x) => { const { path, loop } = run(x); return path.length - loop; };
  stage.numbers(() => { const { path } = run(start), list = [...path, next(path.at(-1))]; return `${list.slice(0, 9).join(', ')}${list.length > 9 ? ', …' : ''} | [a:the loop has ${loopOf(start)}]`; });
  stage.slider({ label: 'times', color: 'c', min: 1, max: 15, get: () => times, set: (v) => { times = v; } });
  stage.slider({ label: 'plus', color: 'd', min: 0, max: 15, get: () => plus, set: (v) => { plus = v; } });
  let full = null; // the start with which the full ring was made
  const set = (t, p, s) => () => { [times, plus, start] = [t, p, s]; stage.update(); };
  return {
    checks: {
      stuck: () => !stage.held && times === 3 && plus === 4 && loopOf(start) === 1,
      full: () => { const ok = !stage.held && loopOf(start) === M; if (ok && full === null) full = start; return ok; },
      other: () => { if (stage.held || loopOf(start) !== M) return false; full ??= start; return start !== full; },
    },
    solve: { stuck: set(3, 4, 6), full: set(5, 3, 6), other: set(5, 3, 11) },
    film: { other: async (film) => { if (times !== 5) await film.set(1, 5); if (plus !== 3) await film.set(2, 3); await film.set(0, 11); await film.wait(0.5); } },
  };
});
