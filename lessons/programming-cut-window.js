// A window that slides: songs in a row, and the longest stretch of them that fits into 18 minutes. Both edges only ever go to the right.
visual('programming-cut-window', (stage) => {
  const W = 360, H = 284, U = 28, X0 = 12, BASE = 172, MIN = 13, LIMIT = 18, SONGS = [4, 6, 3, 7, 2, 5, 8, 3, 2, 4, 3, 6], N = SONGS.length, UP = 22, DOWN = 200, BAR = 246, K = 6.2;
  let l = 0, r = 2, best = [0, 2], over = false, moved = false; // the window has the songs from l up to r, without r
  const sum = (a = l, b = r) => SONGS.slice(a, b).reduce((s, v) => s + v, 0), X = (i) => X0 + i * U;
  const note = () => { if (sum() > LIMIT) over = true; else if (r - l > best[1] - best[0]) best = [l, r]; };
  const svg = stage.svg(W, H, 'Twelve songs as columns, as high as they are long, with a window over some of them, and a bar with their time together'), shapes = svg.group(), INK = 'stroke:none;fill:var(--text);font-weight:600';
  stage.drawn(() => {
    shapes.clear();
    const much = sum() > LIMIT, kind = much ? 'c' : 'd';
    shapes.add('rect', { x: X(l), y: 46, width: (r - l) * U, height: BASE - 42, rx: 6, class: `${kind} area bold`, style: 'fill-opacity:.14' });
    SONGS.forEach((v, i) => {
      const on = i >= l && i < r;
      shapes.add('rect', { x: X(i) + 3, y: BASE - v * MIN, width: U - 6, height: v * MIN, rx: 4, class: `${on ? 'b' : 'f'} area`, style: on ? null : 'fill-opacity:.15' });
      shapes.add('text', { x: X(i) + U / 2, y: BASE - 7, class: 'middle', style: INK }, v);
    });
    for (const [i, y, to] of [[r, UP, 46], [l, DOWN, BASE + 4]]) {
      shapes.add('line', { x1: X(i), x2: X(i), y1: y, y2: to, class: 'e bold' });
      shapes.add('circle', { cx: X(i), cy: y, r: 14, class: 'e halo' });
      shapes.add('circle', { cx: X(i), cy: y, r: 8, class: 'e grip' });
    }
    // The time together, song after song, against the limit.
    let x = X0;
    for (let i = l; i < r; i++) { shapes.add('rect', { x, y: BAR, width: SONGS[i] * K - 1, height: 22, rx: 3, class: `${kind} area` }); x += SONGS[i] * K; }
    shapes.add('line', { x1: X0 + LIMIT * K, x2: X0 + LIMIT * K, y1: BAR - 8, y2: BAR + 30, class: 'heavy' });
    shapes.add('text', { x: X0 + LIMIT * K + 6, y: BAR - 6, class: 'strong' }, `${LIMIT} min`);
  });
  const edge = (right) => ({ at: () => (right ? [X(r), UP] : [X(l), DOWN]), way: 'sideways',
    to: (x) => { moved = true; const v = Math.round((x - X0) / U); if (right) r = limit(v, l + 1, N); else l = limit(v, 0, r - 1); },
    axes: [{ label: right ? 'Right edge of the window' : 'Left edge of the window', min: 0, max: N, step: 1, get: () => (right ? r : l), set: (v) => { if (right) r = limit(v, l + 1, N); else l = limit(v, 0, r - 1); if (!stage.held) note(); }, say: (v) => `after song ${v}` }] });
  stage.handle(edge(false));
  stage.handle(edge(true));
  stage.again.push(() => { if (moved && !stage.held) { moved = false; note(); } });
  stage.numbers(() => `in the window: ${r - l} ${r - l === 1 ? 'song' : 'songs'}, [${sum() > LIMIT ? 'c' : 'd'}:${sum()} min] | [d:most so far: ${best[1] - best[0]} songs]`);
  stage.buttons([['Start again', () => { [l, r, best, over] = [0, 2, [0, 2], false]; }]]);
  const go = (a, b) => () => { [l, r] = [a, b]; note(); stage.update(); };
  const pull = (right, to, s) => (film) => film.move(right ? [X(r), UP] : [X(l), DOWN], right ? [X(to), UP] : [X(to), DOWN], s);
  /** The rule to the end: the right edge takes a song; while it is too much, the left edge lets one go. */
  const walk = async (each) => { while (r < N) { await each(true, r + 1); while (sum() > LIMIT) await each(false, l + 1); } };
  return {
    checks: { over: () => !stage.held && sum() > LIMIT, fits: () => !stage.held && over && l > 0 && sum() <= LIMIT, best: () => !stage.held && best[1] - best[0] === 5 },
    solve: { over: go(0, 4), fits: go(1, 4), best: go(7, 12) },
    film: { over: pull(true, 4, 1), fits: pull(false, 1, 0.8), best: async (film) => walk((right, to) => pull(right, to, 0.2)(film)) },
  };
});
