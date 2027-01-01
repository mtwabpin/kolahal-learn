// A plate that is pulled over a hot spot. The spot stays, the plate moves, and each volcano is carried away from the place where it grew. What is left is a
// chain of islands: the way of the plate, written down with its years.
visual('earth-hot-spot', (stage) => {
  const W = 360, H = 276, KM = 4, SPEED = 100, SPOT = [248, 196], HOME = [318, 150], EVERY = 24; // a unit is 4 km; the plate moves 100 km in a million years
  let at = [0, 0], track = [[0, 0]]; // where the plate is, and all the places it was at, in units

  // ---- The numbers ----
  const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const long = () => track.reduce((s, p, i) => s + (i ? far(p, track[i - 1]) : 0), 0);
  const age = (units) => units * KM / SPEED; // in million years
  /** The place on the track [back] units before its end. */
  function before(back) {
    for (let i = track.length - 1; i > 0; i--) { const l = far(track[i], track[i - 1]); if (back <= l) return [0, 1].map((k) => track[i][k] + (track[i - 1][k] - track[i][k]) * back / (l || 1)); back -= l; }
    return track[0];
  }
  /** The volcanoes, the oldest first: { x, y, age, size }. One begins each EVERY units of the way. */
  function volcanoes() {
    const all = long(), out = [];
    for (let s = 0; s <= all + 1e-6; s += EVERY) { const [x, y] = before(all - s), old = age(all - s); out.push({ x: SPOT[0] - x + at[0], y: SPOT[1] - y + at[1], age: old, size: limit((all - s) / EVERY, 0.35, 1) }); }
    return out;
  }
  const LIFE = 6; // after so many million years the sea is over it
  /** Whether the way has two straight parts of 50 units, 200 km, or more, and how far one turns from the other, in degrees. */
  function corner() {
    const all = long(), to = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);
    let best = 0;
    for (let s = 50; s <= all - 50; s += 5) {
      const [a, b, c] = [before(s + 50), before(s), before(s - 50)];
      if (far(a, b) < 46 || far(b, c) < 46) continue;
      const d = Math.abs(to(b, c) - to(a, b));
      best = Math.max(best, Math.min(d, TAU - d) * 360 / TAU);
    }
    return best;
  }

  // ---- The drawing ----
  const svg = stage.svg(W, H, 'The sea from above, with a plate that can be pulled over a hot spot, and the islands that grow there');
  const clip = svg.add('clipPath', { id: 'earth-spot-clip' });
  clip.append(svg.add('rect', { width: W, height: H, rx: 8 }));
  const map = svg.group({ 'clip-path': 'url(#earth-spot-clip)' });
  map.add('rect', { width: W, height: H, class: 'a area plain', style: 'fill-opacity:.24' });
  const grid = map.add('path', { class: 'a', style: 'stroke-width:1;stroke-opacity:.3' }), trail = map.add('path', { class: 'a', style: 'stroke-width:26;stroke-opacity:.16' });
  map.add('circle', { cx: SPOT[0], cy: SPOT[1], r: 24, class: 'c area dashed', style: 'fill-opacity:.35' });
  const islands = map.group();
  svg.add('text', { x: SPOT[0], y: SPOT[1] + 42, class: 'c middle strong' }, 'hot spot');
  svg.add('path', { d: `M12 ${H - 12}v-6m0 3h50m0 -3v6`, style: 'stroke:var(--text)' });
  svg.add('text', { x: 70, y: H - 11 }, '200 km');
  const oldest = svg.add('text', { class: 'middle', style: 'fill:var(--text)' }), halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' }), ways = svg.add('path', { class: 'e bold' });
  const name = svg.add('text', { class: 'e middle' }, 'plate');
  /** The first of some places for a text that is [wide] units wide where nothing else is, or null. A box is [left, top, right, bottom]. */
  const box = ([x, y], wide) => [x - wide / 2, y - 12, x + wide / 2, y + 4];
  const free = (places, wide, taken) => places.map(([x, y]) => [limit(x, wide / 2 + 4, W - wide / 2 - 4), y]).find((p) => { const a = box(p, wide); return a[1] > 1 && a[3] < H - 1 && taken.every((b) => a[2] < b[0] || a[0] > b[2] || a[3] < b[1] || a[1] > b[3]); }) ?? null;
  const put = (text, place, words) => { svg.show(text, !!place); if (place) svg.set(text, { x: place[0], y: place[1] }, words); };
  const SCALE = [8, H - 24, 116, H], UNDER = box([SPOT[0], SPOT[1] + 42], 66);
  const hold = () => [HOME[0] + at[0], HOME[1] + at[1]];
  /** An island with a ragged shore, always the same for the same number. */
  const shore = (x, y, r, n) => `${Array.from({ length: 11 }, (_, i) => { const a = i * TAU / 11, k = r * (0.84 + 0.3 * Math.abs(Math.sin(n * 7.3 + i * 2.1))); return `${i ? 'L' : 'M'}${round(x + k * Math.cos(a), 1)} ${round(y + k * Math.sin(a), 1)}`; }).join('')}Z`;

  function draw() {
    let d = '';
    for (let x = ((at[0] % 45) + 45) % 45; x < W; x += 45) d += `M${round(x, 1)} 0V${H}`;
    for (let y = ((at[1] % 45) + 45) % 45; y < H; y += 45) d += `M0 ${round(y, 1)}H${W}`;
    svg.set(grid, { d });
    svg.set(trail, { d: track.map(([x, y], i) => `${i ? 'L' : 'M'}${round(SPOT[0] - x + at[0], 1)} ${round(SPOT[1] - y + at[1], 1)}`).join('') });
    islands.clear();
    const all = volcanoes();
    all.forEach((v, n) => {
      const under = v.age > LIFE, r = 11.5 * v.size * (under ? 0.8 : 1 - 0.5 * Math.max(0, v.age - 1) / LIFE);
      islands.add('path', { d: shore(v.x, v.y, r, n + 1), class: under ? 'a dashed' : 'd', style: under ? 'stroke-width:1.5' : `fill:color-mix(in srgb, var(--good) ${Math.round(75 - v.age * 7)}%, var(--card))` });
      if (v.age < age(EVERY)) islands.add('path', { d: `M${v.x - 4.5} ${v.y + 3.5}l4.5 -8l4.5 8Z`, class: 'c solid plain' });
    });
    const o = all[0], [x, y] = hold(), finger = [x - 26, y - 26, x + 16, y + 16];
    const words = free([[x, y + 30], [x, y - 28], [x + 38, y + 5]], 36, [SCALE, UNDER, finger]);
    put(name, words);
    // The age of the oldest: first on the side away from the next one in the chain.
    const up = (all[1]?.y ?? 0) < o.y - 3 ? -1 : 1, out = (all[1]?.x ?? 0) < o.x ? 1 : -1, side = (k) => [o.x, o.y + 5 - 23 * k];
    put(oldest, o.age < 1.5 ? null : free([side(up), [o.x + 74 * out, o.y + 5], side(-up), [o.x - 74 * out, o.y + 5]], 116, [SCALE, UNDER, finger, [o.x - 7, o.y - 7, o.x + 7, o.y + 7], ...(words ? [box(words, 36)] : [])]), `${say(o.age, 1)} million years`);
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
    svg.set(ways, { d: `M${x - 19} ${y - 5}l-5 5l5 5M${x - 5} ${y - 19}l5 -5l5 5` });
  }
  stage.drawn(draw);
  stage.numbers(() => { const all = volcanoes(), sunk = all.filter((v) => v.age > LIFE).length; return `**${say(age(long()), 1)} million years** | islands: ${all.length - sunk}${sunk ? ` | under the sea: ${sunk}` : ''}`; });
  /** Moves the plate. A finger trembles, so less than 3 units count for nothing. */
  function go(x, y) {
    const next = [limit(x, -296, 20), limit(y, -126, 90)];
    if (far(next, at) < 3) return;
    at = next;
    track.push(next);
  }
  stage.handle({
    at: hold, to: (x, y) => go(x - HOME[0], y - HOME[1]),
    axes: [
      { label: 'How far the plate has moved to the left', min: -20, max: 296, step: 5, get: () => -at[0], set: (v) => go(-v, at[1]), say: (v) => `${Math.round(v * KM)} km` },
      { label: 'How far the plate has moved up', min: -90, max: 126, step: 5, get: () => -at[1], set: (v) => go(at[0], -v), say: (v) => `${Math.round(v * KM)} km` },
    ],
  });
  const clear = () => { at = [0, 0]; track = [[0, 0]]; };
  stage.buttons([['Start again', clear]]);
  const way = (...points) => () => { clear(); for (const [x, y] of points) { const [a, b] = at, n = Math.ceil(far([x, y], at) / 4); for (let i = 1; i <= n; i++) go(a + (x - a) * i / n, b + (y - b) * i / n); } stage.update(); };
  return {
    checks: { chain: () => age(long()) >= 3 && volcanoes().length >= 4 && far(track[0], at) > 60, sunk: () => volcanoes()[0].age > LIFE && far(track[0], at) > 120, bend: () => corner() >= 40 },
    solve: { chain: way([-85, -45]), sunk: way([-170, -90]), bend: way([-15, -120], [-190, -124]) },
    film: {
      chain: async (film) => { await film.move([318, 150], [233, 105], 1.6); },
      sunk: async (film) => { await film.move([233, 105], [144, 58], 1.6); },
      bend: async (film) => { await film.press('Start again', 0.3); await film.move([318, 150], [303, 30], 1.4); await film.move([303, 30], [128, 26], 1.6); },
    },
  };
});
