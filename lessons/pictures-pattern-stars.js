// Stars from a floor of tiles: a small X stands on the middle of each edge, and its arms grow until they meet their neighbors. A finger turns one arm, and all turn with it.
visual('pictures-pattern-stars', (stage) => {
  const W = 360, H = 304, O = [180, 146], DEG = Math.PI / 180;
  const EDGE = [56, 39], ARM = 56;
  let kind = 0, angle = 30, floor = true;
  const big = () => (kind ? 12 : 8), rim = (n) => EDGE[kind] / 2 / Math.tan(Math.PI / n); // from the middle of a tile to the middle of an edge
  const svg = stage.svg(W, H, 'A pattern of stars, made of lines that cross on the edges of tiles');
  const cut = svg.add('clipPath', { id: 'pattern-stars' });
  cut.append(svg.add('rect', { x: 2, y: 2, width: W - 4, height: H - 4, rx: 14 }));
  const all = svg.group({ 'clip-path': 'url(#pattern-stars)' });
  all.add('rect', { x: 0, y: 0, width: W, height: H, style: 'fill:var(--tile);stroke:none' });
  const small = all.add('path', { style: 'fill:var(--warn);fill-opacity:.75;stroke:none' }), large = all.add('path', { style: 'fill:var(--info);fill-opacity:.6;stroke:none' });
  const grid = all.add('path', { class: 'f', style: 'stroke-width:1.5;stroke-dasharray:2 4' }), lines = all.add('path', { style: 'stroke:var(--text);stroke-width:2.5' });
  const edge = all.add('path', { class: 'c bold' }), arc = all.add('path', { class: 'c area' }), arm = all.add('path', { class: 'c heavy' });
  const halo = svg.add('circle', { r: 15, class: 'c halo' }), grip = svg.add('circle', { r: 9, class: 'c grip' });
  /** The tiles of both floors that can be seen: [x, y, corners, the angle of one middle of an edge]. */
  function tiles() {
    const far = 2 * rim(big()), out = [], e = EDGE[kind];
    if (!kind) for (let i = -2; i <= 2; i++) for (let k = -2; k <= 2; k++) { out.push([i * far, k * far, 8, 90]); out.push([(i + 0.5) * far, (k + 0.5) * far, 4, 45]); }
    else for (let i = -3; i <= 3; i++) for (let k = -2; k <= 2; k++) {
      const x = (i + k / 2) * far, y = k * far * Math.sqrt(3) / 2, down = e / Math.sqrt(3) + 0; // a triangle lies between each three, as far from their middles
      if (Math.abs(x) > 340) continue;
      out.push([x, y, 12, 90]);
      const r = far / Math.sqrt(3);
      out.push([x, y - r, 3, 90 - 180 + 180, down], [x, y + r, 3, 270, down]);
    }
    return out;
  }
  /** The star in a tile: its points on the middles of the edges, and the places between, where two arms meet. */
  function star([x, y, n, first]) {
    const r = rim(n), half = Math.PI / n, into = r / (Math.cos(half) + Math.sin(half) * Math.tan(angle * DEG)), out = [];
    for (let i = 0; i < n; i++) for (const [d, a] of [[r, 0], [into, half]]) { const t = first * DEG + i * 2 * half + a; out.push(`${round(O[0] + x + d * Math.cos(t), 1)} ${round(O[1] + y + d * Math.sin(t), 1)}`); }
    return `M${out.join('L')}Z`;
  }
  const sides = ([x, y, n, first]) => { const r = rim(n) / Math.cos(Math.PI / n); return `M${Array.from({ length: n }, (_, i) => { const t = first * DEG + (i + 0.5) * TAU / n; return `${round(O[0] + x + r * Math.cos(t), 1)} ${round(O[1] + y + r * Math.sin(t), 1)}`; }).join('L')}Z`; };
  const start = () => [O[0], O[1] + rim(big())], held = () => { const [x, y] = start(); return [x + ARM * Math.cos(angle * DEG), y - ARM * Math.sin(angle * DEG)]; };
  function draw() {
    const list = tiles(), one = list.filter((t) => t[2] === big()).map(star).join(''), two = list.filter((t) => t[2] !== big()).map(star).join('');
    svg.set(large, { d: one });
    svg.set(small, { d: two });
    svg.set(lines, { d: one + two });
    svg.set(grid, { d: floor ? list.map(sides).join('') : '' });
    const [x, y] = start(), [u, v] = held(), t = angle * DEG, h = EDGE[kind] / 2;
    svg.set(edge, { d: `M${x - h} ${y}H${x + h}` });
    svg.set(arm, { d: `M${round(x, 1)} ${round(y, 1)}L${round(u, 1)} ${round(v, 1)}` });
    svg.set(arc, { d: `M${x} ${round(y, 1)}h24A24 24 0 0 0 ${round(x + 24 * Math.cos(t), 1)} ${round(y - 24 * Math.sin(t), 1)}Z` });
    for (const e of [halo, grip]) svg.set(e, { cx: u, cy: v });
  }
  stage.drawn(draw);
  const put = (v) => { angle = limit(Math.round(v), 16, 78); const near = kind ? Math.round(angle / 15) * 15 : Math.round(angle / 22.5) * 22.5; if (near > 16 && near < 78 && Math.abs(near - angle) <= 2) angle = near; };
  stage.handle({ at: held, to: (x, y) => { const [u, v] = start(); put(Math.atan2(v - y, x - u) / DEG); }, axes: [{ label: 'The angle between an arm and its edge', min: 16, max: 78, step: 1, get: () => angle, set: put, say: (v) => `${say(v)} degrees` }] });
  stage.numbers(() => `[c:Arm and edge]: **${say(angle, 1)}°** | [a:star with ${big()} points]`);
  stage.choice({ label: 'The floor', options: ['8 and 4 corners', '12 and 3 corners'], get: () => kind, set: (v) => { kind = v; put(angle); } });
  stage.buttons([[() => (floor ? 'Hide the floor' : 'Show the floor'), () => { floor = !floor; }]]);
  const go = (act) => () => { act(); stage.update(); };
  return {
    checks: { squares: () => !stage.held && !kind && angle === 45, sharp: () => !stage.held && !kind && angle === 67.5 && !floor, twelve: () => !stage.held && kind === 1 && angle >= 60 && !floor },
    solve: { squares: go(() => { kind = 0; angle = 45; }), sharp: go(() => { kind = 0; angle = 67.5; floor = false; }), twelve: go(() => { kind = 1; angle = 60; floor = false; }) },
    film: {
      sharp: async (film) => { await film.set(0, 67.5); await film.press('Hide the floor', 0.8); },
      twelve: async (film) => { await film.press('12 and 3 corners', 0.5); await film.set(0, 60); await film.wait(0.5); },
    },
  };
});
