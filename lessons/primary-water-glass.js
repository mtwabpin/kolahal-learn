// Why a cold glass gets wet: a finger puts ice into a glass of red juice until clear drops sit on its outside. The same glass in dry air stays dry,
// and in a steamy bathroom it gets wet much sooner: the water comes out of the air.
visual('primary-water-glass', (stage) => {
  // dew: the temperature at which this air begins to leave its water on a thing. dots: how much water there is in it.
  const AIR = [{ name: 'Kitchen', dew: 10, dots: 42 }, { name: 'Dry room', dew: 0, dots: 20 }, { name: 'Bathroom', dew: 18, dots: 74 }];
  const MOST = 5, BOWL = [314, 236], TOP = 92, LOW = 276, L = 130, R = 232;
  let air = 0, cubes = 0, drag = null;
  const warm = () => 24 - 4 * cubes, wet = () => Math.max(0, AIR[air].dew - warm());
  const inGlass = ([x, y]) => x > 100 && x < 262 && y < 284;

  const svg = stage.svg(360, 300, 'A glass of red juice in the middle, water in the air around it, and a bowl of ice beside it');
  svg.add('path', { d: 'M4 280H356', class: 'f heavy' });
  const around = svg.group();
  // Places in the air, spread without rows, none in the glass or on the bowl.
  const places = Array.from({ length: 200 }, (_, i) => [8 + (i * 0.7549 + 0.2) % 1 * 344, 10 + (i * 0.5698 + 0.1) % 1 * 258]).filter(([x, y]) => (x < L - 12 || x > R + 12 || y < TOP - 18) && !(x > 262 && y > 176)).slice(0, 74);
  const near = places.map(([x, y], i) => [Math.max(0, Math.abs(x - 181) - 51) + Math.max(0, TOP - y) * 1.5, i]).sort((a, b) => a[0] - b[0]).map(([, i]) => i);
  const dots = places.map(([x, y]) => around.add('circle', { cx: x, cy: y, r: 2.6, class: 'a solid plain', style: 'fill-opacity:.8' }));
  const side = (y, s) => (s < 0 ? L + (y - TOP) * 0.07 : R - (y - TOP) * 0.07);
  svg.add('path', { d: `M${side(124, -1)} 124L${side(LOW, -1)} ${LOW}H${side(LOW, 1)}L${side(124, 1)} 124Z`, class: 'c solid plain', style: 'fill-opacity:.55' });
  const ice = svg.group();
  svg.add('path', { d: `M${L} ${TOP}L${side(LOW, -1)} ${LOW}H${side(LOW, 1)}L${R} ${TOP}`, class: 'bold', style: 'stroke:var(--text);stroke-opacity:.8;stroke-width:3' });
  const temperature = svg.add('text', { x: 181, y: 226, class: 'strong middle', style: 'font-size:20px' });
  const drops = svg.group();
  svg.add('path', { d: 'M276 246H352Q350 278 330 278H298Q278 278 276 246Z', class: 'f area' });
  const cube = (g, x, y, s = 13, turn = 0) => {
    const c = g.group({ transform: `translate(${x} ${y}) rotate(${turn})` });
    c.add('rect', { x: -s, y: -s, width: 2 * s, height: 2 * s, rx: 5, style: 'fill:var(--card)' });
    c.add('rect', { x: -s, y: -s, width: 2 * s, height: 2 * s, rx: 5, class: 'a area', style: 'stroke-width:2' });
  };
  cube(svg, 296, 238, 11, 12);
  cube(svg, 334, 239, 11, -10);
  const held = svg.group(), halo = svg.add('circle', { r: 21, class: 'e halo' });
  // Places for drops on the outside of the glass: along both edges, and on its front.
  const any = (i) => { const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); }, SPOTS = [];
  for (let i = 0; i < 400 && SPOTS.length < 30; i++) {
    const y = 130 + any(i) * 136, x = i % 4 === 0 ? side(y, -1) : i % 4 === 1 ? side(y, 1) : 150 + any(i + 500) * 62;
    // None on another, and none on the temperature.
    if (!(Math.abs(x - 181) < 36 && y > 198 && y < 242) && SPOTS.every(([u, v]) => Math.hypot(x - u, y - v) > 19)) SPOTS.push([x, y, i]);
  }
  const place = () => drag ?? BOWL;
  function draw() {
    if (!stage.held && drag) { if (inGlass(drag)) cubes = Math.min(MOST, cubes + 1); drag = null; }
    const many = wet() ? Math.min(SPOTS.length, Math.round(10 + wet() * 2.2)) : 0, gone = new Set(near.slice(0, Math.round(many * 0.5)));
    dots.forEach((e, i) => svg.show(e, i < AIR[air].dots && !gone.has(i)));
    ice.clear();
    for (let i = 0; i < cubes; i++) cube(ice, 153 + (i % 3) * 28, 130 + Math.floor(i / 3) * 29 + (i % 2) * 4, 13, [8, -12, 5, -7, 14][i]);
    drops.clear();
    SPOTS.slice(0, many).forEach(([x, y, i]) => drops.add('path', { d: `M${x} ${y - 7}q5 6 5 9a5 5 0 0 1 -10 0q0 -3 5 -9Z`, class: 'a solid', style: `stroke:var(--card);stroke-width:1;transform-origin:${x}px ${y}px;transform:scale(${round(1 + (i % 3) * 0.16 + wet() * 0.03, 2)})` }));
    svg.set(temperature, {}, `${warm()} °C`);
    held.clear();
    const [x, y] = place();
    cube(held, x, y);
    svg.set(halo, { cx: x, cy: y });
  }
  stage.drawn(draw);
  stage.handle({
    at: place, to: (x, y) => { drag = [limit(x, 16, 344), limit(y, 16, 264)]; },
    axes: [{ label: 'Ice cubes in the glass', min: 0, max: MOST, step: 1, get: () => cubes, set: (v) => { drag = null; cubes = v; } }],
  });
  stage.numbers(() => `Ice cubes: **${cubes}** | Outside: **${wet() ? 'wet' : 'dry'}**`);
  stage.choice({ label: 'Where the glass is', options: AIR.map((a) => a.name), get: () => air, set: (v) => { air = v; } });
  const row = stage.buttons([['Take one out', () => { cubes = Math.max(0, cubes - 1); }]]);
  const go = (a, n) => () => { [air, cubes, drag] = [a, n, null]; stage.update(); };
  const ready = () => !stage.held && !drag, into = (film) => film.move(BOWL, [181, 110], 0.9);
  return {
    checks: { wet: () => ready() && air === 0 && wet() > 0, dry: () => ready() && air === 1 && cubes >= 4, few: () => ready() && air === 2 && cubes === 2 },
    solve: { wet: go(0, 4), dry: go(1, 4), few: go(2, 2) },
    film: {
      wet: async (film) => { for (let i = 0; i < 4; i++) await into(film); await film.wait(0.6); },
      dry: async (film) => { await film.set(1, 1); await film.wait(1.5); },
      few: async (film) => { await film.set(1, 2); await film.wait(0.8); await film.press('Take one out', 0.4); await film.press('Take one out', 1); },
    },
  };
});
