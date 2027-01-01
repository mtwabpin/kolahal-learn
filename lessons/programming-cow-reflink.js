// A copy that copies nothing: two files over and under the disk with lines to their blocks. A tap changes a part, and it depends on the kind of copy what parts.
visual('programming-cow-reflink', (stage) => {
  const W = 360, H = 312, LEFT = 12, P = 28, CELL = 56, DISK = 130, INK = 'stroke:none;fill:var(--text)', KINDS = ['Reflink', 'Hard link', 'Full copy'];
  const TOPS = [24, 262], TALL = 34, MORE = 'GHJKLMNPRSTUVWXYZ';
  let kind = 0, lists, holds, turn; // lists: the block of each part, for both names. holds: what is in the blocks
  function start() {
    lists = [[0, 1, 2, 3, 4, 5], kind === 2 ? [6, 7, 8, 9, 10, 11] : [0, 1, 2, 3, 4, 5]];
    holds = [...'ABCDEF', ...(kind === 2 ? 'ABCDEF' : '      ')];
    turn = 0;
  }
  start();
  const used = () => new Set(lists.flat()).size, shared = (k) => lists[0][k] === lists[1][k];
  function change(f, k) {
    const letter = MORE[turn++ % MORE.length];
    // With a reflink a shared block is never written over: the changed file gets a free one.
    if (kind === 0 && shared(k)) lists[f][k] = k + 6;
    holds[lists[f][k]] = letter;
  }
  const X = (i) => LEFT + P * (i + 0.5), C = (k) => LEFT + CELL * (k + 0.5);
  const svg = stage.svg(W, H, 'The six parts of a file at the top, those of its copy at the bottom, and the disk between them with lines to the blocks');
  const g = svg.group();
  const text = (x, y, words, c = '', style = null) => g.add('text', { x, y, class: c, style }, words);
  stage.drawn(() => {
    g.clear();
    text(LEFT, 15, 'report.txt');
    text(348, 15, 'tap a part to change it', 'end');
    text(LEFT, H - 1, kind === 1 ? 'second.txt, the same file' : 'copy.txt');
    lists.forEach((list, f) => list.forEach((b, k) => {
      const hue = shared(k) ? 'e' : f ? 'b' : 'a', y = TOPS[f];
      g.add('path', { d: f ? `M${C(k)} ${y - 2}L${X(b)} ${DISK + 56}` : `M${C(k)} ${y + TALL + 2}L${X(b)} ${DISK - 3}`, class: `${hue} ${shared(k) ? '' : 'bold'}` });
      g.add('rect', { x: C(k) - 24, y, width: 48, height: TALL, rx: 6, class: `${hue} area` });
      text(C(k), y + 22, holds[b], 'middle strong', INK);
    }));
    for (let i = 0; i < 12; i++) {
      const own = lists.map((l) => l.includes(i)), c = own[0] && own[1] ? 'e' : own[0] ? 'a' : own[1] ? 'b' : '';
      g.add('rect', { x: X(i) - 12, y: DISK, width: 24, height: 34, rx: 4, class: c ? `${c} area` : 'f dashed' });
      if (c) text(X(i), DISK + 22, holds[i], 'middle', INK);
      text(X(i), DISK + 49, i, 'middle');
    }
  });
  stage.tap((x, y) => {
    const f = y < 74 ? 0 : y > 246 ? 1 : -1;
    if (f < 0) return;
    change(f, limit(Math.floor((x - LEFT) / CELL), 0, 5));
    stage.update();
  });
  stage.numbers(() => {
    const parts = lists[0].filter((_, k) => shared(k)).length;
    return `Blocks used: **${used()}** of 12 | shared: **${parts}**`;
  });
  stage.choice({ label: 'Kind of copy', options: KINDS, get: () => kind, set: (v) => { kind = v; start(); } });
  stage.buttons([['Change the copy', () => { const k = [1, 4, 0, 3, 5, 2].find((i) => shared(i)) ?? turn % 6; change(1, k); }], ['Start again', start]]);
  const go = (v, ...parts) => () => { kind = v; start(); for (const k of parts) change(1, k); stage.update(); };
  const tap = (film, k) => film.tap(C(k), TOPS[1] + 17);
  return {
    checks: { one: () => kind === 0 && used() === 7, both: () => kind === 1 && turn > 0, full: () => kind === 2, parted: () => kind === 0 && used() === 12 },
    solve: { one: go(0, 1), both: go(1, 1), full: go(2), parted: go(0, 0, 1, 2, 3, 4, 5) },
    film: {
      one: async (film) => { await tap(film, 1); await film.wait(0.5); },
      both: async (film) => { await film.press('Hard link', 0.4); await tap(film, 1); await film.wait(0.4); },
      full: (film) => film.press('Full copy', 1),
      parted: async (film) => { await film.press('Reflink', 0); for (let k = 0; k < 6; k++) { await tap(film, k); } },
    },
  };
});
