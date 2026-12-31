// Light through two slits: the waves from both meet at a screen. Pull the slits together, and look at the two ways to one point of the screen.
visual('physics-two-slits', (stage) => {
  const W = 360, H = 300, MID = H / 2, WALL = 74, SCREEN = 296, LIGHTS = [['Red light', 'c', 18], ['Blue light', 'a', 12]], TOP = 14;
  // How far apart the slits are, and the point on the screen, from the middle upward.
  let kind = 0, apart = 92, point = 0, t = 0.2;
  const wave = () => LIGHTS[kind][2], way = (up, slit) => Math.hypot(SCREEN - WALL, up - slit);
  /** How much longer the way from the farther slit is, in waves. */
  const longer = (up) => Math.abs(way(up, -apart / 2) - way(up, apart / 2)) / wave();
  const bright = (up) => Math.cos(longer(up) * Math.PI) ** 2;
  const stripes = () => 2 * Math.floor(longer(MID - TOP)) + 1;

  // The waves between wall and screen in small cells, on a canvas. Over it the shapes.
  const g = stage.canvas(W, H), CELL = 2, wide = (SCREEN - WALL) / CELL, tall = H / CELL;
  const small = document.createElement('canvas');
  [small.width, small.height] = [wide, tall];
  const pen = small.getContext('2d'), cells = pen.createImageData(wide, tall);
  g.canvas.setAttribute('aria-hidden', 'true');
  const svg = stage.svg(W, H, 'Waves of light come from the left to a wall with two slits. Behind it they meet, and on the screen are bright and dark stripes');
  svg.root.style.cssText = 'position:absolute;inset:0;height:100%';
  const walls = [0, 1, 2].map(() => svg.add('line', { x1: WALL, x2: WALL, class: 'f', style: 'stroke-width:7;stroke-linecap:butt' }));
  const ways = [0, 1].map(() => svg.add('line', { x1: WALL, class: 'b bold' }));
  const curve = svg.add('path', { class: 'e bold' });
  const text = svg.add('text', { class: 'b strong middle' });
  const both = svg.add('path', { class: 'e bold' });
  const slit = [svg.add('circle', { cx: WALL, r: 8, class: 'e grip' }), svg.add('circle', { cx: WALL, r: 14, class: 'e halo' })];
  const spot = [svg.add('circle', { cx: SCREEN, r: 8, class: 'b grip' }), svg.add('circle', { cx: SCREEN, r: 14, class: 'b halo' })];
  const HOLD = 26;

  /** A color of the theme as [red, green, blue]. */
  const rgb = (name) => { pen.fillStyle = stage.color(name); pen.fillRect(0, 0, 1, 1); return pen.getImageData(0, 0, 1, 1).data; };
  const words = () => { const n = round(longer(point), 1); return n === 0 ? 'both equally long' : `≈ ${n} ${n === 1 ? 'wave' : 'waves'} longer`; };
  // What stays the same from one moment to the next is worked out only when something was moved: for each cell the two parts of its
  // swing, the light on the screen, and all the shapes.
  let known = '', light = [0, 0, 0], swing = [], stripesOf = null, shapes = '';
  function draw() {
    const name = LIGHTS[kind][1], color = stage.color(name), turn = TAU / wave(), [ct, st] = [Math.cos(t * TAU), Math.sin(t * TAU)];
    // Light and dark along a line, without a seam between the steps.
    const shade = (x2, y2, steps, f) => { const s = g.createLinearGradient(0, 0, x2, y2); for (let i = 0; i <= steps; i++) s.addColorStop(i / steps, `rgba(${light},${Math.max(0, f(i / steps)).toFixed(3)})`); return s; };
    if (known !== `${apart} ${kind} ${color}`) {
      known = `${apart} ${kind} ${color}`;
      light = [...rgb(name)].slice(0, 3);
      swing = [new Float32Array(wide * tall), new Float32Array(wide * tall)];
      for (let j = 0, k = 0; j < tall; j++) {
        for (let i = 0; i < wide; i++, k++) {
          const [p, q] = [-1, 1].map((s) => Math.hypot(i * CELL + 1, j * CELL + 1 - MID - s * apart / 2) * turn);
          swing[0][k] = (Math.cos(p) + Math.cos(q)) / 2;
          swing[1][k] = (Math.sin(p) + Math.sin(q)) / 2;
          [cells.data[4 * k], cells.data[4 * k + 1], cells.data[4 * k + 2]] = light;
        }
      }
      stripesOf = shade(0, H, 100, (k) => bright(MID - k * H));
    }
    // cos(way − time) = cos(way) · cos(time) + sin(way) · sin(time), and the alpha is cut off at 0 by itself.
    for (let k = 0; k < wide * tall; k++) cells.data[4 * k + 3] = 225 * (swing[0][k] * ct + swing[1][k] * st);
    pen.putImageData(cells, 0, 0);
    g.clear();
    g.drawImage(small, WALL, 0, SCREEN - WALL, H);
    g.fillStyle = shade(WALL, 0, 48, (k) => Math.cos((k - 1) * WALL * turn - t * TAU) * 0.8);
    g.fillRect(0, 0, WALL, H);
    // The screen: dark, and lit where the waves are strong.
    g.fillStyle = '#000';
    g.fillRect(SCREEN, 0, 26, H);
    g.fillStyle = stripesOf;
    g.fillRect(SCREEN, 0, 26, H);
    if (shapes === `${apart} ${kind} ${point}`) return;
    shapes = `${apart} ${kind} ${point}`;
    let d = '';
    for (let y = 2; y <= H - 2; y += 3) d += `${d ? 'L' : 'M'}${round(SCREEN + 30 + 28 * bright(MID - y), 1)} ${y}`;
    svg.set(curve, { d });
    const [a, c] = [MID - apart / 2, MID + apart / 2], y = MID - point;
    [[0, a - 5], [a + 5, c - 5], [c + 5, H]].forEach(([p, q], i) => svg.set(walls[i], { y1: p, y2: q }));
    ways.forEach((w, i) => svg.set(w, { y1: i ? c : a, x2: SCREEN, y2: y }));
    for (const e of spot) svg.set(e, { cy: y });
    for (const e of slit) svg.set(e, { cx: WALL - HOLD, cy: a });
    svg.set(both, { d: `M${WALL - HOLD} ${a}V${c}M${WALL - HOLD - 6} ${c}h12` });
    svg.set(text, { x: 184, y: point > 0 ? H - 12 : 22 }, words());
  }
  stage.drawn(draw);
  stage.motion((s) => { t = (t + s * 0.8) % 1; stage.update(); });
  stage.numbers(() => { const b = bright(point); return `At the [b:point]: **${b > 0.85 ? 'bright' : b < 0.15 ? 'dark' : 'in between'}** | Bright stripes: **${stripes()}**`; });
  const pull = (n) => { apart = limit(Math.round(n), 30, 120); }, look = (n) => {
    // The last bit goes by itself, to the middle of a stripe or of the dark between two.
    const off = (p) => Math.abs(2 * longer(p) - Math.round(2 * longer(p))), p = limit(Math.round(n), TOP - MID, MID - TOP);
    point = p;
    for (let q = p - 5; q <= p + 5; q++) if (Math.abs(q) <= MID - TOP && off(q) < off(point)) point = q;
  };
  stage.handle({
    at: () => [WALL - HOLD, MID - apart / 2], way: 'upright', to: (x, y) => pull((MID - y) * 2),
    axes: [{ label: 'How far apart the slits are', min: 30, max: 120, step: 2, get: () => apart, set: pull }],
  });
  stage.handle({
    at: () => [SCREEN, MID - point], way: 'upright', to: (x, y) => look(MID - y),
    axes: [{ label: 'The point on the screen, upward', min: TOP - MID, max: MID - TOP, step: 1, get: () => point, set: look }],
  });
  stage.choice({ label: 'The light', options: LIGHTS.map(([n]) => n), get: () => kind, set: (i) => { kind = i; } });
  const still = (a, b, c) => () => !stage.held && a() && Math.abs(longer(point) - b) <= c;
  /** Where the way is that many waves longer, above the middle. */
  const where = (n) => { let p = 0; while (p < MID - TOP && longer(p) < n) p += 1; return p; };
  return {
    checks: { dark: still(() => true, 0.5, 0.08), next: still(() => true, 1, 0.1), three: () => !stage.held && kind === 0 && stripes() === 3, blue: () => !stage.held && kind === 1 && stripes() === 3 },
    solve: {
      dark: () => { look(where(0.5)); stage.update(); },
      next: () => { look(where(1)); stage.update(); },
      three: () => { pull(56); stage.update(); },
      blue: () => { kind = 1; pull(38); stage.update(); },
    },
  };
});
