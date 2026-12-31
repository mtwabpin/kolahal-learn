// Learning: a finger takes a signal from cell to cell. The connections it uses get stronger, until the signal finds the way alone.
// Without practice they get weaker again. Below, one of these connections, much enlarged.
visual('biology-practice-path', (stage) => {
  const FIRST = 0.15, ENOUGH = 0.66;
  // Eight cells: 0 sees the note, 1 to 3 and 4 to 6 are between, 7 moves the finger.
  const CELLS = [[34, 106], [130, 36], [130, 106], [130, 176], [230, 36], [230, 106], [230, 176], [326, 106]];
  const NEXT = [[1, 2, 3], [4, 5, 6], [4, 5, 6], [4, 5, 6], [7], [7], [7], []];
  const MIDDLE = [0, 2, 5, 7];
  const edges = NEXT.flatMap((list, from) => list.map((to) => ({ from, to, strength: FIRST })));
  const edge = (from, to) => edges.find((e) => e.from === from && e.to === to);
  let way = [0], finger = null, passes = 0, weeks = 0, forgot = false, able = false, lost = false, last = edge(0, 2), locked = false, led = false;
  // The signal that goes by itself: the cells it came to, how far it is to the next one, and how it ended.
  let alone = null, result = null, part = 0;

  // ---- What use and rest do ----

  const learn = (path) => { for (let i = 1; i < path.length; i++) { const e = edge(path[i - 1], path[i]); e.strength += (1 - e.strength) * 0.25; } passes = forgot ? 1 : passes + 1; [weeks, forgot] = [0, false]; };
  const rest = () => { for (const e of edges) e.strength = FIRST + (e.strength - FIRST) * 0.9; weeks++; };
  /** Where the signal goes from a cell by itself: along the strongest connection, if that is strong enough. */
  const onward = (cell) => { const best = NEXT[cell].map((to) => edge(cell, to)).sort((a, b) => b.strength - a.strength)[0]; return best && best.strength >= ENOUGH ? best.to : null; };

  // ---- The drawing ----

  const W = 360, H = 316;
  const svg = stage.svg(W, H, 'Eight nerve cells with connections between them, from one that sees a note to one that moves a finger');
  const web = edges.map((e) => ({ e, line: svg.add('path', { d: `M${CELLS[e.from].join(' ')}L${CELLS[e.to].join(' ')}` }) }));
  const pull = svg.add('path', { class: 'b', style: 'stroke-width:4' });
  const discs = CELLS.map(([cx, cy]) => svg.add('circle', { cx, cy, r: 15 }));
  svg.add('text', { x: 6, y: 146 }, 'sees');
  svg.add('text', { x: 6, y: 162 }, 'the note');
  svg.add('text', { x: 356, y: 146, class: 'end' }, 'moves');
  svg.add('text', { x: 356, y: 162, class: 'end' }, 'the finger');
  const stop = svg.group(); stop.add('path', { d: 'M-6 -6L6 6M6 -6L-6 6', class: 'c', style: 'stroke-width:4' });
  const halo = svg.add('circle', { r: 14, class: 'b halo' }), grip = svg.add('circle', { r: 8, class: 'b grip' });

  // One connection, enlarged: the end of one cell, the gap, and the next cell with its docks.
  const TOP = 214;
  svg.add('rect', { x: 2, y: TOP, width: W - 4, height: H - TOP - 2, rx: 14, class: 'f', style: 'stroke-opacity:.6' });
  const zoom = svg.group();
  svg.add('text', { x: 14, y: TOP + 20 }, 'one connection,');
  svg.add('text', { x: 14, y: TOP + 36 }, 'enlarged');

  function draw() {
    const now = finger ?? CELLS[0], seen = alone ?? way, at = alone && !result ? [0, 1].map((i) => CELLS[seen.at(-1)][i] + (CELLS[onward(seen.at(-1)) ?? seen.at(-1)][i] - CELLS[seen.at(-1)][i]) * part) : null;
    for (const { e, line } of web) {
      const i = seen.indexOf(e.from), used = i >= 0 && seen[i + 1] === e.to, strong = e.strength >= ENOUGH;
      svg.set(line, { class: used ? 'b' : strong ? 'd' : 'f', style: `stroke-width:${round(1 + (e.strength - FIRST) * 13, 1)};stroke-opacity:${used ? 1 : strong ? 0.9 : round(0.35 + e.strength * 0.5)}` });
    }
    discs.forEach((c, i) => svg.set(c, { class: seen.includes(i) ? 'b solid' : 'f', style: seen.includes(i) ? '' : 'fill:color-mix(in srgb, var(--muted) 30%, var(--card))' }));
    const from = CELLS[way.at(-1)];
    svg.set(pull, { d: at ? `M${CELLS[seen.at(-1)].join(' ')}L${at.join(' ')}` : finger && !locked ? `M${from.join(' ')}L${finger.map((v) => round(v)).join(' ')}` : '' });
    svg.show(stop, result === 'stopped');
    if (result === 'stopped') { const c = CELLS[seen.at(-1)]; svg.set(stop.root, { transform: `translate(${c[0] + 26} ${c[1]})` }); }
    for (const e of [halo, grip]) svg.set(e, { cx: at ? at[0] : now[0], cy: at ? at[1] : now[1] });

    zoom.clear();
    const s = last.strength, half = 14 + 22 * s, y = TOP + 50, docks = Math.round(2 + 10 * s), many = Math.round(3 + 14 * s);
    zoom.add('path', { d: `M128 ${y - 6}H150Q160 ${y - half} 176 ${y - half}Q188 ${y - half} 188 ${y - half + 10}V${y + half - 10}Q188 ${y + half} 176 ${y + half}Q160 ${y + half} 150 ${y + 6}H128`, class: 'f area bold' });
    zoom.add('path', { d: `M352 ${y - 34}Q222 ${y - 44} 214 ${y - half - 2}V${y + half + 2}Q222 ${y + 44} 352 ${y + 34}`, class: 'f area bold' });
    for (let i = 0; i < docks; i++) { const v = y - half + 3 + (2 * half - 6) * (docks > 1 ? i / (docks - 1) : 0.5); zoom.add('path', { d: `M209 ${v - 2.2}L213 ${v}L209 ${v + 2.2}`, class: 'a', style: 'stroke-width:2.5' }); }
    for (let i = 0; i < many; i++) { const u = (i * 0.755) % 1, v = (i * 0.57 + 0.2) % 1; zoom.add('circle', { cx: i % 3 ? 164 + 18 * u : 194 + 9 * u, cy: y + (v - 0.5) * (2 * half - 12), r: 2.6, class: 'd solid plain' }); }
    zoom.add('text', { x: 240, y: y - 4, class: 'a' }, `${docks} docks`);
    zoom.add('text', { x: 240, y: y + 14, class: 'd' }, 'messenger');
  }
  stage.drawn(draw);
  stage.numbers(() => `Practiced: **${passes}**${weeks ? ` | Weeks without: **${weeks}**` : ''}${result ? ` | ${result === 'through' ? '**gets through**' : '**stops**'}` : ''}`);

  // ---- A signal by hand ----

  const home = () => { finger = null; way = [0]; locked = false; };
  function take(x, y) {
    if (locked) return;
    if (alone) { run.rest(); [alone, result] = [null, null]; }
    finger = [limit(x, 8, 352), limit(y, 14, 204)];
    const to = NEXT[way.at(-1)].find((c) => Math.hypot(CELLS[c][0] - finger[0], CELLS[c][1] - finger[1]) < 24);
    if (to === undefined) return;
    last = edge(way.at(-1), to);
    way.push(to);
    if (to !== 7) return;
    learn(way);
    [finger, locked] = [[...CELLS[7]], true];
  }
  stage.again.unshift(() => { if (!stage.held && !led && (finger || locked)) { home(); draw(); } });
  stage.handle({
    at: () => finger ?? CELLS[0], to: take,
    axes: [{ label: 'Take the signal along a way', min: 0, max: 3, step: 1, get: () => 0, set: (v) => { if (v) { for (const c of [v, v + 3, 7]) take(...CELLS[c]); } }, say: (v) => (v ? ['the upper way', 'the middle way', 'the lower way'][v - 1] : 'at the start') }],
  });

  // ---- And by itself ----

  function end(how) { run.rest(); result = how; if (how === 'through') able = true; else if (able && weeks) forgot = lost = true; }
  function move(s) {
    if (onward(alone.at(-1)) === null) return end(alone.at(-1) === 7 ? 'through' : 'stopped');
    part += s * 2.2;
    if (part >= 1) { alone.push(onward(alone.at(-1))); part = 0; }
  }
  const run = stage.motion((s) => { move(s); if (result) stage.update(); else draw(); }, { go: false });
  stage.buttons([
    ['Send it alone', () => { home(); [alone, result, part] = [[0], null, 0]; if (stage.calm) while (!result) move(1); else run.go(); }],
    ['A week passes', () => { run.rest(); [alone, result] = [null, null]; home(); if (weeks < 12) rest(); }],
  ]);
  const send = () => { run.rest(); home(); [alone, result, part] = [[0], null, 0]; while (!result) move(1); };
  const practice = (n) => () => { for (let i = 0; i < n; i++) learn(MIDDLE); send(); stage.update(); };
  /** In the film the finger may come in large steps, so the places between are filled in. */
  const drag = async (film, times) => {
    for (let i = 0; i < times; i++) {
      let x = CELLS[0][0];
      led = true;
      await film.move(CELLS[0], CELLS[7], 0.9, (to, y) => { for (; x < to; x += 8) take(x, y); take(to, y); });
      led = false;
      home();
      stage.update();
    }
  };
  return {
    checks: { once: () => passes >= 1, alone: () => result === 'through' && !lost, forget: () => forgot, again: () => lost && !forgot && result === 'through' && !weeks },
    solve: { once: () => { learn(MIDDLE); stage.update(); }, alone: practice(3), forget: () => { while (MIDDLE.some((c) => onward(c) !== null)) rest(); send(); stage.update(); }, again: practice(2) },
    film: {
      once: (film) => drag(film, 1),
      alone: async (film) => { await drag(film, 3); await film.press('Send it alone', 1.6); },
      forget: async (film) => { await film.press('A week passes', 0.4); await film.press('A week passes', 0.4); await film.press('Send it alone', 1); },
      again: async (film) => { await drag(film, 2); await film.press('Send it alone', 1.6); },
    },
  };
});
