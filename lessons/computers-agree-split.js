// Machines with a cable between each two. A cut is pulled through the net, and each side sees only its own machines. Who goes on: only more than half of all, or each side?
visual('computers-agree-split', (stage) => {
  const INK = 'stroke:none;fill:var(--text)', T = 20, B = 284, R = 17, PLACES = { 4: [[92, 96], [268, 90], [96, 218], [274, 210]], 5: [[78, 96], [284, 90], [180, 152], [84, 224], [280, 218]] };
  let n = 5, each = 0, top = 30, bottom = 30, pulled = false; // where the cut begins and ends. each: 1 if every side goes on
  const lineX = (y) => top + (bottom - top) * (y - T) / (B - T), side = ([x, y]) => (x < lineX(y) ? 0 : 1);
  /** How far a machine is from the cut. */
  const gap = ([x, y]) => Math.abs(x - lineX(y)) * (B - T) / Math.hypot(B - T, bottom - top);
  const free = () => PLACES[n].every((p) => gap(p) > R + 7);
  /**
   * The two sides: their machines, whether what they write counts, and who leads there in which term. Machine 1 leads in term 1. A side without it that has
   * enough votes chooses its first machine in term 2. With too few, nobody is chosen, and a leader from before stays one in name only.
   */
  const sides = () => [0, 1].map((s) => {
    const all = PLACES[n].map((_, i) => i).filter((i) => side(PLACES[n][i]) === s), on = all.length > 0 && (each === 1 || all.length > n / 2);
    return { all, on, leader: all.includes(0) ? 0 : on ? all[0] : null, term: all.includes(0) ? 1 : 2 };
  });
  const cut = () => sides().every((s) => s.all.length);
  const svg = stage.svg(360, 326, 'Machines with cables between them, and a cut through the net'), g = svg.group();
  const text = (x, y, words, c = 'middle', style = null) => g.add('text', { x, y, class: c, style }, words);
  stage.drawn(() => {
    if (!stage.held && pulled) {
      // After a pull the cut goes to the nearest place where it runs beside the machines and not through one.
      const [was, now] = [top, bottom];
      for (let d = 0; d < 120 && !free(); d++) for (const k of [d, -d]) { if (free()) break; if (pulled === 'top') top = limit(was + k, 16, 344); else bottom = limit(now + k, 16, 344); }
      pulled = false;
    }
    g.clear();
    const all = sides(), P = PLACES[n], open = cut();
    for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) {
      const broken = side(P[i]) !== side(P[j]);
      g.add('line', { x1: P[i][0], y1: P[i][1], x2: P[j][0], y2: P[j][1], class: broken ? 'c dashed' : 'f bold', style: broken ? 'stroke-opacity:.45' : 'stroke-opacity:.7' });
    }
    g.add('line', { x1: top, y1: T, x2: bottom, y2: B, class: 'c heavy' });
    all.forEach((s, k) => {
      for (const i of s.all) {
        const [x, y] = P[i], leads = s.leader === i, c = s.on ? 'd' : 'f';
        g.add('circle', { cx: x, cy: y, r: R, style: 'fill:var(--card);stroke:none' });
        g.add('circle', { cx: x, cy: y, r: R, class: `${c} area bold` });
        if (leads) g.add('circle', { cx: x, cy: y, r: R + 5, class: `${c} bold` });
        text(x, y + 5, i + 1, `${c} middle strong`);
        if (leads) text(x, y > 140 ? y + R + 20 : y - R - 11, `leads, term ${s.term}`, 'middle', s.on ? `${INK};font-weight:600` : null);
      }
      if (!s.all.length) return;
      const words = open ? `${s.all.length} of ${n} ${s.on ? (s.all.length > 1 ? 'go on' : 'goes on') : 'can\'t save'}` : 'All are connected';
      text(k ? 354 : 6, 320, words, `${s.on ? 'd' : 'c'} strong ${k ? 'end' : ''}`);
    });
    for (const [x, y] of [[top, T], [bottom, B]]) { g.add('circle', { cx: x, cy: y, r: 14, class: 'c halo' }); g.add('circle', { cx: x, cy: y, r: 8, class: 'c grip' }); }
  });
  for (const [name, y, get, set] of [['top', T, () => top, (v) => { top = v; }], ['bottom', B, () => bottom, (v) => { bottom = v; }]]) {
    stage.handle({
      at: () => [get(), y], way: 'sideways', to: (x) => { set(limit(x, 16, 344)); pulled = name; },
      axes: [{ label: `The cut at the ${name}`, min: 20, max: 340, step: 10, get, set, say: (v) => `${Math.round((v - 20) / 3.2)}% to the right` }],
    });
  }
  stage.numbers(() => { const on = cut() ? sides().filter((s) => s.on).length : 1; return on > 1 ? 'Two lists that **differ**' : on ? 'One list' : 'The list **waits**'; });
  stage.choice({ label: 'Who goes on', options: ['More than half', 'Each side'], get: () => each, set: (v) => { each = v; } });
  stage.choice({ label: 'How many machines', options: ['4 machines', '5 machines'], get: () => n - 4, set: (v) => { n = v + 4; pulled = pulled || 'top'; } });
  const go = (...v) => () => { [n, each, top, bottom] = v; pulled = false; stage.update(); };
  const size = (s) => sides()[s].all.length, home = () => sides().find((s) => s.all.includes(0));
  return {
    checks: {
      two: () => !stage.held && n === 5 && !each && cut() && home().all.length === 3,
      small: () => !stage.held && n === 5 && !each && cut() && home().all.length < 3,
      both: () => !stage.held && each === 1 && cut(),
      none: () => !stage.held && n === 4 && !each && size(0) === 2 && size(1) === 2,
    },
    solve: { two: go(5, 0, 230, 230), small: go(5, 0, 130, 130), both: go(5, 1, 130, 130), none: go(4, 0, 180, 180) },
  };
});
