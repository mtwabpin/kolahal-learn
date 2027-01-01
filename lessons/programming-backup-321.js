// The rule 3-2-1: two copies of the photos are carried to places at home and elsewhere. Three counters say what the rule says, and a fire at home tries it out.
visual('programming-backup-321', (stage) => {
  const W = 360, H = 306, INK = 'stroke:none;fill:var(--text)';
  // Where a copy can lie. The first one is the original's and can't be changed.
  const PLACES = [{ at: [64, 78], kind: 'SSD', home: true }, { at: [152, 78], kind: 'SSD', home: true }, { at: [108, 172], kind: 'hard disk', home: true }, { at: [284, 72], kind: 'hard disk' }, { at: [284, 172], kind: 'cloud' }];
  let lies, burned, pull; // lies: the place of copy 2 and of copy 3. pull: { i, x, y } while a finger carries copy i
  const start = () => { [lies, burned, pull] = [[1, 2], false, null]; };
  start();
  const all = () => [0, ...lies], kinds = () => new Set(all().map((p) => PLACES[p].kind)).size, away = () => all().filter((p) => !PLACES[p].home).length;
  const rule = () => kinds() > 1 && away() > 0, left = () => (burned ? away() : 3);
  const put = (i, p) => { p = limit(Math.round(p), 1, 4); if (lies[1 - i] !== p) { lies[i] = p; burned = false; } };
  /** The free place nearest to (x, y), for copy i. */
  const near = (x, y, i) => [1, 2, 3, 4].filter((p) => lies[1 - i] !== p).sort((a, b) => Math.hypot(PLACES[a].at[0] - x, PLACES[a].at[1] - y) - Math.hypot(PLACES[b].at[0] - x, PLACES[b].at[1] - y))[0];
  const spot = (i) => (pull?.i === i ? [pull.x, pull.y] : PLACES[lies[i]].at);
  const svg = stage.svg(W, H, 'A home with a laptop and a USB disk, a friend\'s home, a data center, three copies of the photos, and three counters');
  const g = svg.group();
  const text = (x, y, words, c = 'middle', style = INK) => g.add('text', { x, y, class: c, style }, words);
  /** A small photo: a hill and the sun. */
  function photo([x, y], name, c, gone) {
    g.add('rect', { x: x - 24, y: y - 18, width: 48, height: 36, rx: 5, style: 'fill:var(--card);stroke:none' });
    g.add('rect', { x: x - 24, y: y - 18, width: 48, height: 36, rx: 5, class: gone ? 'c dashed bold' : `${c} area bold` });
    if (gone) g.add('path', { d: `M${x - 12} ${y - 11}l24 22m0 -22l-24 22`, class: 'c bold' });
    else { g.add('path', { d: `M${x - 20} ${y + 14}l12 -14l8 9l6 -6l14 11z`, class: `${c} solid plain` }); g.add('circle', { cx: x + 12, cy: y - 8, r: 4, class: 'b solid plain' }); }
    text(x, y + 34, name);
  }
  function draw() {
    if (pull && !stage.held) { const { i, x, y } = pull; pull = null; const p = near(x, y, i); if (p !== lies[i]) put(i, p); }
    g.clear();
    g.add('rect', { x: 8, y: 6, width: 200, height: 222, rx: 12, class: burned ? 'c dashed bold' : 'f' });
    text(108, 24, burned ? 'At home: burned down' : 'At home', 'middle strong');
    g.add('rect', { x: 18, y: 32, width: 180, height: 90, rx: 8, class: 'f area plain' });
    text(108, 48, 'Laptop with two SSDs');
    g.add('rect', { x: 18, y: 130, width: 180, height: 90, rx: 8, class: 'f area plain' });
    text(108, 146, 'USB hard disk');
    g.add('rect', { x: 220, y: 6, width: 132, height: 110, rx: 12, class: 'f' });
    text(286, 24, 'At a friend\'s', 'middle strong');
    text(286, 43, 'USB hard disk');
    g.add('rect', { x: 220, y: 124, width: 132, height: 104, rx: 12, class: 'f' });
    text(286, 145, 'Cloud', 'middle strong');
    PLACES.forEach((p, k) => { if (!all().includes(k) || (pull && lies[pull.i] === k)) g.add('rect', { x: p.at[0] - 24, y: p.at[1] - 18, width: 48, height: 36, rx: 5, class: 'f dashed' }); });
    photo(PLACES[0].at, 'Original', 'a', burned);
    [0, 1].forEach((i) => photo(spot(i), `Copy ${i + 2}`, 'e', burned && PLACES[lies[i]].home));
    const ticks = [['copies', 3, true, 3], ['kinds', kinds(), kinds() > 1, 2], ['elsewhere', away(), away() > 0, 1]];
    ticks.forEach(([words, n, ok, want], k) => {
      const x = 8 + k * 117;
      g.add('rect', { x, y: 240, width: 110, height: 58, rx: 10, class: ok ? 'd area bold' : 'c dashed bold' });
      text(x + 55, 264, n, 'middle strong', `${INK};font-size:20px`);
      text(x + 55, 285, `${words}, of ${want}`);
    });
  }
  stage.drawn(draw);
  [0, 1].forEach((i) => stage.handle({
    at: () => spot(i), to: (x, y) => { burned = false; pull = { i, x: limit(x, 24, 336), y: limit(y, 20, 210) }; },
    axes: [{ label: `Where copy ${i + 2} is`, min: 1, max: 4, step: 1, get: () => lies[i], set: (v) => put(i, v), say: (v) => ['', 'second SSD in the laptop', 'USB disk at home', 'disk at a friend\'s', 'cloud'][v] }],
  }));
  stage.numbers(() => (burned ? (left() ? `After the fire: **${left()}** of 3 left` : 'After the fire: **nothing** is left') : rule() ? 'All three numbers are reached' : 'Pull a copy to another place'));
  stage.buttons([['Fire at home', () => { burned = true; }], ['Start again', start]]);
  const to = (list, fire) => () => { [lies, burned, pull] = [list, fire, null]; stage.update(); };
  return {
    checks: { fire: () => burned && !away(), rule: () => !pull && rule() && burned },
    solve: { fire: to([1, 2], true), rule: to([1, 3], true) },
    film: {
      fire: (film) => film.press('Fire at home', 0.6),
      rule: async (film) => { await film.move(PLACES[2].at, PLACES[3].at, 1.3); await film.press('Fire at home', 0.6); },
    },
  };
});
