// The same two turns, in two orders: a book on the left and one on the right. A finger sets how large both turns are.
visual('programming-turning-order', (stage) => {
  const W = 360, H = 262, AT = [[92, 88], [268, 88]], SIZE = [30, 42, 8], DIAL = [180, 240, 50];
  const dot = (a, b) => a.reduce((t, v, i) => t + v * b[i], 0), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => a.map((v) => v / Math.hypot(...a));
  // x goes to the right, y away from you, z up.
  const EYE = unit([0.45, -1, 0.62]), SIDE = unit(cross([0, 0, 1], EYE)), UP = cross(EYE, SIDE);
  let size = 45, seen = 2;

  // ---- The numbers: a turn is a list of three rows ----
  const times = (a, b) => a.map((row) => [0, 1, 2].map((k) => row.reduce((t, v, i) => t + v * b[i][k], 0))), put = (m, p) => m.map((row) => dot(row, p));
  const level = (g) => { const c = Math.cos(g * TAU / 360), s = Math.sin(g * TAU / 360); return [[1, 0, 0], [0, c, -s], [0, s, c]]; };
  const upright = (g) => { const c = Math.cos(g * TAU / 360), s = Math.sin(g * TAU / 360); return [[c, -s, 0], [s, c, 0], [0, 0, 1]]; };
  const STILL = level(0);
  /** How book [i] lies after [n] turns. The later turn stands on the left. */
  const lies = (i, n = seen) => { const two = i ? [level, upright] : [upright, level], a = n > 0 ? two[0](size) : STILL; return n > 1 ? times(two[1](size), a) : a; };
  /** The one turn that leads from one book to the other, in degrees. */
  const apart = (n = seen) => { const a = lies(0, n), b = lies(1, n), trace = a.reduce((t, row, i) => t + dot(row, b[i]), 0); return Math.acos(limit((trace - 1) / 2, -1, 1)) * 360 / TAU; };

  const svg = stage.svg(W, H, 'Two books. The left one turns about an upright line first and then about a level one, the right one the other way round');
  const see = (i, p) => [AT[i][0] + dot(p, SIDE), AT[i][1] - dot(p, UP)];
  const books = AT.map((_, i) => {
    const axes = [[[0, 0, 1], 'a', 66], [[1, 0, 0], 'c', 70]].map(([d, c, l]) => {
      const [x1, y1] = see(i, d.map((v) => -v * l)), [x2, y2] = see(i, d.map((v) => v * l));
      svg.add('line', { x1, y1, x2, y2, class: `${c} dashed` });
      return { d, c, l };
    });
    const faces = Array.from({ length: 6 }, () => svg.add('path', { style: 'stroke:var(--card)' })), marks = svg.add('path', { style: 'stroke:var(--card);stroke-width:3' });
    for (const { d, c, l } of axes) { const [x, y] = see(i, d.map((v) => v * l)); svg.add('circle', { cx: x, cy: y, r: 9, class: `${c} solid` }); svg.add('text', { x, y: y + 4.5, class: 'middle on strong', style: 'font-size:13px' }, (c === 'a') === (i === 0) ? '1' : '2'); }
    svg.add('text', { x: AT[i][0], y: 176, class: 'middle' }, i ? 'level, then upright' : 'upright, then level');
    return { faces, marks };
  });
  const [dx, dy, dr] = DIAL, on = (g, r = dr) => [dx + r * Math.cos(g * TAU / 360), dy - r * Math.sin(g * TAU / 360)];
  svg.add('path', { d: `M${on(0)}A${dr} ${dr} 0 0 0 ${on(180)}`, class: 'grid', style: 'stroke-width:3' });
  const done = svg.add('path', { class: 'e heavy' }), halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' }), words = svg.add('text', { x: dx, y: dy, class: 'strong middle' });
  for (const [g, x, y, c, t] of [[0, 246, 244, '', '0°'], [180, 114, 244, 'end', '180°']]) { void g; svg.add('text', { x, y, class: c }, t); }

  stage.drawn(() => {
    books.forEach(({ faces, marks }, i) => {
      const m = lies(i), where = (p) => see(i, put(m, p)).map((v) => v.toFixed(1)).join(' ');
      let n = 0, d = '';
      for (let k = 0; k < 3; k++) for (const s of [1, -1]) {
        const [a, b] = [0, 1, 2].filter((q) => q !== k), out = [0, 0, 0]; out[k] = s;
        const front = dot(put(m, out), EYE), at = (u, v) => { const p = [0, 0, 0]; p[k] = s * SIZE[k]; p[a] = u * SIZE[a]; p[b] = v * SIZE[b]; return where(p); };
        svg.show(faces[n], front > 0);
        // The cover is yellow, the back is green, and the spine is in the accent's color.
        svg.set(faces[n], { class: k === 2 ? (s > 0 ? 'b solid' : 'd solid') : k === 0 && s < 0 ? 'e solid' : 'f solid', d: `M${at(1, 1)}L${at(1, -1)}L${at(-1, -1)}L${at(-1, 1)}Z`, style: `stroke:var(--card);fill-opacity:${round(0.62 + 0.38 * Math.max(0, front), 2)}` });
        if (k === 2 && s > 0 && front > 0.03) d = `M${at(-0.6, 0.66)}L${at(0.6, 0.66)}M${at(-0.6, 0.36)}L${at(0.1, 0.36)}`;
        n++;
      }
      svg.set(marks, { d });
    });
    const [x, y] = on(size);
    svg.set(done, { d: `M${on(0)}A${dr} ${dr} 0 0 0 ${x} ${y}` });
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
    svg.set(words, {}, `${size}° each`);
  });
  stage.handle({
    at: () => on(size), to: (x, y) => { const g = Math.atan2(dy - y, x - dx) * 360 / TAU; size = snap(g < 0 ? (x > dx ? 0 : 180) : g, 10); },
    axes: [{ label: 'How large each turn is', min: 0, max: 180, step: 5, get: () => size, set: (v) => { size = v; }, say: (v) => `${v}°` }],
  });
  stage.choice({ label: 'How far the books are', options: ['Start', 'First turn', 'Both turns'], get: () => seen, set: (v) => { seen = v; } });
  stage.numbers(() => `From one book to the other: **${round(apart(), 1)}°**`);
  const ready = () => !stage.held && seen === 2;
  const go = (v) => () => { seen = 2; size = v; stage.update(); };
  return {
    checks: { quarter: () => ready() && size === 90, same: () => ready() && size === 180, small: () => ready() && size >= 5 && size <= 10 },
    solve: { quarter: go(90), same: go(180), small: go(10) },
  };
});
