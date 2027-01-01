// The tree of names, and where it is cut into zones. A finger pulls scissors onto a line: below the cut other servers answer. The way of a question is counted from the cuts, not from the dots.
visual('computers-dns-cut', (stage) => {
  // Each name: its place, what is above it, and its color when a zone begins there.
  const NAMES = {
    root: { at: [180, 22], text: 'root', c: 'f' }, org: { at: [180, 72], up: 'root', text: 'org', full: 'org', c: 'f' }, example: { at: [180, 124], up: 'org', text: 'example', full: 'example.org', c: 'a' },
    www: { at: [44, 186], up: 'example', text: 'www', full: 'www.example.org', c: 'd' }, mail: { at: [122, 186], up: 'example', text: 'mail', full: 'mail.example.org', c: 'c' }, shop: { at: [246, 186], up: 'example', text: 'shop', full: 'shop.example.org', c: 'b' },
    api: { at: [200, 262], up: 'shop', text: 'api', full: 'api.shop.example.org', c: 'd' }, img: { at: [300, 262], up: 'shop', text: 'img', full: 'img.shop.example.org', c: 'c' },
  };
  const CAN = ['www', 'mail', 'shop', 'api', 'img'], HOME = [318, 92];
  let cuts = new Set(['org', 'example']), pull = null, asked = 'api', key = 0;
  /** The name at which the zone of [name] begins. */
  const top = (name) => { let n = name; while (NAMES[n].up && !cuts.has(n)) n = NAMES[n].up; return n; };
  /** Whom one has to ask for [name], from the root down: one server for each zone on the way. */
  function way(name) { const list = []; for (let n = top(name); ; n = top(NAMES[n].up)) { list.unshift(n); if (n === 'root') return list; } }
  const spot = (name) => { const [x1, y1] = NAMES[NAMES[name].up].at, [x2, y2] = NAMES[name].at; return [x1 + (x2 - x1) * 0.56, y1 + (y2 - y1) * 0.56]; };
  const over = () => { if (!pull) return null; const list = CAN.map((n) => [n, Math.hypot(spot(n)[0] - pull[0], spot(n)[1] - pull[1])]).sort((a, b) => a[1] - b[1]); return list[0][1] < 32 ? list[0][0] : null; };
  const toggle = (n) => { if (cuts.has(n)) cuts.delete(n); else cuts.add(n); };
  const svg = stage.svg(360, 296, 'Names in a tree from the root down, with the zones they belong to'), shapes = svg.group(), tool = svg.group();
  function scissors([x, y]) {
    tool.add('circle', { cx: x, cy: y, r: 21, class: 'e halo' });
    for (const s of [1, -1]) { tool.add('circle', { cx: x + 9, cy: y + 6 * s, r: 4.5, class: 'e bold', style: 'fill:var(--card)' }); tool.add('path', { d: `M${x + 5} ${y + 4 * s}L${x - 13} ${y - 6 * s}`, class: 'e bold' }); }
  }
  function draw() {
    if (pull && !stage.held) { const n = over(); if (n) toggle(n); pull = null; }
    shapes.clear(); tool.clear();
    const zones = {}, list = way(asked), now = over();
    for (const n of Object.keys(NAMES)) (zones[top(n)] ??= []).push(n);
    for (const [z, all] of Object.entries(zones)) {
      // All names of a zone lie in one patch of color.
      const d = all.map((n) => { const [x, y] = NAMES[n].at, up = n !== z && NAMES[NAMES[n].up].at; return `M${x - 14} ${y}H${x + 14}${up ? `M${up[0]} ${up[1]}L${x} ${y}` : ''}`; }).join('');
      shapes.add('path', { d, class: NAMES[z].c, style: 'stroke-width:42;stroke-opacity:.2' });
    }
    for (const [n, { at: [x, y], up }] of Object.entries(NAMES)) {
      if (!up) continue;
      const [x1, y1] = NAMES[up].at, [mx, my] = spot(n), cut = cuts.has(n), l = Math.hypot(x - x1, y - y1), [ux, uy] = [(x - x1) / l, (y - y1) / l];
      if (cut) {
        shapes.add('path', { d: `M${x1} ${y1}L${mx - ux * 5} ${my - uy * 5}M${mx + ux * 5} ${my + uy * 5}L${x} ${y}`, class: 'f bold' });
        for (const s of [-5, 5]) shapes.add('path', { d: `M${mx + ux * s - uy * 9} ${my + uy * s + ux * 9}L${mx + ux * s + uy * 9} ${my + uy * s - ux * 9}`, class: 'e bold' });
      } else shapes.add('path', { d: `M${x1} ${y1}L${x} ${y}`, class: 'f bold' });
      if (now === n) shapes.add('circle', { cx: mx, cy: my, r: 15, class: 'e bold' });
    }
    for (const [n, { at: [x, y], text }] of Object.entries(NAMES)) {
      const w = text.length * 8 + 18, c = NAMES[top(n)].c;
      shapes.add('rect', { x: x - w / 2, y: y - 13, width: w, height: 26, rx: 13, class: n === asked ? 'e heavy' : `${c} bold`, style: 'fill:var(--card)' });
      shapes.add('text', { x, y: y + 5, class: `middle ${n === asked ? 'strong e' : ''}`, style: 'stroke:none' }, text);
    }
    // The servers that are asked, in their order, each at the top of its zone.
    list.forEach((n, i) => {
      const { at: [x, y], text } = NAMES[n], bx = x + text.length * 4 + 24;
      shapes.add('circle', { cx: bx, cy: y, r: 11, class: 'e solid plain' });
      shapes.add('text', { x: bx, y: y + 5, class: 'middle on' }, i + 1);
    });
    scissors(pull ?? HOME);
  }
  stage.drawn(draw);
  stage.handle({
    at: () => pull ?? HOME, to: (x, y) => { pull = [limit(x, 20, 340), limit(y, 16, 280)]; },
    axes: [{ label: 'Cut above a name, or join it again', min: 0, max: CAN.length, step: 1, get: () => key, set: (v) => { key = Math.round(v); if (key) toggle(CAN[key - 1]); }, say: (v) => (v ? `${NAMES[CAN[v - 1]].full}: ${cuts.has(CAN[v - 1]) ? 'cut' : 'joined'}` : 'none') }],
  });
  stage.tap((x, y) => { const n = CAN.find((m) => Math.hypot(NAMES[m].at[0] - x, NAMES[m].at[1] - y) < 26); if (n) { asked = n; stage.update(); } });
  stage.numbers(() => `[e:${NAMES[asked].full}] | servers asked: ${way(asked).length}`);
  const put = (...list) => () => { cuts = new Set(['org', 'example', ...list]); asked = 'api'; pull = null; stage.update(); };
  const snip = async (film, n) => { await film.move(HOME, spot(n), 1.1); await film.wait(1.1); };
  return {
    checks: { shop: () => !stage.held && cuts.has('shop'), five: () => !stage.held && asked === 'api' && way('api').length === 5, three: () => !stage.held && asked === 'api' && way('api').length === 3 },
    solve: { shop: put('shop'), five: put('shop', 'api'), three: put() },
    film: { shop: (film) => snip(film, 'shop'), five: async (film) => { for (const n of ['shop', 'api']) if (!cuts.has(n)) await snip(film, n); }, three: async (film) => { for (const n of ['api', 'shop']) if (cuts.has(n)) await snip(film, n); } },
  };
});
