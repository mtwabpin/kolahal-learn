// What a wrong guess leaves behind: a guess is undone, but a box that was fetched meanwhile stays in the cache. A finger fetches each of eight boxes and sees how long it takes.
visual('computers-fast-left-behind', (stage) => {
  const W = 360, H = 318, N = 8, NEAR = 4, FAR = 200, LEFT = 38, U = 41, FOOT = 262, TALL = 92, DOT = 300, INK = 'stroke:none;fill:var(--text)'; // NEAR, FAR: cycles to get a box from the cache and from memory
  const SECRETS = [5, 2, 6, 1, 7, 3, 4];
  let round = 0, waits = 0, cache, times, at = 0, touched = false; // waits: 1 when the processor waits at the fork. cache: the boxes in it. times: what each took when it was fetched

  // ---- The processor ----

  const secret = () => SECRETS[round % SECRETS.length];
  /** Gets box i, and keeps it in the cache: the next time it is near. */
  const fetch = (i) => { const cycles = cache.has(i) ? NEAR : FAR; cache.add(i); return cycles; };
  /** The fork asks whether the secret may be read, which takes long to find out. The guess reads it and gets the box with its number. Then the answer is no: the number is dropped, and the cache stays as it is. */
  function run() {
    cache = new Set();
    times = Array(N).fill(null);
    touched = false;
    at = -1;
    if (!waits) fetch(secret());
  }
  run();
  const measure = (i) => { at = i; if (times[i] === null) times[i] = fetch(i); };

  // ---- The picture ----

  const X = (i) => LEFT + i * U;
  const svg = stage.svg(W, H, 'What the processor did at a fork, and below it eight boxes, each with a bar for how long it took to fetch it');
  const g = svg.group();
  stage.drawn(() => {
    g.clear();
    const rows = waits
      ? [['f', 'The fork: may the secret be read?', 'asks'], ['f', 'The processor waits for the answer', `${FAR} cycles`], ['d', 'The answer is no. Nothing was read', 'clean']]
      : [['f', 'The fork: may the secret be read?', 'asks'], ['b', 'Guess: yes. Read it, fetch its box', 'ahead'], ['c', 'The answer is no. The number is', 'dropped']];
    rows.forEach(([c, words, state], i) => {
      g.add('rect', { x: 6, y: 4 + i * 34, width: W - 12, height: 29, rx: 8, class: `${c} area`, style: 'fill-opacity:.16' });
      g.add('text', { x: 16, y: 23 + i * 34, style: INK }, words);
      g.add('text', { x: W - 16, y: 23 + i * 34, class: `${c} end`, style: 'stroke:none;font-weight:600' }, state);
    });
    g.add('text', { x: 6, y: 130, style: INK }, 'Cycles to fetch each box afterwards:');
    for (let i = 0; i < N; i++) {
      const t = times[i], tall = t === null ? 0 : Math.max(4, t / FAR * TALL), c = t === null ? 'f' : t === NEAR ? 'd' : 'a';
      if (t !== FAR) g.add('rect', { x: X(i) - 15, y: FOOT - TALL - 1, width: 30, height: TALL, rx: 5, class: 'f dashed', style: 'stroke-opacity:.35' });
      if (t !== null) {
        g.add('rect', { x: X(i) - 15, y: FOOT - 1 - tall, width: 30, height: tall, rx: Math.min(5, tall / 2), class: `${c} solid plain`, style: 'fill-opacity:.7' });
        g.add('text', { x: X(i), y: FOOT - 1 - tall - 6, class: `${c} middle strong` }, t);
      } else g.add('text', { x: X(i), y: FOOT - 40, class: 'middle' }, '?');
      g.add('text', { x: X(i), y: FOOT + 15, class: `middle ${at === i ? 'strong' : ''}` }, i);
    }
    g.add('path', { d: `M${X(0) - 24} ${DOT}H${X(N - 1)}`, class: 'grid', style: 'stroke-width:6' });
    const x = at < 0 ? X(0) - 24 : X(at);
    g.add('circle', { cx: x, cy: DOT, r: 14, class: 'e halo' });
    g.add('circle', { cx: x, cy: DOT, r: 8, class: 'e grip' });
  });
  /** Each box that the finger comes past is fetched. */
  const go = (v) => { const to = limit(Math.round(v), -1, N - 1); if (to !== at) touched = true; while (at !== to) { at += Math.sign(to - at); if (at >= 0) { const i = at; measure(i); } } };
  stage.handle({
    at: () => [at < 0 ? X(0) - 24 : X(at), DOT], way: 'sideways', to: (x) => go((x - LEFT) / U),
    axes: [{ label: 'The box to fetch', min: -1, max: N - 1, step: 1, get: () => at, set: go, say: (v) => (v < 0 ? 'none' : `box ${v}: ${times[v] ?? 'not fetched'}`) }],
  });
  stage.numbers(() => { const i = times.indexOf(NEAR), n = times.filter((t) => t !== null).length; return i >= 0 ? `Box **${i}** was near already: the secret was ${i}` : n === N ? 'All of them come from memory: nothing to see' : `${n} of 8 boxes fetched`; });
  stage.choice({ label: 'At the fork', options: ['Guess ahead', 'Wait'], get: () => waits, set: (v) => { waits = v; round++; run(); } });
  stage.buttons([['Again, with another secret', () => { round++; run(); }]]);
  const all = () => times.every((t) => t !== null);
  const sweep = (w) => () => { if (waits !== w) { waits = w; round++; } run(); go(N - 1); stage.update(); };
  return {
    checks: { found: () => !stage.held && touched && !waits && times.includes(NEAR), clean: () => !stage.held && touched && waits === 1 && all() },
    solve: { found: () => { waits = 0; run(); go(secret()); stage.update(); }, clean: sweep(1) },
    film: {
      found: async (film) => { await film.set(0, 7); await film.wait(0.8); },
      clean: async (film) => { await film.press('Wait', 0.6); await film.set(0, 7); await film.wait(0.5); },
    },
  };
});
