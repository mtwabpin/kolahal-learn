// A forest cut by two roads: a finger pulls them through it, and the animals that need more land than the largest piece has are gone.
visual('biology-roads-forest', (stage) => {
  const WIDE = 20, DEEP = 12, KM = 15, LEFT = 8, TOP = 8; // the forest in km, and units for a km
  // What a population of each needs in one piece, in km². Rounded numbers of a model.
  const KINDS = [['Squirrel', 5], ['Badger', 15], ['Owl', 30], ['Marten', 50], ['Wildcat', 80], ['Deer', 110], ['Grouse', 150], ['Lynx', 200]];
  const road = { x: 0, y: 0 };
  let bridges = false;

  const inside = (v, all) => v > 0 && v < all;
  /** The pieces: [x, y, width, depth] in km. */
  function pieces() {
    const xs = inside(road.x, WIDE) ? [0, road.x, WIDE] : [0, WIDE], ys = inside(road.y, DEEP) ? [0, road.y, DEEP] : [0, DEEP], out = [];
    for (let i = 1; i < xs.length; i++) for (let j = 1; j < ys.length; j++) out.push([xs[i - 1], ys[j - 1], xs[i] - xs[i - 1], ys[j] - ys[j - 1]]);
    return out;
  }
  const area = ([, , w, d]) => w * d, largest = () => (bridges ? WIDE * DEEP : Math.max(...pieces().map(area)));
  const alive = () => KINDS.filter(([, need]) => need <= largest()).length;

  const svg = stage.svg(360, 312, 'A forest from above with two roads, and the kinds of animals that can live in it');
  const X = (km) => LEFT + km * KM, Y = (km) => TOP + km * KM;
  const land = svg.group(), trees = svg.group({ style: 'pointer-events:none' }), ways = svg.group(), labels = svg.group();
  // Trees: small crowns, a little out of line, always the same.
  const all = Array.from({ length: 84 }, (_, i) => { const x = X((i % 14 + 0.5) * WIDE / 14) + (i * 37 % 11 - 5), y = Y((Math.floor(i / 14) + 0.5) * DEEP / 6) + (i * 53 % 13 - 6); return { x, y, e: trees.add('path', { d: `M${x} ${y - 7}l5 9h-10Z`, class: 'd area' }) }; });
  const grips = [0, 1].map(() => [svg.add('circle', { r: 14, class: 'halo', style: 'stroke:var(--text)' }), svg.add('circle', { r: 8, class: 'grip' })]);
  const list = KINDS.map(([name], i) => {
    const x = 4 + 89 * (i % 4), y = 238 + 38 * Math.floor(i / 4);
    return { box: svg.add('rect', { x, y, width: 85, height: 32, rx: 12 }), text: svg.add('text', { x: x + 42.5, y: y + 21, class: 'middle', style: 'stroke:none' }, name), line: svg.add('path', { d: `M${x + 12} ${y + 16.5}h61`, class: 'c bold' }) };
  });
  const handles = () => [[X(road.x), Y(DEEP) + 20], [X(WIDE) + 26, Y(road.y)]];

  function draw() {
    const parts = pieces(), best = largest(), big = parts.reduce((a, b) => (area(b) > area(a) ? b : a));
    land.clear();
    labels.clear();
    for (const p of parts) {
      const good = bridges || area(p) === best;
      land.add('rect', { x: X(p[0]), y: Y(p[1]), width: p[2] * KM, height: p[3] * KM, class: `${good ? 'd' : 'f'} area plain`, style: good ? 'fill-opacity:.32' : 'fill-opacity:.16' });
      if (p[2] >= 4 && p[3] >= 2 && !(bridges && parts.length > 1)) labels.add('text', { x: X(p[0] + p[2] / 2), y: Y(p[1] + p[3] / 2) + 5, class: 'middle strong' }, `${say(area(p), 0)} km²`);
    }
    if (bridges && parts.length > 1) labels.add('text', { x: X(big[0] + big[2] / 2), y: Y(big[1] + big[3] / 2) + 5, class: 'middle strong' }, `all ${WIDE * DEEP} km²`);
    ways.clear();
    const lines = [inside(road.x, WIDE) && ['x', `M${X(road.x)} ${Y(0)}V${Y(DEEP)}`], inside(road.y, DEEP) && ['y', `M${X(0)} ${Y(road.y)}H${X(WIDE)}`]].filter(Boolean);
    for (const [, d] of lines) ways.add('path', { d, style: 'stroke:var(--muted);stroke-width:11;stroke-linecap:butt' });
    for (const [, d] of lines) ways.add('path', { d, style: 'stroke:var(--card);stroke-width:1.5;stroke-dasharray:6 7;stroke-linecap:butt' });
    // Two green bridges on each road, one on each side of the other road.
    if (bridges) {
      const half = (v, whole, on) => (on ? [v / 2, (v + whole) / 2] : [whole * 0.3, whole * 0.7]);
      for (const [which] of lines) for (const v of which === 'x' ? half(road.y, DEEP, inside(road.y, DEEP)) : half(road.x, WIDE, inside(road.x, WIDE))) {
        ways.add('rect', which === 'x' ? { x: X(road.x) - 9, y: Y(v) - 8, width: 18, height: 16, rx: 3, class: 'd solid' } : { x: X(v) - 8, y: Y(road.y) - 9, width: 16, height: 18, rx: 3, class: 'd solid' });
      }
    }
    const off = (t) => (inside(road.x, WIDE) && Math.abs(t.x - X(road.x)) < 12) || (inside(road.y, DEEP) && Math.abs(t.y - 2 - Y(road.y)) < 13)
      || [...labels.root.children].some((l) => Math.abs(l.getAttribute('x') - t.x) < 44 && Math.abs(l.getAttribute('y') - 5 - t.y) < 15);
    for (const t of all) svg.show(t.e, !off(t));
    handles().forEach(([cx, cy], i) => grips[i].forEach((c) => svg.set(c, { cx, cy })));
    KINDS.forEach(([, need], i) => {
      const on = need <= best, { box, text, line } = list[i];
      svg.set(box, { class: on ? 'd area' : 'f dashed', style: 'stroke-width:1' });
      svg.set(text, { style: `stroke:none;fill:${on ? 'var(--text)' : 'var(--muted)'}` });
      svg.show(line, !on);
    });
  }
  stage.drawn(draw);
  stage.numbers(() => `Largest piece **${say(largest(), 0)} km²** | **${alive()}** of 8 kinds can live here`);
  const axis = (key, most, label) => ({ label, min: 0, max: most, step: 1, get: () => road[key], set: (v) => { road[key] = v; }, say: (v) => `${v} km` });
  stage.handle({ way: 'sideways', at: () => handles()[0], to: (x) => { road.x = snap(limit((x - LEFT) / KM, 0, WIDE), 1); }, axes: [axis('x', WIDE, 'The road from top to bottom')] });
  stage.handle({ way: 'upright', at: () => handles()[1], to: (x, y) => { road.y = snap(limit((y - TOP) / KM, 0, DEEP), 1); }, axes: [axis('y', DEEP, 'The road from left to right')] });
  stage.choice({ label: 'Bridges for animals', options: ['Roads only', 'With green bridges'], get: () => Number(bridges), set: (i) => { bridges = Boolean(i); } });
  const through = (x, y) => road.x >= x && road.x <= WIDE - x && road.y >= y && road.y <= DEEP - y;
  const go = (x, y, b) => () => { Object.assign(road, { x, y }); bridges = b; stage.update(); };
  return {
    checks: { few: () => !bridges && alive() === 4, aside: () => !bridges && through(1, 1) && alive() >= 7, joined: () => bridges && through(5, 3) },
    solve: { few: go(10, 6, false), aside: go(2, 1, false), joined: go(10, 6, true) },
  };
});
