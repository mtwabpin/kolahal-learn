// Once over every bridge: the walker is pulled over the seven bridges of a town on a river, each of them once. At each place stands how many
// bridges end there, and whether that is odd. More bridges can be built between any two places.
visual('math-networks-bridges', (stage) => {
  const W = 360, H = 300, WIDE = 18;
  // North bank, south bank, island, east. Each has its edges and the place of its number.
  const LANDS = [
    { name: 'north bank', box: [0, 0, W, 58], text: [220, 24] },
    { name: 'south bank', box: [0, 242, W, H], text: [220, 288] },
    { name: 'island', box: [44, 108, 196, 192], text: [120, 155] },
    { name: 'east', box: [246, 108, 346, 192], text: [298, 155] },
  ];
  const B = (of, x1, y1, x2, y2, extra = false) => ({ of, ends: [[x1, y1], [x2, y2]], extra });
  const BRIDGES = [
    B([0, 2], 64, 58, 64, 108), B([0, 2], 176, 58, 176, 108), B([1, 2], 64, 242, 64, 192), B([1, 2], 176, 242, 176, 192),
    B([2, 3], 196, 124, 246, 124), B([0, 3], 272, 58, 272, 108), B([1, 3], 272, 242, 272, 192),
    B([0, 2], 120, 58, 120, 108, true), B([1, 2], 120, 242, 120, 192, true), B([2, 3], 196, 176, 246, 176, true),
    B([0, 3], 324, 58, 324, 108, true), B([1, 3], 324, 242, 324, 192, true), B([0, 1], 20, 58, 20, 242, true),
  ];
  let built = [], used = [], here = 2, build = false; // bridges by their place in the list; used in the order they were crossed
  const there = () => BRIDGES.map((_, i) => i).filter((i) => !BRIDGES[i].extra || built.includes(i));
  const count = (land) => there().filter((i) => BRIDGES[i].of.includes(land)).length, odd = () => LANDS.filter((_, l) => count(l) % 2).length;
  const open = (land = here) => there().filter((i) => !used.includes(i) && BRIDGES[i].of.includes(land));
  const other = (i, land) => BRIDGES[i].of.find((l) => l !== land);
  const begin = () => used.reduceRight((land, i) => other(i, land), here); // where the walk began
  const all = () => used.length === there().length, stuck = () => used.length > 0 && !open().length && !all();
  /** The end of a bridge on a land, and the place on the land in front of it. */
  const end = (i, land) => BRIDGES[i].ends[BRIDGES[i].of.indexOf(land)];
  const mouth = (i, land) => { const [[x, y], [u, v]] = [end(i, land), end(i, other(i, land))], l = Math.hypot(u - x, v - y); return [x - (u - x) / l * 16, y - (v - y) / l * 16]; };
  const inside = (land, [x, y]) => { const [a, b, c, d] = LANDS[land].box; return x >= a && x <= c && y >= b && y <= d; };

  let at = mouth(0, 2), finger = null, on = null, along = 0;
  const cross = (i) => { here = other(i, here); used.push(i); at = mouth(i, here); on = null; };
  /** One small step of the finger: the walker follows on land and over a free bridge, and waits at the water. */
  function step(p) {
    if (on === null) {
      if (inside(here, p)) { const [a, b, c, d] = LANDS[here].box; at = [limit(p[0], a + 14, c - 14), limit(p[1], b + 14, d - 14)]; return; }
      on = open().find((i) => { const [t, side] = on_(i, p); return t >= 0 && t < 1 && side < 20; }) ?? null;
      if (on === null) return;
    }
    const [t, side] = on_(on, p);
    if (side > 30) return;
    if (t >= 1) return cross(on);
    if (t < 0) { at = mouth(on, here); on = null; return; }
    along = t;
    const [p1, p2] = [end(on, here), end(on, other(on, here))];
    at = [0, 1].map((k) => p1[k] + (p2[k] - p1[k]) * t);
  }
  /** How far along a bridge a point is, from the walker's land, and how far beside it. */
  function on_(i, [x, y]) {
    const [[a, b], [c, d]] = [end(i, here), end(i, other(i, here))], l = Math.hypot(c - a, d - b), [u, v] = [(c - a) / l, (d - b) / l];
    return [((x - a) * u + (y - b) * v) / l, Math.abs((x - a) * v - (y - b) * u)];
  }
  function follow(x, y) {
    if (build) return;
    const from = finger ?? at, n = Math.max(1, Math.ceil(Math.hypot(x - from[0], y - from[1]) / 4));
    for (let k = 1; k <= n; k++) step([0, 1].map((j) => from[j] + ([x, y][j] - from[j]) * k / n));
    finger = [x, y];
  }
  /** Let go: on a bridge the walker goes to the nearer end, on land to the nearest bridge. */
  function settle() {
    finger = null;
    if (on !== null) { if (along > 0.5) cross(on); else { at = mouth(on, here); on = null; } return; }
    at = there().filter((i) => BRIDGES[i].of.includes(here)).map((i) => mouth(i, here)).sort((p, q) => Math.hypot(p[0] - at[0], p[1] - at[1]) - Math.hypot(q[0] - at[0], q[1] - at[1]))[0];
  }
  const fresh = () => { here = begin(); used = []; on = null; settle(); };
  const toggle = (i) => { fresh(); built = built.includes(i) ? built.filter((b) => b !== i) : [...built, i]; settle(); };
  const touch = (i) => { if (build) { if (BRIDGES[i].extra) toggle(i); } else if (open().includes(i)) cross(i); };

  const svg = stage.svg(W, H, 'A town on a river: two banks, an island and a part in the east, joined by bridges');
  const water = svg.add('rect', { x: 0, y: 0, width: W, height: H, rx: 16, class: 'a area plain' });
  const clip = svg.add('clipPath', { id: 'networks-bridges-town' });
  clip.append(svg.add('rect', { x: 0, y: 0, width: W, height: H, rx: 16 }));
  const ground = svg.group({ 'clip-path': 'url(#networks-bridges-town)' });
  for (const y of [84, 217]) for (let x = 90; x < 350; x += 62) if (![1, 3].includes((x - 90) / 62)) ground.add('path', { d: `M${x - 4} ${y}q4 -4 8 0t8 0`, class: 'a', 'stroke-opacity': 0.6 });
  for (const { box: [a, b, c, d] } of LANDS) ground.add('rect', { x: a, y: b, width: c - a, height: d - b, rx: c - a < W ? 22 : 0, style: 'fill:color-mix(in srgb, var(--good) 22%, var(--card));stroke:var(--good);stroke-opacity:.5' });
  // A few houses, so that it is a town.
  for (const [x, y] of [[24, 20], [42, 14], [100, 16], [136, 20], [304, 16], [340, 20], [26, 286], [96, 290], [140, 284], [310, 288], [342, 282], [92, 132], [148, 172], [298, 128], [298, 176]]) {
    ground.add('path', { d: `M${x - 6} ${y + 6}v-7l6 -6l6 6v7z`, style: 'fill:var(--card);stroke:var(--muted);stroke-width:1.2' });
  }
  const shapes = BRIDGES.map((b, i) => {
    const g = svg.group(), [[x1, y1], [x2, y2]] = b.ends, [x, y] = [Math.min(x1, x2), Math.min(y1, y2)], tall = x1 === x2;
    const box = tall ? { x: x - WIDE / 2, y: y - 4, width: WIDE, height: Math.abs(y2 - y1) + 8 } : { x: x - 4, y: y - WIDE / 2, width: Math.abs(x2 - x1) + 8, height: WIDE };
    const deck = g.add('rect', { ...box, rx: 3 }), mid = [(x1 + x2) / 2, (y1 + y2) / 2];
    const trail = g.add('line', { x1, y1, x2, y2, class: 'e heavy' }), disc = g.add('circle', { cx: mid[0], cy: mid[1], r: 11, class: 'e solid plain' }), text = g.add('text', { x: mid[0], y: mid[1] + 5, class: 'middle on' });
    // For a keyboard: Enter crosses the bridge, or builds it.
    svg.set(g.root, { role: 'button', 'aria-label': `Bridge from the ${LANDS[b.of[0]].name} to the ${LANDS[b.of[1]].name}` });
    g.root.addEventListener('keydown', (k) => { if (k.key === 'Enter' || k.key === ' ') { k.preventDefault(); touch(i); stage.update(); } });
    return { g, deck, trail, disc, text };
  });
  const names = LANDS.map(({ text: [x, y] }) => svg.add('text', { x, y, class: 'middle strong' }));
  const man = svg.group();
  man.add('circle', { r: 14, class: 'e halo' });
  man.add('circle', { r: 8, class: 'e grip' });

  stage.drawn(() => {
    if (!stage.held && finger) settle();
    const free = open();
    BRIDGES.forEach((b, i) => {
      const s = shapes[i], stands = there().includes(i), order = used.indexOf(i), can = build ? b.extra : free.includes(i);
      svg.show(s.g, stands || (build && b.extra));
      svg.set(s.g.root, { tabindex: can ? 0 : null });
      svg.set(s.deck, { class: stands ? null : 'dashed', style: stands ? `fill:${order < 0 ? 'var(--card)' : 'color-mix(in srgb, var(--card) 55%, var(--info))'};stroke:${b.extra ? 'var(--warn)' : 'var(--text)'};stroke-width:${b.extra ? 2.5 : 1.5};stroke-opacity:${order < 0 ? 1 : 0.4}` : 'fill:transparent;stroke:var(--warn);stroke-width:2' });
      for (const e of [s.trail, s.disc, s.text]) svg.show(e, order >= 0);
      svg.set(s.text, {}, order + 1);
    });
    LANDS.forEach((_, l) => { const n = count(l); svg.set(names[l], { class: `middle strong ${n % 2 ? 'c' : 'd'}` }, `${n}, ${n % 2 ? 'odd' : 'even'}`); });
    svg.show(man, !build);
    svg.set(man.root, { transform: `translate(${at.map((v) => round(v, 1)).join(' ')})` });
  });
  stage.numbers(() => (build ? `${there().length} bridges | ${odd()} places are odd` : `crossed: **${used.length}** of ${there().length} | ${all() ? 'every bridge, once' : stuck() ? '[c:no way on]' : `${odd()} places are odd`}`));
  const hand = stage.handle({ at: () => at, to: follow });
  stage.again.push(() => hand.show(!build));
  stage.tap((x, y) => {
    const far = (i) => { const [[a, b], [c, d]] = BRIDGES[i].ends; return Math.hypot(x - limit(x, Math.min(a, c), Math.max(a, c)), y - limit(y, Math.min(b, d), Math.max(b, d))); };
    const near = (build ? BRIDGES.map((_, i) => i).filter((i) => BRIDGES[i].extra) : open()).filter((i) => far(i) < 27).sort((i, j) => far(i) - far(j))[0];
    if (near !== undefined) touch(near);
    else if (!build && !used.length) { const land = LANDS.findIndex((_, l) => inside(l, [x, y])); if (land >= 0) { here = land; at = [x, y]; settle(); } }
    stage.update();
  });
  stage.choice({ label: 'What a tap does', options: ['Walk', 'Build'], get: () => (build ? 1 : 0), set: (i) => { build = i === 1; } });
  stage.buttons([['One back', () => { if (used.length) { const i = used.pop(); here = other(i, here); at = mouth(i, here); } }], ['Start over', fresh]]);

  /** A walk from a land that is good at its end, as a list of bridges: the first one found, trying all. */
  const search = (land, good, way = []) => {
    if (good(land, way)) return way;
    for (const i of there().filter((b) => !way.includes(b) && BRIDGES[b].of.includes(land))) { const found = search(other(i, land), good, [...way, i]); if (found) return found; }
    return null;
  };
  const full = (_, way) => way.length === there().length;
  const PLAN = { stuck: [[], 2], eight: [[12], 2], nine: [[12, 9], 2] };
  const walk = (name) => {
    [built, here] = [[...PLAN[name][0]], PLAN[name][1]];
    if (name !== 'stuck') return search(here, full);
    // The shortest walk that gets stuck.
    for (let n = 3; ; n++) { const way = search(here, (land, w) => w.length === n && !there().some((b) => !w.includes(b) && BRIDGES[b].of.includes(land))); if (way) return way; }
  };
  const go = (name) => () => { const way = (used = [], build = false, walk(name)); on = null; for (const i of way) cross(i); stage.update(); };
  const film = (name) => async (film) => {
    const before = [...built], plan = PLAN[name][0], middle = (i) => [0, 1].map((k) => (BRIDGES[i].ends[0][k] + BRIDGES[i].ends[1][k]) / 2);
    if (used.length) await film.press('Start over', 0.2);
    const more = plan.filter((i) => !before.includes(i));
    if (more.length) { await film.press('Build', 0.2); for (const i of more) await film.tap(...middle(i)); await film.press('Walk', 0.2); }
    used = []; on = null;
    const way = walk(name);
    settle(); stage.update();
    for (const i of way) { await film.tap(...middle(i)); }
  };
  return {
    checks: { stuck: () => !stage.held && !built.length && stuck(), eight: () => !stage.held && built.length === 1 && all(), nine: () => !stage.held && built.length === 2 && all() && begin() === here },
    solve: { stuck: go('stuck'), eight: go('eight'), nine: go('nine') },
    film: { stuck: film('stuck'), eight: film('eight'), nine: film('nine') },
  };
});
