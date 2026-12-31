// A crowd in which some are vaccinated: a finger paints the vaccine over people. Then three others fall ill, and it goes from
// neighbor to neighbor. Three people in yellow can't be vaccinated. Whether they stay healthy depends on who is around them.
visual('biology-shared-shield', (stage) => {
  const W = 360, H = 322, COLS = 11, ROWS = 7, N = COLS * ROWS, REACH = 17, HOME = [26, 298];
  const SPOTS = [25, 40, 62]; // where the three stand at first
  let safe, yellow, state, from, queue, ran, mixed, brush = [...HOME], seed = 11;

  // ---- Who gets it ----

  /** Chance, but the same for each person who opens this: a number from 0 to 1. */
  const chance = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const place = (i) => { const r = Math.floor(i / COLS); return [17 + (i % COLS) * 31 + (r % 2) * 15.5, 26 + r * 37]; };
  const NEAR = Array.from({ length: N }, (_, i) => Array.from({ length: N }, (_, k) => k).filter((k) => { const [a, b] = [place(i), place(k)]; return k !== i && Math.hypot(a[0] - b[0], a[1] - b[1]) < 45; }));
  const healthy = () => { state = new Int8Array(N); from = new Int16Array(N).fill(-1); queue = []; ran = false; };
  function fresh() { safe = new Set(); yellow = new Set(SPOTS); mixed = false; brush = [...HOME]; healthy(); }
  /** One step: everybody who fell ill in the last one passes it on to all neighbors without a vaccine. */
  function spread() {
    const next = [];
    for (const i of queue) for (const k of NEAR[i]) if (!state[k] && !safe.has(k)) { state[k] = 1; from[k] = i; next.push(k); }
    queue = next;
  }
  function arrive() {
    healthy();
    const open = Array.from({ length: N }, (_, i) => i).filter((i) => !safe.has(i) && !yellow.has(i)), first = [];
    // Three of them, at places far from each other and not beside somebody in yellow, as far as there are such places.
    for (const far of [5, 3, 0]) {
      const list = open.map((i) => [chance(), i]).sort((a, b) => a[0] - b[0]);
      for (const [, i] of list) {
        const [x, y] = place(i);
        if (first.length < 3 && !first.includes(i) && first.every((k) => Math.hypot(place(k)[0] - x, place(k)[1] - y) > far * 31) && (!far || !NEAR[i].some((k) => yellow.has(k)))) first.push(i);
      }
    }
    for (const i of first) state[i] = 2;
    queue = first;
    ran = first.length > 0;
  }
  const sum = () => state.reduce((s, v) => s + (v ? 1 : 0), 0);
  const over = () => ran && !queue.length;

  // ---- The picture ----

  const svg = stage.svg(W, H, 'A crowd of 77 people, three of them in yellow');
  const mix = (part) => `fill:color-mix(in srgb, var(--c) ${part}%, var(--card))`;
  const ways = svg.add('path', { class: 'c', style: 'stroke-width:3;stroke-opacity:.6' });
  const BODY = 'M-8.5 12C-8.5 2 8.5 2 8.5 12Z';
  const people = Array.from({ length: N }, (_, i) => {
    const [x, y] = place(i), g = svg.group({ transform: `translate(${x} ${y})` });
    const shield = g.add('circle', { cx: 0, cy: 1, r: 15, class: 'a', style: `${mix(14)};stroke-width:2` });
    return { g, shield, body: g.add('path', { d: BODY }), head: g.add('circle', { cx: 0, cy: -5, r: 5 }) };
  });
  const area = svg.add('circle', { r: REACH, class: 'a halo', style: 'fill:color-mix(in srgb, var(--info) 14%, transparent)' }), grip = svg.add('circle', { r: 8, class: 'a grip' });
  const hint = svg.add('text', { x: 52, y: 302 }, 'the vaccine: drag it over people');

  function draw() {
    let d = '';
    people.forEach((p, i) => {
      const sick = state[i], c = sick ? 'c' : yellow.has(i) ? 'b' : safe.has(i) ? 'a' : 'f';
      svg.show(p.shield, safe.has(i));
      const style = c === 'f' ? mix(12) : sick === 2 ? 'stroke:var(--text);stroke-width:2.5' : null;
      for (const e of [p.body, p.head]) svg.set(e, { class: c === 'f' ? 'f' : `${c} solid`, style });
      if (from[i] >= 0) { const [a, b] = [place(from[i]), place(i)]; d += `M${a[0]} ${a[1]}L${b[0]} ${b[1]}`; }
    });
    svg.set(ways, { d });
    for (const e of [area, grip]) svg.set(e, { cx: brush[0], cy: brush[1] });
    svg.show(hint, brush[1] > 280);
  }
  fresh();
  stage.drawn(draw);
  const open = () => N - safe.size;
  stage.numbers(() => `[a:vaccinated]: **${safe.size}** of ${N} | ${ran ? `[c:ill]: **${sum()}** | healthy without the vaccine: **${open() - sum()}**` : 'nobody is ill yet'}`);
  const paint = (x, y) => {
    brush = [limit(x, 10, 350), limit(y, 12, 302)];
    for (let i = 0; i < N; i++) {
      const [u, v] = place(i);
      if (Math.hypot(u - brush[0], v - brush[1]) < REACH && !yellow.has(i) && !safe.has(i)) { if (ran) healthy(); motion.rest(); safe.add(i); }
    }
  };
  let wait = 0;
  const motion = stage.motion((s) => {
    wait += s;
    if (wait < 0.32) return;
    wait = 0;
    spread();
    if (!queue.length) motion.rest();
    stage.update();
  }, { go: false });
  const start = () => { arrive(); wait = 0; if (stage.calm) while (queue.length) spread(); else motion.go(); };
  const shuffle = () => {
    const all = Array.from({ length: N }, (_, i) => [chance(), i]).sort((a, b) => a[0] - b[0]).map((x) => x[1]), n = safe.size;
    motion.rest();
    yellow = new Set(all.slice(0, 3));
    safe = new Set(all.slice(3, 3 + n));
    mixed = true;
    brush = [...HOME];
    healthy();
  };
  stage.handle({
    at: () => brush, to: paint,
    axes: [{ label: 'The vaccine, sideways', min: 10, max: 350, step: 15.5, get: () => brush[0], set: (v) => paint(v, brush[1]) }, { label: 'The vaccine, up and down', min: 26, max: 300, step: 18.5, get: () => 326 - brush[1], set: (v) => paint(brush[0], 326 - v) }],
  });
  stage.buttons([['Infect 3', start], ['Mix', shuffle], ['Clear', () => { motion.rest(); fresh(); }]]);
  const run = () => { arrive(); while (queue.length) spread(); motion.rest(); stage.update(); };
  const well = () => [...yellow].every((i) => !state[i]);
  // Chance has a part in this: with 55 to 65 vaccinated, about two of three tries come out so.
  const half = () => safe.size >= 50 && open() - sum() >= sum();
  return {
    checks: { none: () => over() && !safe.size && sum() === N, around: () => over() && safe.size > 0 && safe.size <= 38 && well(), random: () => over() && mixed && half() },
    solve: {
      none: () => { fresh(); run(); },
      around: () => { fresh(); for (const i of SPOTS) for (const k of NEAR[i]) if (!yellow.has(k)) safe.add(k); run(); },
      // Chance decides here too, so it may take more than one try.
      random: () => { fresh(); for (let i = 0; safe.size < 60; i++) if (!yellow.has(i)) safe.add(i); for (let k = 0; k < 200; k++) { shuffle(); arrive(); while (queue.length) spread(); if (half()) break; } motion.rest(); stage.update(); },
    },
    film: {
      none: (film) => film.press('Infect 3', 3),
      // Around each of the three in turn.
      around: async (film) => {
        await film.press('Clear');
        for (const i of SPOTS) {
          const [x, y] = place(i), turn = (k) => Math.atan2(place(k)[1] - y, place(k)[0] - x);
          for (const k of [...NEAR[i]].sort((p, q) => turn(p) - turn(q))) await film.move([...brush], place(k), 0.18);
        }
        await film.press('Infect 3', 2);
      },
      random: (film) => film.press('Mix', 1),
    },
  };
});
