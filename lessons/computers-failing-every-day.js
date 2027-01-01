// A thousand machines at most, each of which fails about once in a thousand days. A finger sets how many there are, and a year of days shows when one broke.
visual('computers-failing-every-day', (stage) => {
  const MOST = 1000, DAYS = 365, ROWS = 25, COLS = 40, P = 1 / 1000, MONTHS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  const W = 360, H = 318, LEFT = 14, DX = 8.3, DY = 4.1, TOP = 24, CAL = [34, 150], CELL = [10.1, 13.4];
  /** Every failure of the year: which machine, on which day, and whether one ten times as good would have failed too. */
  const failures = [];
  let seed = 75; // one of several that were tried: its year has about as many failures as expected
  const chance = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  for (let m = 0; m < MOST; m++) for (let d = 0; d < DAYS; d++) { const u = chance(); if (u < P) failures.push({ m, d, good: u < P / 10 }); }
  let count = 25, good = 0, day = 171; // good: 1 for machines that fail ten times less often
  const now = () => failures.filter((f) => f.m < count && (!good || f.good));
  const perDay = () => { const n = new Array(DAYS).fill(0); for (const f of now()) n[f.d]++; return n; };

  const svg = stage.svg(W, H, 'A field of machines, and under it the days of a year, with the days marked on which one of them broke');
  const words = svg.add('text', { x: LEFT, y: 14, class: 'a strong' });
  const place = (m) => [LEFT + (Math.floor(m / ROWS) + 0.5) * DX, TOP + (m % ROWS + 0.5) * DY];
  const dots = (from, to) => { let d = ''; for (let m = from; m < to; m++) { const [x, y] = place(m); d += `M${round(x - 2.8, 1)} ${round(y - 1.4, 1)}h5.6v2.8h-5.6Z`; } return d; };
  svg.add('path', { d: dots(0, MOST), class: 'f solid plain', style: 'fill-opacity:.18' });
  const on = svg.add('path', { class: 'a solid plain' }), broken = svg.group(), g = svg.group();
  svg.add('text', { x: LEFT, y: CAL[1] - 9 }, 'A year, one square for each day');
  let start = 0;
  const cells = MONTHS.flatMap((n, k) => {
    const y = CAL[1] + k * CELL[1];
    svg.add('text', { x: LEFT + 8, y: y + 10.5, class: 'middle', style: 'font-size:12px;stroke:none' }, 'JFMAMJJASOND'[k]);
    start += n;
    return Array.from({ length: n }, (_, i) => svg.add('rect', { x: CAL[0] + i * CELL[0], y, width: CELL[0] - 1.6, height: CELL[1] - 2, rx: 2, class: 'f plain' }));
  });
  const today = svg.add('rect', { width: CELL[0] + 1, height: CELL[1] + 0.6, rx: 3, style: 'stroke:var(--text);stroke-width:1.5' });
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const spot = () => [LEFT + Math.ceil(count / ROWS) * DX, TOP + ROWS * DY / 2];
  /** The day that is being looked at: its square, and the machines that broke on it or on the two days before. */
  function hour() {
    broken.clear();
    const d = Math.floor(day);
    for (const f of now()) if (f.d <= d && f.d > d - 3) { const [x, y] = place(f.m); broken.add('circle', { cx: x, cy: y, r: 5, class: 'c dot' }); }
    let k = 0, left = d;
    while (left >= MONTHS[k]) left -= MONTHS[k++];
    svg.set(today, { x: CAL[0] + left * CELL[0] - 1.3, y: CAL[1] + k * CELL[1] - 1.3 });
  }
  stage.drawn(() => {
    svg.set(words, {}, `${count} machines`);
    svg.set(on, { d: dots(0, count) });
    perDay().forEach((n, d) => svg.set(cells[d], { class: `${n ? 'c' : 'f'} solid plain`, style: `fill-opacity:${n ? Math.min(1, 0.25 + 0.3 * n) : 0.16}` }));
    const [x, y] = spot();
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
    hour();
  });
  stage.motion((s) => { day = (day + s * 9) % DAYS; hour(); }, { held: false });
  const set = (n) => { count = limit(Math.round(n / ROWS) * ROWS, ROWS, MOST); };
  stage.handle({
    at: spot, way: 'sideways', to: (x) => set((x - LEFT) / DX * ROWS),
    axes: [{ label: 'Number of machines', min: ROWS, max: MOST, step: ROWS, get: () => count, set }],
  });
  stage.numbers(() => { const free = perDay().filter((n) => !n).length; return `**${now().length}** failures in the year | **${free}** days without one`; });
  stage.choice({ label: 'How good each machine is', options: ['Fails once in 1000 days', 'In 10 000 days'], get: () => good, set: (v) => { good = v; } });
  const go = (n, q) => () => { count = n; good = q; stage.update(); };
  const still = (f) => () => !stage.held && f();
  return {
    checks: { week: still(() => !good && now().length >= 44 && now().length <= 61), day: still(() => !good && count === MOST), better: still(() => good === 1 && count === MOST) },
    solve: { week: go(150, 0), day: go(MOST, 0), better: go(MOST, 1) },
    film: { better: async (film) => { await film.press('In 10 000 days', 1); if (count < MOST) await film.set(0, MOST); } },
  };
});
