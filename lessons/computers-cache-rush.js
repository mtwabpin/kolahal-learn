// A copy runs out at second 0, and requests go on coming. Each bar is one making of the same page on the server: they share it, so the more there are, the slower each one gets.
visual('computers-cache-rush', (stage) => {
  const W = 360, H = 306, LEFT = 14, SECOND = 33.2, END = 9, TOP = 116, FOOT = 284, HOLD = 4; // HOLD: the request that is pulled, counted from 0
  const X = (t) => LEFT + (t + 1) * SECOND;
  let rate = 1, mode = 0;

  /** Which requests start the work and when each is done. Alone it is 1 second of work. With n at once, each gets an n-th of the server. */
  function work() {
    const jobs = [];
    let t = 0, k = 0, fresh = Infinity; // fresh: when the first one is done and the new copy is there
    while (t < 60) {
      const open = jobs.filter((j) => j.left > 1e-9), come = k / rate < fresh - 1e-9 && !(mode && k > 0) ? k / rate : Infinity;
      const first = open.length ? t + Math.min(...open.map((j) => j.left)) * open.length : Infinity;
      if (come === Infinity && first === Infinity) break;
      const comes = come < first - 1e-9, to = comes ? come : first; // one that comes as the first is done finds the new copy
      for (const j of open) { j.left -= (to - t) / open.length; if (j.left <= 1e-9) { j.end = to; fresh = Math.min(fresh, to); } }
      t = to;
      if (comes) { jobs.push({ from: to, left: 1, end: Infinity }); k++; }
    }
    return { jobs, fresh };
  }
  let now = work();
  const requests = () => Array.from({ length: Math.ceil((END + 1) * rate) + 1 }, (_, k) => (k - Math.floor(rate)) / rate).filter((t) => t >= -1 && t <= END);

  const svg = stage.svg(W, H, 'Time from left to right: requests as dots, the copy as a band, and a bar for each time the page is made'), g = svg.group();
  stage.drawn(() => {
    g.clear();
    const { jobs, fresh } = now, hold = X(HOLD / rate);
    g.add('text', { x: LEFT, y: 14, class: 'strong' }, 'Requests');
    g.add('text', { x: W - LEFT, y: 14, class: 'end' }, `${say(rate, 1)} a second`);
    for (const t of requests()) g.add('circle', { cx: X(t), cy: 36, r: 3.6, class: `${t < 0 || t >= fresh - 1e-9 || (mode === 2 && t > 0) ? 'd' : 'b'} solid plain` });
    g.add('circle', { cx: hold, cy: 36, r: 14, class: 'e halo' });
    g.add('circle', { cx: hold, cy: 36, r: 8, class: 'e grip' });
    // The copy: there, gone, there again.
    const band = (from, to, c, words) => {
      g.add('rect', { x: X(from), y: 60, width: X(to) - X(from), height: 24, rx: 4, class: c });
      if (words && X(to) - X(from) > words.length * 7.4) g.add('text', { x: (X(from) + X(to)) / 2, y: 77, class: 'middle' }, words);
    };
    band(-1, 0, 'd area', 'copy');
    band(0, fresh, mode === 2 ? 'b area dashed' : 'f dashed', mode === 2 ? 'old' : 'no copy');
    if (fresh < END) band(fresh, END, 'd area', 'new copy');
    g.add('text', { x: LEFT, y: 106, class: 'strong' }, 'Making the page');
    const waits = mode === 1 ? requests().filter((t) => t > 1e-9 && t < fresh - 1e-9) : [], rows = jobs.length + waits.length, high = Math.min(20, (FOOT - TOP) / Math.max(rows, 1));
    jobs.forEach((j, k) => g.add('rect', { x: X(j.from), y: TOP + k * high, width: X(Math.min(END, j.end)) - X(j.from), height: high - 1.2, rx: 1.5, class: `${j.end <= fresh + 1e-9 ? 'd solid' : 'c area'} plain`, style: j.end <= fresh + 1e-9 ? null : 'fill-opacity:.55' }));
    waits.forEach((t, k) => g.add('path', { d: `M${X(t)} ${round(TOP + (k + 1.5) * high, 1)}H${X(fresh)}`, class: 'b bold dashed' }));
    if (waits.length) g.add('text', { x: X(fresh) + 8, y: TOP + 2.5 * high + 2 }, waits.length === 1 ? 'this one waits' : 'these wait');
    g.add('line', { x1: LEFT, x2: W - LEFT, y1: FOOT + 3, y2: FOOT + 3, class: 'axis' });
    for (let t = 0; t <= 8; t += 2) g.add('text', { x: X(t), y: FOOT + 19, class: 'middle' }, t === 8 ? '8 s' : t);
  });
  const set = (v) => { rate = limit(snap(v, 0.1), 1, 4); now = work(); };
  stage.handle({ at: () => [X(HOLD / rate), 36], way: 'sideways', to: (x) => set(HOLD / Math.max(0.5, (x - LEFT) / SECOND - 1)), axes: [{ label: 'Requests in a second', min: 1, max: 4, step: 0.1, get: () => rate, set }] });
  stage.numbers(() => `The page is made **${now.jobs.length}** ${now.jobs.length === 1 ? 'time' : 'times'} | new copy after **${round(now.fresh, 1)} s**`);
  stage.choice({ label: 'Who asks the server', options: ['All ask', 'One asks', 'Old copy'], get: () => mode, set: (v) => { mode = v; now = work(); } });
  const go = (r, m) => () => { rate = r; mode = m; now = work(); stage.update(); }, many = (n, m) => () => !stage.held && mode === m && n();
  return {
    checks: { slow: many(() => now.fresh >= 5, 0), one: many(() => rate >= 3, 1), old: many(() => rate >= 3, 2) },
    solve: { slow: go(3.6, 0), one: go(3.6, 1), old: go(3.6, 2) },
  };
});
