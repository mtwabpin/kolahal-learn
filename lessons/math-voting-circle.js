// A point in a triangle says how many of 101 voters are in each of three groups. Beside it, three duels. In the middle of the triangle each plan loses one.
visual('math-voting-circle', (stage) => {
  const W = 360, H = 232, N = 101, P = [[116, 30], [14, 206], [218, 206]], COLOR = ['a', 'b', 'd'], NAMES = ['A', 'B', 'C'];
  const ORDERS = [[0, 1, 2], [1, 2, 0], [2, 0, 1]], DOT = [[290, 62], [330, 160], [250, 160]];
  let share = [18, 62, 21], first = 0; // voters in each group, and which pair meets first: A and B, B and C, C and A
  const at = () => [0, 1].map((k) => share.reduce((s, n, i) => s + n * P[i][k], 0) / N);
  /** How many of the voters like plan i better than plan k. */
  const votes = (i, k) => share.reduce((s, n, g) => s + (ORDERS[g].indexOf(i) < ORDERS[g].indexOf(k) ? n : 0), 0);
  const wins = (i, k) => votes(i, k) * 2 > N;
  const best = () => { const i = [0, 1, 2].findIndex((x) => [0, 1, 2].every((y) => x === y || wins(x, y))); return i; };
  const pair = () => [first, (first + 1) % 3, (first + 2) % 3];
  function course() { const [x, y, z] = pair(), w = wins(x, y) ? x : y, l = w === x ? y : x, e = wins(w, z) ? w : z; return { w, l, z, e, other: e === w ? z : w }; }
  function put(x, y) {
    const [[x1, y1], [x2, y2], [x3, y3]] = P, d = (y2 - y3) * (x1 - x3) + (x3 - x2) * (y1 - y3);
    let a = ((y2 - y3) * (x - x3) + (x3 - x2) * (y - y3)) / d, b = ((y3 - y1) * (x - x3) + (x1 - x3) * (y - y3)) / d, l = [a, b, 1 - a - b].map((v) => Math.max(0, v));
    const sum = l[0] + l[1] + l[2];
    l = l.map((v) => v / sum * N);
    const low = l.map(Math.floor), order = [0, 1, 2].sort((i, k) => (l[k] - low[k]) - (l[i] - low[i]));
    for (let k = 0, more = N - low[0] - low[1] - low[2]; k < more; k++) low[order[k]]++;
    share = low;
  }
  const set = (i, v) => { const rest = N - v, [j, k] = [0, 1, 2].filter((x) => x !== i), s = share[j] + share[k]; const a = Math.round(s ? rest * share[j] / s : rest / 2); share[i] = v; share[j] = a; share[k] = rest - a; };

  const svg = stage.svg(W, H, 'A triangle with a point whose place says how large three groups of voters are, and beside it the three plans A, B and C with an arrow from the winner of each duel to the loser');
  const mid = (i, k) => [0, 1].map((d) => (P[i][d] + P[k][d]) / 2), d = (l) => `M${l.map((p) => p.join(' ')).join('L')}Z`;
  const parts = [d([P[0], mid(0, 1), mid(0, 2)]), d([P[1], mid(0, 1), mid(1, 2)]), d([P[2], mid(0, 2), mid(1, 2)]), d([mid(0, 1), mid(1, 2), mid(0, 2)])].map((path, i) => svg.add('path', { d: path, class: `${COLOR[i] ?? 'c'} area plain` }));
  svg.add('path', { d: d([mid(0, 1), mid(1, 2), mid(0, 2)]), class: 'dashed', style: 'stroke:var(--muted);fill:none' });
  svg.add('path', { d: d(P), style: 'stroke:var(--text);fill:none;stroke-width:1.5' });
  const corner = [[116, 20, 'middle'], [8, 225, ''], [226, 225, 'end']].map(([x, y, c], i) => svg.add('text', { x, y, class: c }, ''));
  const halo = svg.add('circle', { r: 15, class: 'e halo' }), grip = svg.add('circle', { r: 9, class: 'e grip' });
  const arrows = [0, 1, 2].map(() => svg.arrow('heavy')), counts = [0, 1, 2].map(() => svg.add('text', { class: 'middle' }));
  NAMES.forEach((n, i) => { svg.add('circle', { cx: DOT[i][0], cy: DOT[i][1], r: 15, class: `${COLOR[i]} solid` }); svg.add('text', { x: DOT[i][0], y: DOT[i][1] + 5, class: 'middle strong', style: 'fill:var(--card);stroke:none' }, n); });
  const say1 = svg.add('text', { x: 290, y: 205, class: 'middle strong' });
  stage.drawn(() => {
    const b = best(), [x, y] = at();
    parts.forEach((e, i) => svg.set(e, { style: `fill-opacity:${(b < 0 ? 3 : b) === i ? 0.55 : 0.1}` }));
    corner.forEach((e, i) => svg.set(e, {}, `${share[i]}: ${ORDERS[i].map((k) => NAMES[k]).join(', ')}`));
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
    [[0, 1, 334, 104], [1, 2, 290, 184], [2, 0, 246, 104]].forEach(([i, k, tx, ty], n) => {
      const [w, l] = wins(i, k) ? [i, k] : [k, i], [p, q] = [DOT[w], DOT[l]], s = Math.hypot(q[0] - p[0], q[1] - p[1]), u = [(q[0] - p[0]) / s, (q[1] - p[1]) / s];
      arrows[n].to(p[0] + u[0] * 17, p[1] + u[1] * 17, q[0] - u[0] * 18, q[1] - u[1] * 18, 13);
      svg.set(arrows[n].line, { class: `${COLOR[w]} heavy` }); svg.set(arrows[n].head, { class: `${COLOR[w]} heavy solid` });
      svg.set(counts[n], { x: tx, y: ty }, `${votes(w, l)}:${votes(l, w)}`);
    });
    svg.set(say1, { class: `middle strong ${b < 0 ? 'c' : COLOR[b]}` }, b < 0 ? 'a circle' : `${NAMES[b]} beats both`);
  });
  stage.numbers(() => { const c = course(); return `first **${NAMES[c.w]}** beats ${NAMES[c.l]} | then **${NAMES[c.e]}** beats ${NAMES[c.other]} | chosen: **${NAMES[c.e]}**`; });
  stage.handle({ at, to: put, axes: [0, 1, 2].slice(0, 2).map((i) => ({ label: `Voters with the order ${ORDERS[i].map((k) => NAMES[k]).join(', ')}`, min: 0, max: N, step: 1, get: () => share[i], set: (v) => set(i, v) })) });
  stage.choice({ label: 'Which two meet first', options: ['A–B first', 'B–C first', 'C–A first'], get: () => first, set: (i) => { first = i; } });
  return {
    checks: { clear: () => !stage.held && best() === 0, circle: () => !stage.held && best() < 0, order: () => !stage.held && best() < 0 && course().e === 0 },
    solve: {
      clear: () => { share = [63, 19, 19]; stage.update(); }, circle: () => { share = [36, 33, 32]; stage.update(); }, order: () => { if (best() >= 0) share = [36, 33, 32]; first = 1; stage.update(); },
    },
  };
});
