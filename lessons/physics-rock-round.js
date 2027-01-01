// The rock cycle: a cut through the ground with a volcano and a sea. The finger carries one stone along the surface, down into the heat
// and up again, and a magnifying glass shows what it has become. What it turns into depends on what it was and where it goes.
visual('physics-rock-round', (stage) => {
  const W = 360, H = 276, SEA = 96, KM = 5.1, BOTTOM = 274, VENT = 80, COAST = 200; // KM: units for one km down
  const PRESSED = 10, MELTS = 28, SETS = 9; // in km
  const LINE = [[0, 74], [70, 30], [90, 30], [150, 82], [COAST, SEA], [240, 110], [W, 116]];
  const KINDS = {
    slow: 'Granite, with large crystals', quick: 'Basalt, with tiny crystals', sand: 'Loose sand', stone: 'Sandstone', pressed: 'Gneiss, pressed into bands', melt: 'Magma, melted rock',
  };
  let [x, y] = [128, 63], kind = 'slow', melted = false;

  // ---- The numbers ----
  /** The height of the surface, or of the sea floor, at [at]. */
  function ground(at) {
    const i = Math.max(1, LINE.findIndex((p) => p[0] >= at)), [[x1, y1], [x2, y2]] = [LINE[i - 1], LINE[i]];
    return y1 + (y2 - y1) * (at - x1) / (x2 - x1);
  }
  const deep = () => Math.max(0, (y - SEA) / KM);
  const warm = (km) => 10 + 25 * km; // °C of the ground
  const onTop = () => y <= ground(x) + 2;
  /** One small step to a new place, and what it does to the stone. */
  function step(toX, toY) {
    const was = onTop(), from = x;
    [x, y] = [toX, toY];
    const top = onTop(), km = deep();
    if (kind === 'melt') {
      if (top) kind = 'quick';
      else if (km <= SETS && Math.abs(x - VENT) > 20) kind = 'slow';
    } else if (km >= MELTS) [kind, melted] = ['melt', true];
    else if (top && was && from < COAST && x >= COAST) kind = 'sand'; // rubbed and broken on its way down the river
    else if (kind === 'sand') { if ((y - ground(x)) / KM >= 1.5) kind = 'stone'; }
    else if (km >= PRESSED) kind = 'pressed';
  }
  /** To a new place in small steps, so that nothing on the way is jumped over. In the air it stays on the ground. */
  function carry(toX, toY) {
    const from = [x, y], goal = [limit(toX, 12, W - 12), limit(toY, 0, BOTTOM - 10)], n = Math.max(1, Math.ceil(Math.hypot(goal[0] - x, goal[1] - y) / 2));
    for (let i = 1; i <= n; i++) {
      const at = from[0] + (goal[0] - from[0]) * i / n;
      step(at, Math.max(ground(at), from[1] + (goal[1] - from[1]) * i / n));
    }
  }

  // ---- The ground ----
  const svg = stage.svg(W, H, 'A cut through the ground with a volcano and a sea, one stone in it, and the stone under a magnifying glass');
  const skin = LINE.map(([a, b]) => `${a} ${b}`).join('L');
  const level = (km) => SEA + km * KM;
  svg.add('path', { d: `M${skin}L${W} ${level(PRESSED)}H0Z`, class: 'b area plain', style: 'fill-opacity:.2' });
  svg.add('rect', { x: 0, y: level(PRESSED), width: W, height: level(MELTS) - level(PRESSED), class: 'e area plain', style: 'fill-opacity:.2' });
  svg.add('rect', { x: 0, y: level(MELTS), width: W, height: BOTTOM - level(MELTS), class: 'c area plain', style: 'fill-opacity:.5' });
  svg.add('path', { d: `M${COAST} ${SEA}H${W}V116L240 110Z`, class: 'a area plain', style: 'fill-opacity:.5' });
  svg.add('path', { d: `M${skin}`, class: 'f bold' });
  svg.add('path', { d: `M${VENT - 6} 30L${VENT - 8} ${level(MELTS)}H${VENT + 8}L${VENT + 6} 30Z`, class: 'c area plain', style: 'fill-opacity:.5' });
  for (const km of [PRESSED, MELTS]) svg.add('path', { d: `M0 ${level(km)}H${W}`, class: 'f dashed' });
  svg.add('text', { x: W - 4, y: level(PRESSED) + 16, class: 'end' }, `${PRESSED} km: ${warm(PRESSED)} °C`);
  svg.add('text', { x: W - 4, y: level(MELTS) - 7, class: 'end' }, `${MELTS} km: ${warm(MELTS)} °C`);
  svg.add('text', { x: 4, y: level(MELTS) + 20, class: 'c' }, 'rock melts');
  svg.add('text', { x: 4, y: 26 }, 'volcano');

  // ---- Under the magnifying glass ----
  const GX = 306, GY = 44, R = 41;
  const clip = svg.add('clipPath', { id: 'rock-round-glass' });
  clip.append(svg.add('circle', { cx: GX, cy: GY, r: R }));
  const link = svg.add('path', { class: 'f dashed' });
  svg.add('circle', { cx: GX, cy: GY, r: R, style: 'fill:var(--card);stroke:none' });
  const glass = svg.group({ 'clip-path': 'url(#rock-round-glass)' });
  svg.add('circle', { cx: GX, cy: GY, r: R, style: 'stroke:var(--text);stroke-width:3' });
  const chance = (n) => { const v = Math.sin(n * 127.1 + 31.7) * 43758.5; return v - Math.floor(v); };
  const looks = Object.fromEntries(Object.keys(KINDS).map((k) => [k, glass.group()]));
  const fill = (g, className, style) => g.add('rect', { x: GX - R, y: GY - R, width: 2 * R, height: 2 * R, class: className, style });
  /** Crystals that fill all the room: a net of six-sided cells whose corners are moved a little. */
  function crystals(g, size, colors) {
    const corner = (a, b) => { const n = Math.round(a * 7) + Math.round(b * 7) * 131; return `${(a + (chance(n) - 0.5) * size * 0.7).toFixed(1)} ${(b + (chance(n + 5) - 0.5) * size * 0.7).toFixed(1)}`; };
    const many = Math.ceil(R / size / 1.5) + 1;
    for (let row = -many; row <= many; row++) for (let col = -many; col <= many; col++) {
      const cx = (col + (row % 2 ? 0.5 : 0)) * size * 1.732, cy = row * size * 1.5;
      if (Math.hypot(cx, cy) > R + size) continue;
      const d = `M${[0, 1, 2, 3, 4, 5].map((k) => corner(GX + cx + size * Math.sin(k * TAU / 6), GY + cy + size * Math.cos(k * TAU / 6))).join('L')}Z`;
      const [color, strength] = colors[Math.floor(chance(row * 17 + col * 5 + 3) * colors.length)];
      g.add('path', { d, class: `${color} area`, style: `fill-opacity:${strength};stroke:var(--card);stroke-width:1` });
    }
  }
  crystals(looks.slow, 11, [['c', 0.45], ['f', 0.35], ['f', 0.9], ['c', 0.3]]);
  crystals(looks.quick, 4, [['f', 0.9], ['f', 0.7], ['f', 1], ['d', 0.7]]);
  fill(looks.stone, 'f area plain', 'fill-opacity:.55');
  for (let row = -4; row <= 4; row++) for (let col = -4; col <= 4; col++) {
    const px = (col + (row % 2 ? 0.5 : 0)) * 13, py = row * 11.3, n = row * 9 + col;
    looks.stone.add('circle', { cx: GX + px, cy: GY + py, r: 4.8 + chance(n) * 1.4, class: 'b area', style: 'fill-opacity:.75' });
    if ((row + col * 2) % 3) looks.sand.add('circle', { cx: GX + px * 1.15 + chance(n) * 4, cy: GY + py * 1.15, r: 4 + chance(n + 2) * 1.5, class: 'b area', style: 'fill-opacity:.75' });
  }
  for (let k = -6; k <= 6; k++) {
    looks.pressed.add('path', { d: `M${GX - R} ${GY + k * 7.5}q${R / 2} -7 ${R} 0t${R} 0v7.5q${-R / 2} 7 ${-R} 0t${-R} 0Z`, class: `${k % 2 ? 'f' : 'e'} area plain`, style: `fill-opacity:${k % 2 ? 0.8 : 0.4}` });
  }
  fill(looks.melt, 'c solid plain', 'fill-opacity:.8');
  for (const [a, b, r] of [[-18, -14, 6], [12, -22, 4], [20, 8, 7], [-8, 16, 5], [-28, 10, 3]]) looks.melt.add('circle', { cx: GX + a, cy: GY + b, r, class: 'b area', style: 'fill-opacity:.7' });

  const halo = svg.add('circle', { r: 14, class: 'halo' }), grip = svg.add('circle', { r: 8 });
  const COLORS = { slow: 'c', quick: 'f', sand: 'b', stone: 'b', pressed: 'e', melt: 'c' };
  function draw() {
    for (const k of Object.keys(KINDS)) svg.show(looks[k], k === kind);
    const l = Math.hypot(GX - x, GY - y) || 1, [ux, uy] = [(GX - x) / l, (GY - y) / l];
    svg.set(link, { d: l > R + 16 ? `M${x + ux * 15} ${y + uy * 15}L${GX - ux * (R + 2)} ${GY - uy * (R + 2)}` : '' });
    svg.set(grip, { cx: x, cy: y, class: `${COLORS[kind]} grip` });
    svg.set(halo, { cx: x, cy: y });
  }
  stage.drawn(draw);
  stage.numbers(() => {
    const km = deep(), top = onTop();
    const where = top ? (x > COAST ? 'on the sea floor' : 'at the surface') : km < 1 ? 'under the mountain' : `≈ ${say(km, 0)} km deep`;
    return `**${KINDS[kind]}** | ${where}${!top && km >= 1 && kind !== 'melt' ? `, ≈ ${say(snap(warm(km), 10), 0)} °C` : ''}`;
  });
  stage.handle({
    at: () => [x, y], to: carry,
    axes: [
      { label: 'The stone, from the volcano on the left to the sea on the right', min: 12, max: W - 12, step: 4, get: () => x, set: (v) => carry(v, onTop() ? 0 : y), say: (v) => (v < COAST ? 'on the side of the land' : 'on the side of the sea') },
      { label: 'How deep the stone is', min: 0, max: 33, step: 1, get: deep, set: (v) => carry(x, v <= 0 ? 0 : SEA + v * KM), say: (v) => `${say(v, 0)} km, ${KINDS[kind]}` },
    ],
  });
  // The ways of the finger, for solve() and for the film.
  const WAYS = {
    sandstone: [[240, 20], [240, 138]],
    pressed: [[240, 190]],
    slow: [[190, 256], [190, 126]],
    quick: [[170, 256], [VENT, 256], [VENT, 20]],
  };
  const solve = {}, film = {};
  for (const [name, way] of Object.entries(WAYS)) {
    solve[name] = () => { for (const p of way) carry(...p); stage.update(); };
    film[name] = async (f) => { for (const p of way) await f.move([x, y], [p[0], Math.max(p[1], ground(p[0]))], 1.3, (a, b) => carry(a, b)); };
  }
  return {
    checks: { sandstone: () => kind === 'stone', pressed: () => kind === 'pressed', slow: () => kind === 'slow' && melted, quick: () => kind === 'quick' },
    solve, film,
  };
});
