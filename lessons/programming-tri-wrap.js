// A flat picture on a wall that turns away. Each place on the wall finds its place in the picture, with the depth counted in or not.
visual('programming-tri-wrap', (stage) => {
  const W = 360, N = 8, FLAT = [10, 34, 120], X0 = -0.8, Z0 = 1.6, F = 300, MID = 122, NEAR = 158; // the wall is 1 by 1 and its near edge is fixed
  let turn = 20, across = 0.3, even = 0; // across: how far along the wall the point is on the screen, 0 to 1
  const c = () => Math.cos(turn * Math.PI / 180), s = () => Math.sin(turn * Math.PI / 180);
  const shift = NEAR - X0 / Z0 * F;
  /** Where a place (u, v) of the wall is on the screen. */
  const seen = (u, v) => { const x = X0 + u * c(), z = Z0 + u * s(); return [shift + x / z * F, MID + (v - 0.5) / z * F]; };
  const wide = () => seen(1, 0)[0] - NEAR, px = () => NEAR + across * wide();
  /** The same with even steps, as each of the two triangles would do it alone: corners at the right places, everything between them in equal parts. */
  const evenly = (u, v) => {
    const [a, b, d, e] = [seen(0, 0), seen(0, 1), seen(1, 1), seen(1, 0)], mix = (p, q, r, k, l) => p.map((_, i) => p[i] + k * (q[i] - p[i]) + l * (r[i] - q[i]));
    return v >= u ? mix(a, b, d, v, u) : mix(a, e, d, u, v);
  };
  const place = (u, v) => (even ? evenly(u, v) : seen(u, v));
  /** The way back: from the point on the screen, at half height, to u. With depth 1/z and u/z are what goes evenly. */
  const found = () => { const z1 = Z0 + s(); return even ? across : (across / z1) / ((1 - across) / Z0 + across / z1); };

  /** How far down the picture the point is: with even steps, half height on the screen isn't half height in the picture. */
  const down = () => { if (!even) return 0.5; const k = Z0 / (Z0 + s()), v = 0.5 + across * (1 - k) / 2; return v >= across ? v : (0.5 - across * (1 - k) / 2) / k; };

  const svg = stage.svg(W, 244, 'Left a flat picture with squares, right the same picture on a wall that is turned away');
  const [fx, fy, size] = FLAT, cell = size / N;
  svg.add('text', { x: fx + size / 2, y: 20, class: 'middle' }, 'the picture');
  const wallName = svg.add('text', { y: 20, class: 'middle' }, 'on the wall');
  const dark = (i, j) => (i + j) % 2 === 0;
  let flat = '';
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if (dark(i, j)) flat += `M${fx + i * cell} ${fy + j * cell}h${cell}v${cell}h${-cell}z`;
  svg.add('path', { d: flat, class: 'a area plain', style: 'fill-opacity:.55' });
  svg.add('rect', { x: fx, y: fy, width: size, height: size, class: 'a' });
  svg.add('line', { x1: fx + size / 2, x2: fx + size / 2, y1: fy, y2: fy + size, class: 'c bold' });
  const squares = svg.add('path', { class: 'a area plain', style: 'fill-opacity:.55' }), frame = svg.add('path', { class: 'a' }), half = svg.add('path', { class: 'c bold' }), seam = svg.add('path', { class: 'f dashed bold' });
  // From above: the eye and the wall.
  const EYE = [92, 236], M = 28, up = (x, z) => [EYE[0] + x * M, EYE[1] - z * M];
  svg.add('path', { d: `M${EYE[0] - 9} ${EYE[1]}q9 -10 18 0q-9 10 -18 0Z`, style: 'stroke:var(--text)' });
  const wall = svg.add('line', { class: 'a heavy' }), sight = svg.add('line', { class: 'b dashed' });
  svg.add('text', { x: EYE[0] + 16, y: EYE[1] + 3 }, 'eye');
  const line = svg.add('line', { y1: fy, y2: fy + size, class: 'b' }), spot = svg.add('circle', { r: 6, class: 'b dot' });
  const halo = svg.add('circle', { cy: MID, r: 14, class: 'b halo' }), grip = svg.add('circle', { cy: MID, r: 8, class: 'b grip' });

  function draw() {
    let d = '';
    const P = (...all) => `M${all.map(([u, v]) => place(u / N, v / N).map((x) => round(x, 1))).join('L')}Z`;
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      if (!dark(i, j)) continue;
      // On the seam a square is in both triangles, so it is drawn as two halves.
      d += i === j ? P([i, j], [i, j + 1], [i + 1, j + 1]) + P([i, j], [i + 1, j + 1], [i + 1, j]) : P([i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]);
    }
    svg.set(squares, { d });
    svg.set(frame, { d: `M${[seen(0, 0), seen(1, 0), seen(1, 1), seen(0, 1)].join('L')}Z` });
    svg.set(half, { d: `M${[place(0.5, 0), place(0.5, 0.5), place(0.5, 1)].join('L')}` });
    svg.set(seam, { d: `M${seen(0, 0)}L${seen(1, 1)}` });
    svg.show(seam, even);
    svg.set(wallName, { x: NEAR + Math.max(wide(), 90) / 2 });
    const u = found(), real = across / (Z0 + s()) / ((1 - across) / Z0 + across / (Z0 + s())), [x1, y1] = up(X0, Z0), [x2, y2] = up(X0 + c(), Z0 + s()), [sx, sy] = up(X0 + real * c(), Z0 + real * s());
    svg.set(wall, { x1, y1, x2, y2 });
    svg.set(sight, { x1: EYE[0], y1: EYE[1] - 8, x2: sx, y2: sy });
    svg.set(line, { x1: fx + u * size, x2: fx + u * size });
    svg.set(spot, { cx: fx + u * size, cy: fy + down() * size });
    for (const g of [halo, grip]) svg.set(g, { cx: px() });
  }
  stage.drawn(draw);
  const put = (v) => { across = limit(v, 0, 1); if (!even && Math.abs(found() - 0.5) < 0.03) { const z1 = Z0 + s(); across = z1 / (Z0 + z1); } };
  stage.handle({ at: () => [px(), MID], way: 'sideways', to: (x) => put((x - NEAR) / wide()), axes: [{ label: 'The point on the wall', min: 0, max: 1, step: 0.01, get: () => across, set: (v) => { across = v; }, say: (v) => `${Math.round(v * 100)}% of the width` }] });
  stage.slider({ label: 'The wall is turned', color: 'a', min: 0, max: 70, step: 5, get: () => turn, set: (v) => { turn = v; }, say: (v) => `${v}°` });
  stage.choice({ label: 'How the picture is put on', options: ['With depth', 'Even steps'], get: () => even, set: (v) => { even = v; } });
  stage.numbers(() => `[b:On the screen: ${Math.round(across * 100)}%] | [b:In the picture: ${Math.round(found() * 100)}%]`);
  const mid = () => (Z0 + s()) / (Z0 + Z0 + s());
  return {
    checks: {
      turned: () => turn >= 60,
      middle: () => !stage.held && turn >= 60 && !even && Math.abs(found() - 0.5) < 0.012,
      even: () => !stage.held && turn >= 60 && even === 1,
    },
    solve: {
      turned: () => { turn = 60; stage.update(); },
      middle: () => { turn = Math.max(turn, 60); even = 0; across = mid(); stage.update(); },
      even: () => { turn = Math.max(turn, 60); even = 1; stage.update(); },
    },
  };
});
