// The sky of a clear night, seen by a bird that looks up. A slider lets the night pass, and the stars draw circles. A finger puts a ring on the one point that
// stays where it is: away from it the bird flies. In a planetarium the sky can be turned about another point, and the bird follows that.
visual('biology-birds-stars', (stage) => {
  const W = 360, H = 284, CX = 180, CY = 142, R = 136, POLE = 42, LEARN = 3, START = 20;
  let hours = 0, other = 0, ring = [252, 196];
  // Right ascension in hours, declination in degrees, size. Then the lines of three figures.
  const STARS = [[11.06, 61.75, 2], [11.03, 56.38, 2], [11.9, 53.69, 2], [12.26, 57.03, 1.5], [12.9, 55.96, 2], [13.4, 54.93, 2], [13.79, 49.31, 2], [2.53, 89.26, 2], [17.54, 86.59, 1], [16.77, 82.04, 1], [15.73, 77.79, 1],
    [16.29, 75.76, 1], [15.35, 71.83, 1.4], [14.85, 74.16, 2], [0.15, 59.15, 2], [0.68, 56.54, 2], [0.95, 60.72, 2], [1.43, 60.24, 1.6], [1.91, 63.67, 1.4], [18.62, 38.78, 3], [20.69, 45.28, 2.5], [19.85, 8.87, 2.6], [20.37, 40.26, 1.8],
    [20.77, 33.97, 1.6], [19.75, 45.13, 1.6], [19.51, 27.96, 1.4], [5.28, 46, 3], [5.99, 44.95, 1.8], [3.41, 49.86, 2], [3.14, 40.96, 1.8], [2.06, 42.33, 1.8], [1.16, 35.62, 1.8], [0.14, 29.09, 1.8], [23.06, 28.08, 1.8], [23.08, 15.21, 1.8],
    [0.22, 15.18, 1.5], [21.74, 9.88, 1.7], [21.31, 62.59, 1.7], [23.66, 77.63, 1.4], [14.26, 19.18, 3], [15.58, 26.71, 1.7], [17.94, 51.49, 1.7], [17.51, 52.3, 1.5], [2.12, 23.46, 1.8], [4.6, 16.51, 2.4], [22.96, -29.62, 2.2], [0.73, -17.99, 1.8],
    [7.76, 28.03, 2.3], [7.58, 31.89, 2], [5.92, 7.41, 2.5], [5.24, -8.2, 2.8], [5.42, 6.35, 1.9], [3.79, 24.1, 1.7], [17.58, 12.56, 1.8], [18.92, -26.3, 1.8], [18.4, -34.38, 1.7], [17.17, -15.7, 1.5], [21.53, -5.57, 1.4], [22.1, -0.32, 1.4]];
  const FIGURES = [[0, 1, 2, 3, 4, 5, 6], [3, 0], [7, 8, 9, 10, 11, 12, 13, 10], [14, 15, 16, 17, 18]];

  // ---- The sky: places as [north, east, up] ----

  const rad = (a) => a / 360 * TAU, pole = (alt, az) => [Math.cos(rad(alt)) * Math.cos(rad(az)), Math.cos(rad(alt)) * Math.sin(rad(az)), Math.sin(rad(alt))];
  const AXES = [pole(POLE, 0), pole(48, 118)];
  const begin = STARS.map(([ra, dec]) => {
    const h = rad((START - ra) * 15), d = rad(dec), p = rad(POLE);
    return [Math.cos(p) * Math.sin(d) - Math.sin(p) * Math.cos(d) * Math.cos(h), -Math.cos(d) * Math.sin(h), Math.sin(p) * Math.sin(d) + Math.cos(p) * Math.cos(d) * Math.cos(h)];
  });
  /** A star some hours later: the sky turns by 15 degrees an hour about its axis, as the ground turns the other way. */
  function later(v, t) {
    const n = AXES[other], a = rad(-15 * t), c = Math.cos(a), s = Math.sin(a), dot = n[0] * v[0] + n[1] * v[1] + n[2] * v[2];
    const x = [n[1] * v[2] - n[2] * v[1], n[2] * v[0] - n[0] * v[2], n[0] * v[1] - n[1] * v[0]];
    return v.map((q, i) => q * c + x[i] * s + n[i] * dot * (1 - c));
  }
  /** On the page, as one sees it lying on the back with the head to the north: north up, east at the left. */
  const page = ([n, e, u]) => { const r = (90 - Math.asin(limit(u, -1, 1)) / TAU * 360) / 90 * R, f = Math.hypot(n, e) || 1; return [CX - r * e / f, CY - r * n / f]; };
  const still = () => page(AXES[other]);

  // ---- The drawing ----

  const svg = stage.svg(W, H, 'The night sky with its stars and a small bird in the middle, and a ring to put on a point of the sky');
  const LIGHT = 'fill:#f4efdc;stroke:none';
  const clip = svg.add('clipPath', { id: 'birds-sky' });
  clip.append(svg.add('circle', { cx: CX, cy: CY, r: R }));
  svg.add('circle', { cx: CX, cy: CY, r: R, style: 'fill:#16203c;stroke:#5b6a94;stroke-width:2' });
  const sky = svg.group({ 'clip-path': 'url(#birds-sky)' });
  const trails = sky.add('path', { style: 'stroke:#9fb4e8;stroke-opacity:.6;stroke-width:1.6' }), figures = sky.add('path', { style: 'stroke:#7f8fbd;stroke-opacity:.6;stroke-width:1' });
  const dots = STARS.map(([, , r]) => sky.add('circle', { r, style: LIGHT }));
  const word = (x, y, t) => svg.add('text', { x, y, class: 'middle', style: 'fill:#cfd8f2;stroke:#16203c' }, t);
  word(CX, 22, 'N'); word(CX, H - 13, 'S'); word(CX - R + 12, CY + 5, 'E'); word(CX + R - 13, CY + 5, 'W');
  const way = svg.group();
  way.add('path', { d: 'M0 -18V-62', style: 'stroke:#ffb257;stroke-width:4' });
  way.add('path', { d: 'M0 -76L-8 -60H8Z', style: 'fill:#ffb257;stroke:#ffb257' });
  const bird = svg.group();
  bird.add('path', { d: 'M0 -19L3 -14Q6 -11 5 -6Q15 -15 32 2Q26 3 22 1Q20 5 15 4Q11 8 6 6Q6 11 4 14L9 25L0 21L-9 25L-4 14Q-6 11 -6 6Q-11 8 -15 4Q-20 5 -22 1Q-26 3 -32 2Q-15 -15 -5 -6Q-6 -11 -3 -14Z', style: 'fill:#4f7fe0;stroke:#dfe8ff;stroke-width:1.5' });
  const ask = svg.add('text', { x: CX + 34, y: CY + 6, class: 'strong', style: 'fill:#ffb257;stroke:#16203c' }, '?');
  const halo = svg.add('circle', { r: 15, style: 'stroke:#ffb257;stroke-width:3' }), cross = svg.add('path', { style: 'stroke:#ffb257;stroke-width:1.5' });

  function draw() {
    let d = '', f = '';
    const now = begin.map((v) => later(v, hours));
    begin.forEach((v) => {
      let on = false;
      const n = Math.max(1, Math.ceil(hours * 2));
      for (let k = 0; k <= n && hours; k++) { const q = later(v, hours * k / n); if (q[2] < 0) { on = false; continue; } const p = page(q); d += `${on ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`; on = true; }
    });
    svg.set(trails, { d });
    now.forEach((v, i) => { const p = page(v); svg.show(dots[i], v[2] > 0); svg.set(dots[i], { cx: p[0], cy: p[1] }); });
    for (const list of FIGURES) for (let k = 1; k < list.length; k++) { const [a, b] = [now[list[k - 1]], now[list[k]]]; if (a[2] > 0 && b[2] > 0) { const [p, q] = [page(a), page(b)]; f += `M${p[0].toFixed(1)} ${p[1].toFixed(1)}L${q[0].toFixed(1)} ${q[1].toFixed(1)}`; } }
    svg.set(figures, { d: f });
    const s = still(), knows = hours >= LEARN, a = Math.atan2(CX - s[0], s[1] - CY) / TAU * 360;
    svg.set(bird.root, { transform: `translate(${CX} ${CY}) rotate(${(knows ? a : 70).toFixed(1)})` });
    svg.set(way.root, { transform: `translate(${CX} ${CY}) rotate(${a.toFixed(1)})` });
    svg.show(way, knows);
    svg.show(ask, !knows);
    svg.set(halo, { cx: ring[0], cy: ring[1] });
    svg.set(cross, { d: `M${ring[0] - 21} ${ring[1]}h10M${ring[0] + 11} ${ring[1]}h10M${ring[0]} ${ring[1] - 21}v10M${ring[0]} ${ring[1] + 11}v10` });
  }
  stage.drawn(draw);
  const on = () => Math.hypot(ring[0] - still()[0], ring[1] - still()[1]) < 9;
  stage.numbers(() => `${hours ? `**${say(hours, 1)} h** have passed` : 'The night begins'} | ${hours < LEARN ? 'the bird knows no direction yet' : on() ? 'the ring is on the still point' : 'the bird flies away from the still point'}`);
  const put = (x, y) => { const d = Math.hypot(x - CX, y - CY), k = d > R - 16 ? (R - 16) / d : 1; ring = [Math.round(CX + (x - CX) * k), Math.round(CY + (y - CY) * k)]; };
  stage.handle({ at: () => ring, to: put, axes: [
    { label: 'Ring, from left to right', min: CX - R + 16, max: CX + R - 16, step: 2, get: () => ring[0], set: (v) => put(v, ring[1]), say: (v) => `${Math.round((v - CX + R) / (2 * R) * 100)}%` },
    { label: 'Ring, from top to bottom', min: CY - R + 16, max: CY + R - 16, step: 2, get: () => ring[1], set: (v) => put(ring[0], v), say: (v) => `${Math.round((v - CY + R) / (2 * R) * 100)}%` }] });
  stage.slider({ label: 'Hours of the night', color: 'b', min: 0, max: 9, step: 0.5, get: () => hours, set: (v) => { hours = v; }, say: (v) => `${say(v, 1)} h` });
  stage.choice({ label: 'The sky', options: ['The real sky', 'Turned about another point'], get: () => other, set: (i) => { other = i; } });
  const go = (o) => () => { other = o; hours = Math.max(hours, 7); ring = still().map(Math.round); stage.update(); };
  return {
    checks: { night: () => !stage.held && !other && hours >= 6, pole: () => !stage.held && !other && hours >= LEARN && on(), other: () => !stage.held && other === 1 && hours >= LEARN && on() },
    solve: { night: () => { other = 0; hours = 7; stage.update(); }, pole: go(0), other: go(1) },
  };
});
