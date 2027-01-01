// Blocks in a tree: a change is pulled up from its leaf. Each level it passes gets a block of its own, and at the top the start switches over.
visual('programming-cow-tree', (stage) => {
  const W = 360, H = 318, INK = 'stroke:none;fill:var(--text)', Y = [226, 176, 126, 76], GRIP = [262, 226, 176, 126, 76, 30], STRIP = 292;
  let pair = 0, leaf = 5, up = 0; // pair: 1 when two leaves change. up: 0 nothing, 1 to 4 so many levels have new blocks, 5 the start points to the new root
  const last = () => (pair ? 6 : 7), changed = () => (pair ? [leaf, leaf + 1] : [leaf]);
  const X = (l, i) => 24 + 44.5 * ((i + 0.5) * 2 ** l - 0.5);
  const fresh = (l, i) => up > l && changed().some((c) => c >> l === i);
  /** How many blocks a change of these leaves needs: one on each level, or two where their ways haven't met. */
  const cost = () => [0, 1, 2, 3].reduce((n, l) => n + new Set(changed().map((c) => c >> l)).size, 0);
  const made = () => [0, 1, 2, 3].reduce((n, l) => n + (up > l ? new Set(changed().map((c) => c >> l)).size : 0), 0);
  const svg = stage.svg(W, H, 'A tree of blocks: eight leaves, four blocks above them, two above those, and the root. An arrow shows where the tree starts');
  const g = svg.group(), entry = svg.arrow('e bold'), over = svg.group();
  const text = (x, y, words, c = '', style = null) => g.add('text', { x, y, class: c, style }, words);
  const spot = (l, i, now) => (now ? [X(l, i) + 5, Y[l] - 4] : fresh(l, i) ? [X(l, i) - 5, Y[l] + 4] : [X(l, i), Y[l]]);
  const x0 = () => (X(0, changed()[0]) + X(0, changed().at(-1))) / 2;
  function grip() {
    if (!up) return [x0(), GRIP[0]];
    if (up === 5) return [228, GRIP[5]];
    // Beside the newest block, on the side with more room.
    const all = [...new Set(changed().map((c) => c >> (up - 1)))], x = X(up - 1, all.at(-1));
    return [x < 320 ? x + 36 : X(up - 1, all[0]) - 36, GRIP[up]];
  }
  stage.drawn(() => {
    g.clear();
    over.clear();
    const line = (a, b, c) => g.add('path', { d: `M${a[0]} ${a[1] + 12}L${b[0]} ${b[1] - 12}`, class: c });
    for (let l = 3; l > 0; l--) {
      for (let i = 0; i < 8 >> l; i++) {
        for (const k of [2 * i, 2 * i + 1]) {
          line(spot(l, i, false), spot(l - 1, k, false), fresh(l, i) && up === 5 ? 'f dashed' : 'f');
          if (fresh(l, i)) line(spot(l, i, true), spot(l - 1, k, fresh(l - 1, k)), 'd bold');
        }
      }
    }
    for (let l = 0; l < 4; l++) {
      for (let i = 0; i < 8 >> l; i++) {
        for (const now of fresh(l, i) ? [false, true] : [false]) {
          const [x, y] = spot(l, i, now), gone = !now && fresh(l, i) && up === 5;
          g.add('rect', { x: x - 14, y: y - 12, width: 28, height: 24, rx: 5, style: 'fill:var(--card)' });
          g.add('rect', { x: x - 14, y: y - 12, width: 28, height: 24, rx: 5, class: now ? 'd area bold' : gone ? 'f dashed' : l ? 'e area' : 'a area' });
          if (!l) text(x, y + 5, i + 1, 'middle', gone ? 'stroke:none;opacity:.6' : INK);
        }
      }
    }
    text(30, 35, 'The tree starts here', '', null);
    const root = spot(3, 0, up === 5);
    entry.to(160, 30, root[0] - (up === 5 ? 0 : 3), root[1] - 14);
    text(12, 80, 'Root');
    const [x, y] = grip();
    over.add('circle', { cx: x, cy: y, r: 13, class: 'e halo' });
    over.add('circle', { cx: x, cy: y, r: 7, class: 'e grip' });
    if (!up) over.add('path', { d: `M${x - 5} ${y - 17}L${x} ${y - 22}L${x + 5} ${y - 17}`, class: 'e bold' });
    // The same blocks as they lie on the disk.
    for (let i = 0; i < 24; i++) {
      const k = i - 15, old = i < 15 && !(up === 5 && replaced(i)), now = k >= 0 && k < made();
      g.add('rect', { x: 13 + i * 14, y: STRIP, width: 12, height: 18, rx: 2, class: now ? 'd area bold' : old ? `${i < 8 ? 'a' : 'e'} area` : 'f dashed' });
    }
  });
  /** Whether block [i] of the disk was one that has a new version: leaves first, then level by level. */
  function replaced(i) {
    let l = 0, from = 0;
    while (i >= from + (8 >> l)) { from += 8 >> l; l++; }
    return fresh(l, i - from);
  }
  const lift = (y) => GRIP.reduce((best, v, k) => (Math.abs(v - y) < Math.abs(GRIP[best] - y) ? k : best), 0);
  const choose = (i) => { leaf = limit(i, 0, last()); };
  stage.handle({
    at: grip,
    to: (x, y) => { const before = up; up = lift(y); if (!up && !before) choose(Math.round((x - 24) / 44.5 - pair / 2)); },
    axes: [
      { label: 'Leaf that changes', min: 0, max: 7, step: 1, get: () => leaf, set: choose, say: (v) => `leaf ${v + 1}` },
      { label: 'How far the change is pulled up', min: 0, max: 5, step: 1, get: () => up, set: (v) => { up = v; }, say: (v) => (v === 5 ? 'the start points to the new root' : `${v} levels`) },
    ],
  });
  stage.numbers(() => `New: **${made()}** | power cut now: **${up === 5 ? 'new' : 'old'} tree**${up === 5 ? ` | shared: **${15 - cost()}**` : ''}`);
  stage.choice({ label: 'What changes', options: ['One leaf', 'Two at once'], get: () => pair, set: (v) => { pair = v; leaf = Math.min(leaf, last()); up = 0; } });
  const go = (p, i, u) => () => { [pair, leaf, up] = [p, i, u]; stage.update(); };
  const ways = (p, i, u) => async (film) => {
    if (pair !== p) await film.press(p ? 'Two at once' : 'One leaf', 0.2);
    else if (up && i !== leaf) await film.move(grip(), [x0(), GRIP[0]], 0.7);
    if (i !== leaf) await film.move(grip(), [X(0, i) + pair * 22, GRIP[0]], 0.7);
    await film.move(grip(), [180, GRIP[u]], 1.4);
  };
  return {
    checks: { nearly: () => !pair && up === 4, over: () => !pair && up === 5, five: () => pair === 1 && up === 5 && cost() === 5, seven: () => pair === 1 && up === 5 && cost() === 7 },
    solve: { nearly: go(0, 5, 4), over: go(0, 5, 5), five: go(1, 4, 5), seven: go(1, 3, 5) },
    film: { nearly: ways(0, 5, 4), over: ways(0, 5, 5), five: ways(1, 4, 5), seven: ways(1, 3, 5) },
  };
});
