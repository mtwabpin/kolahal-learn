// Threads from pupils to clubs. With a column in the table of pupils there is room for one end. In a table of its own, each thread is a row.
visual('programming-design-many', (stage) => {
  const W = 360, H = 290, Y = [28, 88, 148], LEFT = 104, RIGHT = 246, INK = 'stroke:none;fill:var(--text)', TEACH = ['Mia', 'Ben', 'Zoe'], CLUBS = ['chess', 'choir', 'judo'], KEY = [10, 20, 30];
  let own = 0, lost = 0, pull = null, rows = [[1, 2]]; // rows: [pupil, club], the links in the order they were made. pull: { i, x, y } while an end is held
  const has = (i, c) => rows.some((r) => r[0] === i && r[1] === c), members = (c) => rows.filter((r) => r[1] === c).length;
  /** A thread from pupil i to club c: a second pull on the same one takes it away. */
  function tie(i, c) {
    if (has(i, c)) { rows = rows.filter((r) => r[0] !== i || r[1] !== c); return; }
    if (!own && rows.some((r) => r[0] === i)) { rows = rows.filter((r) => r[0] !== i); lost++; }
    rows.push([i, c]);
  }
  const svg = stage.svg(W, H, 'Three pupils on the left, three clubs on the right, threads between them, and below the table in which the threads are kept'), g = svg.group();
  const box = (x, y, w, c, key, name) => {
    g.add('rect', { x, y: y - 17, width: w, height: 34, rx: 9, style: 'fill:var(--card);stroke:none' });
    g.add('rect', { x, y: y - 17, width: w, height: 34, rx: 9, class: `${c} area` });
    g.add('text', { x: x + 10, y: y + 5, class: c, style: 'font-weight:600;stroke:none' }, key);
    g.add('text', { x: x + 36, y: y + 5, style: INK }, name);
  };
  stage.drawn(() => {
    if (pull && !stage.held) {
      const { i, x, y } = pull, c = Y.findIndex((v) => Math.abs(v - y) < 30);
      pull = null;
      if (x > RIGHT - 34 && c >= 0) tie(i, c);
    }
    g.clear();
    for (const [i, c] of rows) g.add('path', { d: `M${LEFT + 8} ${Y[i]}C${LEFT + 70} ${Y[i]} ${RIGHT - 60} ${Y[c]} ${RIGHT} ${Y[c]}`, class: 'e bold' });
    if (pull) g.add('line', { x1: LEFT + 8, y1: Y[pull.i], x2: pull.x, y2: pull.y, class: 'e bold dashed' });
    TEACH.forEach((n, i) => box(6, Y[i], LEFT - 6, 'a', i + 1, n));
    CLUBS.forEach((n, i) => box(RIGHT, Y[i], W - RIGHT - 6, 'b', KEY[i], n));
    Y.forEach((y, i) => { const [x, v] = pull?.i === i ? [pull.x, pull.y] : [LEFT + 8, y]; g.add('circle', { cx: x, cy: v, r: 14, class: 'e halo' }); g.add('circle', { cx: x, cy: v, r: 8, class: 'e grip' }); });
    // The table below, as it is stored.
    const head = (x, words, c = '') => g.add('text', { x, y: 207, class: c }, words);
    g.add('text', { x: 8, y: 190, class: 'strong' }, own ? 'members' : 'pupils');
    const cell = (x, y, w, c, words) => { g.add('rect', { x, y, width: w, height: 20, rx: 5, class: `${c || 'f'} ${c ? 'area' : 'dashed'}` }); g.add('text', { x: x + 8, y: y + 15, style: INK }, words); };
    if (own) {
      for (let k = 0; k < Math.max(1, Math.ceil(rows.length / 3)); k++) { head(8 + 120 * k, 'pupil', 'a'); head(56 + 120 * k, 'club', 'b'); }
      rows.forEach(([i, c], k) => { const x = 8 + 120 * Math.floor(k / 3), y = 213 + k % 3 * 24; cell(x, y, 44, 'a', i + 1); cell(x + 48, y, 44, 'b', KEY[c]); });
    } else {
      head(8, 'id', 'a'); head(56, 'name'); head(136, 'club', 'b');
      TEACH.forEach((n, i) => { const y = 213 + i * 24, r = rows.find((v) => v[0] === i); cell(8, y, 44, 'a', i + 1); cell(56, y, 76, 'a', n); cell(136, y, 60, r ? 'b' : '', r ? KEY[r[1]] : ''); });
    }
  });
  TEACH.forEach((n, i) => stage.handle({
    at: () => (pull?.i === i ? [pull.x, pull.y] : [LEFT + 8, Y[i]]), to: (x, y) => { pull = { i, x: limit(x, LEFT + 8, W - 10), y: limit(y, 10, 166) }; },
    axes: [{ label: `Club for ${n}: a number ties the thread, or takes it away`, min: 0, max: 3, step: 1, get: () => (rows.findLast((r) => r[0] === i)?.[1] ?? -1) + 1, set: (v) => { if (v >= 1) tie(i, Math.round(v) - 1); }, say: (v) => CLUBS[Math.round(v) - 1] ?? 'none' }],
  }));
  stage.numbers(() => (own ? `rows in \`members\`: **${rows.length}**` : `room for **1** club each | overwritten: ${lost ? `[c:${lost}]` : '**0**'}`));
  stage.choice({
    label: 'Where the clubs of a pupil are kept', options: ['A column in pupils', 'A table of its own'], get: () => own,
    set: (v) => { own = v; lost = 0; if (!v) rows = TEACH.flatMap((_, i) => rows.filter((r) => r[0] === i).slice(-1)); },
  });
  const film = (...ties) => async (f) => {
    if (own !== ties[0]) await f.press(['A column in pupils', 'A table of its own'][ties[0]], 0.6);
    for (const [i, c] of ties.slice(1)) if (!has(i, c)) { await f.move([LEFT + 8, Y[i]], [RIGHT + 6, Y[c]], 0.9); await f.wait(0.6); }
  };
  const with_ = (o, ...ties) => () => { own = o; for (const [i, c] of ties) if (!has(i, c)) tie(i, c); stage.update(); };
  return {
    checks: { one: () => !own && lost > 0, both: () => own === 1 && has(0, 0) && has(0, 1), three: () => own === 1 && members(0) === 3 },
    solve: { one: with_(0, [0, 0], [0, 1]), both: with_(1, [0, 0], [0, 1]), three: with_(1, [0, 0], [1, 0], [2, 0]) },
    film: { one: film(0, [0, 0], [0, 1]), both: film(1, [0, 0], [0, 1]), three: film(1, [0, 0], [1, 0], [2, 0]) },
  };
});
