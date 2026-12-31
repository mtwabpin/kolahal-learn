// Red, green and blue light on a dark wall: three spots are dragged over each other and over a thing, which throws back only its own colors.
// Real colors are the point here, so they don't come from the theme. Each has its name beside it.
visual('physics-lamps-colors', (stage) => {
  const W = 360, H = 300, X = W / 2, Y = 150, R = 90;
  // hold is where the finger takes it: outward from its middle, so that all three can lie on each other.
  const lamps = [
    { name: 'red', color: '#ff0000', x: 98, y: 100, hold: [-38, -34] },
    { name: 'green', color: '#00ff00', x: 262, y: 100, hold: [38, -34] },
    { name: 'blue', color: '#0000ff', x: 180, y: 226, hold: [0, 34] },
  ];
  // What each throws back of red, green and blue light, and its outline around the middle.
  const THINGS = [
    { name: 'paper', back: [1, 1, 1], color: '#ffffff', d: 'M-30 -36H30V36H-30Z' },
    { name: 'apple', back: [1, 0, 0], color: '#ff0a0a', d: 'M0 -20C-12 -32 -36 -26 -36 2C-36 26 -16 40 0 32C16 40 36 26 36 2C36 -26 12 -32 0 -20Z' },
    { name: 'leaf', back: [0, 1, 0], color: '#08e010', d: 'M-34 30C-40 -10 -8 -38 36 -34C38 8 12 40 -34 30Z' },
    { name: 'lemon', back: [1, 1, 0], color: '#fff00a', d: 'M-40 0C-36 -5 -32 -6 -28 -13C-16 -34 16 -34 28 -13C32 -6 36 -5 40 0C36 5 32 6 28 13C16 34 -16 34 -28 13C-32 6 -36 5 -40 0Z' },
  ];
  const NAMES = ['black', 'red', 'green', 'yellow', 'blue', 'magenta', 'cyan', 'white'];
  let thing = 0;
  const far = (l) => Math.hypot(l.x - X, l.y - Y);
  /** Whether a lamp lights the whole thing: true, false for not at all, null for a part of it. */
  const lights = (l) => (far(l) <= R - 46 ? true : far(l) >= R + 38 ? false : null);
  const lit = () => lamps.map(lights), whole = () => !lit().includes(null);
  const mix = (list) => NAMES[list.reduce((n, on, i) => n + (on ? 2 ** i : 0), 0)];
  const looks = () => mix(lit().map((on, i) => on && THINGS[thing].back[i]));

  const svg = stage.svg(W, H, 'A dark wall with a spot of red, one of green and one of blue light, and a thing in the middle');
  const cut = svg.add('clipPath', { id: 'lamps-wall' });
  cut.append(svg.add('rect', { x: 0, y: 0, width: W, height: H, rx: 16 }));
  const wall = svg.group({ 'clip-path': 'url(#lamps-wall)', style: 'isolation:isolate' });
  wall.add('rect', { x: 0, y: 0, width: W, height: H, style: 'fill:#000;stroke:none' });
  const spots = lamps.map((l) => wall.add('circle', { r: R, style: `fill:${l.color};stroke:none;mix-blend-mode:screen` }));
  const shape = wall.add('path', { transform: `translate(${X} ${Y})` });
  const outline = svg.add('path', { transform: `translate(${X} ${Y})`, style: 'stroke:#9a9a9a;stroke-width:1.5' });
  const seen = svg.add('text', { x: X, y: Y - 46, class: 'middle strong', style: 'fill:#fff;stroke:#000' });
  const grips = lamps.map((l) => ({
    dot: svg.add('circle', { r: 8, style: `fill:${l.color};stroke:#fff;stroke-width:3` }), ring: svg.add('circle', { r: 14, style: 'stroke:#9a9a9a' }),
    text: svg.add('text', { class: 'middle strong', style: 'fill:#fff;stroke:#000' }, l.name),
  }));
  const at = (l) => [l.x + l.hold[0], l.y + l.hold[1]];

  function draw() {
    const { d, color } = THINGS[thing];
    // What falls on it, times what it throws back.
    svg.set(shape, { d, style: `fill:${color};stroke:none;mix-blend-mode:multiply` });
    svg.set(outline, { d });
    lamps.forEach((l, i) => {
      const [hx, hy] = at(l);
      svg.set(spots[i], { cx: l.x, cy: l.y });
      for (const e of [grips[i].dot, grips[i].ring]) svg.set(e, { cx: hx, cy: hy });
      // The name on the side where there is room.
      svg.set(grips[i].text, { x: limit(hx, 26, W - 26), y: i === 2 ? (hy > H - 38 ? hy - 21 : hy + 31) : hy < 40 ? hy + 31 : hy - 21 });
    });
    svg.set(seen, {}, whole() ? looks() : '');
  }
  stage.drawn(draw);
  stage.numbers(() => {
    const on = lamps.filter((l) => lights(l)).map((l) => l.name), it = THINGS[thing].name;
    if (!whole()) return `A spot covers only a part of the ${it}`;
    return on.length ? `Light: ${on.join(' + ')} | It looks **${looks()}**` : `No light on the ${it}`;
  });
  lamps.forEach((l) => {
    const to = (x, y) => { [l.x, l.y] = [limit(x, 18, W - 18) - l.hold[0], limit(y, 18, H - 18) - l.hold[1]]; };
    stage.handle({
      at: () => at(l), to,
      axes: [
        { label: `The ${l.name} light, to the right`, min: 18, max: W - 18, step: 4, get: () => at(l)[0], set: (n) => to(n, at(l)[1]), say: (n) => say(n - X, 0) },
        { label: `The ${l.name} light, down`, min: 18, max: H - 18, step: 4, get: () => at(l)[1], set: (n) => to(at(l)[0], n), say: (n) => say(n - Y, 0) },
      ],
    });
  });
  stage.choice({ label: 'What hangs on the wall', options: ['Paper', 'Apple', 'Leaf', 'Lemon'], get: () => thing, set: (i) => { thing = i; } });
  // On the thing, or off it at the lamp's own side of the wall.
  const OFF = [[66, 62], [294, 62], [60, 240]];
  const solve = (k, ...on) => () => { thing = k; lamps.forEach((l, i) => { [l.x, l.y] = on[i] ? [X + l.hold[0] * 0.5, Y + l.hold[1] * 0.4] : OFF[i]; }); stage.update(); };
  const shows = (k, name) => () => thing === k && whole() && looks() === name;
  return {
    checks: { yellow: shows(0, 'yellow'), white: shows(0, 'white'), black: () => shows(1, 'black')() && lit().includes(true), lemon: shows(3, 'green') },
    solve: { yellow: solve(0, 1, 1, 0), white: solve(0, 1, 1, 1), black: solve(1, 0, 0, 1), lemon: solve(3, 0, 1, 0) },
  };
});
