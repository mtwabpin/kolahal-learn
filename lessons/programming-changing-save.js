// Two people change one row, each in an own copy. A copy is pulled down from the table, and pushed back up. What the save writes is the whole copy, old values too.
visual('programming-changing-save', (stage) => {
  const W = 360, H = 306, DB = { x: 110, y: 26 }, WIDE = 140, TALL = 74, DESK = [[6, 216], [206, 216]], WHO = ['Ana', 'Ben'], GRIP = [[88, 100], [272, 100]], LOW = [[80, 200], [280, 200]], LINE = 150, INK = 'stroke:none;fill:var(--text)';
  let row, copy, safe = 0, pull = null, said, saves, refused, late, again; // row: price, stock, version. copy: that of each person, or null. saves: how often each has saved. late: whose save was refused last time. again: one that was refused has saved after all
  function anew() { row = { price: 4, stock: 10, version: 7 }; copy = [null, null]; said = ''; saves = [0, 0]; refused = 0; late = [false, false]; again = false; pull = null; }
  anew();
  const edited = (i, r) => (i ? { ...r, stock: 9 } : { ...r, price: 5 }), both = () => row.price === 5 && row.stock === 9;
  function read(i) { copy[i] = edited(i, row); said = i ? 'Ben writes stock 9 in his copy' : 'Ana writes price 5 in her copy'; }
  function save(i) {
    const c = copy[i];
    copy[i] = null;
    if (safe && c.version !== row.version) { refused++; late[i] = true; said = `[c:${WHO[i]}: version ${c.version} isn't there, 0 rows changed]`; return; }
    row = { price: c.price, stock: c.stock, version: row.version + 1 };
    saves[i]++;
    if (late[i]) { again = true; late[i] = false; }
    said = `${WHO[i]} saved: price ${row.price}, stock ${row.stock}`;
  }
  const svg = stage.svg(W, H, 'A row in the table above, and below the copies of two people, who pull them down and push them back'), g = svg.group();
  function card(x, y, w, r, c, title) {
    g.add('rect', { x, y, width: w, height: TALL, rx: 10, style: 'fill:var(--card);stroke:none' });
    g.add('rect', { x, y, width: w, height: TALL, rx: 10, class: `${c} area bold`, style: 'fill-opacity:.12' });
    [['price', r.price, r.price === 5 ? 'a' : ''], ['stock', r.stock, r.stock === 9 ? 'b' : ''], ['version', r.version, '']].forEach(([n, v, k], j) => {
      const at = y + 20 + j * 21;
      if (k) g.add('rect', { x: x + w - 46, y: at - 15, width: 38, height: 20, rx: 5, class: `${k} area` });
      g.add('text', { x: x + 12, y: at }, n);
      g.add('text', { x: x + w - 27, y: at, class: 'middle', style: `${INK};font-weight:600` }, v);
    });
  }
  const place = (i) => (pull?.i === i ? [pull.x, pull.y] : copy[i] ? LOW[i] : GRIP[i]);
  stage.drawn(() => {
    if (pull && !stage.held) { const { i, y } = pull; pull = null; if (!copy[i] && y > LINE) read(i); else if (copy[i] && y < LINE) save(i); }
    g.clear();
    g.add('text', { x: DB.x, y: DB.y - 9, class: 'strong' }, 'the table');
    card(DB.x, DB.y, WIDE, row, 'e');
    WHO.forEach((name, i) => {
      const c = i ? 'b' : 'a', [x, y] = DESK[i], [hx, hy] = place(i);
      g.add('text', { x: i ? W - 6 : 6, y: 176, class: `${c} strong ${i ? 'end' : ''}` }, name);
      if (copy[i]) { const dx = pull?.i === i ? hx - LOW[i][0] : 0, dy = pull?.i === i ? hy - LOW[i][1] : 0; card(x + dx, y + dy, 148, copy[i], c); } else {
        g.add('rect', { x, y, width: 148, height: TALL, rx: 10, class: 'f dashed' });
        g.add('text', { x: x + 74, y: y + 42, class: 'middle' }, 'no copy');
      }
      g.add('circle', { cx: hx, cy: hy, r: 14, class: `${c} halo` });
      g.add('circle', { cx: hx, cy: hy, r: 8, class: `${c} grip` });
      const way = copy[i] ? -1 : 1;
      if (!pull) g.add('path', { d: `M${hx} ${hy + way * 19}v${way * 15}m-5 ${-way * 5}l5 ${way * 5}l5 ${-way * 5}`, class: c });
    });
  });
  WHO.forEach((name, i) => stage.handle({
    at: () => place(i), way: 'upright', to: (x, y) => { pull = { i, x: copy[i] ? LOW[i][0] : GRIP[i][0], y: limit(y, 60, 214) }; },
    axes: [{ label: `${name}: 1 reads a copy, 0 saves it`, min: 0, max: 1, step: 1, get: () => (copy[i] ? 1 : 0), set: (v) => { if (v >= 0.5 && !copy[i]) read(i); else if (v < 0.5 && copy[i]) save(i); }, say: (v) => (v ? 'has a copy' : 'has no copy') }],
  }));
  stage.numbers(() => said || 'Nobody has a copy yet');
  stage.choice({ label: 'How a save works', options: ['Save', 'Save if version fits'], get: () => safe, set: (v) => { if (v !== safe) { safe = v; anew(); } } });
  stage.buttons([['Start again', anew]]);
  const play = (s, list) => () => { safe = s; anew(); for (const [i, down] of list) if (down) read(i); else save(i); stage.update(); };
  const film = (s, list) => async (f) => {
    if (safe !== s) await f.press(['Save', 'Save if version fits'][s], 0.4); else if (saves[0] + saves[1]) await f.press('Start again', 0.4);
    for (const [i, down] of list) { await f.move(down ? GRIP[i] : LOW[i], down ? LOW[i] : GRIP[i], 0.8); await f.wait(0.5); }
  };
  const LOST = [[0, 1], [1, 1], [0, 0], [1, 0]], TURNS = [[0, 1], [0, 0], [1, 1], [1, 0]], AGAIN = [...LOST, [1, 1], [1, 0]];
  const idle = () => !copy[0] && !copy[1];
  return {
    checks: { lost: () => !safe && idle() && saves[0] > 0 && saves[1] > 0 && !both(), both: () => !safe && idle() && both(), refused: () => safe === 1 && again && both() },
    solve: { lost: play(0, LOST), both: play(0, TURNS), refused: play(1, AGAIN) },
    film: { lost: film(0, LOST), both: film(0, TURNS), refused: film(1, AGAIN) },
  };
});
