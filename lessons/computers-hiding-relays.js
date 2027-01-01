// A message on its way over three relays, each of which takes one layer off. Some relays belong to somebody who watches. A finger pulls the way from relay to relay, and the drawing shows what the watcher can put together.
visual('computers-hiding-relays', (stage) => {
  const ROWS = [{ y: 84, eye: 1 }, { y: 154, eye: 2 }, { y: 224, eye: 0 }], X = (k) => 62 + k * 78.5, YOU = [180, 20], SITE = [180, 290];
  const way = [1, 0, 3], finger = [null, null, null];
  const watched = (i) => way[i] === ROWS[i].eye, first = () => watched(0), last = () => watched(2), count = () => [0, 1, 2].filter(watched).length;
  const svg = stage.svg(360, 312, 'You at the top, a site at the bottom, and three rows of relays between them. Some relays are watched');
  const lines = svg.group(), nodes = svg.group(), over = svg.group();
  stage.drawn(() => {
    for (const g of [lines, nodes, over]) g.clear();
    if (!stage.held) finger.fill(null);
    const spots = [YOU, ...ROWS.map((r, i) => finger[i] ?? [X(way[i]), r.y]), SITE];
    for (let i = 0; i < 4; i++) {
      // A stretch is seen by a watched relay at either of its ends.
      const seen = (i > 0 && watched(i - 1)) || (i < 3 && watched(i)), [x1, y1] = spots[i], [x2, y2] = spots[i + 1];
      lines.add('line', { x1, y1, x2, y2, class: `${seen ? 'c' : 'd'} heavy`, style: seen ? null : 'stroke-opacity:.75' });
    }
    ROWS.forEach((r, i) => {
      for (let k = 0; k < 4; k++) {
        const eye = k === r.eye, on = way[i] === k, x = X(k);
        nodes.add('circle', { cx: x, cy: r.y, r: 17, style: 'fill:var(--card);stroke:none' });
        nodes.add('circle', { cx: x, cy: r.y, r: 17, class: `${eye ? 'c' : 'f'} area ${on ? 'bold' : ''}`, style: eye ? null : 'fill-opacity:.12' });
        if (eye) {
          nodes.add('path', { d: `M${x - 10} ${r.y}Q${x} ${r.y - 11} ${x + 10} ${r.y}Q${x} ${r.y + 11} ${x - 10} ${r.y}Z`, class: 'c bold' });
          nodes.add('circle', { cx: x, cy: r.y, r: 3.2, class: 'c solid plain' });
        }
      }
      nodes.add('text', { x: 4, y: r.y + 4.5 }, `${i + 1}`);
    });
    // The parcel on each stretch: a dot for the content, and a ring for each layer that is still on it.
    for (let i = 0; i < 4; i++) {
      const [x1, y1] = spots[i], [x2, y2] = spots[i + 1], x = (x1 + x2) / 2, y = (y1 + y2) / 2;
      over.add('circle', { cx: x, cy: y, r: 4 + (3 - i) * 3.5 + 2, style: 'fill:var(--card);stroke:none' });
      for (let k = 3 - i; k > 0; k--) over.add('circle', { cx: x, cy: y, r: 4 + k * 3.5, class: 'b bold' });
      over.add('circle', { cx: x, cy: y, r: 4, class: 'a solid plain' });
    }
    const end = ([x, y], name, seen) => {
      over.add('rect', { x: x - 42, y: y - 16, width: 84, height: 32, rx: 16, style: 'fill:var(--card);stroke:none' });
      over.add('rect', { x: x - 42, y: y - 16, width: 84, height: 32, rx: 16, class: `${seen ? 'c area' : 'd area'} bold` });
      over.add('text', { x, y: y + 5, class: 'middle strong', style: 'stroke:none;fill:var(--text)' }, name);
    };
    end(YOU, 'You', first());
    end(SITE, 'Site', last());
    ROWS.forEach((r, i) => {
      const [x, y] = finger[i] ?? [X(way[i]), r.y];
      over.add('circle', { cx: x, cy: y, r: 21, class: 'e bold' });
      if (!watched(i) || finger[i]) over.add('circle', { cx: x, cy: y, r: 8, class: 'e grip' });
    });
    if (first() && last()) {
      const d = `M${YOU[0] + 44} ${YOU[1]}H352V${SITE[1]}H${SITE[0] + 44}`;
      over.add('path', { d, class: 'c bold dashed' });
      over.add('text', { x: 348, y: 296 - 12, class: 'c end', style: 'font-weight:600' }, 'same time, same size');
    }
  });
  stage.numbers(() => `The watcher knows: ${first() && last() ? '[c:you and the site]' : first() ? '[c:you], but not the site' : last() ? '[c:the site], but not you' : count() ? 'only two other relays' : '[d:nothing]'}`);
  ROWS.forEach((r, i) => stage.handle({
    at: () => finger[i] ?? [X(way[i]), r.y], way: 'sideways', to: (x) => { finger[i] = [limit(x, X(0), X(3)), r.y]; way[i] = limit(Math.round((x - 62) / 78.5), 0, 3); },
    axes: [{ label: `Relay ${i + 1} of the way`, min: 0, max: 3, step: 1, get: () => way[i], set: (v) => { finger[i] = null; way[i] = Math.round(v); }, say: (v) => `number ${v + 1}${v === r.eye ? ', watched' : ''}` }],
  }));
  const go = (...w) => () => { w.forEach((v, i) => { way[i] = v; finger[i] = null; }); stage.update(); }, free = () => !stage.held;
  return {
    checks: { middle: () => free() && count() === 1 && watched(1), ends: () => free() && first() && last(), none: () => free() && count() === 0 },
    solve: { middle: go(3, 2, 3), ends: go(1, 1, 0), none: go(2, 0, 1) },
  };
});
