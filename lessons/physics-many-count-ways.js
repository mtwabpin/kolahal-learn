// Four atoms that each point up or down. Every one of the 16 ways is a cell, in the column of its number of ups. A finger flips atoms and finds the cells; chance then visits all of them.
visual('physics-many-count-ways', (stage) => {
  const N = 4, LOOKS = 1600, W = 360, H = 316, BASE = 274, HIGH = 25, WIDE = 66;
  const ups = (s) => [0, 1, 2, 3].reduce((n, i) => n + (s >> i & 1), 0), states = Array.from({ length: 2 ** N }, (_, s) => s);
  const columns = [0, 1, 2, 3, 4].map((n) => states.filter((s) => ups(s) === n));
  let now = 0, found = new Set([0]), times = states.map(() => 0), looks = 0, seed = 5;
  /** A number from 0 to 1, the same each time the lesson is opened (mulberry32). */
  const chance = () => { seed = seed + 0x6d2b79f5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const flip = (i) => { now ^= 1 << i; found.add(now); };
  const shake = () => { for (let k = 0; k < LOOKS; k++) { now = 0; for (let i = 0; i < N; i++) if (chance() < 0.5) now |= 1 << i; times[now]++; } looks += LOOKS; };

  const svg = stage.svg(W, H, 'Four atoms that point up or down, and below them all ways in columns, sorted by how many point up');
  const X = (i) => 54 + i * 84, atoms = [0, 1, 2, 3].map((i) => {
    const g = svg.group({ role: 'button', tabindex: 0, style: 'cursor:pointer' });
    g.add('rect', { x: X(i) - 32, y: 4, width: 64, height: 74, rx: 18, class: 'plain', style: 'fill:var(--tile);pointer-events:all' });
    const arrow = g.arrow('heavy');
    g.root.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(i); stage.update(); } });
    return { g, arrow };
  });
  stage.tap((x, y) => { const i = [0, 1, 2, 3].find((k) => Math.abs(x - X(k)) <= 38 && y < 86); if (i !== undefined) { flip(i); stage.update(); } });
  const cx = (n) => 36 + n * 72, cells = [];
  columns.forEach((list, n) => {
    list.forEach((s, k) => {
      const x = cx(n) - WIDE / 2, y = BASE - (k + 1) * HIGH;
      const box = svg.add('rect', { x, y: y + 1.5, width: WIDE, height: HIGH - 3, rx: 7 }), up = svg.add('path', { class: 'a bold' }), down = svg.add('path', { class: 'b bold' }), count = svg.add('text', { x: x + WIDE - 4, y: y + 17, class: 'end' });
      const mini = (i, to) => { const mx = x + 9 + i * (looks ? 8 : 15) + (looks ? 0 : 1.5), a = y + 6, b = y + HIGH - 6, [p, q] = to ? [b, a] : [a, b], d = to ? 3.5 : -3.5; return `M${mx} ${p}V${q}M${mx - 2.8} ${q + d}L${mx} ${q}L${mx + 2.8} ${q + d}`; };
      cells.push({ s, box, count, draw() {
        const on = found.has(s) || looks > 0, bits = [0, 1, 2, 3];
        svg.set(box, { class: s === now ? 'e bold' : 'f', style: s === now ? 'fill:var(--tile)' : on ? 'fill:var(--tile);stroke-opacity:.5' : 'stroke-opacity:.45;stroke-dasharray:3 4' });
        svg.set(up, { d: on ? bits.filter((i) => s >> i & 1).map((i) => mini(i, true)).join('') : '' , style: 'stroke-width:1.8' });
        svg.set(down, { d: on ? bits.filter((i) => !(s >> i & 1)).map((i) => mini(i, false)).join('') : '', style: 'stroke-width:1.8' });
        svg.set(count, {}, looks ? times[s] : '');
      } });
    });
  });
  const names = columns.map((_, n) => svg.add('text', { x: cx(n), y: 292, class: 'middle strong' }, `${n} up`)), sums = columns.map((_, n) => svg.add('text', { x: cx(n), y: 310, class: 'middle' }));
  stage.drawn(() => {
    atoms.forEach(({ g, arrow }, i) => {
      const up = now >> i & 1, c = up ? 'a' : 'b';
      svg.set(arrow.line, { class: `${c} heavy` }); svg.set(arrow.head, { class: `${c} solid` });
      arrow.to(X(i), up ? 66 : 16, X(i), up ? 16 : 66, 18);
      g.root.setAttribute('aria-label', `Atom ${i + 1} points ${up ? 'up' : 'down'}: flip it`);
    });
    for (const c of cells) c.draw();
    columns.forEach((list, n) => { svg.set(names[n], { class: `middle strong${ups(now) === n ? ' e' : ''}` }); svg.set(sums[n], {}, looks ? `${list.reduce((t, s) => t + times[s], 0)}×` : `${list.filter((s) => found.has(s)).length} of ${list.length}`); });
  });
  stage.buttons([['Flip by chance', shake], ['Start again', () => { now = 0; found = new Set([0]); times = states.map(() => 0); looks = 0; }]]);
  stage.numbers(() => looks ? `**${looks}** looks by chance: how often each way was there` : `**${found.size}** of 16 ways found`);
  const all = (n) => columns[n].every((s) => found.has(s)), go = (list) => () => { for (const s of list) { now = s; found.add(s); } stage.update(); };
  const taps = (list) => async (film) => { for (const i of list) { await film.tap(X(i), 40); await film.wait(0.12); } };
  return {
    checks: { one: () => all(1), two: () => all(2), chance: () => looks >= LOOKS },
    solve: { one: go([0, 1, 3, 2, 6, 4, 12, 8]), two: go([12, 8, 10, 2, 3, 1, 5, 4, 6, 14, 10, 8, 9]), chance: () => { shake(); stage.update(); } },
    film: {
      one: taps([0, 1, 0, 2, 1, 3, 2]), // 1, 3, 2, 6, 4, 12, 8
      two: taps([2, 2, 1, 1, 0, 3, 1, 0, 2, 1, 0]), // 12, 8, 10, 8, 9, 1, 3, 2, 6, 4, 5
      chance: async (film) => { await film.press('Flip by chance', 2); },
    },
  };
});
