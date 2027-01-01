// The band of 2.4 GHz with a hill for each network, and under it when each one sends. A finger pulls its own network to another channel.
visual('computers-wifi-channels', (stage) => {
  const STEP = 5, CLEAR = 25, LONG = 9, SHOWN = 130; // MHz between two channels; from how many MHz on two middles count as clear; the length of a block and of the strip, in units of time
  const middle = (c) => 2407 + STEP * c;
  const NEAR = [{ name: 'Ana', c: 1, color: 'a' }, { name: 'Ben', c: 11, color: 'b' }, { name: 'Chi', c: 6, color: 'd' }];
  let own = 3, third = false;
  const nets = () => [{ name: 'you', c: own, color: 'e' }, ...NEAR.slice(0, third ? 3 : 2)];
  const same = (p, q) => p.c === q.c, partly = (p, q) => !same(p, q) && Math.abs(middle(p.c) - middle(q.c)) < CLEAR;
  /**
   * When each network sends. You have something to send all the time, the neighbors with pauses. Before each block comes a short wait drawn by lot, and it only runs
   * while nobody on the same channel sends. Networks that overlap partly don't hear each other. A block is broken if one of those sends at the same moment.
   */
  function run(list, until) {
    let seed = 7;
    const lot = (n) => { seed = (seed * 16807) % 2147483647; return seed % n; };
    const next = (i) => ({ pause: i ? 4 + lot(32) : 0, wait: 1 + lot(4) }), state = list.map((_, i) => ({ ...next(i), end: -1 })), blocks = [];
    for (let t = 0; t < until; t++) {
      const busy = list.map((n) => list.some((m, j) => same(n, m) && state[j].end > t));
      const first = [...list.keys()].filter((i) => !busy[i]);
      state.forEach((s) => { if (s.end <= t && s.pause > 0) s.pause--; });
      for (const i of first) {
        if (state[i].pause > 0) continue;
        if (state[i].wait-- > 0) continue;
        // Two on one channel whose waits end together: the one drawn first goes, the other waits. That leaves out a rare clash.
        if (list.some((m, j) => same(list[i], m) && state[j].end > t)) { state[i].wait = 1; continue; }
        state[i] = { ...next(i), end: t + LONG };
        blocks.push({ i, t, broken: false });
      }
    }
    for (const b of blocks) b.broken = blocks.some((o) => partly(list[b.i], list[o.i]) && Math.abs(o.t - b.t) < LONG);
    return blocks;
  }
  const mine = () => { const all = run(nets(), 6000).filter((b) => b.i === 0); return { air: all.length * LONG / 6000, lost: all.filter((b) => b.broken).length / all.length }; };

  const W = 360, H = 286, L = 24, BASE = 138, TOP = 160, ROW = 30, X = (f) => L + (f - 2398) * 4, T = (t) => 52 + t / SHOWN * (W - 60);
  const svg = stage.svg(W, H, 'Networks as hills on a scale of channels, and below it the blocks that each one sends, one after the other in time');
  const hill = (c, tall) => { const x = X(middle(c)); return `M${x - 50} ${BASE}L${x - 32} ${BASE - tall}H${x + 32}L${x + 50} ${BASE}Z`; };
  const TALL = [104, 62, 62, 62], shapes = svg.group(), rows = svg.group();
  svg.add('path', { d: `M4 ${BASE}H356`, class: 'f bold' });
  const numbers = Array.from({ length: 11 }, (_, i) => svg.add('text', { x: X(middle(i + 1)), y: BASE + 15, class: 'middle' }, i + 1));
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const gripY = BASE - TALL[0];
  function draw() {
    shapes.clear(); rows.clear();
    const list = nets();
    for (let i = list.length - 1; i >= 0; i--) shapes.add('path', { d: hill(list[i].c, TALL[i]), class: `${list[i].color} area bold` });
    // Where the own hill and another one partly lie on each other. The sides have the same slope up to the height of the lower one.
    list.slice(1).forEach((n, k) => {
      if (!partly(list[0], n)) return;
      const low = TALL[k + 1], slope = 18 / low, mySlope = 18 / TALL[0], left = own < n.c, xn = X(middle(n.c)), xo = X(middle(own)), s = left ? 1 : -1;
      // From the foot of the neighbor's near side up to where the two sides meet, or along its top.
      const foot = xn - s * 50, mine_ = xo + s * 50, gap = s * (mine_ - foot), meet = gap / (slope + mySlope);
      const d = meet >= low
        ? `M${foot} ${BASE}L${xn - s * 32} ${BASE - low}L${mine_ - s * mySlope * low} ${BASE - low}L${mine_} ${BASE}Z`
        : `M${foot} ${BASE}L${foot + s * slope * meet} ${BASE - meet}L${mine_} ${BASE}Z`;
      shapes.add('path', { d, class: 'c area bold', style: 'fill-opacity:.55' });
    });
    list.forEach((n, i) => {
      const along = list.slice(1).filter((m) => m.c === own).length;
      // Two channels away the side of the own hill would go through the name, so it moves off to the other side.
      const off = Math.abs(n.c - own) === 2 ? 16 * Math.sign(n.c - own) : 0;
      if (i) shapes.add('text', { x: X(middle(n.c)) + off, y: BASE - (same(n, list[0]) && along ? 12 : TALL[i] + 8), class: `middle ${n.color} strong` }, n.name);
      const y = TOP + 10 + i * ROW;
      rows.add('text', { x: 8, y: y + 15, class: `${n.color} strong` }, n.name);
      rows.add('path', { d: `M52 ${y + 20}H352`, class: 'grid' });
    });
    for (const b of run(list, SHOWN)) {
      const y = TOP + 10 + b.i * ROW, x = T(b.t), w = Math.min(T(b.t + LONG), 352) - x;
      rows.add('rect', { x: x + 0.5, y, width: Math.max(1, w - 1), height: 18, rx: 3, class: `${b.broken ? 'c' : list[b.i].color} solid plain` });
      if (b.broken && w > 20) rows.add('path', { d: `M${x + w / 2 - 5} ${y + 4}l10 10m0 -10l-10 10`, style: 'stroke:var(--card);stroke-width:2.5' });
    }
    numbers.forEach((e, i) => svg.set(e, { class: `middle ${i + 1 === own ? 'e strong' : ''}` }));
    for (const e of [halo, grip]) svg.set(e, { cx: X(middle(own)), cy: gripY });
  }
  stage.drawn(draw);
  const set = (v) => { own = limit(Math.round(v), 1, 11); };
  stage.handle({ at: () => [X(middle(own)), gripY], way: 'sideways', to: (x) => set(((x - L) / 4 + 2398 - 2407) / STEP), axes: [{ label: 'Your channel', min: 1, max: 11, step: 1, get: () => own, set }] });
  stage.numbers(() => { const m = mine(); return `[e:You] on ${own}: on air ${say(m.air * 100, 0)}% of the time | [c:broken] ${say(m.lost * 100, 0)}% of your blocks`; });
  stage.choice({ label: 'Neighbors', options: ['Two neighbors', 'Three neighbors'], get: () => Number(third), set: (i) => { third = i === 1; } });
  const put = (c, t) => () => { own = c; third = t; stage.update(); };
  const clear = () => nets().slice(1).every((n) => !partly(n, nets()[0]));
  return {
    checks: { free: () => !stage.held && !third && own === 6, between: () => !stage.held && third && !clear(), share: () => !stage.held && third && clear() },
    solve: { free: put(6, false), between: put(4, true), share: put(1, true) },
  };
});
