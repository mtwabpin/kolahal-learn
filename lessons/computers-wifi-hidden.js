// A router between two phones, each with the circle in which it is heard. A finger pulls one phone, and below are the blocks that both send, and what arrives at the router.
visual('computers-wifi-hidden', (stage) => {
  const R = 112, ROUTER = [180, 100], ANA = [88, 104];
  // All times in steps. A block, the short question, the router's short yes, its short answer after a block, and the pause before yes and answer.
  const BLOCK = 42, ASK = 5, YES = 5, GOT = 5, GAP = 2, SHOWN = 420;
  let ben = [138, 46], ask = false;
  const far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), hidden = () => far(ben, ANA) > R;
  /**
   * Both phones send to the router. Before each try a phone waits a number of steps drawn by lot, which only runs while it hears nobody. If no answer comes,
   * it draws from twice as many. After a block that got through it has nothing to send for a while. The router is heard by both.
   */
  function run(until) {
    let seed = 4711;
    const lot = (n) => { seed = (seed * 16807) % 2147483647; return seed % n; };
    const phones = [0, 1].map(() => ({ range: 16, wait: 4 + lot(12), state: 'wait', from: 0, to: 0, hold: 0 })), router = { from: -1, to: -1 }, parts = [];
    const add = (who, kind, from, to) => { const p = { who, kind, from, to, broken: false }; parts.push(p); return p; };
    for (let t = 0; t < until; t++) {
      // What has ended by now.
      phones.forEach((p, i) => {
        if (p.state === 'sends' && t >= p.to) {
          if (p.part.broken) { p.range = Math.min(p.range * 2, 1024); p.wait = 6 + lot(p.range); p.state = 'wait'; return; }
          const yes = p.part.kind === 'ask', long = yes ? YES : GOT;
          Object.assign(router, { from: t + GAP, to: t + GAP + long });
          add(2, yes ? 'yes' : 'got', t + GAP, t + GAP + long);
          if (yes) { p.state = 'starts'; p.to = t + 2 * GAP + YES; phones[1 - i].hold = p.to + BLOCK + GAP + GOT; } else { p.range = 16; p.wait = 30 + lot(50); p.state = 'wait'; }
        } else if (p.state === 'starts' && t >= p.to) { p.state = 'sends'; p.part = add(i, 'block', t, t + BLOCK); p.to = t + BLOCK; }
      });
      const talks = phones.map((p) => p.state === 'sends');
      // The pause before the router speaks is shorter than any wait, so nobody begins in it.
      const quiet = (i) => !(router.from - GAP <= t && router.to > t) && phones[i].hold <= t && !(talks[1 - i] && !hidden());
      const begin = [0, 1].filter((i) => phones[i].state === 'wait' && quiet(i) && phones[i].wait-- <= 0);
      for (const i of begin) { const p = phones[i], long = ask ? ASK : BLOCK; p.state = 'sends'; p.to = t + long; p.part = add(i, ask ? 'ask' : 'block', t, t + long); }
      // Two that talk at once break each other at the router.
      if (phones.every((p) => p.state === 'sends')) for (const p of phones) p.part.broken = true;
    }
    return parts;
  }
  const memory = {};
  /** In the long run: the part of the blocks that arrive broken, and the part of the time in which a block gets through. */
  function long() {
    return memory[`${hidden()} ${ask}`] ??= (() => {
      const all = run(60000).filter((p) => p.kind === 'block'), lost = all.filter((p) => p.broken).length;
      return { lost: lost / all.length, good: (all.length - lost) * BLOCK / 60000 };
    })();
  }

  const W = 360, H = 306, FLOOR = 196, T = (t) => 62 + t / SHOWN * 294, ROWS = [214, 274, 244], COLORS = ['a', 'b', 'd'];
  const svg = stage.svg(W, H, 'A router and two phones on a map, and three rows with what Ana sends, what arrives at the router and what Ben sends');
  const cut = svg.add('clipPath', { id: 'wifi-hidden-map' });
  cut.append(svg.add('rect', { x: 4, y: 4, width: 352, height: FLOOR - 4, rx: 10 }));
  svg.add('rect', { x: 4, y: 4, width: 352, height: FLOOR - 4, rx: 10, class: 'f' });
  const map = svg.group({ 'clip-path': 'url(#wifi-hidden-map)' });
  const aCircle = map.add('circle', { cx: ANA[0], cy: ANA[1], r: R, class: 'a area', style: 'fill-opacity:.16' }), bCircle = map.add('circle', { r: R, class: 'b area', style: 'fill-opacity:.16' });
  const way = svg.add('path', { class: 'f dashed bold' });
  const phone = (g, c) => { g.add('rect', { x: -9, y: -15, width: 18, height: 30, rx: 4, class: `${c} bold`, style: 'fill:var(--card)' }); g.add('path', { d: 'M-3 10h6', class: c }); };
  const a = svg.group({ transform: `translate(${ANA})` }); phone(a, 'a'); a.add('text', { x: 0, y: 32, class: 'middle a strong' }, 'Ana');
  const box = svg.group({ transform: `translate(${ROUTER})` });
  box.add('rect', { x: -19, y: -2, width: 38, height: 14, rx: 4, class: 'd area bold' }); box.add('path', { d: 'M-12 -2V-18M12 -2V-18M-4 7h8', class: 'd bold' }); box.add('text', { x: 0, y: 30, class: 'middle d strong' }, 'router');
  const halo = svg.add('circle', { r: 22, class: 'b halo' }), b = svg.group(); phone(b, 'b');
  const bName = svg.add('text', { class: 'middle b strong' }, 'Ben');
  ['Ana', 'Ben', 'arrives'].forEach((n, i) => { svg.add('text', { x: 4, y: ROWS[i] + 15, class: `${COLORS[i]} strong` }, n); svg.add('path', { d: `M62 ${ROWS[i] + 21}H356`, class: 'grid' }); });
  const rows = svg.group();
  function draw() {
    for (const e of [halo, bCircle]) svg.set(e, { cx: ben[0], cy: ben[1] });
    svg.set(b.root, { transform: `translate(${ben[0]} ${ben[1]})` });
    // His name goes to the first place beside him where nothing else is.
    const [nx, ny] = [[0, 35], [0, -26], [36, 5], [-36, 5]].map(([x, y]) => [ben[0] + x, ben[1] + y])
      .find(([x, y]) => x > 20 && x < 340 && y > 18 && y < FLOOR - 6 && [[68, 84, 108, 142], [154, 78, 206, 136]].every(([l, t, r, u]) => x + 14 < l || x - 14 > r || y + 3 < t || y - 12 > u)) ?? [ben[0], ben[1] + 35];
    svg.set(bName, { x: nx, y: ny });
    svg.set(way, { d: hidden() ? '' : `M${ANA[0]} ${ANA[1]}L${ben[0]} ${ben[1]}` });
    rows.clear();
    const bar = (p, row, c) => {
      const x = T(p.from), w = Math.min(T(p.to), 356) - x;
      if (w < 1) return;
      rows.add('rect', { x, y: ROWS[row], width: w, height: 18, rx: 2.5, class: `${c} solid plain` });
      if (row === 2 && p.broken && w > 16) rows.add('path', { d: `M${x + w / 2 - 5} ${ROWS[row] + 4}l10 10m0 -10l-10 10`, style: 'stroke:var(--card);stroke-width:2.5' });
    };
    // At the router two that overlap are one piece of noise.
    let noise = null;
    for (const p of run(SHOWN).sort((x, y) => x.from - y.from)) {
      if (p.who === 2) { bar(p, 2, 'd'); continue; }
      bar(p, p.who, COLORS[p.who]);
      if (!p.broken) bar(p, 2, COLORS[p.who]);
      else if (noise && p.from < noise.to) { noise.to = Math.max(noise.to, p.to); bar(noise, 2, 'c'); noise = null; }
      else noise = { ...p };
    }
  }
  stage.drawn(draw);
  /** Ben stays on the map, off Ana and the router, and where the router hears him. */
  function put(x, y) {
    let p = [limit(x, 20, 340), limit(y, 22, 178)];
    for (const [q, near] of [[ROUTER, 44], [ANA, 44]]) { const d = far(p, q) || 1; if (d < near) p = [q[0] + (p[0] - q[0]) / d * near, q[1] + (p[1] - q[1]) / d * near]; }
    const d = far(p, ROUTER);
    if (d > R - 4) p = [ROUTER[0] + (p[0] - ROUTER[0]) / d * (R - 4), ROUTER[1] + (p[1] - ROUTER[1]) / d * (R - 4)];
    ben = [limit(p[0], 20, 340), limit(p[1], 22, 178)];
  }
  stage.handle({ at: () => ben, to: put, axes: [
    { label: 'Ben to the right', min: 72, max: 288, step: 4, get: () => ben[0], set: (v) => put(v, ben[1]), say: () => (hidden() ? 'Ana can\'t hear him' : 'Ana hears him') },
    { label: 'Ben down', min: 22, max: 178, step: 4, get: () => ben[1], set: (v) => put(ben[0], v), say: () => (hidden() ? 'Ana can\'t hear him' : 'Ana hears him') }] });
  stage.numbers(() => { const l = long(); return `[c:broken] ${say(l.lost * 100, 0)}% of the blocks | gets through ${say(l.good * 100, 0)}% of the time`; });
  stage.choice({ label: 'Asking', options: ['Send at once', 'Ask first'], get: () => Number(ask), set: (i) => { ask = i === 1; } });
  const set = (p, q) => () => { ben = p; ask = q; stage.update(); };
  return {
    checks: { apart: () => !stage.held && hidden() && !ask, asked: () => !stage.held && hidden() && ask, near: () => !stage.held && !hidden() && !ask },
    solve: { apart: set([268, 88], false), asked: set([268, 88], true), near: set([138, 46], false) },
  };
});
