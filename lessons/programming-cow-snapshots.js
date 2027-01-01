// Snapshots: a row for each root, with a dot under every block it holds. A block without a dot is free. A snapshot's row is pulled away, and its dots go with it.
visual('programming-cow-snapshots', (stage) => {
  const W = 360, H = 286, LEFT = 12, P = 28, DISK = 20, ROW = 86, PITCH = 50, FAR = 90, INK = 'stroke:none;fill:var(--text)', DAYS = ['Monday', 'Tuesday', 'Wednesday'];
  const MORE = 'GHJKLMNPRSTUVWXYZ', MOST = 3;
  let live, snaps, holds, turn, day, said, freed, tool = 0, pull = null; // live: the blocks of today. snaps: [{ day, has }]. freed: what the last pull gave. tool: 1 when a tap deletes
  function start() {
    [live, snaps, holds] = [[0, 1, 2, 3, 4, 5], [], [...'ABCDEF', ...Array(6).fill('')]];
    [turn, day, said, freed] = [0, 0, '', null];
  }
  start();
  const held = (without = -1) => new Set([live, ...snaps.filter((_, k) => k !== without).map((s) => s.has)].flat());
  function snap() {
    [said, freed] = ['', null];
    if (snaps.length === MOST) { said = 'Room for 3 here'; return; }
    snaps.push({ day: DAYS[day++ % DAYS.length], has: [...live] });
  }
  function touch(i) {
    if (!live.includes(i)) return;
    [said, freed] = ['', null];
    if (tool) { live = live.filter((b) => b !== i); return; }
    const to = holds.findIndex((_, b) => !held().has(b));
    if (to < 0) { said = 'The disk is full'; return; }
    live = live.map((b) => (b === i ? to : b));
    holds[to] = MORE[turn++ % MORE.length];
  }
  function remove(k) {
    if (!snaps[k]) return;
    const before = held().size;
    snaps.splice(k, 1);
    freed = before - held().size;
    said = '';
  }
  const X = (i) => LEFT + P * (i + 0.5), Y = (k) => ROW + PITCH * (k + 1);
  const svg = stage.svg(W, H, 'A disk of twelve blocks, and under it a row for today and one for each snapshot, with dots under the blocks they hold');
  const g = svg.group();
  const text = (x, y, words, c = '', style = null) => g.add('text', { x, y, class: c, style }, words);
  function row(y, dx, name, has, c, own) {
    g.add('rect', { x: 4 + dx, y, width: 352, height: 44, rx: 10, class: `${c} plain area`, style: 'fill-opacity:.14' });
    for (const i of has) g.add('circle', { cx: X(i) + dx, cy: y + 12, r: 5.5, class: own.has(i) ? `${c} solid` : c, style: own.has(i) ? null : 'stroke-width:2' });
    text(dx + (c === 'a' ? 14 : 48), y + 36, name, '', INK);
  }
  function draw() {
    if (pull && !stage.held) { const { k, dx } = pull; pull = null; if (dx > FAR) remove(k); }
    const all = held(), rest = pull && pull.dx > FAR ? held(pull.k) : all;
    g.clear();
    text(LEFT, 12, tool ? 'Tap a block of today to delete it' : 'Tap a block of today to change it');
    for (let i = 0; i < 12; i++) {
      const mine = live.includes(i), leaves = all.has(i) && !rest.has(i);
      g.add('rect', { x: X(i) - 12, y: DISK, width: 24, height: 34, rx: 4, class: leaves ? 'c dashed bold' : mine ? 'a area' : all.has(i) ? 'b area' : 'f dashed' });
      if (holds[i]) text(X(i), DISK + 22, holds[i], 'middle', all.has(i) ? INK : 'stroke:none;opacity:.6');
      text(X(i), DISK + 49, i, 'middle');
    }
    // A filled dot: no other row holds this block.
    const alone = (has, others) => new Set(has.filter((i) => !others.some((o) => o.includes(i))));
    row(ROW, 0, 'Today', live, 'a', alone(live, snaps.map((s) => s.has)));
    snaps.forEach((s, k) => {
      const dx = pull?.k === k ? pull.dx : 0;
      row(Y(k), dx, `Snapshot of ${s.day}`, s.has, 'b', alone(s.has, [live, ...snaps.filter((o) => o !== s).map((o) => o.has)]));
      g.add('circle', { cx: 28 + dx, cy: Y(k) + 30, r: 7, class: 'e grip' });
    });
    if (!snaps.length) text(180, Y(0) + 30, 'No snapshots yet', 'middle');
  }
  stage.drawn(draw);
  for (let k = 0; k < MOST; k++) {
    const h = stage.handle({
      at: () => [28 + (pull?.k === k ? pull.dx : 0), Y(k) + 28], way: 'sideways', to: (x) => { if (snaps[k]) pull = { k, dx: limit(x - 28, 0, 320) }; },
      axes: [{ label: `Snapshot ${k + 1}: 0 takes it away`, min: 0, max: 1, step: 1, get: () => (snaps[k] ? 1 : 0), set: (v) => { if (!v) remove(k); } }],
    });
    const show = () => h.show(!!snaps[k]);
    stage.again.push(show);
    show();
  }
  stage.tap((x, y) => { if (y < ROW + 24) { touch(limit(Math.floor((x - LEFT) / P), 0, 11)); stage.update(); } });
  stage.numbers(() => `Today: **${live.length}** blocks | taken: **${held().size}**${said ? ` | ${said}` : freed === null ? '' : ` | came free: **${freed}**`}`);
  stage.choice({ label: 'What a tap does', options: ['A tap changes', 'A tap deletes'], get: () => tool, set: (v) => { tool = v; } });
  stage.buttons([['Take a snapshot', snap], ['Start again', start]]);
  const from = (...steps) => () => { start(); tool = 0; pull = null; for (const s of steps) s(); stage.update(); };
  const del = (...list) => () => { tool = 1; list.forEach(touch); }, change = (i) => () => { tool = 0; touch(i); }, away = (k) => () => remove(k);
  const tap = (film, i) => film.tap(X(i), DISK + 17), off = (film, k) => film.move([28, Y(k) + 28], [200, Y(k) + 28], 1);
  return {
    checks: {
      kept: () => live.length === 3 && held().size === 6 && snaps.length > 0,
      freed: () => !snaps.length && freed === 3,
      one: () => freed === 1 && snaps.length > 0,
    },
    solve: { kept: from(snap, del(3, 4, 5)), freed: from(snap, del(3, 4, 5), away(0)), one: from(snap, change(1), snap, away(0)) },
    film: {
      kept: async (film) => { await film.press('Take a snapshot', 0.3); await film.press('A tap deletes', 0); for (const i of [3, 4, 5]) await tap(film, i); },
      freed: (film) => off(film, 0),
      one: async (film) => { await film.press('Start again', 0); await film.press('Take a snapshot', 0); if (tool) await film.press('A tap changes', 0); await tap(film, 1); await film.press('Take a snapshot', 0); await off(film, 0); },
    },
  };
});
