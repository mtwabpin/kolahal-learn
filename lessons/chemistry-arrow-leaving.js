// Who lets go: five rows of 24 molecules, each with another leaving group and all with the same attacker. A finger pulls the time along a line from a second to a year.
visual('chemistry-arrow-leaving', (stage) => {
  // Relative rates: OpenStax, Organic Chemistry, 11.3. That half of the iodide has reacted after a minute is chosen.
  const ROWS = [['I', 30000, 'c'], ['Br', 10000, 'c'], ['Cl', 200, 'c'], ['F', 1, 'c'], ['OH', 0, 'a']], TOSYLATE = 60000, MANY = 24, HALF = 60, LAST = 7.5;
  let time = 0, ots = false;
  const rate = (i) => (i === 4 && ots ? TOSYLATE : ROWS[i][1]), done = (i, t = 10 ** time) => 1 - 0.5 ** (t / HALF * rate(i) / ROWS[0][1]);
  const X = (v) => 24 + v / LAST * 312, TOP = 22, STEP = 39, LINE = 236;
  const UNITS = [[1, 's'], [60, 'min'], [3600, 'h'], [86400, 'days'], [86400 * 365, 'year']];
  const words = (t) => { const [u, name] = UNITS.filter(([n]) => t >= n * 0.95).at(-1), v = t / u; return `${v < 9.5 ? String(round(v, v < 3 ? 1 : 0)) : Math.round(v)} ${name === 'days' && v < 1.05 ? 'day' : name}`; };

  const svg = stage.svg(360, 276, 'Five rows of molecules with the leaving groups iodide, bromide, chloride, fluoride and OH, over a line of time');
  const rows = ROWS.map(([name, , c], i) => {
    const y = TOP + i * STEP;
    svg.add('rect', { x: 62, y: y - 15, width: 242, height: 30, rx: 15, class: 'plain', style: 'fill:var(--text);fill-opacity:.06' });
    return { y, c, name: svg.add('text', { x: 52, y: y + 5, class: 'end strong' }, name), share: svg.add('text', { x: 348, y: y + 5, class: 'end' }),
      dots: Array.from({ length: MANY }, (_, k) => svg.add('circle', { cx: 78 + (k % 12) * 19, cy: y + (k < 12 ? -6.5 : 6.5), r: 4.5 })) };
  });
  svg.add('line', { x1: X(0), x2: X(LAST), y1: LINE, y2: LINE, class: 'axis' });
  for (const [t, name] of [[1, '1 s'], [60, '1 min'], [3600, '1 h'], [86400, '1 day'], [86400 * 365, '1 year']]) {
    const x = X(Math.log10(t));
    svg.add('line', { x1: x, x2: x, y1: LINE - 5, y2: LINE + 5, class: 'axis' });
    svg.add('text', { x: Math.min(x, 352), y: 270, class: x > 320 ? 'end' : 'middle' }, name);
  }
  const passed = svg.add('line', { x1: X(0), y1: LINE, y2: LINE, class: 'e heavy' }), halo = svg.add('circle', { cy: LINE, r: 15, class: 'e halo' }), grip = svg.add('circle', { cy: LINE, r: 9, class: 'e grip' });
  function draw() {
    svg.set(rows[4].name, {}, ots ? 'OTs' : 'OH');
    rows.forEach((r, i) => {
      const share = done(i), n = Math.round(share * MANY);
      r.dots.forEach((e, k) => svg.set(e, { class: k < n ? 'd solid plain' : 'f', style: k < n ? null : 'fill:none;stroke-width:1.8' }));
      svg.set(r.share, {}, share > 0.995 ? 'all' : share > 0 && share < 0.01 ? '< 1%' : `${Math.round(share * 100)}%`);
    });
    svg.set(passed, { x2: X(time) });
    for (const e of [halo, grip]) svg.set(e, { cx: X(time) });
  }
  stage.drawn(draw);
  const put = (v) => { time = limit(Math.round(v * 20) / 20, 0, LAST); };
  stage.handle({ at: () => [X(time), LINE], way: 'sideways', to: (x) => put((x - 24) / 312 * LAST), axes: [{ label: 'Time', min: 0, max: LAST, step: 0.05, get: () => time, set: put, say: (v) => words(10 ** v) }] });
  stage.numbers(() => `time: **${words(10 ** time)}** | [d:●] has reacted`);
  stage.choice({ label: 'The last row', options: ['OH', 'OTs'], get: () => Number(ots), set: (v) => { ots = v === 1; } });
  const half = (i) => () => !stage.held && Math.abs(done(i) - 0.5) < 0.06, at = (i) => Math.log10(HALF * ROWS[0][1] / rate(i));
  return {
    checks: { iodide: half(0), chloride: half(2), year: () => !stage.held && time >= LAST - 0.01 && !ots, tosylate: () => ots && half(4)() },
    solve: { iodide: () => { put(at(0)); stage.update(); }, chloride: () => { put(at(2)); stage.update(); }, year: () => { ots = false; put(LAST); stage.update(); }, tosylate: () => { ots = true; put(at(4)); stage.update(); } },
  };
});
