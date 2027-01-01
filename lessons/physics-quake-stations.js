// Where was the earthquake? Three stations wrote down two waves each. The finger pulls a circle around each station, and a bar under
// its record grows with it: it has to be as long as the time between the two waves. All three circles meet in one place.
visual('physics-quake-stations', (stage) => {
  const W = 360, H = 320, MAP = 218, PER = 8; // one unit is 1 km. PER: km for each second between the waves
  const P = 6, S = 24 / 7; // km/s: 1 / (1/S - 1/P) is 8
  const QUAKE = [190, 120], OTHER = [201, 20]; // OTHER: where the circles of A and B cross as well
  // way: in which direction the point to pull is. All distances to the quake are whole numbers of seconds.
  const ALL = [
    { name: 'A', color: 'a', x: 70, y: 56, way: [1, 0], most: 184, r: 64 },
    { name: 'B', color: 'b', x: 286, y: 80, way: [0, 1], most: 120, r: 48 },
    { name: 'C', color: 'd', x: 142, y: 184, way: [-1, 0], most: 120, r: 32 },
  ];
  for (const s of ALL) { s.far = Math.round(Math.hypot(s.x - QUAKE[0], s.y - QUAKE[1])); s.gap = s.far / PER; }
  const fits = (s) => Math.abs(s.r - s.far) <= 2;

  const svg = stage.svg(W, H, 'A map with three stations and a circle around each. Below is what each station wrote down');
  const clip = svg.add('clipPath', { id: 'quake-stations-map' });
  clip.append(svg.add('rect', { x: 0, y: 2, width: W, height: MAP - 2, rx: 10 }));
  const map = svg.group({ 'clip-path': 'url(#quake-stations-map)' });
  map.add('rect', { x: 0, y: 2, width: W, height: MAP - 2, class: 'a area plain', style: 'fill-opacity:.12' });
  map.add('path', { d: 'M-2 -2H334C318 26 350 48 338 78S300 126 318 150S286 190 262 230H-2Z', class: 'f area', style: 'fill-opacity:.2' });
  svg.add('path', { d: 'M304 20v-6m0 3h50m0 -3v6', style: 'stroke:var(--text)' });
  svg.add('text', { x: 329, y: 35, class: 'middle' }, '50 km');
  const rings = ALL.map((s) => map.add('circle', { cx: s.x, cy: s.y, class: `${s.color} bold` }));
  const spokes = ALL.map((s) => map.add('path', { class: `${s.color} dashed` }));
  const two = [QUAKE, OTHER].map(([cx, cy]) => svg.add('circle', { cx, cy, r: 9, style: 'stroke:var(--text);stroke-width:2' }));
  const ray = (i) => { const a = i / 16 * TAU, r = i % 2 ? 6 : 15; return `${(QUAKE[0] + r * Math.cos(a)).toFixed(1)} ${(QUAKE[1] + r * Math.sin(a)).toFixed(1)}`; };
  const star = svg.add('path', { class: 'c solid', d: `M${Array.from({ length: 16 }, (_, i) => ray(i)).join('L')}Z` });
  for (const s of ALL) {
    svg.add('path', { d: `M${s.x} ${s.y - 8}l8 14h-16Z`, class: `${s.color} solid` });
    svg.add('text', { x: s.x - 12 * s.way[0] + (s.way[0] ? 0 : 12), y: s.y - 4, class: `${s.color} strong${s.way[0] > 0 ? ' end' : ''}` }, s.name);
  }
  const grips = ALL.map((s) => [svg.add('circle', { r: 14, class: `${s.color} halo` }), svg.add('circle', { r: 8, class: `${s.color} grip` })]);

  // What each station wrote down: quiet, then the P wave, then the slower and stronger S wave.
  const LEFT = 24, SEC = 6, base = (i) => 238 + i * 30, at = (t) => LEFT + t * SEC;
  const swing = (t, start, size) => (t < start ? 0 : size * Math.exp(-(t - start) / 3.5) * Math.sin((t - start) * 7));
  const bars = ALL.map((s, i) => {
    const y = base(i), p = s.far / P, q = s.far / S;
    let d = '';
    for (let t = 0; t <= 49; t += 0.2) d += `${t ? 'L' : 'M'}${at(t).toFixed(1)} ${(y - swing(t, p, 5) - swing(t, q, 10)).toFixed(1)}`;
    const bar = svg.add('path', { class: s.color, style: 'stroke-width:6;stroke-opacity:.55;stroke-linecap:butt' });
    svg.add('path', { d, style: 'stroke:var(--text);stroke-width:1.2' });
    svg.add('path', { d: `M${at(q)} ${y - 11}v24`, style: 'stroke:var(--text)' });
    svg.add('text', { x: 4, y: y + 5, class: `${s.color} strong` }, s.name);
    svg.add('text', { x: at(p) - 3, y: y - 4, class: 'end' }, 'P');
    svg.add('text', { x: at(q) - 3, y: y - 4, class: 'end' }, 'S');
    svg.add('text', { x: W - 2, y: y + 5, class: 'end' }, `${s.gap} s`);
    return bar;
  });

  const hold = (s) => [s.x + s.way[0] * s.r, s.y + s.way[1] * s.r];
  function draw() {
    ALL.forEach((s, i) => {
      const [x, y] = hold(s), p = at(s.far / P);
      svg.set(rings[i], { r: s.r });
      svg.set(spokes[i], { d: `M${s.x} ${s.y}L${x} ${y}` });
      for (const e of grips[i]) svg.set(e, { cx: x, cy: y });
      svg.set(bars[i], { d: `M${p} ${base(i) + 11}H${Math.min(W - 40, p + s.r / PER * SEC)}` });
    });
    const [a, b, c] = ALL.map(fits);
    for (const e of two) svg.show(e, a && b && !c);
    svg.show(star, a && b && c);
  }
  stage.drawn(draw);
  stage.numbers(() => ALL.map((s) => `[${s.color}:${s.name}] ${s.r} km`).join(' | '));
  for (const s of ALL) {
    const set = (v) => { s.r = limit(snap(v, 4), 16, s.most); };
    stage.handle({
      at: () => hold(s), to: (x, y) => set((x - s.x) * s.way[0] + (y - s.y) * s.way[1]), way: s.way[0] ? 'sideways' : 'upright',
      axes: [{ label: `Radius of the circle around station ${s.name}, in km`, min: 16, max: s.most, step: 4, get: () => s.r, set, say: (v) => `${v} km, which fits ${say(v / PER, 1)} seconds` }],
    });
  }
  const solve = (n) => () => { for (const s of ALL.slice(0, n)) s.r = s.far; stage.update(); };
  return {
    checks: { one: () => fits(ALL[0]), two: () => ALL.slice(0, 2).every(fits), three: () => ALL.every(fits) },
    solve: { one: solve(1), two: solve(2), three: solve(3) },
  };
});
