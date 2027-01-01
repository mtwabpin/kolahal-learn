// Where do I stand: the bearings to two things that are on the map are drawn back as lines, and they cross where one stands. A bearing is never exact, so each line is a
// narrow fan, and where the two fans overlap is a patch. It is small when the two things lie in quite different directions.
visual('earth-map-towers', (stage) => {
  const W = 360, H = 306, M = 10, YOU = [200, 232], OFF = 3, rad = (d) => d * TAU / 360; // M: meters for each unit. OFF: how many degrees a bearing may be wrong
  const three = (d) => `${String((Math.round(d) % 360 + 360) % 360).padStart(3, '0')}°`, apart = (a, b) => ((a - b) % 360 + 540) % 360 - 180;
  const step = ([x, y], d, l) => [x + l * Math.sin(rad(d)), y - l * Math.cos(rad(d))];
  // right: the bearing that the compass showed. from and to: how far the line can be turned. hold: how far from the thing the point to pull is.
  const ALL = [
    { name: 'tower', color: 'a', right: 320, far: 205, from: -80, to: -10, hold: 112, now: 284 },
    { name: 'mast', color: 'b', right: 50, far: 172, from: 25, to: 105, hold: 104, now: 88 },
    { name: 'mill', color: 'c', right: 335, far: 104, from: -60, to: 20, hold: 62, now: 368 },
  ].map((t) => ({ ...t, p: step(YOU, t.right, t.far), now: apart(t.now, 0) }));
  let pair = 1; // what goes with the tower: 1 the mast, 2 the mill
  const fits = (t) => Math.abs(apart(t.now, t.right)) <= 1, both = () => fits(ALL[0]) && fits(ALL[pair]);
  /** Where the lines through two places cross, with their bearings. */
  const cross = (p, a, q, b) => {
    const [ux, uy] = step([0, 0], a, 1), [vx, vy] = step([0, 0], b, 1), k = ux * vy - uy * vx, t = ((q[0] - p[0]) * vy - (q[1] - p[1]) * vx) / k;
    return [p[0] + ux * t, p[1] + uy * t];
  };
  const patch = () => { const s = ALL[0], t = ALL[pair]; return [[-1, -1], [-1, 1], [1, 1], [1, -1]].map(([i, k]) => cross(s.p, s.now + i * OFF, t.p, t.now + k * OFF)); };
  const length = () => { const [a, b, c, d] = patch(), l = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]); return Math.round(Math.max(l(a, c), l(b, d)) * M / 50) * 50; };

  const svg = stage.svg(W, H, 'A map with a tower, a mast and a mill, and a line from two of them');
  const clip = svg.add('clipPath', { id: 'map-towers' });
  clip.append(svg.add('rect', { x: 0, y: 0, width: W, height: H, rx: 10 }));
  const map = svg.group({ 'clip-path': 'url(#map-towers)' });
  map.add('rect', { x: 0, y: 0, width: W, height: H, class: 'd area plain', style: 'fill-opacity:.16' });
  map.add('path', { d: 'M-5 190C40 176 52 214 96 206S128 262 176 270S262 300 300 312H-5Z', class: 'd area plain', style: 'fill-opacity:.22' });
  map.add('path', { d: 'M196 -5C214 24 184 44 206 76S268 92 272 128S330 190 366 196', class: 'a', style: 'stroke-width:5;stroke-opacity:.35' });
  map.add('path', { d: 'M-5 40C60 24 120 30 170 52S280 54 366 40', class: 'f', style: 'stroke-dasharray:6 4' });
  map.add('path', { d: 'M28 50V16m-6 9l6 -9l6 9', class: 'f bold' });
  map.add('text', { x: 28, y: 66, class: 'middle' }, 'north');
  svg.add('path', { d: 'M14 290v-5m0 2.5h50m0 -2.5v5', style: 'stroke:var(--text)' });
  svg.add('text', { x: 39, y: 281, class: 'middle' }, '500 m');
  for (const t of ALL) Object.assign(t, { fan: map.add('path', { class: `${t.color} area plain`, style: 'fill-opacity:.22' }), line: map.add('path', { class: `${t.color} bold` }) });
  const spot = map.add('path', { class: 'e area', style: 'fill-opacity:.75;stroke-width:2' });
  const man = svg.group();
  man.add('circle', { cy: -25, r: 4.5, style: 'fill:var(--text);stroke:none' });
  man.add('path', { d: 'M0 -19V-6', style: 'stroke:var(--text);stroke-width:4.5' });
  man.add('circle', { r: 4, style: 'fill:var(--text);stroke:var(--card)' });
  const SHAPES = { tower: 'M-6 10L-4 -6H-7V-12H7V-6H4L6 10Z', mast: 'M-6 10L0 -14L6 10ZM-8 -10a10 10 0 0 1 0 -9M8 -10a10 10 0 0 0 0 -9', mill: 'M-6 10L-3.5 -4H3.5L6 10ZM0 -4L10 -12M0 -4L-10 4M0 -4L8 6M0 -4L-8 -14' };
  for (const t of ALL) {
    const [x, y] = t.p, [dx, dy, side] = { tower: [0, -17, 'middle'], mast: [0, 26, 'middle'], mill: [14, 5, ''] }[t.name];
    svg.add('path', { d: SHAPES[t.name], transform: `translate(${round(x)} ${round(y)})`, class: `${t.color} solid`, style: 'stroke-width:2' });
    svg.add('text', { x: x + dx, y: y + dy, class: `${t.color} strong ${side}` }, t.name);
    t.halo = svg.add('circle', { r: 14, class: `${t.color} halo` });
    t.grip = svg.add('circle', { r: 8, class: `${t.color} grip` });
    t.says = svg.add('text', { class: `${t.color} strong` });
  }

  const on = (t) => t === ALL[0] || t === ALL[pair], back = (t, l) => step(t.p, t.now + 180, l);
  function draw() {
    for (const t of ALL) {
      for (const e of [t.fan, t.line, t.halo, t.grip, t.says]) svg.show(e, on(t));
      const [x, y] = back(t, t.hold), FAR = 420, a = step(t.p, t.now + 180 - OFF, FAR), b = step(t.p, t.now + 180 + OFF, FAR);
      svg.set(t.fan, { d: `M${t.p.join(' ')}L${a.join(' ')}L${b.join(' ')}Z` });
      svg.set(t.line, { d: `M${t.p.join(' ')}L${back(t, FAR).join(' ')}` });
      for (const e of [t.halo, t.grip]) svg.set(e, { cx: x, cy: y });
      const left = t.color !== 'b';
      svg.set(t.says, { x: x + (left ? -19 : 19), y: y + 5, class: `${t.color} strong${left ? ' end' : ''}` }, three(t.now));
    }
    svg.show(spot, both());
    svg.show(man, both());
    if (both()) {
      svg.set(spot, { d: `M${patch().map((p) => p.map((n) => round(n, 1)).join(' ')).join('L')}Z` });
      const [x, y] = cross(ALL[0].p, ALL[0].now, ALL[pair].p, ALL[pair].now);
      svg.set(man.root, { transform: `translate(${round(x)} ${round(y)})` });
    }
  }
  stage.drawn(draw);
  stage.numbers(() => `From you: [a:tower] ${three(ALL[0].now)} | [${ALL[pair].color}:${ALL[pair].name}] ${three(ALL[pair].now)}${both() ? ` | [e:Patch] ≈ ${length()} m long` : ''}`);
  for (const t of ALL) {
    const set = (v) => { const d = limit(Math.round(v), t.from, t.to); t.now = Math.abs(apart(d, t.right)) < 3 ? apart(t.right, 0) : d; };
    t.pull = stage.handle({
      at: () => back(t, t.hold), to: (x, y) => set(apart(Math.atan2(t.p[0] - x, y - t.p[1]) * 360 / TAU, 0)),
      axes: [{ label: `The line of the ${t.name}: its bearing from you`, min: t.from, max: t.to, step: 1, get: () => t.now, set: (v) => { t.now = v; }, say: three }],
    });
  }
  const choose = (i) => { pair = i; ALL[1].pull.show(i === 1); ALL[2].pull.show(i === 2); };
  choose(1);
  stage.choice({ label: 'Which two', options: ['Tower and mast', 'Tower and mill'], get: () => pair - 1, set: (i) => choose(i + 1) });
  const go = (a, b, c, i) => () => { [a, b, c].forEach((right, k) => { if (right) ALL[k].now = apart(ALL[k].right, 0); }); choose(i); stage.update(); };
  return {
    checks: { one: () => fits(ALL[0]), two: () => pair === 1 && both(), mill: () => pair === 2 && both() },
    // A film may leave out the task before: the small patch is shown first, to compare.
    film: { mill: async (film) => { if (!both()) { await film.set(1, ALL[1].right); await film.wait(0.8); } await film.press('Tower and mill'); await film.set(2, apart(ALL[2].right, 0)); await film.wait(0.3); } },
    solve: { one: go(1, 0, 0, 1), two: go(1, 1, 0, 1), mill: go(1, 1, 1, 2) },
  };
});
