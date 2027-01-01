// An election as in Raft: the leader, machine 3, has failed. Each of the others waits a time that a finger sets, and then asks for votes. Messages take 20 ms for each step from line to line.
visual('computers-agree-election', (stage) => {
  const INK = 'stroke:none;fill:var(--text)', LIVE = [0, 1, 3, 4], DEAD = 2, HOP = 20, LESS = 150, MOST = 300, NEED = 3;
  const Y = [44, 103, 160, 217, 276], C = ['a', 'b', 'f', 'd', 'e'], X = (t) => 42 + t * 0.58;
  const waits = [230, 170, 0, 260, 290];
  let seed = 7;
  const way = (i, j) => HOP * Math.abs(i - j);
  /**
   * One term, message by message. Who has waited long enough without hearing anything votes for itself and asks the others. A machine gives its one vote
   * to the first who asks. Gives for each machine whom it voted for and when, the votes that came back, and the leader with the moment of its third vote.
   */
  const election = () => {
    const vote = {}, asks = [], counted = {};
    const events = LIVE.map((i) => ({ t: waits[i], kind: 2, i }));
    let leader = null;
    while (events.length) {
      events.sort((p, q) => p.t - q.t || p.kind - q.kind || p.i - q.i); // what arrives in the last moment still counts
      const { t, kind, i, from } = events.shift();
      if (kind === 2) {
        if (vote[i]) continue;
        vote[i] = { to: i, t };
        counted[i] = [i];
        for (const j of LIVE) if (j !== i) events.push({ t: t + way(i, j), kind: 0, i: j, from: i });
      } else if (kind === 0) {
        const yes = !vote[i];
        asks.push({ from, to: i, t, yes });
        if (!yes) continue;
        vote[i] = { to: from, t };
        events.push({ t: t + way(i, from), kind: 1, i: from, from: i });
      } else {
        counted[i].push(from);
        if (counted[i].length === NEED) leader = { i, t };
      }
    }
    return { vote, asks, counted, leader };
  };
  const svg = stage.svg(360, 322, 'Five lines through time, one for each machine. Arrows ask for votes and bring them back'), g = svg.group();
  const text = (x, y, words, c = '', style = null) => g.add('text', { x, y, class: c, style }, words);
  const arrow = (x1, y1, x2, y2, c, more = {}) => {
    const l = Math.hypot(x2 - x1, y2 - y1), [ux, uy] = [(x2 - x1) / l, (y2 - y1) / l];
    g.add('line', { x1, y1, x2: x2 - ux * 6, y2: y2 - uy * 6, class: c, ...more });
    g.add('path', { d: `M${round(x2, 1)} ${round(y2, 1)}l${round(-ux * 8 + uy * 4, 1)} ${round(-uy * 8 - ux * 4, 1)}l${round(-uy * 8, 1)} ${round(ux * 8, 1)}z`, class: `${c.split(' ')[0]} solid plain`, ...more });
  };
  stage.drawn(() => {
    g.clear();
    const { vote, asks, counted, leader } = election();
    for (const t of [0, 150, 300]) { g.add('line', { x1: X(t), x2: X(t), y1: 26, y2: 298, class: 'grid' }); text(X(t), 314, t ? `${t} ms` : '0', 'middle'); }
    for (const i of LIVE) {
      const v = vote[i];
      g.add('line', { x1: X(0), x2: 346, y1: Y[i], y2: Y[i], class: 'f', style: 'stroke-opacity:.5' });
      g.add('line', { x1: X(0), x2: X(v.t), y1: Y[i], y2: Y[i], class: 'f heavy' });
      g.add('line', { x1: X(v.t), x2: 346, y1: Y[i], y2: Y[i], class: `${C[v.to]} heavy` });
      text(14, Y[i] + 5, i + 1, `${C[i]} strong middle`);
    }
    text(14, Y[DEAD] + 5, 3, 'f strong middle');
    g.add('path', { d: `M${X(0) - 6} ${Y[DEAD] - 6}l12 12m0 -12l-12 12`, class: 'c bold' });
    text(X(0) + 14, Y[DEAD] + 5, 'failed', 'c');
    for (const a of asks) {
      const s = Math.sign(a.to - a.from) * 4, more = a.yes ? {} : { style: 'opacity:.35' };
      arrow(X(a.t - way(a.from, a.to)), Y[a.from] + s, X(a.t), Y[a.to] - s, C[a.from], more);
      if (a.yes) { const from = X(a.t), to = X(a.t + way(a.from, a.to)); g.add('line', { x1: from, y1: Y[a.to] - s, x2: to, y2: Y[a.from] + s, class: `${C[a.from]} dashed` }); }
    }
    for (const i of LIVE) {
      if (counted[i]) {
        text(352, Y[i] - 11, `${counted[i].length} vote${counted[i].length > 1 ? 's' : ''}`, `${C[i]} end strong`);
        if (leader?.i === i) { g.add('circle', { cx: X(leader.t), cy: Y[i], r: 6, class: `${C[i]} dot` }); text(352, Y[i] + 20, 'leads', 'end', `${INK};font-weight:600`); }
      }
      g.add('circle', { cx: X(waits[i]), cy: Y[i], r: 14, class: `${C[i]} halo` });
      g.add('circle', { cx: X(waits[i]), cy: Y[i], r: 8, class: `${C[i]} grip` });
    }
  });
  for (const i of LIVE) {
    stage.handle({
      at: () => [X(waits[i]), Y[i]], way: 'sideways', to: (x) => { waits[i] = limit(snap((x - 42) / 0.58, 10), LESS, MOST); },
      axes: [{ label: `Machine ${i + 1} waits`, min: LESS, max: MOST, step: 10, get: () => waits[i], set: (v) => { waits[i] = v; }, say: (v) => `${v} ms` }],
    });
  }
  stage.numbers(() => { const { leader, counted } = election(); return leader ? `Term 2: **machine ${leader.i + 1}** leads from ${leader.t} ms` : `Term 2: **no leader**, at most ${Math.max(...Object.values(counted).map((l) => l.length))} of 5 votes`; });
  stage.buttons([['New random waits', () => { for (const i of LIVE) { seed = (seed * 16807) % 2147483647; waits[i] = LESS + 10 * (seed % 16); } }]]);
  const go = (...v) => () => { LIVE.forEach((i, k) => { waits[i] = v[k]; }); stage.update(); };
  const askers = () => Object.keys(election().counted).length;
  return {
    checks: {
      five: () => !stage.held && election().leader?.i === 4,
      split: () => !stage.held && !election().leader,
      two: () => !stage.held && askers() === 2 && !!election().leader,
    },
    solve: { five: go(230, 210, 260, 150), split: go(230, 160, 260, 150), two: go(160, 150, 260, 290) },
  };
});
