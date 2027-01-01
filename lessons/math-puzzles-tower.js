// A tower of discs on three pegs. One disc is moved at a time, never onto a smaller one. Below, each move is a bar as tall as its disc, over the plan of the shortest way.
visual('math-puzzles-tower', (stage) => {
  const W = 360, H = 282, FLOOR = 172, TALL = 20, PEGS = [62, 180, 298], STRIP = 272;
  let n = 2, pegs = [[2, 1], [], []], moves = [], ways = [], lift = null; // the discs on each peg from below, 1 is the smallest; the discs moved, and from where to where; what a finger holds
  const top = (p) => pegs[p].at(-1);
  const may = (from, to) => from !== to && top(from) !== undefined && (top(to) === undefined || top(to) > top(from));
  const move = (from, to) => { if (!may(from, to)) return; moves.push(top(from)); ways.push([from, to]); pegs[to].push(pegs[from].pop()); };
  const fresh = (m = n) => { n = m; pegs = [Array.from({ length: n }, (_, i) => n - i), [], []]; moves = []; ways = []; lift = null; };
  const least = (m = n) => 2 ** m - 1;
  const home = () => pegs[2].length === n;
  /** The disc that the shortest way moves at step k: the plan of the small tower, the large disc, and the same plan again. */
  const plan = (k) => { let d = 1; while (k % 2 === 0) { k /= 2; d++; } return d; };
  /** Which peg the whole smaller tower is on, or −1. */
  const small = () => pegs.findIndex((p) => n > 1 && Array.from({ length: n - 1 }, (_, i) => i + 1).every((d) => p.includes(d)));
  const wide = (d) => 18 + d * 17, place = (p, k) => [PEGS[p], FLOOR - TALL / 2 - k * TALL];

  const svg = stage.svg(W, H, 'Three pegs with a tower of discs');
  svg.add('path', { d: `M6 ${FLOOR + 3}H${W - 6}`, class: 'f heavy' });
  PEGS.forEach((x, p) => { svg.add('path', { d: `M${x} ${FLOOR}V44`, class: 'f heavy', style: 'stroke-opacity:.5' }); svg.add('text', { x, y: FLOOR + 22, class: 'middle' }, ['left', 'middle', 'right'][p]); });
  const frame = svg.add('rect', { rx: 8, class: 'a dashed bold' }), frameText = svg.add('text', { class: 'middle a' });
  const discs = [1, 2, 3, 4, 5].map((d) => ({ box: svg.add('rect', { width: wide(d), height: TALL - 2, rx: 8 }), text: svg.add('text', { class: 'middle on' }, d) }));
  const planned = Array.from({ length: 31 }, () => svg.add('rect', { rx: 2, class: 'f', style: 'stroke-opacity:.55' }));
  const done = Array.from({ length: 31 }, () => svg.add('rect', { rx: 2 }));
  svg.add('path', { d: `M14 ${STRIP + 2}H346`, class: 'axis' });

  stage.drawn(() => {
    if (!stage.held && lift) {
      const to = PEGS.map((x, p) => [Math.abs(lift.x - x), p]).sort((a, b) => a[0] - b[0])[0][1], from = lift.p;
      lift = null;
      move(from, to);
    }
    const color = (d) => (d === n ? 'b' : 'a');
    discs.forEach(({ box, text }, i) => {
      const d = i + 1, p = pegs.findIndex((s) => s.includes(d)), on = p >= 0;
      for (const e of [box, text]) svg.show(e, on);
      if (!on) return;
      const [x, y] = lift?.p === p && top(p) === d ? [lift.x, lift.y] : place(p, pegs[p].indexOf(d));
      svg.set(box, { x: x - wide(d) / 2, y: y - TALL / 2 + 1, class: `${color(d)} solid` });
      svg.set(text, { x, y: y + 5 });
    });
    const s = small(), at = s >= 0 ? pegs[s].indexOf(n - 1) : 0;
    for (const e of [frame, frameText]) svg.show(e, s >= 0 && n > 2 && !lift);
    if (s >= 0) {
      const w = Math.max(wide(n - 1) + 10, 70), y = FLOOR - (at + n - 1) * TALL - 4;
      svg.set(frame, { x: PEGS[s] - w / 2, y, width: w, height: (n - 1) * TALL + 6 });
      svg.set(frameText, { x: PEGS[s], y: y - 7 }, `tower of ${n - 1}`);
    }
    const all = least(), step = Math.min(320 / Math.max(all, moves.length), 26), from = 180 - step * Math.max(all, Math.min(moves.length, 31)) / 2;
    planned.forEach((r, k) => { svg.show(r, k < all); svg.set(r, { x: from + k * step + 1, y: STRIP - plan(k + 1) * 11, width: step - 2, height: plan(k + 1) * 11 }); });
    done.forEach((r, k) => { const d = moves[k]; svg.show(r, d !== undefined); if (d) svg.set(r, { x: from + k * step + 1, y: STRIP - d * 11, width: step - 2, height: d * 11, class: `${color(d)} solid plain` }); });
  });
  stage.numbers(() => `moves: **${moves.length}** | fewest possible: ${least()}`);
  const hands = [0, 1, 2].map((p) => stage.handle({
    at: () => (lift?.p === p ? [lift.x, lift.y] : place(p, Math.max(0, pegs[p].length - 1))),
    to: (x, y) => { if (top(p) !== undefined && (!lift || lift.p === p)) lift = { p, x: limit(x, 30, W - 30), y: limit(y, 30, FLOOR - TALL / 2) }; },
    axes: [{ label: `The top disc of the ${['left', 'middle', 'right'][p]} peg`, min: 0, max: 2, step: 1, get: () => p, set: (to) => move(p, Math.round(to)), say: (to) => ['left', 'middle', 'right'][Math.round(to)] }],
  }));
  stage.again.push(() => hands.forEach((h, p) => h.show(top(p) !== undefined)));
  stage.stepper({ label: 'Discs', min: 1, max: 5, get: () => n, set: fresh });
  stage.buttons([['One back', () => { if (!ways.length) return; const [from, to] = ways.pop(); moves.pop(); pegs[from].push(pegs[to].pop()); }], ['Start over', () => fresh()]]);

  /** The shortest way: the small tower aside, the large disc, the small tower on top. */
  const way = (m, a = 0, c = 2, b = 1) => (m ? [...way(m - 1, a, b, c), [a, c], ...way(m - 1, b, c, a)] : []);
  const play = (m) => () => { fresh(m); for (const [a, b] of way(m)) move(a, b); stage.update(); };
  const film = (m) => async (film) => {
    await film.set(3, m);
    if (moves.length) await film.press('Start over', 0.2);
    for (const [a, b] of way(m)) await film.move(place(a, pegs[a].length - 1), place(b, pegs[b].length), m > 3 ? 0.35 : 0.7);
  };
  const reached = (m) => () => !stage.held && n === m && home();
  return {
    checks: { two: reached(2), three: () => reached(3)() && moves.length === 7, four: () => reached(4)() && moves.length === 15 },
    solve: { two: play(2), three: play(3), four: play(4) },
    film: { two: film(2), three: film(3), four: film(4) },
  };
});
