// What boils first: the tower of a refinery. Crude oil boils at the bottom, its gases rise into the cooler part, and each
// turns into drops at the height where it is too cold for it. A finger moves a tray with a bucket up and down.
visual('chemistry-oil-tower', (stage) => {
  const LEFT = 92, RIGHT = 222, TOP = 34, POOL = 278, FLOOR = 304, NEAR = 15;
  /** The height of a temperature in the tower, in °C, and the temperature at a height. */
  const Yt = (t) => 46 + (t - 50) / 300 * 216, warm = (y) => 50 + (y - 46) / 216 * 300;
  const PARTS = [
    { name: 'gasoline', at: 100, color: 'b' }, { name: 'kerosene', at: 200, color: 'd' }, { name: 'diesel', at: 300, color: 'a' },
    // The gas for bottles boils far below 0 °C, so it leaves the tower as a gas.
    { name: 'bottle gas', at: -20, color: 'c' },
  ];
  const level = (p) => (p.at < 50 ? -20 : Yt(p.at));
  // Each is a gas on its way up, or a drop that falls onto the tray.
  const bits = Array.from({ length: 34 }, (_, i) => {
    const part = PARTS[i % 4], from = POOL - 8, to = part.at < 50 ? 14 : level(part);
    return { part, x: LEFT + 14 + i * 0.61803 % 1 * (RIGHT - LEFT - 28), y: from - (Math.floor(i / 4) * 0.618 + (i % 4) * 0.27 + 0.13) % 1 * (from - to), drop: 0 };
  });
  let tray = 117, filled = { of: null, much: 0 };
  /** What runs into the bucket at this height: one of the parts, 'tar' at the bottom, or nothing. */
  const caught = () => (tray >= POOL - 6 ? 'tar' : PARTS.find((p) => Math.abs(level(p) - tray) <= NEAR)?.name ?? null);
  const colorOf = (name) => (name === 'tar' ? 'f' : PARTS.find((p) => p.name === name)?.color);

  const svg = stage.svg(360, 316, 'A tall tower with boiling oil at the bottom and gases rising in it, and a tray with a bucket at its side');
  svg.add('path', { d: `M${LEFT} ${FLOOR}V${TOP}q0 -14 14 -14H140V6M174 6V20H${RIGHT - 14}q14 0 14 14V${FLOOR}H${LEFT}`, class: 'heavy', style: 'stroke:var(--text);stroke-opacity:.7' });
  svg.add('rect', { x: LEFT + 3, y: POOL, width: RIGHT - LEFT - 6, height: FLOOR - POOL - 3, class: 'plain', style: 'fill:var(--text);fill-opacity:.75' });
  svg.add('text', { x: 157, y: POOL + 17, class: 'middle on', style: 'font-size:12px' }, 'boiling oil');
  for (const t of [50, 100, 150, 200, 250, 300, 350]) {
    svg.add('line', { x1: LEFT - 9, x2: LEFT - 3, y1: Yt(t), y2: Yt(t), class: 'axis' });
    if (t % 100 === 0 || t === 350 || t === 50) svg.add('text', { x: LEFT - 14, y: Yt(t) + 5, class: 'end' }, `${t} °C`);
  }
  const gases = svg.group(), pipe = svg.group(), pail = svg.group();
  const falls = pipe.add('path', { class: 'heavy' });
  pipe.add('path', { d: `M${LEFT + 40} -7V0H284V9`, class: 'heavy', style: 'stroke:var(--text)' });
  const fill = pail.add('path', { class: 'plain' });
  pail.add('path', { d: 'M264 16L268 50H300L304 16', class: 'bold', style: 'stroke:var(--text)' });
  const halo = svg.add('circle', { cx: 246, r: 14, class: 'e halo' }), grip = svg.add('circle', { cx: 246, r: 8, class: 'e grip' });
  function draw() {
    gases.clear();
    for (const b of bits) {
      const { color } = b.part;
      if (b.drop) gases.add('path', { d: `M${round(b.x, 1)} ${round(b.y - 8, 1)}q6.5 8 0 12.5q-6.5 -4.5 0 -12.5Z`, class: `${color} solid`, style: 'stroke-width:3' });
      else gases.add('circle', { cx: b.x, cy: b.y, r: 5, class: `${color} area bold`, style: 'stroke-width:2' });
    }
    // The places where each turns into drops: at rest they are what is to be seen.
    for (const p of PARTS) if (p.at >= 50) for (let k = 0; k < 6; k++) {
      const x = LEFT + 16 + k * 19.6, y = Yt(p.at) + (k % 2 ? 3 : -3);
      gases.add('path', { d: `M${x} ${y - 8}q6.5 8 0 12.5q-6.5 -4.5 0 -12.5Z`, class: `${p.color} solid`, style: 'stroke-width:3' });
    }
    const name = caught(), color = colorOf(filled.of) ?? 'f', y = limit(tray, 40, 262), h = filled.much * 26;
    // At the bottom the bucket stands beside the pipe's end, not below the floor.
    for (const g of [pipe, pail]) svg.set(g.root, { transform: `translate(0 ${round(g === pail ? y : tray, 1)})` });
    svg.set(fill, { class: `${color} solid plain`, d: `M${268 - h * 0.115} ${50 - h}L268 50H300L${300 + h * 0.115} ${50 - h}Z` });
    svg.show(fill, filled.much > 0);
    svg.show(falls, Boolean(name));
    svg.set(falls, { d: 'M284 10V24', class: `${colorOf(name) ?? 'f'} bold` });
    for (const e of [halo, grip]) svg.set(e, { cy: tray });
  }
  /** The bucket holds what runs in now. At another place it is empty again. */
  const look = () => { const name = caught(); if (name !== filled.of) filled = { of: name, much: name && stage.calm ? 1 : 0 }; };
  look();
  stage.drawn(draw);
  stage.motion((s) => {
    for (const b of bits) {
      const to = b.part.at < 50 ? 2 : level(b.part);
      if (b.drop) { b.drop += s; if (b.drop > 0.7) { b.drop = 0; b.y = POOL - 6; b.x = LEFT + 14 + Math.random() * (RIGHT - LEFT - 28); } } else {
        b.y -= 46 * s;
        if (b.part.at < 50 && b.y < 60) b.x += (157 - b.x) * 2.4 * s; // to the opening at the top
        if (b.y <= to) { if (b.part.at < 50) b.y = POOL - 6; else b.drop = 0.01; if (b.part.at < 50) b.x = LEFT + 14 + Math.random() * (RIGHT - LEFT - 28); }
      }
    }
    if (filled.of) filled.much = Math.min(1, filled.much + s * 0.7);
    draw();
  }, { held: false });
  const put = (y) => { tray = limit(y, 46, 284); look(); };
  stage.handle({ at: () => [246, tray], way: 'upright', to: (x, y) => put(y), axes: [{ label: 'Height of the tray', min: 50, max: 380, step: 10, get: () => round(430 - warm(tray), 0), set: (v) => put(Yt(430 - v)), say: () => `${say(warm(tray), 0)} °C` }] });
  stage.numbers(() => {
    const name = caught();
    return name === 'tar' ? 'Under the gases: **[f:tar]**, still liquid' : `Here it is ${say(Math.min(350, Math.round(warm(tray) / 10) * 10))} °C | ${name ? `**[${colorOf(name)}:${name}]** drips` : 'nothing drips here'}`;
  });
  const is2 = (name) => () => !stage.held && caught() === name, go = (y) => () => { put(y); stage.update(); };
  return { checks: { gasoline: is2('gasoline'), kerosene: is2('kerosene'), tar: is2('tar') }, solve: { gasoline: go(Yt(100)), kerosene: go(Yt(200)), tar: go(282) } };
});
