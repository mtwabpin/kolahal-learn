// Dividing has two meanings. A tray takes some plums from the bowl each time it is pulled down: one for every plate, or all of them for the next bag.
visual('primary-dividing-share', (stage) => {
  const ALL = 12, TOP = 122, PATH = 84, MIDDLE = 266;
  const WAYS = [{ plates: true, by: 3 }, { plates: false, by: 3 }, { plates: true, by: 4 }];
  let handle, way = 0, trays = 0, pulled = 0; // trays emptied so far, and how far the next one is pulled: 0 to 1
  const now = () => WAYS[way], most = () => ALL / now().by, left = () => ALL - trays * now().by;
  const start = (i) => { [way, trays, pulled] = [i, 0, 0]; };
  const mix = (a, b, p) => a + (b - a) * p;

  const svg = stage.svg(360, 322, 'A bowl of plums, a tray with the next ones, and below it plates or bags');
  const places = svg.group(), heap = svg.group();
  svg.add('path', { d: 'M108 62Q112 102 152 102H208Q248 102 252 62', class: 'f bold area' });
  const grip = svg.group(), fruit = svg.group(), tray = grip.add('rect', { y: 11, height: 7, rx: 3.5, class: 'f solid plain' });
  grip.add('circle', { cy: 20, r: 14, class: 'e halo', style: 'fill:var(--card)' });
  grip.add('circle', { cy: 20, r: 8, class: 'e grip' });

  function plum(g, x, y) {
    g.add('circle', { cx: x, cy: y, r: 11, class: 'c dot' });
    g.add('path', { d: `M${x} ${y - 10}q1 -4 5 -5`, class: 'd bold' });
  }
  /** Where the plum with this number lies in the bowl: rows of 5, 4 and 3, from the bottom up. */
  function inBowl(i) {
    const [row, k, wide] = i < 5 ? [0, i, 5] : i < 9 ? [1, i - 5, 4] : [2, i - 9, 3];
    return [180 + (k - (wide - 1) / 2) * 24, 84 - row * 20];
  }
  const slots = () => (now().plates ? now().by : most()), slotX = (i) => 360 * (i + 0.5) / slots();
  /** Where plum [j] of tray [t] goes. */
  function goal(t, j) {
    if (now().plates) return [slotX(j) + (t % 2 ? 13 : -13), MIDDLE + (t < 2 ? -13 : 13)];
    return [slotX(t) + [-12, 12, 0][j], MIDDLE + [14, 14, -7][j]];
  }
  const bag = (x) => `M${x - 13} ${MIDDLE - 31}Q${x - 42} ${MIDDLE + 2} ${x - 32} ${MIDDLE + 33}Q${x} ${MIDDLE + 41} ${x + 32} ${MIDDLE + 33}Q${x + 42} ${MIDDLE + 2} ${x + 13} ${MIDDLE - 31}Z`;

  stage.drawn(() => {
    // A tray that is let go far enough down has been emptied, and comes back for more.
    if (!stage.held && pulled) { if (pulled > 0.5) trays++; pulled = 0; }
    const { plates, by } = now(), p = limit(pulled, 0, 1), go = p * p * (3 - 2 * p), y = TOP + p * PATH;
    for (const g of [places, heap, fruit]) g.clear();
    if (plates) {
      for (let i = 0; i < by; i++) {
        places.add('circle', { cx: slotX(i), cy: MIDDLE, r: by > 3 ? 40 : 42, class: 'b area bold' });
        places.add('circle', { cx: slotX(i), cy: MIDDLE, r: 33, class: 'b', style: 'stroke-opacity:.5' });
      }
    } else {
      for (let i = 0; i <= Math.min(trays, most() - 1); i++) {
        const full = i < trays, x = slotX(i);
        places.add('path', { d: bag(x), class: full ? 'b area bold' : 'b dashed' });
        places.add('path', { d: `M${x - 13} ${MIDDLE - 31}l-7 -9M${x + 13} ${MIDDLE - 31}l7 -9`, class: full ? 'b bold' : 'b dashed' });
      }
    }
    for (let t = 0; t < trays; t++) for (let j = 0; j < by; j++) plum(fruit, ...goal(t, j));
    for (let i = 0; i < left() - by; i++) plum(heap, ...inBowl(i));
    const on = trays < most();
    grip.root.style.display = on ? '' : 'none';
    handle?.show(on);
    if (!on) return;
    svg.set(grip.root, { transform: `translate(180 ${y})` });
    svg.set(tray, { x: -by * 13 - 5, width: by * 26 + 10 });
    for (let j = 0; j < by; j++) {
      const [gx, gy] = goal(trays, j);
      plum(fruit, mix(180 + (j - (by - 1) / 2) * 26, gx, go), mix(y, gy, go));
    }
  });
  stage.numbers(() => {
    const { plates, by } = now();
    if (trays === most()) return `$${ALL} \\div ${by} = ${most()}$ | **${most()}** ${plates ? 'on each plate' : 'bags'}`;
    return `**${left()}** plums left | ${plates ? `**${trays}** on each plate` : `**${trays}** ${trays === 1 ? 'bag' : 'bags'} packed`}`;
  });
  handle = stage.handle({
    at: () => [180, TOP + 20 + limit(pulled, 0, 1) * PATH], way: 'upright',
    to: (_, y) => { if (trays < most()) pulled = limit((y - TOP - 20) / PATH, 0, 1); },
    axes: [{ label: 'Trays emptied', min: 0, max: 4, step: 1, get: () => trays, set: (v) => { trays = limit(Math.round(v), 0, most()); pulled = 0; } }],
  });
  stage.choice({ label: 'How to divide', options: ['3 plates', 'Bags of 3', '4 plates'], get: () => way, set: start });
  stage.buttons([['Start again', () => start(way)]]);
  const all = (i) => () => way === i && trays === most(), finish = (i) => () => { start(i); trays = most(); stage.update(); };
  /** Pulls the tray down until the bowl is empty. */
  const pull = (i, name) => async (film) => {
    if (name) await film.press(name, 0.2);
    for (let t = 0; t < ALL / WAYS[i].by; t++) await film.move([180, TOP + 20], [180, TOP + 20 + PATH], 0.35);
  };
  return {
    checks: { plates: all(0), bags: all(1), four: all(2) },
    solve: { plates: finish(0), bags: finish(1), four: finish(2) },
    film: { plates: pull(0), bags: pull(1, 'Bags of 3'), four: pull(2, '4 plates') },
  };
});
