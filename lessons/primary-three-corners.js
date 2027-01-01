// A triangle whose upper corner is pulled over squared paper. Each corner says whether it is sharp, right or blunt, beside the dashed corner of a sheet of paper.
visual('primary-three-corners', (stage) => {
  const U = 30, X = 30, FOOT = 268, A = [2, 0], B = [8, 0]; // the grid, and the two corners that stay
  let tip = [0, 4];
  const px = ([x, y]) => [X + x * U, FOOT - y * U], n = (p) => p.map((v) => round(v, 1)).join(' ');
  const KINDS = { sharp: 'a', right: 'd', blunt: 'b' };
  /** Sharp, right or blunt: whether the two sides at p point the same way, at a right angle, or apart. In whole squares, so it is exact. */
  const kind = (p, q, r) => { const dot = (q[0] - p[0]) * (r[0] - p[0]) + (q[1] - p[1]) * (r[1] - p[1]); return dot > 0 ? 'sharp' : dot ? 'blunt' : 'right'; };
  const kinds = () => [kind(A, B, tip), kind(B, A, tip), kind(tip, A, B)];
  const svg = stage.svg(360, 312, 'A triangle on squared paper. Its upper corner can be pulled');
  let lines = '';
  for (let x = 0; x <= 10; x++) lines += `M${X + x * U} ${FOOT}v${-8 * U}`;
  for (let y = 0; y <= 8; y++) lines += `M${X} ${FOOT - y * U}h${10 * U}`;
  svg.add('path', { d: lines, class: 'grid' });
  const shape = svg.add('path', { class: 'f area plain' });
  const corners = [0, 1, 2].map(() => ({ wedge: svg.add('path', {}), paper: svg.add('path', { class: 'dashed', style: 'stroke:var(--text)' }) }));
  const edge = svg.add('path', { class: 'bold', style: 'stroke:var(--text)' });
  const grip = svg.group();
  grip.add('circle', { r: 20, class: 'e halo' });
  grip.add('circle', { r: 9, class: 'e grip' });
  const names = [0, 1, 2].map(() => svg.add('text', { class: 'strong middle' }));
  stage.drawn(() => {
    const all = [A, B, tip], now = kinds(), d = `M${all.map((p) => n(px(p))).join('L')}Z`;
    svg.set(shape, { d });
    svg.set(edge, { d });
    corners.forEach((c, i) => {
      const p = px(all[i]), q = px(all[(i + 1) % 3]), r = px(all[(i + 2) % 3]), to = (e, l) => { const k = l / Math.hypot(e[0] - p[0], e[1] - p[1]); return [(e[0] - p[0]) * k, (e[1] - p[1]) * k]; };
      const [u, v] = [to(q, 34), to(r, 34)], side = Math.sign(u[0] * v[1] - u[1] * v[0]), plus = (w) => [p[0] + w[0], p[1] + w[1]];
      svg.set(c.wedge, { d: now[i] === 'right' ? `M${n(p)}L${n(plus(u.map((w) => w * 0.8)))}L${n(plus([0, 1].map((k) => (u[k] + v[k]) * 0.8)))}L${n(plus(v.map((w) => w * 0.8)))}Z` : `M${n(p)}L${n(plus(u))}A34 34 0 0 ${side > 0 ? 1 : 0} ${n(plus(v))}Z`, class: `${KINDS[now[i]]} area` });
      // The corner of a sheet of paper, laid against the lower side, or against the left one at the top.
      const along = to(i === 1 ? r : q, 46), turn = i === 1 ? -side : side, [a, b] = [along, [-along[1] * turn, along[0] * turn]];
      svg.set(c.paper, { d: `M${n(plus(a))}L${n(plus([a[0] + b[0], a[1] + b[1]]))}L${n(plus(b))}L${n(p)}` });
      svg.show(c.paper, now[i] !== 'right');
      const at = i === 2 ? [limit(p[0], 30, 330), p[1] - 26] : [p[0], p[1] + 26];
      svg.set(names[i], { x: at[0], y: at[1], class: `${KINDS[now[i]]} strong middle` }, now[i]);
    });
    svg.set(grip.root, { transform: `translate(${n(px(tip))})` });
  });
  const count = (k) => kinds().filter((v) => v === k).length;
  stage.numbers(() => Object.entries(KINDS).filter(([k]) => count(k)).map(([k, c]) => `[${c}:${count(k)} ${k}]`).join(' | '));
  const set = (i, low, high) => (v) => { tip = tip.map((w, k) => (k === i ? limit(Math.round(v), low, high) : w)); }, setX = set(0, 0, 10), setY = set(1, 2, 7);
  stage.handle({ at: () => px(tip), to: (x, y) => { setX((x - X) / U); setY((FOOT - y) / U); }, axes: [
    { label: 'The upper corner, left and right', min: 0, max: 10, step: 1, get: () => tip[0], set: setX, say: (v) => `${v}, corners: ${kinds().join(', ')}` },
    { label: 'The upper corner, down and up', min: 2, max: 7, step: 1, get: () => tip[1], set: setY, say: (v) => `${v}, corners: ${kinds().join(', ')}` },
  ] });
  const go = (x, y) => () => { tip = [x, y]; stage.update(); };
  return {
    checks: { sharp: () => !stage.held && count('sharp') === 3, right: () => !stage.held && count('right') === 1, top: () => !stage.held && kinds()[2] === 'blunt' },
    solve: { sharp: go(4, 6), right: go(2, 5), top: go(5, 2) },
  };
});
