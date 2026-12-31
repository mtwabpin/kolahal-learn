// Resistance: a plate in four strips with more and more antibiotic, as in an experiment of 2016. Bacteria grow in from the left. Where
// they can't stand the antibiotic they stop, until a mutant comes that can. A finger sets how much is in each strip.
visual('biology-resistance-plate', (stage) => {
  const W = 360, H = 322, LEFT = 12, TOP = 24, S = 4, COLS = 84, ROWS = 38, STRIP = COLS / 4, BASE = 290, RISE = 24;
  const DAYS = 15, DAY = 20, MUTATE = 1 / 180, START = 34;
  const DOSES = ['0', '1', '10', '100', '1000'], COLORS = ['d', 'a', 'b', 'c', 'e'];
  let dose = [0, 1, 2, 3], level, parent, first, ticks, winner, seed = 7;

  // ---- How they grow ----

  /** Chance, but the same for each person who opens this: a number from 0 to 1. */
  const chance = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const needs = (i) => dose[Math.floor((i % COLS) / STRIP)];
  /** One step: each bacterium at an open place may divide into it. Its offspring is as resistant as it is, or now and then more. */
  function tick() {
    ticks++;
    const born = [];
    for (let i = 0; i < level.length; i++) {
      if (level[i] < 0) continue;
      const x = i % COLS, side = Math.floor(chance() * 4), to = side === 0 ? (x + 1 < COLS ? i + 1 : -1) : side === 1 ? (x ? i - 1 : -1) : side === 2 ? i - COLS : i + COLS;
      if (to < 0 || to >= level.length || level[to] >= 0) continue;
      const more = level[i] < 4 && chance() < MUTATE ? 1 : 0;
      // A resistant one pays for it: it divides less often where that is of no use.
      if (level[i] + more >= needs(to) && chance() < (level[i] > needs(to) ? 0.7 : 1)) born.push([to, level[i] + more, i]);
    }
    for (const [to, l, from] of born) if (level[to] < 0) { [level[to], parent[to]] = [l, from]; if (to % COLS === COLS - 1 && winner < 0) winner = to; }
  }
  /** A fresh plate: bacteria along the left edge, and more than a day later. */
  function fresh() {
    level = new Int8Array(COLS * ROWS).fill(-1);
    parent = new Int32Array(COLS * ROWS).fill(-1);
    for (let y = 0; y < ROWS; y++) level[y * COLS] = 0;
    [ticks, winner, first] = [0, -1, true];
    while (ticks < START) tick();
  }
  const over = () => winner >= 0 || ticks >= DAYS * DAY;
  const out = () => { for (let i = 0; i < level.length; i++) if (level[i] >= 0 && i % COLS >= STRIP) return true; return false; };

  // ---- The picture ----

  const svg = stage.svg(W, H, 'A plate in four strips with bacteria growing in from the left, and the dose of each strip');
  const X = (i) => LEFT + (i % COLS) * S, Y = (i) => TOP + Math.floor(i / COLS) * S, mid = (s) => LEFT + (s + 0.5) * STRIP * S;
  svg.add('rect', { x: LEFT - 5, y: TOP - 5, width: COLS * S + 10, height: ROWS * S + 10, rx: 12, class: 'f', style: 'fill:color-mix(in srgb, var(--muted) 10%, var(--card))' });
  const colonies = COLORS.map((c) => svg.add('path', { class: `${c} solid plain` }));
  for (let s = 1; s < 4; s++) svg.add('path', { d: `M${LEFT + s * STRIP * S} ${TOP - 5}V${TOP + ROWS * S + 5}`, style: 'stroke:var(--text);stroke-opacity:.7' });
  const edge = svg.add('path', { style: 'stroke:var(--card);stroke-width:7' }), line = svg.add('path', { style: 'stroke:var(--text);stroke-width:3' }), marks = svg.group();
  svg.add('text', { x: LEFT - 4, y: 12 }, 'the plate from above');
  svg.add('text', { x: LEFT - 4, y: BASE - 4 * RISE + 4 }, 'antibiotic in');
  svg.add('text', { x: LEFT - 4, y: BASE - 4 * RISE + 20 }, 'each strip');
  const stairs = svg.add('path', { class: 'area plain', style: 'fill:var(--muted)' }), top = svg.add('path', { class: 'f bold' });
  const names = [0, 1, 2, 3].map((s) => svg.add('text', { x: mid(s), y: BASE + 28, class: 'strong middle' }));
  const grips = [1, 2, 3].map((s) => [svg.add('circle', { cx: mid(s), r: 14, class: 'e halo' }), svg.add('circle', { cx: mid(s), r: 8, class: 'e grip' })]);

  function draw() {
    const d = COLORS.map(() => '');
    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS;) {
        const l = level[y * COLS + x], from = x;
        while (x < COLS && level[y * COLS + x] === l) x++;
        if (l >= 0) d[l] += `M${LEFT + from * S} ${TOP + y * S}h${(x - from) * S}v${S}h${-(x - from) * S}z`;
      }
    }
    colonies.forEach((c, i) => svg.set(c, { d: d[i] }));
    // The way back from the first at the far end: its ancestors, with a mark where one of them had mutated.
    marks.clear();
    let way = '';
    for (let i = winner; i >= 0; i = parent[i]) {
      way += `${way ? 'L' : 'M'}${X(i) + S / 2} ${Y(i) + S / 2}`;
      if (parent[i] >= 0 && level[parent[i]] < level[i]) marks.add('circle', { cx: X(i) + S / 2, cy: Y(i) + S / 2, r: 6, style: 'fill:var(--card);stroke:var(--text);stroke-width:3' });
    }
    for (const e of [edge, line]) svg.set(e, { d: way });
    const y = (s) => BASE - dose[s] * RISE, w = STRIP * S;
    const steps = [0, 1, 2, 3].map((s) => `${LEFT + s * w} ${y(s)}L${LEFT + (s + 1) * w} ${y(s)}`).join('L');
    svg.set(top, { d: `M${steps}` });
    svg.set(stairs, { d: `M${LEFT} ${BASE}L${steps}L${LEFT + 4 * w} ${BASE}Z` });
    names.forEach((t, s) => svg.set(t, {}, DOSES[dose[s]]));
    grips.forEach((g, i) => { for (const c of g) svg.set(c, { cy: y(i + 1) }); });
  }
  fresh();
  stage.drawn(draw);
  const strips = () => { let far = 0; for (let i = 0; i < level.length; i++) if (level[i] >= 0) far = Math.max(far, i % COLS); return Math.floor(far / STRIP) + 1; };
  stage.numbers(() => `Day **${Math.floor(ticks / DAY)}** | ${winner >= 0 ? 'they reached the far end' : `they have got to strip **${strips()}** of 4`}`);
  let wait = 0;
  const motion = stage.motion((s) => {
    wait += s * 26;
    if (wait < 1) return;
    for (; wait >= 1 && !over(); wait--) tick();
    wait %= 1;
    if (over()) motion.rest();
    stage.update();
  }, { go: false });
  const grow = () => {
    if (!first || over()) fresh();
    first = false;
    if (stage.calm) while (!over()) tick(); else motion.go();
  };
  const setDose = (s, v) => { if (v === dose[s]) return; dose[s] = v; motion.rest(); fresh(); };
  for (const s of [1, 2, 3]) {
    stage.handle({
      at: () => [mid(s), BASE - dose[s] * RISE], way: 'upright', to: (x, y) => setDose(s, limit(Math.round((BASE - y) / RISE), 0, 4)),
      axes: [{ label: `Antibiotic in strip ${s + 1}`, min: 0, max: 4, step: 1, get: () => dose[s], set: (v) => setDose(s, v), say: (v) => DOSES[v] }],
    });
  }
  stage.buttons([['Let them grow', grow]]);
  const run = (list) => () => {
    dose = list;
    // Chance decides, so it may take another plate.
    for (let k = 0; k < 60; k++) { fresh(); while (!over()) tick(); if (list[1] === 4 ? !out() : winner >= 0) break; }
    first = false;
    motion.rest();
    stage.update();
  };
  const film = (...to) => async (film) => { for (const [i, v] of to) await film.set(i, v); await film.press('Let them grow', 3); };
  return {
    checks: {
      across: () => winner >= 0 && dose[1] > 0 && dose[2] > dose[1] && dose[3] > dose[2],
      held: () => ticks >= DAYS * DAY && !out(),
      still: () => winner >= 0 && dose[3] === 0 && dose[2] >= 2,
    },
    solve: { across: run([0, 1, 2, 3]), held: run([0, 4, 4, 4]), still: run([0, 1, 2, 0]) },
    film: { across: film(), held: film([0, 4]), still: film([0, 1], [1, 2], [2, 0]) },
  };
});
