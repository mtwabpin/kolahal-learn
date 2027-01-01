// A town under a honeycomb of cells, each with a mast. A finger pulls the cells smaller, and says in how many groups the channels are shared out. A phone at a corner hears all masts on its channels.
visual('things-calls-cells', (stage) => {
  const CHANNELS = 84, KM = 28, FADE = 4, CLEAR = 10, GROUPS = [1, 3, 4, 7]; // calls at once in all channels; units for a km; a signal falls with the 4th power of the distance
  let size = 62, groups = 7;
  const mod = (v, n) => ((v % n) + n) % n;
  /** The group of a cell. In each of these patterns two cells of one group are as far apart as they can be. */
  const group = (q, r) => ({ 1: 0, 3: mod(q + 2 * r, 3), 4: mod(q, 2) + 2 * mod(r, 2), 7: mod(q + 5 * r, 7) })[groups];
  const spot = (q, r) => [1.5 * q, Math.sqrt(3) * (r + q / 2)]; // in radii of a cell
  /** How many times stronger the phone's own mast arrives than all others on the same channels together. The phone is at the left corner of the middle cell. */
  const known = {}; // it doesn't depend on the size of the cells
  const better = () => (known[groups] ??= ratio());
  function ratio() {
    let rest = 0;
    for (let q = -40; q <= 40; q++) for (let r = -40; r <= 40; r++) if ((q || r) && group(q, r) === group(0, 0)) { const [x, y] = spot(q, r); rest += Math.hypot(x + 1, y) ** -FADE; }
    return 1 / rest;
  }
  const W = 360, H = 300, LEFT = 4, TOP = 4, WIDE = W - 8, HIGH = H - 8, CX = 180, CY = 150;
  const cells = () => WIDE * HIGH / (1.5 * Math.sqrt(3) * size * size), calls = () => Math.round(cells() * CHANNELS / groups / 10) * 10;

  const svg = stage.svg(W, H, 'A town from above under a pattern of six-sided cells with a mast in the middle of each');
  const cut = svg.add('clipPath', { id: 'cells-town' });
  cut.append(svg.add('rect', { x: LEFT, y: TOP, width: WIDE, height: HIGH, rx: 14 }));
  const town = svg.group({ 'clip-path': 'url(#cells-town)' });
  town.add('rect', { x: LEFT, y: TOP, width: WIDE, height: HIGH, class: 'f area plain', style: 'fill-opacity:.1' });
  town.add('path', { d: 'M-5 92C90 70 120 150 200 128S320 60 370 84', style: 'fill:none;stroke:var(--muted);stroke-opacity:.2;stroke-width:16' });
  town.add('path', { d: 'M62 0L96 300M0 214L360 190M262 0L236 300M0 40L360 28', class: 'f', style: 'stroke-opacity:.28;stroke-width:3' });
  const map = town.group(), hear = town.group();
  svg.add('rect', { x: LEFT, y: TOP, width: WIDE, height: HIGH, rx: 14, class: 'f' });
  const phone = svg.group();
  phone.add('rect', { x: -6, y: -10, width: 12, height: 20, rx: 3, style: 'fill:var(--text);stroke:var(--card);stroke-width:2' });
  phone.add('rect', { x: -3.5, y: -6.5, width: 7, height: 11, style: 'fill:var(--card);stroke:none' });
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const hex = (x, y, s) => `M${[0, 1, 2, 3, 4, 5].map((k) => `${round(x + s * Math.cos(k * TAU / 6), 1)} ${round(y + s * Math.sin(k * TAU / 6), 1)}`).join('L')}Z`;
  function draw() {
    map.clear(); hear.clear();
    const px = CX - size, span = Math.ceil(WIDE / size / 1.5) + 1, far = [];
    let same = '', other = '', masts = '', mine = '';
    for (let q = -span; q <= span; q++) for (let r = -2 * span; r <= 2 * span; r++) {
      const [a, b] = spot(q, r), x = CX + a * size, y = CY + b * size;
      if (x < -size || x > W + size || y < -size || y > H + size) continue;
      const own = group(q, r) === group(0, 0), h = Math.min(9, size * 0.28), mast = `M${round(x - h * 0.5, 1)} ${round(y + h, 1)}L${round(x, 1)} ${round(y - h, 1)}L${round(x + h * 0.5, 1)} ${round(y + h, 1)}M${round(x - h * 0.3, 1)} ${round(y + h * 0.3, 1)}h${round(h * 0.6, 1)}`;
      if (own) { same += hex(x, y, size); mine += mast; } else { other += hex(x, y, size); masts += mast; }
      if (own && (q || r)) far.push([x, y, Math.hypot(a + 1, b) ** -FADE]);
    }
    map.add('path', { d: other, class: 'f', style: 'stroke-width:1.5;stroke-opacity:.55' });
    map.add('path', { d: same, class: 'a area', style: 'fill-opacity:.38' });
    map.add('path', { d: masts, class: 'f' });
    map.add('path', { d: mine, class: 'a bold' });
    map.add('path', { d: hex(CX, CY, size), class: 'e bold' });
    // How strong each mast arrives is how wide its line is.
    for (const [x, y, s] of far) if (s > 0.004) hear.add('path', { d: `M${round(x, 1)} ${round(y, 1)}L${px} ${CY}`, class: 'c', style: `stroke-width:${round(Math.max(1.2, 7 * Math.sqrt(s)), 1)};stroke-opacity:.75` });
    hear.add('path', { d: `M${CX} ${CY}L${px} ${CY}`, class: 'd', style: 'stroke-width:7' });
    svg.set(phone.root, { transform: `translate(${round(px, 1)} ${CY})` });
    for (const e of [halo, grip]) svg.set(e, { cx: CX + size, cy: CY });
  }
  const setSize = (v) => { size = limit(Math.round(v), 20, 80); };
  stage.drawn(draw);
  stage.handle({ at: () => [CX + size, CY], way: 'sideways', to: (x) => setSize(x - CX), axes: [{ label: 'Size of a cell', min: 20, max: 80, step: 1, get: () => size, set: setSize, say: (v) => `${say(v / KM, 1)} km from the mast to a corner` }] });
  stage.numbers(() => `Calls at once in town: ≈ ${calls().toLocaleString('en-US')} | ${better() >= CLEAR ? '[d:clear]' : '[c:disturbed]'}: [d:own mast] ${say(better(), better() < 1 ? 1 : 0)} times as strong as [c:the others]`);
  stage.choice({ label: 'Groups of channels', options: GROUPS.map((n) => (n === 1 ? '1 group' : `${n}`)), get: () => GROUPS.indexOf(groups), set: (v) => { groups = GROUPS[v]; } });
  let shared = false;
  const put = (s, g) => () => { size = s; groups = g; stage.update(); };
  return {
    checks: { small: () => groups === 7 && calls() >= 500, one: () => { if (groups === 1) shared = true; return groups === 1; }, best: () => shared && groups === 4 },
    solve: { small: put(25, 7), one: put(25, 1), best() { shared = true; groups = 4; stage.update(); } },
    film: { best: async (f) => { await f.set(1, 0); await f.wait(0.6); await f.set(1, 2); } },
  };
});
