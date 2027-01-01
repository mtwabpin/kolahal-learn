// One hour of a file on a server and of the copy in a browser. A finger pulls how long a copy counts as fresh, and when the file changes.
visual('computers-http-fresh', (stage) => {
  const VISITS = [3, 10, 17, 24, 31, 39, 48, 57], HOUR = 60;
  let long = 0, change = 50, named = false; // minutes
  /** What happens at each visit. asks: null, 'full' or 'same' (a 304). version: what is shown. Also how long each copy is fresh. */
  function run() {
    const copies = {}, seen = [], bars = [];
    for (const t of VISITS) {
      const now = t >= change ? 2 : 1, name = named ? now : 'file', copy = copies[name];
      if (copy && t < copy.until) { seen.push({ t, asks: null, version: copy.version, old: copy.version !== now }); continue; }
      seen.push({ t, asks: copy?.version === now ? 'same' : 'full', version: now, old: false });
      copies[name] = { version: now, until: t + long };
      bars.push({ from: t, to: t + long, version: now });
    }
    return { seen, bars };
  }
  const count = () => { const { seen } = run(); return { asks: seen.filter((s) => s.asks).length, full: seen.filter((s) => s.asks === 'full').length, old: seen.filter((s) => s.old).length }; };

  const W = 360, H = 304, X = (t) => 14 + t / HOUR * 326, BAND = 46, PAGE = 158, BAR = 216;
  const svg = stage.svg(W, H, 'An hour from left to right: above the file on the server, below the visits of a browser, and how long its copy is fresh');
  const colors = { 1: 'a', 2: 'd' }, clip = svg.add('clipPath', { id: 'http-fresh-hour' });
  clip.append(svg.add('rect', { x: 0, y: 0, width: X(HOUR) + 6, height: H }));
  svg.add('text', { x: X(0), y: 14 }, 'the file on the server');
  const old = svg.add('rect', { y: BAND - 12, height: 24, rx: 4, class: 'a area bold' }), fresh = svg.add('rect', { y: BAND - 12, height: 24, rx: 4, class: 'd area bold' });
  const one = svg.add('text', { y: BAND + 5, class: 'middle strong a' }, 'version 1'), two = svg.add('text', { y: BAND + 5, class: 'middle strong d' }, 'version 2');
  const shapes = svg.group(), bars = svg.group({ 'clip-path': 'url(#http-fresh-hour)' });
  svg.add('text', { x: X(0), y: BAR + 46 }, 'how long the copy counts as fresh');
  svg.add('path', { d: `M${X(0)} ${H - 24}H${X(HOUR)}` + [0, 15, 30, 45, 60].map((t) => `M${X(t)} ${H - 28}v8`).join(''), class: 'f' });
  [0, 15, 30, 45, 60].forEach((t) => svg.add('text', { x: X(t) + (t === 60 ? 8 : t ? 0 : -6), y: H - 6, class: t === 60 ? 'end' : t ? 'middle' : '' }, t === 60 ? '60 min' : t));
  const halos = ['b', 'e'].map((c) => [svg.add('circle', { r: 14, class: `${c} halo` }), svg.add('circle', { r: 8, class: `${c} grip` })]);
  function draw() {
    shapes.clear(); bars.clear();
    svg.set(old, { x: X(0), width: X(change) - X(0) }); svg.set(fresh, { x: X(change), width: X(HOUR) - X(change) });
    svg.set(one, { x: (X(0) + X(change)) / 2 - 7 }); svg.set(two, { x: (X(HOUR) + X(change)) / 2 + 7 });
    // In a short piece only the number fits, and in a very short one nothing.
    svg.set(one, {}, change > 15 ? 'version 1' : '1'); svg.set(two, {}, change < 45 ? 'version 2' : '2');
    svg.show(one, change > 8); svg.show(two, change < 54);
    const { seen, bars: list } = run();
    for (const s of seen) {
      const x = X(s.t), c = colors[s.version];
      if (s.asks) {
        // Up with the question, down with the answer: wide with the file in it, thin without.
        shapes.add('path', { d: `M${x - 6} ${PAGE - 20}V${BAND + 16}`, class: 'f', style: 'stroke-dasharray:3 4' });
        if (s.asks === 'full') shapes.add('path', { d: `M${x + 3} ${BAND + 16}V${PAGE - 22}`, class: c, style: 'stroke-width:7' });
        else { shapes.add('path', { d: `M${x + 3} ${BAND + 16}V${PAGE - 20}`, class: 'e bold' }); }
        shapes.add('text', { x: x + 2, y: (BAND + PAGE) / 2 + 2, class: `middle ${s.asks === 'full' ? c : 'e'} strong` }, s.asks === 'full' ? '200' : '304');
      }
      shapes.add('rect', { x: x - 12, y: PAGE - 16, width: 24, height: 32, rx: 4, class: `${c} area bold` });
      shapes.add('text', { x, y: PAGE + 6, class: `middle ${c} strong`, style: 'stroke:none' }, s.version);
      if (s.old) { shapes.add('rect', { x: x - 16, y: PAGE - 20, width: 32, height: 40, rx: 7, class: 'c heavy' }); shapes.add('text', { x, y: PAGE + 36, class: 'middle c strong' }, 'old'); }
    }
    for (const b of list) {
      const y = BAR + (named && b.version === 2 ? 12 : 0);
      bars.add('rect', { x: X(b.from), y: y - 4, width: Math.max(3, X(b.to) - X(b.from)), height: 8, rx: 4, class: `${colors[b.version]} solid plain` });
    }
    for (const e of halos[0]) svg.set(e, { cx: X(change), cy: BAND });
    for (const e of halos[1]) svg.set(e, { cx: X(VISITS[0] + long), cy: BAR });
  }
  stage.drawn(draw);
  const setLong = (v) => { long = limit(Math.round(v), 0, HOUR - VISITS[0]); }, setChange = (v) => { change = limit(Math.round(v), 5, 56); };
  stage.handle({ at: () => [X(VISITS[0] + long), BAR], way: 'sideways', to: (x) => setLong((x - 14) / 326 * HOUR - VISITS[0]), axes: [{ label: 'Fresh for, in minutes', min: 0, max: HOUR - VISITS[0], step: 1, get: () => long, set: setLong }] });
  stage.handle({ at: () => [X(change), BAND], way: 'sideways', to: (x) => setChange((x - 14) / 326 * HOUR), axes: [{ label: 'The file changes at minute', min: 5, max: 56, step: 1, get: () => change, set: setChange }] });
  stage.numbers(() => { const c = count(); return `max-age=[e:${long * 60}] | asked ${c.asks}× | sent ${c.full}× | [c:old] ${c.old}×`; });
  stage.choice({ label: 'Name of the file', options: ['Same name', 'New name each time'], get: () => Number(named), set: (i) => { named = i === 1; } });
  const put = (l, c, n) => () => { long = l; change = c; named = n; stage.update(); };
  return {
    checks: {
      fewer: () => !stage.held && !named && count().asks <= 3, old: () => !stage.held && !named && count().old >= 2,
      always: () => !stage.held && !named && count().asks === VISITS.length, named: () => !stage.held && named && long >= 50,
    },
    solve: { fewer: put(20, 50, false), old: put(20, 26, false), always: put(0, 26, false), named: put(57, 26, true) },
    test: { count, set: (l, c, n) => { long = l; change = c; named = n; } },
  };
});
