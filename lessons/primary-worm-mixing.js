// An earthworm under a finger: it eats its way through dark and light soil and mixes them, pulls a leaf down, and leaves a tunnel for air and rain.
visual('primary-worm-mixing', (stage) => {
  const W = 360, H = 326, SKY = 74, C = 12, COLS = 30, ROWS = 20, DARK = 6, LEAF = 7;
  const mix = (name, part, on = 'var(--card)') => `color-mix(in srgb, var(--${name}) ${part}%, ${on})`;
  const HUMUS = mix('warn', 8, '#47301f'), PALE = mix('warn', 20, '#bd935f'), AIR = mix('text', 12, '#191320');
  // How dark each square of soil is: 1 for the dark layer on top, 0 for the pale soil below.
  const soil = Array.from({ length: COLS * ROWS }, (_, i) => (i < DARK * COLS ? 1 : 0));
  let near = new Set(), gut = 1, rain = false, head = [60, SKY + 4], carried = -1;
  const trail = [[60, SKY - 2], [60, SKY + 4]];
  // At the start the worm lies in the grass, with its head at the ground.
  const TAIL = [[8, SKY - 7], [22, SKY - 10], [36, SKY - 7], [50, SKY - 9]];
  const leaves = [[150, SKY - 5], [226, SKY - 5], [304, SKY - 5]].map(([x, y]) => ({ x, y, down: false }));
  const cell = (x, y) => { const c = Math.floor(x / C), r = Math.floor((y - SKY) / C); return r < 0 || r >= ROWS || c < 0 || c >= COLS ? -1 : r * COLS + c; };
  const deep = () => Math.max(...trail.map((p) => p[1] - SKY));
  /** 12 units are 2 cm of soil. */
  const cm = (units) => Math.round(units / C * 2);
  /** The squares under the dark layer that have some dark soil in them now. */
  const mixed = () => soil.filter((v, i) => i >= DARK * COLS && v > 0.15).length;

  function crawl(x, y) {
    const to = [limit(x, 8, W - 8), limit(y, SKY - 2, SKY + ROWS * C - 8)], from = head, n = Math.ceil(Math.hypot(to[0] - from[0], to[1] - from[1]) / 5), far = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1, across = [-(to[1] - from[1]) / far, (to[0] - from[0]) / far];
    for (let k = 1; k <= n; k++) {
      const p = [from[0] + (to[0] - from[0]) * k / n, from[1] + (to[1] - from[1]) * k / n], [ax, ay] = across, beside = new Set([-9, 0, 9].map((s) => cell(p[0] + ax * s, p[1] + ay * s)).filter((i) => i >= 0));
      // It takes in the soil of a few squares and leaves as much of what it has in it: nothing is lost.
      for (const i of beside) if (!near.has(i)) gut = soil[i] = (gut * 11 + soil[i]) / 12;
      near = beside;
      if (carried < 0) { const i = leaves.findIndex((l) => !l.down && Math.hypot(l.x - p[0], l.y - p[1]) < 14); if (i >= 0) carried = i; }
      head = p;
      const last = trail.at(-1);
      if (Math.hypot(p[0] - last[0], p[1] - last[1]) >= 4) trail.push(p);
      if (carried >= 0) {
        const l = leaves[carried];
        [l.x, l.y] = p;
        if (p[1] - SKY > LEAF * C) { l.down = true; carried = -1; }
      }
    }
    if (trail.length > 900) trail.splice(0, trail.length - 900);
  }

  const svg = stage.svg(W, H, 'A cut through the ground: grass and dead leaves on top, dark soil under it and pale soil below, with an earthworm in it');
  svg.add('rect', { x: 0, y: 0, width: W, height: SKY + 12, rx: 10, style: `fill:${mix('info', 24)};stroke:none` });
  const squares = soil.map((_, i) => svg.add('rect', { x: (i % COLS) * C, y: SKY + Math.floor(i / COLS) * C, width: C + 0.6, height: C + 0.6, style: 'stroke:none' }));
  const wet = svg.add('rect', { x: 0, y: SKY, width: W, height: 2 * C, style: `fill:${mix('info', 70, '#3b7ea8')};stroke:none;fill-opacity:.55` });
  const roots = svg.group();
  for (let x = 12; x < W - 8; x += 15) svg.add('path', { d: `M${x} ${SKY + 1}q-2 -9 -6 -13M${x} ${SKY + 1}q0 -10 1 -16M${x} ${SKY + 1}q3 -8 7 -11`, style: `stroke:${mix('good', 70)};stroke-width:2.4` });
  const damp = svg.add('path', { style: `stroke:${mix('info', 70, '#3b7ea8')};stroke-width:22;stroke-opacity:.45` });
  const tunnel = svg.add('path', { style: `stroke:${AIR};stroke-width:9` }), water = svg.add('path', { style: `stroke:${mix('info', 75, '#58a6d6')};stroke-width:5` });
  const drops = svg.group(), litter = svg.group(), worm = svg.group();
  for (let k = 0; k < 26; k++) drops.add('path', { d: `M${10 + (k * 53) % 342} ${6 + (k * 29) % 44}l-3 9`, style: `stroke:${mix('info', 85)};stroke-width:2.4` });
  const d = (list) => list.map((p, k) => `${k ? 'L' : 'M'}${round(p[0], 1)} ${round(p[1], 1)}`).join('');
  const shades = soil.map(() => -1);

  function draw() {
    soil.forEach((v, i) => { const s = Math.round(v * 20) * 5; if (s !== shades[i]) { shades[i] = s; squares[i].style.fill = `color-mix(in srgb, ${HUMUS} ${s}%, ${PALE})`; } });
    const line = d(trail);
    svg.set(tunnel, { d: line });
    svg.set(water, { d: line }); svg.set(damp, { d: line });
    for (const e of [water, damp, wet, drops]) svg.show(e, rain);
    // The body is the last part of the way it went.
    const body = [head];
    let long = 0;
    const way = trail.length < 20 ? [...TAIL, ...trail] : trail, belt = [];
    for (let k = way.length - 1; k >= 0 && long < 54; k--) { long += Math.hypot(way[k][0] - body.at(-1)[0], way[k][1] - body.at(-1)[1]); body.push(way[k]); }
    // The thicker ring that a grown earthworm has behind its head.
    for (let k = 1, gone = 0; k < body.length; k++) { const [a, b] = [body[k - 1], body[k]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); for (const v of [20, 28]) if (v >= gone && v < gone + l) belt.push([a[0] + (b[0] - a[0]) * (v - gone) / l, a[1] + (b[1] - a[1]) * (v - gone) / l]); gone += l; }
    litter.clear(); worm.clear();
    for (const l of leaves) litter.add('path', { d: 'M-13 3Q-4 -9 13 -3Q5 8 -13 3ZM-13 3L8 -1', transform: `translate(${round(l.x, 1)} ${round(l.y, 1)})`, style: `fill:${mix('warn', 60, '#b5651d')};stroke:${mix('warn', 30, '#5d3413')};stroke-width:1.2` });
    worm.add('path', { d: d(body), style: `stroke:${mix('bad', 35, '#8c4a48')};stroke-width:12` });
    worm.add('path', { d: d(body), style: `stroke:${mix('bad', 45, '#eba79c')};stroke-width:9` });
    if (belt.length === 2) worm.add('path', { d: d(belt), style: `stroke:${mix('bad', 40, '#c9776c')};stroke-width:11;stroke-linecap:butt` });
    worm.add('circle', { cx: head[0], cy: head[1], r: 14, class: 'b halo', style: 'stroke-opacity:.9' });
    worm.add('circle', { cx: head[0], cy: head[1], r: 8, class: 'b grip' });
  }
  stage.drawn(draw);
  stage.numbers(() => (rain ? `The rain gets **${cm(Math.max(2 * C, deep()))} cm** deep` : `Deepest place: **${cm(deep())} cm** | Mixed squares: **${mixed()}**`));
  stage.handle({
    at: () => head, to: crawl,
    axes: [{ label: 'Worm, left and right', min: 8, max: W - 8, step: 6, get: () => head[0], set: (v) => crawl(v, head[1]) }, { label: 'Worm, up and down', min: SKY - 2, max: SKY + ROWS * C - 8, step: 4, get: () => head[1], set: (v) => crawl(head[0], v) }],
  });
  stage.buttons([[() => (rain ? 'Stop the rain' : 'Let it rain'), () => { rain = !rain; }]]);
  const UNDER = SKY + 12 * C, LAST = SKY + 17 * C;
  const go = (...list) => { for (const p of list) crawl(...p); };
  const WAYS = { carry: [[78, UNDER], [126, UNDER + 16]], leaf: [[150, SKY - 2], [176, SKY + 9 * C]], water: [[204, LAST], [110, LAST + 8]] };
  const checks = { carry: () => mixed() >= 5, leaf: () => leaves.some((l) => l.down), water: () => rain && deep() >= 15 * C };
  const film = Object.fromEntries(Object.entries(WAYS).map(([k, list]) => [k, async (f) => { for (const p of list) await f.set(0, ...p); if (k === 'water' && !rain) await f.press('Let it rain'); }]));
  const solve = Object.fromEntries(Object.entries(WAYS).map(([k, list]) => [k, () => { go(...list); if (k === 'water') rain = true; stage.update(); }]));
  return { checks, solve, film };
});
