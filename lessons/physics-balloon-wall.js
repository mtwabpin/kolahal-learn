// A balloon is rubbed on wool and takes electrons from it. At a wall it moves the charges in each molecule a little, and that is enough to hold it.
visual('physics-balloon-wall', (stage) => {
  const MOST = 12, PER = 32, HOLDS = 6; // electrons, way of rubbing for one, electrons that hold the balloon
  const W = 360, H = 292, WOOL = 66, WALL = 300, RX = 31, RY = 37, FLOOR = 276, TOUCH = WALL - RX, LOW = FLOOR - RY - 9;
  let x = 158, y = 118, rubbed = 0, speed = 0, falling = false, moved = false, fell = false;
  const count = () => Math.min(MOST, Math.floor(rubbed / PER)), atWall = () => x >= TOUCH - 0.5;
  /** How far the electrons of a molecule move away from the balloon, drawn far too large. */
  const shift = (mx, my) => Math.min(8, 1500 * count() / Math.max(300, (mx - x) ** 2 + (my - y) ** 2));

  const svg = stage.svg(W, H, 'A balloon between a piece of wool on the left and a wall on the right');
  svg.add('path', { d: `M4 ${FLOOR}H${W - 4}`, class: 'axis' });
  svg.add('rect', { x: 6, y: 34, width: WOOL - 6, height: FLOOR - 34, rx: 10, class: 'b area', style: 'fill-opacity:.18' });
  svg.add('text', { x: 36, y: 22, class: 'middle' }, 'wool');
  svg.add('rect', { x: WALL, y: 34, width: W - WALL - 4, height: FLOOR - 34, class: 'f area', style: 'fill-opacity:.15' });
  svg.add('text', { x: 328, y: 22, class: 'middle' }, 'wall');
  const sign = (g, px, py, c) => { g.add('circle', { cx: px, cy: py, r: 7, class: `${c} dot`, style: 'stroke-width:1' }); g.add('path', { d: `M${px - 3.5} ${py}h7${c === 'c' ? `M${px} ${py - 3.5}v7` : ''}`, style: 'stroke:var(--card);stroke-width:1.8' }); };
  // In the wool each + has its electron, until the balloon takes it.
  const wool = Array.from({ length: MOST }, (_, i) => { const px = 22 + (i % 2) * 28, py = 56 + Math.floor(i / 2) * 37; sign(svg, px - 4, py, 'c'); const e = svg.group(); sign(e, px + 8, py + 4, 'a'); return e; });
  const molecules = Array.from({ length: 12 }, (_, i) => {
    const mx = WALL + 15 + (i % 2) * 26, my = 56 + Math.floor(i / 2) * 37 + (i % 2) * 8, cloud = svg.add('circle', { cy: my, r: 11, class: 'a area' });
    svg.add('circle', { cx: mx, cy: my, r: 4.5, class: 'c solid plain' });
    svg.add('path', { d: `M${mx - 2.5} ${my}h5M${mx} ${my - 2.5}v5`, style: 'stroke:var(--card);stroke-width:1.4' });
    return { cloud, mx, my };
  });
  const balloon = svg.group();
  balloon.add('path', { d: 'M0 37L-5 45H5Z', class: 'e area' });
  balloon.add('ellipse', { rx: RX, ry: RY, class: 'e area', style: 'fill-opacity:.25' });
  const extra = Array.from({ length: MOST }, (_, i) => { const a = i * TAU / MOST + 0.26, g = balloon.group(); sign(g, 21 * Math.cos(a), 27 * Math.sin(a), 'a'); return g; });
  balloon.add('circle', { r: 8, class: 'e grip' });
  const pull = svg.arrow('d heavy'), word = svg.add('text', { class: 'd strong middle' }, 'pull');

  function draw() {
    // The finger has let go: at the wall a charged balloon stays, and anywhere else it sinks.
    if (moved && !stage.held) {
      moved = false;
      if (!(atWall() && count() >= HOLDS) && y < LOW) { falling = true; speed = 0; if (stage.calm) land(); else motion.go(); }
    }
    svg.set(balloon.root, { transform: `translate(${round(x)} ${round(y)})` });
    const n = count();
    extra.forEach((e, i) => svg.show(e, i < n));
    wool.forEach((e, i) => svg.show(e, i >= n));
    for (const { cloud, mx, my } of molecules) svg.set(cloud, { cx: mx + shift(mx, my) });
    // The pull toward the wall grows as the balloon comes near.
    const strong = n / MOST * 46 * Math.exp((x + RX - WALL) / 40), on = strong > 6;
    pull.show(on);
    svg.show(word, on);
    if (on) { pull.to(x - 4, y - RY - 10, x - 4 + Math.min(strong, WALL - x), y - RY - 10); svg.set(word, { x: x - 24, y: y - RY - 5 }); }
  }
  function land() { falling = false; if (atWall() && !count()) fell = true; y = LOW; }
  function move(nx, ny, hand) {
    nx = limit(nx, 40, TOUCH);
    ny = limit(ny, 72, LOW);
    if (hand && TOUCH - nx < 7) nx = TOUCH;
    // On the wool every bit of way counts.
    if (Math.min(nx, x) < WOOL + RX) rubbed = Math.min(MOST * PER, rubbed + Math.hypot(nx - x, ny - y));
    [x, y, falling] = [nx, ny, false];
    moved = hand || atWall();
  }
  const motion = stage.motion((s) => {
    if (!falling) { motion.rest(); return; }
    speed += 420 * s;
    y += speed * s;
    if (y >= LOW) { land(); motion.rest(); }
    stage.update();
  }, { go: false });
  stage.drawn(draw);
  stage.numbers(() => { const n = count(); return n ? `[a:Balloon] ${n} electrons too many | [c:Wool] ${n} too few` : 'Balloon and wool: as many + as −'; });
  stage.handle({
    at: () => [x, y], to: (nx, ny) => move(nx, ny, true),
    axes: [
      { label: 'Balloon, from the wool to the wall', min: 40, max: TOUCH, step: 1, get: () => x, set: (v) => move(v, y, false), say: (v) => (v < WOOL + RX ? 'on the wool' : v >= TOUCH ? 'at the wall' : 'between') },
      { label: 'Balloon, from top to bottom', min: 72, max: LOW, step: 1, get: () => y, set: (v) => move(x, v, false) },
    ],
  });
  const fresh = () => { [x, y, rubbed, falling, moved, fell] = [158, 118, 0, false, false, false]; };
  stage.buttons([['A fresh balloon', fresh]]);
  return {
    checks: { fall: () => fell, rub: () => count() >= 10, stick: () => count() >= HOLDS && atWall() && !falling && !moved && !stage.held && y < LOW - 5 },
    solve: {
      fall: () => { fresh(); x = TOUCH; land(); stage.update(); },
      rub: () => { rubbed = PER * MOST; [x, y, falling] = [84, 140, false]; stage.update(); },
      stick: () => { rubbed = PER * MOST; [x, y, falling, moved] = [TOUCH, 140, false, false]; stage.update(); },
    },
    film: {
      fall: async (f) => { await f.set(0, TOUCH, 118); await f.wait(1.2); },
      rub: async (f) => { await f.set(0, 74, 84); await f.set(0, 74, 226); await f.set(0, 74, 84); await f.set(0, 74, 190); },
      stick: async (f) => { await f.set(0, TOUCH, 140); await f.wait(0.5); },
    },
  };
});
