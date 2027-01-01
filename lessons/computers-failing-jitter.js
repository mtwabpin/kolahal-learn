// Forty phones have lost their server at the same moment. Each row is one of them, each mark a try. A finger spreads the waits, and the columns of tries fall apart.
visual('computers-failing-jitter', (stage) => {
  const N = 40, SLOT = 0.5, TAKES = 2, END = 32, LONGEST = 8; // phones, seconds, how many the server takes in each slot, and the longest wait
  const W = 360, H = 322, LEFT = 14, RIGHT = 346, X = (t) => LEFT + t / END * (RIGHT - LEFT), TOP = 84, ROW = 3.7, LOW = 300, ONE = 1, BAR = [96, 326], BARY = 34;
  // The same luck for every setting, so that only the spread makes the difference.
  let seed = 5;
  const chance = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const luck = Array.from({ length: N }, () => Array.from({ length: 140 }, chance)), order = Array.from({ length: N }, chance);
  let spread = 0, mode = 0; // from 0 (all wait as long) to 1 (anywhere between nothing and the whole wait), and: doubling waits, or 1 s each time
  /** Every try: { who, t, ok }. Tries that come in the same slot are taken until it is full. */
  function story() {
    const tries = [], slots = [], coming = Array.from({ length: N }, (_, who) => ({ who, t: 0, k: 0 }));
    while (coming.length) {
      coming.sort((a, b) => a.t - b.t || order[(a.who + a.k * 7) % N] - order[(b.who + b.k * 7) % N]);
      const c = coming.shift(), s = Math.floor(c.t / SLOT + 1e-9), ok = (slots[s] ?? 0) < TAKES;
      if (c.t >= END) continue;
      if (ok) slots[s] = (slots[s] ?? 0) + 1;
      tries.push({ who: c.who, t: c.t, ok });
      const wait = mode ? 1 : Math.min(LONGEST, 2 ** c.k);
      if (!ok) coming.push({ who: c.who, k: c.k + 1, t: c.t + wait * (1 - spread * luck[c.who][c.k % 140]) });
    }
    return tries;
  }
  let now = story();
  const inside = () => now.filter((t) => t.ok), last = () => Math.max(...inside().map((t) => t.t)), all = () => inside().length === N;
  const svg = stage.svg(W, H, 'Forty rows, one for each phone, with a mark for each try. Below, how many tries come in each half second, and how many the server can take');
  svg.add('text', { x: LEFT, y: BARY + 5, class: 'strong' }, 'One wait');
  svg.add('path', { d: `M${BAR[0]} ${BARY}H${BAR[1]}`, class: 'grid', style: 'stroke-width:8' });
  const part = svg.add('path', { class: 'e', style: 'stroke-width:8' }), words = svg.add('text', { y: BARY - 20 });
  const halo = svg.add('circle', { cy: BARY, r: 14, class: 'e halo' }), grip = svg.add('circle', { cy: BARY, r: 8, class: 'e grip' });
  svg.add('text', { x: LEFT, y: TOP - 8 }, '40 phones, each in its row');
  const no = svg.add('path', { class: 'c', style: 'stroke-width:3;stroke-linecap:butt;stroke-opacity:.75' }), yes = svg.add('path', { class: 'd', style: 'stroke-width:3.4;stroke-linecap:butt' }), rows = svg.add('path', { class: 'd', style: 'stroke-width:1.2;stroke-opacity:.35' });
  const bars = svg.add('path', { class: 'c solid plain', style: 'fill-opacity:.75' }), good = svg.add('path', { class: 'd solid plain' });
  svg.add('path', { d: `M${LEFT} ${LOW}H${RIGHT}`, class: 'axis' });
  for (const t of [0, 10, 20, 30]) svg.add('text', { x: X(t), y: LOW + 18, class: t ? 'middle' : '' }, `${t} s`);
  const Y = (who) => TOP + (who + 0.5) * ROW, wide = (RIGHT - LEFT) / END * SLOT;
  const at = () => BAR[1] - spread * (BAR[1] - BAR[0]);
  stage.drawn(() => {
    const mark = (t) => `M${round(X(t.t) - 1.6, 1)} ${round(Y(t.who), 1)}h3.2`;
    svg.set(no, { d: now.filter((t) => !t.ok).map(mark).join('') });
    svg.set(yes, { d: inside().map((t) => `M${round(X(t.t) - 1.6, 1)} ${round(Y(t.who), 1)}h4.2`).join('') });
    svg.set(rows, { d: inside().map((t) => `M${round(X(t.t), 1)} ${round(Y(t.who), 1)}H${RIGHT}`).join('') });
    const n = Array.from({ length: END / SLOT }, () => [0, 0]);
    for (const t of now) n[Math.floor(t.t / SLOT + 1e-9)][t.ok ? 1 : 0]++;
    const box = (i, from, count) => (count ? `M${round(LEFT + i * wide + 0.5)} ${round(LOW - from * ONE)}h${round(wide - 1)}v${round(-count * ONE)}h${round(1 - wide)}Z` : '');
    svg.set(good, { d: n.map(([, b], i) => box(i, 0, b)).join('') });
    svg.set(bars, { d: n.map(([a, b], i) => box(i, b, a)).join('') });
    svg.set(part, { d: `M${at()} ${BARY}H${BAR[1]}` });
    for (const e of [halo, grip]) svg.set(e, { cx: at() });
    svg.set(words, { x: BAR[1] + 8, class: 'end' }, spread ? 'the next try comes somewhere in here' : 'the next try comes at the end of it');
  });
  const set = (v) => { spread = limit(Math.round(v * 20) / 20, 0, 1); now = story(); };
  stage.handle({
    at: () => [at(), BARY], way: 'sideways', to: (x) => set((BAR[1] - x) / (BAR[1] - BAR[0])),
    axes: [{ label: 'How much of each wait is left to chance', min: 0, max: 1, step: 0.05, get: () => spread, set, say: (v) => `${Math.round(v * 100)}%` }],
  });
  stage.numbers(() => `${all() ? `all in after **${Math.ceil(last())} s**` : `**${inside().length}** of ${N} are in`} | **${now.length}** tries`);
  stage.choice({ label: 'How long the waits are', options: ['1, 2, 4, 8, 8 s', 'always 1 s'], get: () => mode, set: (m) => { mode = m; now = story(); } });
  const go = (m, v) => () => { mode = m; set(v); stage.update(); };
  const still = (f) => () => !stage.held && f();
  return {
    checks: { spread: still(() => !mode && all()), often: still(() => mode === 1 && spread >= 0.5) },
    solve: { spread: go(0, 1), often: go(1, 1) },
    film: { spread: async (film) => { await film.set(0, 1); await film.wait(0.8); }, often: async (film) => { if (spread < 0.5) await film.set(0, 1); await film.press('always 1 s', 0.8); } },
  };
});
