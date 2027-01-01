// A compass that a finger carries around a bar magnet. Its needle leaves a print where it was, and a thin line goes on where it points.
visual('physics-compass-walk', (stage) => {
  const W = 360, H = 300, CX = 180, CY = 150, HALF = 52, THICK = 17, POLE = 44, R = 20, GRID = 30;
  let x = 272, y = 236;
  const prints = new Map(); // places where the compass has been
  /** The field of two ends, N on the right: away from N, toward S, each weaker with the square of the distance. Right and down. */
  function field(px, py) {
    let [fx, fy] = [0, 0];
    for (const [ex, q] of [[CX + POLE, 1], [CX - POLE, -1]]) {
      const dx = px - ex, dy = py - CY, r3 = Math.max(dx * dx + dy * dy, 60) ** 1.5;
      fx += q * dx / r3;
      fy += q * dy / r3;
    }
    return [fx, fy];
  }
  const angle = (px, py) => { const [fx, fy] = field(px, py); return Math.atan2(fy, fx); };
  /** The line from a place on, where the needle points (1) or back (-1), until it meets an end. */
  function trace(way) {
    const list = [[x, y]];
    let [px, py] = [x, y];
    for (let k = 0; k < 900; k++) {
      const far = Math.hypot(px - CX, py - CY), step = Math.max(3, far / 50) * way;
      const a = angle(px, py), b = angle(px + Math.cos(a) * step / 2, py + Math.sin(a) * step / 2);
      px += Math.cos(b) * step;
      py += Math.sin(b) * step;
      list.push([px, py]);
      if ((Math.abs(px - CX) < HALF && Math.abs(py - CY) < THICK) || Math.hypot(px - CX, py - CY) > 3000) break;
    }
    return list;
  }
  let line = [], out = false;

  const svg = stage.svg(W, H, 'A bar magnet with its north end on the right, and a compass beside it');
  const clip = svg.add('clipPath', { id: 'compass-walk' });
  clip.append(svg.add('rect', { x: 0, y: 0, width: W, height: H }));
  const cut = svg.group({ 'clip-path': 'url(#compass-walk)' });
  const path = cut.add('path', { class: 'e', style: 'stroke-width:2' }), marks = svg.group();
  svg.add('rect', { x: CX - HALF, y: CY - THICK, width: HALF, height: 2 * THICK, class: 'a area' });
  svg.add('rect', { x: CX, y: CY - THICK, width: HALF, height: 2 * THICK, class: 'c area' });
  svg.add('text', { x: CX - HALF / 2, y: CY + 5, class: 'a strong middle' }, 'S');
  svg.add('text', { x: CX + HALF / 2, y: CY + 5, class: 'c strong middle' }, 'N');
  const compass = svg.group();
  compass.add('circle', { r: R, class: 'bold', style: 'fill:var(--card);stroke:var(--text)' });
  const needle = compass.group();
  needle.add('path', { d: 'M0 -5L16 0L0 5Z', class: 'c solid plain' });
  needle.add('path', { d: 'M0 -5L-16 0L0 5Z', class: 'f solid plain', style: 'fill-opacity:.5' });
  const turn = (a) => round(a * 360 / TAU, 1);

  function look() {
    line = [trace(-1).reverse(), trace(1)].flat();
    out = line.some(([px, py]) => px < 0 || px > W || py < 0 || py > H);
  }
  function draw() {
    svg.set(path, { d: `M${line.filter((_, k) => k % 3 === 0 || k === line.length - 1).map(([px, py]) => `${round(px, 1)} ${round(py, 1)}`).join('L')}` });
    for (const { shape, px, py } of prints.values()) svg.show(shape, Math.hypot(px - x, py - y) > R + 11);
    svg.set(compass.root, { transform: `translate(${round(x)} ${round(y)})` });
    svg.set(needle.root, { transform: `rotate(${turn(angle(x, y))})` });
  }
  function move(nx, ny) {
    nx = limit(nx, 22, W - 22);
    ny = limit(ny, 22, H - 22);
    // Not onto the magnet: out at the side where it is nearest.
    const dx = nx - CX, dy = ny - CY, over = [HALF + R + 4 - Math.abs(dx), THICK + R + 4 - Math.abs(dy)];
    if (over[0] > 0 && over[1] > 0) { if (over[0] < over[1]) nx += over[0] * (dx < 0 ? -1 : 1); else ny += over[1] * (dy < 0 ? -1 : 1); }
    [x, y] = [nx, ny];
    for (let i = 0; i < W / GRID; i++) for (let j = 0; j < H / GRID; j++) {
      const px = (i + 0.5) * GRID, py = (j + 0.5) * GRID, key = `${i} ${j}`;
      if (prints.has(key) || Math.hypot(px - x, py - y) > 24 || (Math.abs(px - CX) < HALF + 11 && Math.abs(py - CY) < THICK + 8)) continue;
      const g = marks.group({ transform: `translate(${px} ${py}) rotate(${turn(angle(px, py))})` });
      g.add('path', { d: 'M0 -3L11 0L0 3Z', class: 'c solid plain' });
      g.add('path', { d: 'M0 -3L-11 0L0 3Z', class: 'f solid plain', style: 'fill-opacity:.5' });
      prints.set(key, { shape: g, px, py });
    }
    look();
  }
  // It has come a little way already, so that its prints can be seen.
  for (const p of [[290, 200], [296, 150], [284, 110], [248, 90]]) move(...p);
  stage.drawn(draw);
  const WAYS = ['right', 'down and right', 'down', 'down and left', 'left', 'up and left', 'up', 'up and right'];
  const points = () => WAYS[(Math.round(angle(x, y) / (TAU / 8)) + 8) % 8];
  stage.numbers(() => `The [c:red tip] points ${points()}`);
  stage.handle({
    at: () => [x, y], to: move,
    axes: [
      { label: 'Compass, across', min: 22, max: W - 22, step: 6, get: () => x, set: (v) => move(v, y), say: () => `the tip points ${points()}` },
      { label: 'Compass, from top to bottom', min: 22, max: H - 22, step: 6, get: () => y, set: (v) => move(x, v), say: () => `the tip points ${points()}` },
    ],
  });
  const near = (a) => Math.cos(angle(x, y) - a) > 0.985, beside = () => Math.abs(x - CX) < HALF;
  const set = (px, py) => () => { move(px, py); stage.update(); };
  return {
    checks: { back: () => beside() && near(Math.PI), south: () => x < CX - HALF && Math.abs(y - CY) < 50 && near(0), away: () => out && x > CX + HALF },
    solve: { back: set(180, 100), south: set(72, 150), away: set(326, 130) },
    film: {
      back: async (f) => { await f.set(0, 200, 78); await f.set(0, 180, 100); },
      south: async (f) => { await f.set(0, 96, 80); await f.set(0, 72, 150); },
      away: async (f) => { await f.set(0, 110, 235); await f.set(0, 250, 226); await f.set(0, 326, 130); },
    },
  };
});
