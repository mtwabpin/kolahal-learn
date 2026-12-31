// Element, compound, mixture: a ring that a finger moves along five things on a table. The large circle shows the atoms
// in the thing under it.
visual('chemistry-ring-over-things', (stage) => {
  const X = 180, Y = 100, BIG = 92, TABLE = 266, RING = 24;
  const ATOMS = { Au: ['b', 13], H: ['c', 8], O: ['a', 13], Cu: ['e', 13], Sn: ['f', 14.5], He: ['d', 9], N: ['d', 11.5] };
  // Each particle: its atoms, with their places from its middle.
  const one = (s) => [[s, 0, 0]], water = [['O', 0, 0], ['H', -11, 10], ['H', 11, 10]], pair = (s) => [[s, -8.5, 0], [s, 8.5, 0]];
  /** Rows of metal atoms, each row half a place further than the one before. */
  const metal = (other) => Array.from({ length: 49 }, (_, i) => ({ r: Math.floor(i / 7), c: i % 7 })).map(({ r, c }, i) => ({ x: (c - 3 + (r % 2) / 2) * 29, y: (r - 3) * 25, what: one(other.includes(i) ? 'Sn' : 'Cu'), turn: 0 }));
  /** Particles of a liquid or a gas, in places that are not in rows. */
  const loose = (places, what, speed) => places.map(([x, y], i) => ({ x, y, what: what(i), turn: i * 2.2, vx: Math.cos(i * 2.4) * speed, vy: Math.sin(i * 2.4) * speed }));
  const THINGS = [
    { x: 36, name: 'gold ring', tell: '[b:Gold atoms], and nothing else', all: metal([]).map((p) => ({ ...p, what: one('Au') })), near: 0 },
    { x: 108, name: 'water', tell: 'One [a:oxygen] joined to two [c:hydrogen]', near: 36,
      all: loose([[-52, -50], [-6, -66], [40, -54], [-74, -8], [-28, -20], [14, -24], [62, -12], [-54, 32], [-8, 20], [34, 22], [-24, 62], [22, 62], [66, 40]], () => water, 9) },
    { x: 180, name: 'bell', tell: '[e:Copper atoms], and some [f:tin atoms]', all: metal([10, 16, 26, 38]), near: 0 },
    { x: 252, name: 'balloon', tell: '[d:Helium atoms], and nothing else', all: loose([[-50, -40], [8, -62], [54, -26], [-18, 2], [34, 30], [-60, 38], [-6, 62]], () => one('He'), 34), near: 24 },
    { x: 324, name: 'empty glass', tell: 'Air: pairs of [d:nitrogen], and of [a:oxygen]', near: 40,
      all: loose([[-52, -36], [2, -62], [54, -28], [-8, -10], [42, 26], [-56, 28], [-12, 58]], (i) => pair(i === 3 || i === 5 ? 'O' : 'N'), 30) },
  ];
  let at = THINGS[2].x, shown = null;
  const thing = () => THINGS.reduce((a, b) => (Math.abs(b.x - at) < Math.abs(a.x - at) ? b : a));

  const svg = stage.svg(360, 300, 'Five things on a table, a ring over one of them, and a large circle with the atoms in it');
  svg.add('line', { x1: 4, x2: 356, y1: TABLE, y2: TABLE, class: 'axis' });
  const text = 'stroke:var(--text);stroke-opacity:.8';
  svg.add('circle', { cx: 36, cy: TABLE - 14, r: 12, class: 'b', style: 'stroke-width:5' });
  svg.add('path', { d: `M94 ${TABLE - 22}V${TABLE - 5}q0 4 4 4H118q4 0 4 -4V${TABLE - 22}Z`, class: 'a area plain' });
  svg.add('path', { d: `M94 ${TABLE - 34}V${TABLE - 5}q0 4 4 4H118q4 0 4 -4V${TABLE - 34}`, class: 'bold', style: text });
  svg.add('path', { d: `M164 ${TABLE - 6}q6 -4 6 -16q0 -12 10 -12q10 0 10 12q0 12 6 16Z`, class: 'e solid plain' });
  svg.add('circle', { cx: 180, cy: TABLE - 4, r: 3.5, class: 'e solid plain' });
  svg.add('path', { d: `M252 ${TABLE - 12}q-7 7 0 12`, class: 'd' });
  svg.add('ellipse', { cx: 252, cy: TABLE - 26, rx: 12, ry: 14, class: 'd solid plain' });
  svg.add('path', { d: `M310 ${TABLE - 34}V${TABLE - 5}q0 4 4 4H334q4 0 4 -4V${TABLE - 34}`, class: 'bold', style: text });
  const names = THINGS.map((t) => svg.add('text', { x: limit(t.x, 32, 322), y: TABLE + 20, class: 'middle' }, t.name));
  const beam = svg.add('path', { class: 'plain', style: 'fill:var(--text);fill-opacity:.08' });
  svg.add('circle', { cx: X, cy: Y, r: BIG, style: 'fill:var(--card);stroke:none' });
  const clip = svg.add('clipPath', { id: 'ring-over-things' });
  clip.append(svg.add('circle', { cx: X, cy: Y, r: BIG - 1 }));
  const inside = svg.group({ 'clip-path': 'url(#ring-over-things)' });
  svg.add('circle', { cx: X, cy: Y, r: BIG, class: 'heavy', style: 'stroke:var(--text)' });
  const ring = svg.add('circle', { cy: TABLE - 20, r: RING, class: 'bold', style: 'stroke:var(--text)' });

  /** The atoms of a thing, made once for it. */
  function fill(t) {
    if (t === shown) return;
    shown = t;
    inside.clear();
    for (const p of t.all) {
      p.box = inside.group();
      // The small atoms are behind, so that joined ones are seen to be joined.
      for (const [s, x, y] of [...p.what].reverse()) {
        const [color, r] = ATOMS[s];
        p.box.add('circle', { cx: x, cy: y, r, class: `${color} dot`, style: 'stroke-width:1.5' });
      }
      p.letters = p.what.map(([s, x, y]) => [inside.add('text', { class: 'middle on', style: s === 'H' ? 'font-size:10px' : 'font-size:12px' }, s), x, y]);
    }
  }
  function draw() {
    const t = thing(), now = stage.calm ? 0 : performance.now() / 110;
    fill(t);
    t.all.forEach((p, i) => {
      const x = X + p.x + (t.near ? 0 : Math.sin(now + i * 1.9) * 0.9), y = Y + p.y + (t.near ? 0 : Math.cos(now * 1.1 + i * 2.7) * 0.9);
      svg.set(p.box.root, { transform: `translate(${round(x, 1)} ${round(y, 1)}) rotate(${round(p.turn * 57.3, 1)})` });
      // The letters stay upright when the particle turns.
      for (const [e, u, v] of p.letters) svg.set(e, { x: x + u * Math.cos(p.turn) - v * Math.sin(p.turn), y: y + u * Math.sin(p.turn) + v * Math.cos(p.turn) + 4 });
    });
    svg.set(ring, { cx: at });
    svg.set(beam, { d: `M${X - 78} ${Y + 48}L${at - RING} ${TABLE - 20}H${at + RING}L${X + 78} ${Y + 48}Z` });
    names.forEach((e, i) => svg.set(e, { class: 'middle', style: THINGS[i] === t ? 'fill:var(--text);font-weight:600' : null }));
  }
  stage.drawn(draw);
  stage.motion((s) => {
    const { all, near } = thing();
    if (near) {
      for (const p of all) {
        p.x += p.vx * s; p.y += p.vy * s; p.turn += (p.what.length > 1 ? 0.3 : 0) * s;
        const l = Math.hypot(p.x, p.y), out = p.vx * p.x + p.vy * p.y;
        if (l > BIG - 14 && out > 0) { p.vx -= 2 * out * p.x / l / l; p.vy -= 2 * out * p.y / l / l; }
      }
      // Two that meet swap how they fly.
      for (let i = 0; i < all.length; i++) for (let j = 0; j < i; j++) {
        const p = all[i], q = all[j], dx = p.x - q.x, dy = p.y - q.y;
        if (Math.hypot(dx, dy) < near && (p.vx - q.vx) * dx + (p.vy - q.vy) * dy < 0) [p.vx, p.vy, q.vx, q.vy] = [q.vx, q.vy, p.vx, p.vy];
      }
    }
    draw();
  }, { held: false });
  const go = (x) => { at = limit(x, THINGS[0].x, THINGS[4].x); };
  // Let go, the ring stays with the thing it is nearest to.
  stage.again.push(() => { if (!stage.held && at !== thing().x) { at = thing().x; draw(); } });
  stage.handle({ at: () => [at, TABLE - 20], way: 'sideways', to: go, axes: [{ label: 'The ring', min: THINGS[0].x, max: THINGS[4].x, step: 72, get: () => at, set: go, say: () => thing().name }] });
  stage.numbers(() => thing().tell);
  const on = (...names) => () => !stage.held && names.includes(thing().name), put = (i) => () => { at = THINGS[i].x; stage.update(); };
  const film = Object.fromEntries([['one', 0], ['joined', 1], ['air', 4], ['metal', 2]].map(([k, i]) => [k, async (m) => { await m.move([at, TABLE - 20], [THINGS[i].x, TABLE - 20], 1.4); await m.wait(1.2); }]));
  return { film, checks: { one: on('gold ring', 'balloon'), joined: on('water'), air: on('empty glass'), metal: on('bell') }, solve: { one: put(0), joined: put(1), air: put(4), metal: put(2) } };
});
