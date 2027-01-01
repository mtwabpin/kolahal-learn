// The same customers at the same minutes in two shops, each seen from above: one with a line for each of three counters, one with a single line for all. The finger pulls the time.
visual('computers-queue-lines', (stage) => {
  const W = 360, H = 316, LEFT = 14, WIDE = 332, END = 30, ROW = 33;
  // 1302 is a start with a half hour that comes near to what the formulas give in the long run.
  const chance = ((s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; })(1302);
  const draw = () => -Math.log(1 - chance()), customers = [];
  for (let t = draw() / 1.2; t <= 29; t += draw() / 1.2) customers.push({ t, work: Math.max(0.3, draw() * 2), pick: Math.floor(chance() * 3) }); // 1.2 a minute, 2 minutes each on average
  const least = (list) => list.indexOf(Math.min(...list));
  /** Who is served where, and from when to when. how: 'chance' and 'shortest' have a line for each counter, 'one' has one for all. */
  function shop(how) {
    const free = [0, 0, 0], out = [];
    for (const c of customers) {
      const k = how === 'one' ? least(free.map((f) => Math.max(f, c.t))) : how === 'chance' ? c.pick : least([0, 1, 2].map((n) => out.filter((o) => o.k === n && o.end > c.t).length));
      const start = Math.max(c.t, free[k]);
      free[k] = start + c.work;
      out.push({ t: c.t, k, start, end: free[k] });
    }
    return out;
  }
  const shops = { chance: shop('chance'), shortest: shop('shortest'), one: shop('one') }, HOW = ['chance', 'shortest'];
  const waits = (list, t) => list.filter((c) => c.t <= t && c.start > t), served = (list, t) => list.filter((c) => c.start <= t && c.end > t);
  const wasted = (list, t) => waits(list, t).length > 0 && served(list, t).length < 3;
  const average = (list, t) => { const here = list.filter((c) => c.t <= t); return here.length ? here.reduce((s, c) => s + Math.min(t, c.start) - c.t, 0) / here.length : 0; };
  const STEP = 0.25, TIMES = Array.from({ length: END / STEP + 1 }, (_, k) => k * STEP);
  let now = 4, how = 0;

  const X = (t) => LEFT + t / END * WIDE, svg = stage.svg(W, H, 'Two shops from above with three counters each: one with three lines, one with a single line'), g = svg.group();
  function panel(list, top, title, single) {
    const lost = wasted(list, now), line = waits(list, now), busy = served(list, now);
    g.add('text', { x: LEFT, y: top + 14, class: 'strong' }, title);
    g.add('text', { x: LEFT + WIDE, y: top + 14, class: 'end' }, `average wait ${average(list, now).toFixed(1)} min`);
    for (let k = 0; k < 3; k++) {
      const y = top + 37 + k * ROW, one = busy.some((c) => c.k === k);
      g.add('rect', { x: LEFT, y: y - 13, width: 40, height: 26, rx: 5, class: one ? 'f area' : lost ? 'c area bold' : 'f dashed' });
      g.add('text', { x: LEFT + 20, y: y + 5, class: one || !lost ? 'middle' : 'middle strong c', style: one ? 'fill:var(--text)' : null }, one ? k + 1 : 'free');
      if (one) g.add('circle', { cx: LEFT + 56, cy: y, r: 8, class: 'd solid plain' });
      if (!single) line.filter((c) => c.k === k).forEach((_, i) => g.add('circle', { cx: LEFT + 90 + i * 20, cy: y, r: 8, class: 'b area' }));
    }
    if (single) line.forEach((_, i) => g.add('circle', { cx: LEFT + 90 + i * 20, cy: top + 37 + ROW, r: 8, class: 'b area' }));
    const y = top + 124;
    g.add('rect', { x: LEFT, y, width: WIDE, height: 8, rx: 2, class: 'f', style: 'stroke-opacity:.5' });
    g.add('rect', { x: LEFT, y, width: X(now) - LEFT, height: 8, rx: 2, class: 'f area plain' });
    for (const t of TIMES) if (t <= now && t > 0 && wasted(list, t)) g.add('rect', { x: X(t - STEP), y, width: WIDE * STEP / END + 0.4, height: 8, class: 'c solid plain' });
  }
  stage.drawn(() => {
    g.clear();
    panel(shops[HOW[how]], 0, 'A line for each counter', false);
    panel(shops.one, 142, 'One line for all', true);
    g.add('path', { d: `M${X(now)} 262V290`, class: 'e bold' });
    g.add('circle', { cx: X(now), cy: 294, r: 14, class: 'e halo' });
    g.add('circle', { cx: X(now), cy: 294, r: 8, class: 'e grip' });
  });
  const set = (v) => { now = limit(snap(v, STEP), 0, END); };
  stage.handle({ at: () => [X(now), 294], way: 'sideways', to: (x) => set((x - LEFT) / WIDE * END), axes: [{ label: 'Minutes since the shops opened', min: 0, max: END, step: STEP, get: () => now, set }] });
  stage.numbers(() => `Minute **${Math.floor(now)}** | **${customers.filter((c) => c.t <= now).length}** have come | red: a counter is free while someone waits`);
  stage.choice({ label: 'How people choose a line', options: ['Any line', 'The shortest'], get: () => how, set: (v) => { how = v; } });
  const first = (h) => TIMES.find((t) => t > 4 && wasted(shops[h], t) && wasted(shops[h], t + STEP) && wasted(shops[h], t + 2 * STEP)) + STEP;
  const go = (t, h) => () => { now = t; how = h; stage.update(); };
  return {
    checks: {
      free: () => !stage.held && how === 0 && wasted(shops.chance, now),
      end: () => !stage.held && how === 0 && now >= 29.5,
      shortest: () => !stage.held && how === 1 && wasted(shops.shortest, now),
    },
    solve: { free: go(first('chance'), 0), end: go(END, 0), shortest: go(first('shortest'), 1) },
  };
});
