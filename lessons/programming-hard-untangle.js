// Better step by step, and stuck: a round tour on a map. A pull from one town to another joins the two and turns the part between round (2-opt), if that is shorter.
visual('programming-hard-untangle', (stage) => {
  const W = 360, H = 300, AT = [[143, 230], [181, 46], [278, 81], [318, 190], [70, 266], [33, 154], [158, 159], [312, 266], [107, 32]], NAMES = 'ABCDEFGHI', N = 9;
  // Some tours by chance. From the first two, always taking the best change ends at a tour that isn't the shortest.
  const STARTS = [[5, 4, 8, 2, 1, 7, 3, 0, 6], [8, 7, 3, 5, 2, 4, 1, 6, 0], [4, 3, 5, 0, 7, 6, 8, 2, 1], [6, 2, 8, 3, 0, 7, 5, 4, 1], [6, 3, 4, 1, 5, 2, 0, 7, 8]];
  let begun = 0, tour = [...STARTS[0]], drag = null, last = ''; // last: what the last pull did
  const far = (a, b) => Math.hypot(AT[a][0] - AT[b][0], AT[a][1] - AT[b][1]), km = (v) => Math.round(v / 10);
  const length = (t) => t.reduce((s, a, i) => s + far(a, t[(i + 1) % N]), 0);
  /** The shortest tour of all, worked out once: the best way through each set of towns to each end. */
  const BEST = (() => {
    const all = 1 << (N - 1), d = Array.from({ length: all }, () => Array(N - 1).fill(Infinity));
    for (let i = 0; i < N - 1; i++) d[1 << i][i] = far(N - 1, i);
    for (let m = 1; m < all; m++) for (let i = 0; i < N - 1; i++) if (d[m][i] < Infinity) for (let j = 0; j < N - 1; j++) if (!(m >> j & 1)) d[m | 1 << j][j] = Math.min(d[m | 1 << j][j], d[m][i] + far(i, j));
    return Math.min(...d[all - 1].map((v, i) => v + far(i, N - 1)));
  })();
  /** The tour with the part from place i + 1 to place j turned round: then the towns at i and j are neighbors, and those at i + 1 and j + 1. */
  const turned = (t, i, j) => [...t.slice(0, i + 1), ...t.slice(i + 1, j + 1).reverse(), ...t.slice(j + 1)];
  /** The shorter of the two tours in which a and b are neighbors. */
  function join(t, a, b) {
    const [i, j] = [t.indexOf(a), t.indexOf(b)].sort((p, q) => p - q);
    if (j - i === 1 || j - i === N - 1) return null;
    const two = [turned(t, i, j)];
    two.push(i ? turned(t, i - 1, j - 1) : turned(t, j - 1, N - 1));
    return two.sort((p, q) => length(p) - length(q))[0];
  }
  const changes = () => { const out = []; for (let a = 0; a < N; a++) for (let b = a + 1; b < N; b++) { const t = join(tour, a, b); if (t && length(t) < length(tour) - 0.5) out.push([length(t), t, a, b]); } return out.sort((p, q) => p[0] - q[0]); };
  const near = (x, y, but) => { const list = AT.map(([p, q], i) => [Math.hypot(p - x, q - y), i]).filter(([, i]) => i !== but).sort((p, q) => p[0] - q[0]); return list[0][0] < 34 ? list[0][1] : null; };
  function pull(a, b) {
    const t = join(tour, a, b);
    if (!t) { last = `${NAMES[a]} and ${NAMES[b]} are joined already`; return; }
    const more = length(t) - length(tour);
    if (more < -0.5) { tour = t; last = `[d:${NAMES[a]} to ${NAMES[b]}: shorter]`; } else last = `[c:${NAMES[a]} to ${NAMES[b]} would be longer]`;
  }
  const svg = stage.svg(W, H, 'Nine towns on a map with a round tour through all of them'), shapes = svg.group(), INK = 'stroke:none;fill:var(--text);font-weight:600';
  stage.drawn(() => {
    shapes.clear();
    const good = length(tour) < BEST + 0.5, stuck = !changes().length, goal = drag && near(drag.x, drag.y, drag.a);
    shapes.add('path', { d: `M${tour.map((i) => AT[i].join(' ')).join('L')}Z`, class: `${good ? 'd' : stuck ? 'b' : 'a'} heavy`, style: 'stroke-linejoin:round' });
    if (drag) { const [x, y] = goal === null ? [drag.x, drag.y] : AT[goal]; shapes.add('line', { x1: AT[drag.a][0], y1: AT[drag.a][1], x2: x, y2: y, class: 'e heavy dashed' }); }
    AT.forEach(([cx, cy], i) => {
      const on = drag && (drag.a === i || goal === i);
      shapes.add('circle', { cx, cy, r: 14, style: 'fill:var(--card);stroke:none' });
      shapes.add('circle', { cx, cy, r: 14, class: on ? 'e area heavy' : 'f area bold' });
      shapes.add('text', { x: cx, y: cy + 5, class: 'middle', style: INK }, NAMES[i]);
    });
  });
  AT.forEach((at, i) => stage.handle({
    at: () => at, to: (x, y) => { drag = { a: i, x: limit(x, 4, W - 4), y: limit(y, 4, H - 4) }; },
    axes: [{ label: `Join town ${NAMES[i]} to`, min: 0, max: N - 1, step: 1, get: () => tour[(tour.indexOf(i) + 1) % N], set: (v) => { if (v !== i) pull(i, v); }, say: (v) => NAMES[v] }],
  }));
  stage.again.push(() => { if (drag && !stage.held) { const b = near(drag.x, drag.y, drag.a); if (b !== null) pull(drag.a, b); drag = null; stage.draw(); } });
  stage.numbers(() => {
    const n = changes().length, good = length(tour) < BEST + 0.5;
    return `tour: **${km(length(tour))} km** | ${good ? '[d:the shortest of all]' : n ? `${n} ${n === 1 ? 'pull makes' : 'pulls make'} it shorter` : '[b:no single pull helps]'} | ${last || 'pull from town to town'}`;
  });
  let going = false, wait = 0;
  const one = () => { const c = changes()[0]; if (c) { tour = c[1]; last = `[d:${NAMES[c[2]]} to ${NAMES[c[3]]}: shorter]`; } else going = false; };
  const clock = stage.motion((s) => { if (!going) { clock.rest(); return; } wait += s; if (wait > 0.5) { wait = 0; one(); stage.update(); } }, { go: false });
  stage.buttons([['By itself', () => { going = true; wait = 0.5; if (stage.calm) { while (going) one(); } else clock.go(); }], ['Another start', () => { going = false; begun = (begun + 1) % STARTS.length; tour = [...STARTS[begun]]; last = ''; }]]);
  const settle = () => { let c; while ((c = changes()[0])) tour = c[1]; };
  return {
    checks: { shorter: () => !stage.held && km(length(tour)) <= 112, stuck: () => !stage.held && !changes().length, best: () => !stage.held && length(tour) < BEST + 0.5 },
    solve: {
      shorter: () => { while (km(length(tour)) > 112) tour = changes()[0][1]; stage.update(); }, stuck: () => { settle(); stage.update(); },
      best: () => { begun = 2; tour = [...STARTS[2]]; settle(); stage.update(); },
    },
    film: {
      shorter: async (film) => { while (km(length(tour)) > 112) { const [, , a, b] = changes()[0]; await film.move(AT[a], AT[b], 0.9); } },
      stuck: async (film) => { while (changes().length) { const [, , a, b] = changes()[0]; await film.move(AT[a], AT[b], 0.9); } },
      best: async (film) => { for (let k = 0; k < 4 && length(tour) > BEST + 0.5; k++) { await film.press('Another start', 0.5); await film.press('By itself', 3.2); } },
    },
  };
});
