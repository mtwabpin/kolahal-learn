// The pull between a planet and a ball: the ball is dragged away, and the same pull spreads over more and more tiles.
visual('physics-two-masses', (stage) => {
  // In 10 000 km, kg and Earths. The numbers are the real ones, rounded: the Earth pulls 9 kg with 36 N at 10 000 km from its center.
  const pull = (earths, kg, d) => 4 * earths * kg / (d * d);
  let d = 1, earths = 1, balls = 1; // balls: how many of 9 kg
  const now = () => pull(earths, balls * 9, d);

  const W = 360, H = 272, CX = 56, CY = 96, UNIT = 80, TILE = 34, FAR = 3.5, NEWTON = 340 / 288, X = (v) => CX + v * UNIT;
  const svg = stage.svg(W, H, 'A planet, a ball at a distance from it, and a square between lines that spread out from the planet');
  const rays = svg.group(), planet = svg.add('circle', { cx: CX, cy: CY, r: 51 });
  svg.add('text', { x: CX - 10, y: CY + 5, class: 'middle strong' }, 'Planet');
  const tiles = svg.group(), ball = svg.add('circle', { cy: CY, r: 9, class: 'b grip' }), halo = svg.add('circle', { cy: CY, r: 15, class: 'b halo' });
  svg.add('text', { x: 8, y: 207 }, 'Pull on the planet');
  svg.add('text', { x: W - 8, y: 238, class: 'end' }, 'Pull on the ball');
  const there = svg.arrow('c heavy'), here = svg.arrow('c heavy');
  /** A place in the upright square at distance v, seen a little from the side: across and up from its middle, in pixels. */
  const spot = (v, across, up) => [X(v) + across * 0.42, CY - up - across * 0.2];
  const line = (...points) => points.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');

  function draw() {
    const half = TILE * d / 2, corners = [[-half, -half], [half, -half], [half, half], [-half, half]];
    rays.clear();
    tiles.clear();
    for (const [a, u] of corners) rays.add('path', { d: line([CX, CY], spot(d, a, u)), class: 'c' });
    tiles.add('path', { d: `${line(...corners.map(([a, u]) => spot(d, a, u)))}Z`, class: 'c area', style: 'fill-opacity:.12' });
    // Tiles as large as the one at 10 000 km, counted from a corner. The last ones are cut off where they don't fit.
    for (let k = 1; k * TILE < half * 2 - 0.5; k++) {
      const at = -half + k * TILE;
      tiles.add('path', { d: line(spot(d, at, -half), spot(d, at, half)), class: 'c' });
      tiles.add('path', { d: line(spot(d, -half, at), spot(d, half, at)), class: 'c' });
    }
    const t = [[-half, -half], [TILE - half, -half], [TILE - half, TILE - half], [-half, TILE - half]];
    tiles.add('path', { d: `${line(...t.map(([a, u]) => spot(d, a, u)))}Z`, class: 'c area', style: 'fill-opacity:.55' });
    svg.set(planet, { class: 'a area', style: `fill-opacity:${0.14 + earths * 0.11}` });
    svg.set(ball, { cx: X(d), r: 8 + balls * 1.5 });
    svg.set(halo, { cx: X(d), r: 14 + balls * 1.5 });
    const long = now() * NEWTON;
    there.to(8, 220, 8 + long, 220);
    here.to(W - 8, 251, W - 8 - long, 251);
  }
  stage.drawn(draw);
  stage.numbers(() => `Distance ${say(d * 10)} 000 km | [c:Pull] ${is(now(), 1)} N`);
  const move = (v) => { d = snap(limit(v, 1, FAR), 0.1); };
  stage.handle({
    at: () => [X(d), CY], way: 'sideways', to: (x) => move((x - CX) / UNIT),
    axes: [{ label: 'Distance from the center of the planet', min: 1, max: FAR, step: 0.1, get: () => d, set: move, say: (v) => `${say(v * 10)} 000 kilometers` }],
  });
  stage.stepper({ label: 'Planet, in Earths', color: 'a', min: 1, max: 4, get: () => earths, set: (v) => { earths = v; } });
  stage.stepper({ label: 'Ball', color: 'b', min: 1, max: 2, get: () => balls, set: (v) => { balls = v; }, say: (v) => `${v * 9} kg` });
  const set = (...v) => () => { [d, earths, balls] = v; stage.update(); };
  const at = (v) => Math.abs(d - v) < 0.01;
  return {
    checks: { twice: () => at(2), ninth: () => Math.abs(now() - 4) < 0.05, again: () => at(2) && Math.abs(now() - 36) < 0.1 },
    solve: { twice: set(2, 1, 1), ninth: set(3, 1, 1), again: set(2, 4, 1) },
  };
});
