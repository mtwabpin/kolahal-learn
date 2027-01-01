// Sending only what changed: today's list beside that of the last snapshot. The blocks that differ are pulled over to a second disk, and then the first one may break.
visual('programming-cow-send', (stage) => {
  const W = 360, H = 306, LEFT = 12, P = 28, CELL = 56, ONE = 142, TWO = 250, LINE = 214, PARTS = 6, INK = 'stroke:none;fill:var(--text)';
  const MORE = 'GHJKLMNPRSTUVWXYZ', DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  let now, last, there, one, two, turn, day, sent, first, broken, said, pull = null;
  // now, last: the block of each part today and in the last snapshot. there: the blocks on disk 2. one, two: what is in the blocks. pull: how far down.
  function start() {
    [now, last, there] = [[0, 1, 2, 3, 4, 5], null, []];
    [one, two] = [[...'ABCDEF', ...Array(6).fill('')], Array(12).fill('')];
    [turn, day, sent, first, broken, said] = [0, 0, null, false, false, ''];
  }
  start();
  const fresh = () => now.flatMap((b, k) => (last && b === last[k] ? [] : [k]));
  /** The next free block after [from], around the end. */
  const room = (taken, from) => { for (let n = 1; n <= 12; n++) { const b = (from + n) % 12; if (!taken.includes(b)) return b; } return -1; };
  function change(k) {
    if (broken) return;
    [said, sent] = ['', null];
    const b = room([...now, ...(last ?? [])], Math.max(...now));
    if (b < 0) { said = 'Disk 1 is full'; return; }
    [one[b], now[k]] = [MORE[turn++ % MORE.length], b];
  }
  function send() {
    const parts = fresh();
    if (broken || !parts.length) return;
    first = !last;
    for (const k of parts) {
      const b = first ? k : room(there, Math.max(...there));
      [two[b], there[k]] = [one[now[k]], b];
    }
    [last, sent, said] = [[...now], parts.length, ''];
    day++;
  }
  const X = (i) => LEFT + P * (i + 0.5), C = (k) => LEFT + CELL * (k + 0.5), ready = () => !broken && fresh().length > 0;
  const home = () => [ready() ? X(now[fresh()[0]]) : 180, ONE + 17];
  const svg = stage.svg(W, H, 'The list of a file today, the list of the last snapshot, the disk with the blocks of both, and a second disk');
  const g = svg.group();
  const text = (x, y, words, c = '', style = null) => g.add('text', { x, y, class: c, style }, words);
  const block = (x, y, c, words, covered) => {
    g.add('rect', { x: x - 12, y, width: 24, height: 34, rx: 4, class: c });
    if (words && !covered) text(x, y + 22, words, 'middle', INK);
  };
  function draw() {
    if (pull !== null && !stage.held) { const far = pull; pull = null; if (ONE + far > LINE - 24) send(); }
    g.clear();
    const parts = fresh(), [hx] = home();
    text(LEFT, 14, broken ? 'Today: gone with disk 1' : 'Today: tap a part to change it');
    text(LEFT, 72, broken ? 'The snapshot: gone with disk 1' : last ? `Snapshot of ${DAYS[(day - 1) % 7]}, the last one sent` : 'No snapshot yet');
    for (let k = 0; k < PARTS; k++) {
      const differs = last && now[k] !== last[k];
      g.add('rect', { x: C(k) - 25, y: 22, width: 50, height: 32, rx: 6, class: broken ? 'f dashed' : `${differs || !last ? 'd' : 'e'} area` });
      if (!broken) text(C(k), 43, now[k], 'middle', INK);
      g.add('rect', { x: C(k) - 25, y: 80, width: 50, height: 26, rx: 6, class: broken || !last ? 'f dashed' : 'b area' });
      if (!broken && last) text(C(k), 98, last[k], 'middle', INK);
    }
    text(LEFT, ONE - 8, broken ? 'Disk 1 is broken' : 'Disk 1', broken ? 'c' : '');
    text(LEFT, TWO - 8, 'Disk 2');
    for (let i = 0; i < 12; i++) {
      const k = now.indexOf(i), is = !broken && (k >= 0 || last?.includes(i)), goes = k >= 0 && parts.includes(k), lifted = goes && pull !== null;
      block(X(i), ONE, broken ? 'c dashed' : !is || lifted ? 'f dashed' : goes ? 'd area' : k >= 0 ? 'a area' : 'b area', is && one[i], lifted || ready() && X(i) === hx);
      text(X(i), ONE + 49, i, 'middle');
      const j = there.indexOf(i);
      block(X(i), TWO, j >= 0 ? 'a area' : 'f dashed', j >= 0 && two[i]);
      text(X(i), TWO + 49, i, 'middle');
    }
    if (broken) g.add('path', { d: `M${LEFT} ${ONE - 2}L348 ${ONE + 36}M348 ${ONE - 2}L${LEFT} ${ONE + 36}`, class: 'c bold' });
    if (!ready()) return;
    if (pull !== null) {
      for (const k of parts) {
        g.add('rect', { x: X(now[k]) - 12, y: ONE + pull, width: 24, height: 34, rx: 4, style: 'fill:var(--card)' });
        block(X(now[k]), ONE + pull, 'd area bold', one[now[k]], X(now[k]) === hx);
      }
    } else g.add('path', { d: `M${hx} ${ONE + 56}V${LINE + 6}M${hx - 5} ${LINE + 1}L${hx} ${LINE + 7}L${hx + 5} ${LINE + 1}`, class: 'e bold' });
    g.add('circle', { cx: hx, cy: ONE + 17 + (pull ?? 0), r: 7, class: 'e grip' });
  }
  stage.drawn(draw);
  const grip = stage.handle({
    at: () => [home()[0], ONE + 17 + (pull ?? 0)], way: 'upright', to: (x, y) => { if (ready()) pull = limit(y - ONE - 17, 0, TWO - ONE); },
    axes: [{ label: 'Take a snapshot and send it: 1 does it', min: 0, max: 1, step: 1, get: () => 0, set: (v) => { if (v) send(); } }],
  });
  const show = () => grip.show(ready());
  stage.again.push(show);
  show();
  stage.tap((x, y) => { if (y < 62) { change(limit(Math.floor((x - LEFT) / CELL), 0, PARTS - 1)); stage.update(); } });
  stage.numbers(() => said || (broken ? `Left on disk 2: **${there.length}** of 6 parts` : sent ? `Sent: **${sent}** of 6 blocks` : `To send: **${fresh().length}** of 6 blocks`));
  stage.buttons([['Break disk 1', () => { broken = true; pull = null; }], ['Start again', start]]);
  const from = (...steps) => () => { start(); pull = null; for (const s of steps) s(); stage.update(); };
  const edit = () => { change(1); change(3); };
  const carry = (film) => film.move(home(), [home()[0], TWO + 17], 1.3);
  return {
    checks: { changes: () => sent === 2 && !first && !broken, broken: () => broken && there.length === 6 },
    solve: { changes: from(send, edit, send), broken: from(send, edit, send, () => { broken = true; }) },
    film: {
      changes: async (film) => { await carry(film); await film.tap(C(1), 38); await film.tap(C(3), 38); await carry(film); },
      broken: (film) => film.press('Break disk 1', 1),
    },
  };
});
