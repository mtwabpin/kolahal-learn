// Once round: ten bits of water. A finger pulls a cloud over the warm sea, where it fills, and up to the cold mountain, where it rains.
// Then the river brings the water back, some of it through a house. None is ever lost.
visual('primary-water-cloud', (stage) => {
  /** A number from 0 to 1 that looks like chance, and is the same each time. */
  const any = (i) => { const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };
  const N = 10, SEA = 214, SHORE = 124, PEAK = [286, 92];
  // The land from the sea to the right edge, and its height at x.
  const LAND = [[SHORE - 26, 236], [SHORE, SEA], [168, 200], [196, 196], [236, 158], [262, 112], PEAK, [312, 112], [360, 158]];
  const ground = (x) => { const i = limit(LAND.findIndex(([u]) => u >= x), 1, LAND.length - 1), [[a, b], [c, d]] = [LAND[i - 1], LAND[i]]; return b + (d - b) * limit((x - a) / (c - a), 0, 1); };
  const HOME = (i) => [14 + (i % 5) * 21, 230 + Math.floor(i / 5) * 22 + (i % 2) * 5], IN = (i) => [((i % 5) - 2) * 15, -3 + Math.floor(i / 5) * 14];
  const cloudY = (x) => 102 - 60 * (1 - Math.cos(limit((x - 150) / 130, 0, 1) * Math.PI)) / 2;
  const overSea = () => cloud < 118, overHill = () => cloud > 236;
  // Each bit: where it is ('sea', 'up', 'cloud', 'rain', 'land'), its place, and where it started to rise.
  let cloud = 176, wait = 0, rounds = 0, been = false, bits = Array.from({ length: N }, (_, i) => ({ i, is: 'sea', x: HOME(i)[0], y: HOME(i)[1] }));
  const count = (...is) => bits.filter((b) => is.includes(b.is)).length;
  const home = (b) => { b.is = 'sea'; [b.x, b.y] = HOME(b.i); if (count('sea') === N && been) { rounds++; been = false; } };
  const inCloud = (b) => { const [u, v] = IN(b.i); return [cloud + u, cloudY(cloud) + v]; };

  /** One step: some rise, some fall, and what fell runs down to the sea. */
  function step(s) {
    wait -= s;
    if (wait <= 0) {
      const next = overSea() ? bits.find((b) => b.is === 'sea') : overHill() ? bits.find((b) => b.is === 'cloud') : null;
      if (next) { next.is = overSea() ? 'up' : 'rain'; wait = overSea() ? 0.16 : 0.12; if (overHill()) been = true; }
    }
    for (const b of bits) {
      if (b.is === 'up') {
        // Under the cloud it rises, and where the cloud has gone away it still follows.
        const [x, y] = inCloud(b), far = Math.hypot(x - b.x, y - b.y), by = 190 * s;
        if (far <= by) b.is = 'cloud'; else { b.x += (x - b.x) / far * by; b.y += (y - b.y) / far * by; }
      } else if (b.is === 'rain') {
        b.y += 190 * s;
        if (b.y >= ground(b.x) - 2) b.is = 'land';
      } else if (b.is === 'land') {
        b.x -= 92 * s;
        b.y = ground(b.x) - 2;
        if (b.x <= SHORE - 8) home(b);
      }
      if (b.is === 'cloud') [b.x, b.y] = inCloud(b);
    }
  }
  /** With the animations off: to where everything comes to rest, at once. What has rained stays on the land until the cloud leaves. */
  function calmly() {
    if (overHill()) { for (const b of bits) if (b.is === 'cloud' || b.is === 'up') { been = true; b.is = 'land'; b.x = 276 - b.i * 15; b.y = ground(b.x) - 2; } } else {
      for (const b of bits) if (b.is === 'land') home(b);
      if (overSea()) for (const b of bits) b.is = 'cloud';
    }
    for (const b of bits) if (b.is === 'cloud') [b.x, b.y] = inCloud(b);
  }

  const svg = stage.svg(360, 290, 'The sea on the left, a mountain on the right, a river between them, and a cloud to pull');
  svg.add('circle', { cx: 32, cy: 32, r: 17, class: 'b solid plain' });
  svg.add('path', { d: Array.from({ length: 10 }, (_, i) => { const a = i / 10 * TAU; return `M${round(32 + 22 * Math.cos(a), 1)} ${round(32 + 22 * Math.sin(a), 1)}l${round(7 * Math.cos(a), 1)} ${round(7 * Math.sin(a), 1)}`; }).join(''), class: 'b bold' });
  svg.add('path', { d: `M2 ${SEA}H${SHORE + 2}V282H2Z`, class: 'a area plain' });
  svg.add('path', { d: `M2 ${SEA}H${SHORE}`, class: 'a bold' });
  svg.add('path', { d: `M${SHORE - 64} 282L${LAND.map((p) => p.join(' ')).join('L')}V282Z`, style: 'fill:color-mix(in srgb, var(--good) 30%, var(--card));stroke:none' });
  svg.add('path', { d: `M271 101L${PEAK.join(' ')}L305 106L296 110L288 104L280 109Z`, style: 'fill:var(--text);stroke:none' });
  svg.add('path', { d: `M${SHORE} ${SEA}L168 200L196 196L236 158L262 112`, class: 'a heavy', style: 'stroke-opacity:.55;stroke-width:5' });
  // Salt, which stays where it is.
  for (let i = 0; i < 12; i++) svg.add('rect', { x: 8 + any(i) * 88, y: 222 + any(i + 50) * 50, width: 4, height: 4, style: 'fill:var(--text);stroke:none;fill-opacity:.75' });
  // The house by the river, and its tap.
  svg.add('path', { d: 'M164 246V214L186 198L208 214V246Z', style: 'fill:var(--card);stroke:var(--accent);stroke-width:2.5' });
  svg.add('path', { d: 'M172 222h12q5 0 5 6M180 222v-5M176 217h8', class: 'f', style: 'stroke-width:3.5' });
  const tap = svg.add('path', { d: 'M189 231V243', class: 'a heavy' });
  for (const [x, y, text, c] of [[60, 282, 'sea', 'a'], [300, 240, 'mountain', 'd']]) svg.add('text', { x, y: y - 2, class: `strong middle ${c}` }, text);
  const puff = svg.group(), wet = svg.group(), balls = bits.map(() => wet.add('circle', { r: 5, class: 'a dot', style: 'stroke-width:1.5' }));
  const shape = [[-34, 8, 17], [-14, -6, 21], [14, -5, 20], [34, 8, 16], [0, 10, 20]].map(([x, y, r]) => [puff.add('circle', { cx: x, cy: y, r }), r]);
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  function draw() {
    if (stage.calm) calmly();
    const y = cloudY(cloud), full = count('cloud') / N;
    svg.set(puff.root, { transform: `translate(${round(cloud, 1)} ${round(y, 1)})` });
    // The fuller, the darker.
    for (const [e, r] of shape) svg.set(e, { r: r * (0.86 + 0.14 * full), style: `fill:color-mix(in srgb, var(--muted) ${round(28 + 34 * full)}%, var(--card));stroke:none` });
    bits.forEach((b, i) => {
      const home_ = b.is === 'land' && b.x > 164 && b.x < 208 && i % 3 === 0; // every third one goes through the house
      svg.set(balls[i], { cx: b.x, cy: home_ ? 236 : b.y });
    });
    svg.show(tap, bits.some((b, i) => b.is === 'land' && i % 3 === 0 && b.x > 158 && b.x < 214));
    for (const e of [halo, grip]) svg.set(e, { cx: cloud, cy: y - 22 });
  }
  let told = '';
  const busy = () => count('up', 'rain', 'land') > 0 || overSea() && count('sea') > 0 || overHill() && count('cloud') > 0;
  const moving = stage.motion((s) => {
    step(s);
    const now = `${count('sea')} ${count('cloud')} ${rounds}`;
    if (now !== told) { told = now; stage.update(); } else draw();
    if (!busy()) moving.rest();
  }, { go: false, held: false });
  stage.drawn(draw);
  const pull = (x) => { cloud = limit(x, 60, 296); if (!stage.calm) moving.go(); };
  stage.handle({
    at: () => [cloud, cloudY(cloud) - 22], way: 'sideways', to: pull,
    axes: [{ label: 'Cloud: from the sea to the mountain', min: 60, max: 296, step: 4, get: () => cloud, set: pull }],
  });
  stage.numbers(() => `Sea **${count('sea')}** | Cloud **${count('cloud', 'up')}** | Land **${count('land', 'rain')}**`);
  const all = (is, x, n) => () => { rounds = n; been = is === 'land'; cloud = x; for (const b of bits) { b.is = is; if (is === 'sea') [b.x, b.y] = HOME(b.i); if (is === 'land') { b.x = 276 - b.i * 15; b.y = ground(b.x) - 2; } if (is === 'cloud') [b.x, b.y] = inCloud(b); } if (!stage.calm) moving.go(); stage.update(); };
  return {
    checks: { full: () => count('cloud') === N, rain: () => overHill() && count('cloud', 'up') === 0 && (been || rounds > 0), again: () => rounds >= 2 && count('sea') === N },
    solve: { full: all('cloud', 72, 0), rain: all('land', 286, 0), again: all('sea', 176, 2) },
    // A short film leaves the second task out: then the third one does its part first.
    film: {
      full: async (film) => { await film.set(0, 72); await film.wait(2.4); },
      rain: async (film) => { await film.set(0, 286); await film.wait(1.8); },
      again: async (film) => { if (!been && !rounds) { await film.set(0, 286); await film.wait(3); } await film.set(0, 72); await film.wait(1.6); await film.set(0, 286); await film.wait(3); await film.set(0, 176); },
    },
  };
});
