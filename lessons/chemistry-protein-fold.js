// A chain of amino acids folds: those that avoid water come to lie inside. Warmth shakes the fold apart, a finger can pull it open, and
// one other amino acid in the middle makes it weaker. Only the angles of the chain change, so that no link gets longer.
visual('chemistry-protein-fold', (stage) => {
  // The fold on a grid, from one end to the other. Those in the middle of the grid, in INSIDE, avoid water.
  const FOLD = [[0, 3], [1, 3], [2, 3], [2, 2], [1, 2], [0, 2], [0, 1], [0, 0], [1, 0], [1, 1], [2, 1], [2, 0], [3, 0], [4, 0], [4, 1], [3, 1], [3, 2], [3, 3], [4, 3], [4, 2]];
  const INSIDE = new Set([3, 4, 9, 10, 15, 16]), OTHER = 10, N = FOLD.length, BOND = 26, X = 176, Y = 112, LEAN = 50 * Math.PI / 180;
  const WARM = [62, 47]; // °C at which half of it is open: as it is, and with one amino acid changed
  // open: 0 folded, 1 stretched out.
  let heat = 80, changed = false, open = 1, pulled = false, sprang = false;

  // ---- The chain ----

  const HEADS = FOLD.slice(1).map(([x, y], i) => Math.atan2(y - FOLD[i][1], x - FOLD[i][0]));
  const TURNS = HEADS.slice(1).map((h, i) => Math.atan2(Math.sin(h - HEADS[i]), Math.cos(h - HEADS[i])));
  /** Where each amino acid is, about the middle of them all. */
  function places(u) {
    let h = HEADS[0] * (1 - u) - LEAN * u;
    const p = [[0, 0]];
    for (let i = 0; i < N - 1; i++) {
      if (i) h += TURNS[i - 1] * (1 - u) + (i % 2 ? 2 : -2) * LEAN * u;
      p.push([p[i][0] + BOND * Math.cos(h), p[i][1] + BOND * Math.sin(h)]);
    }
    const [mx, my] = [0, 1].map((k) => p.reduce((s, q) => s + q[k], 0) / N);
    return p.map(([x, y]) => [X + x - mx, Y + y - my]);
  }
  /** How far it is open at this temperature: from folded to open within 10 degrees. */
  const settled = (t = heat, c = changed) => { const k = limit((t - WARM[Number(c)] + 5) / 10, 0, 1); return k * k * (3 - 2 * k); };
  /** The end is under the finger as well as it can be. */
  function pull(x, y) {
    let best = [Infinity, open];
    for (let u = 0; u <= 1.0001; u += 0.01) { const [a, b] = places(u).at(-1), d = Math.hypot(a - x, b - y); if (d < best[0]) best = [d, u]; }
    open = best[1];
    if (open > 0.8 && settled() < 0.02) pulled = true;
  }

  // ---- The drawing ----

  const svg = stage.svg(360, 224, 'A chain of 20 amino acids in water');
  svg.add('rect', { x: 0, y: 0, width: 360, height: 222, rx: 12, class: 'a plain', style: 'fill:var(--info);fill-opacity:.1' });
  const line = svg.add('path', { class: 'heavy', style: 'stroke:var(--text);stroke-opacity:.9' });
  const beads = FOLD.map(() => svg.add('circle', { r: 8 })), mark = svg.add('circle', { r: 13, class: 'c bold' }), halo = svg.add('circle', { r: 15, class: 'e halo' });
  const grip = svg.add('circle', { r: 9, class: 'e grip' });
  svg.add('circle', { cx: 18, cy: 206, r: 6, class: 'b dot' });
  svg.add('text', { x: 30, y: 211, class: 'b' }, 'avoids water');
  svg.add('circle', { cx: 142, cy: 206, r: 6, class: 'a dot' });
  svg.add('text', { x: 154, y: 211, class: 'a' }, 'holds on to water');
  function draw() {
    settle();
    const p = places(open);
    svg.set(line, { d: `M${p.map((q) => q.map((v) => round(v, 1)).join(' ')).join('L')}` });
    beads.forEach((b, i) => svg.set(b, { cx: p[i][0], cy: p[i][1], class: `${INSIDE.has(i) && !(changed && i === OTHER) ? 'b' : 'a'} dot` }));
    svg.show(mark, changed);
    svg.set(mark, { cx: p[OTHER][0], cy: p[OTHER][1] });
    for (const e of [halo, grip]) svg.set(e, { cx: p.at(-1)[0], cy: p.at(-1)[1] });
  }
  const run = stage.motion((s) => {
    const to = settled();
    open += (to - open) * Math.min(1, s * 3.2);
    if (Math.abs(to - open) < 0.004) { open = to; run.rest(); if (pulled && to < 0.02) { sprang = true; pulled = false; } }
    stage.update();
  }, { go: false });
  function settle() {
    if (stage.held || open === settled()) return;
    if (stage.calm) { open = settled(); if (pulled && open < 0.02) { sprang = true; pulled = false; } } else if (!run.on) run.go();
  }
  stage.drawn(draw);
  stage.handle({
    at: () => places(open).at(-1), to: pull,
    // From the keyboard the end is pulled out and let go at once.
    axes: [{ label: 'Pull the end of the chain', min: 0, max: 1, step: 1, get: () => Math.round(open), set: (v) => { if (v > 0.5 && settled() < 0.02) { open = 1; pulled = true; } }, say: (v) => (v > 0.5 ? 'open' : 'folded') }],
  });
  stage.numbers(() => `**${open < 0.05 ? 'Folded' : open > 0.95 ? 'Unfolded' : 'Partly open'}** | 20 amino acids in a chain`);
  stage.slider({ label: 'Temperature', color: 'c', min: 20, max: 90, get: () => heat, set: (v) => { heat = v; }, say: (v) => `${v} °C` });
  stage.choice({ label: 'The chain', options: ['As it is', 'One changed'], get: () => Number(changed), set: (v) => { changed = v === 1; } });
  const go = (t, c) => () => { heat = t; changed = c; open = settled(); pulled = false; stage.update(); };
  const still = () => !stage.held && open === settled();
  return {
    checks: {
      fold: () => !changed && heat <= 45 && open < 0.02 && still(),
      pull: () => sprang && open < 0.05,
      melt: () => !changed && open > 0.5 && settled() > 0.5 && !stage.held,
      changed: () => changed && open > 0.5 && settled() > 0.5 && settled(heat, false) < 0.02 && !stage.held,
    },
    solve: { fold: go(37, false), pull: () => { go(37, false)(); sprang = true; stage.update(); }, melt: go(66, false), changed: go(54, true) },
    film: {
      fold: async (film) => { await film.set(1, 37); await film.wait(1.8); },
      pull: async (film) => { await film.move(places(open).at(-1), places(1).at(-1), 1.3); await film.wait(2); },
      melt: async (film) => { await film.set(1, 66); await film.wait(1.6); },
      changed: async (film) => { await film.set(2, 1); await film.set(1, 54); await film.wait(1.6); },
    },
  };
});
