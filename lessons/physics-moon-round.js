// Why the Moon changes its shape: seen from above, the finger pulls the Moon around the Earth and turns the person on it. Beside
// that is the Moon as this person sees it, and below their sky.
visual('physics-moon-round', (stage) => {
  const RAD = TAU / 360;
  // Angles in degrees, counterclockwise from the right. The Sun is far away on the left, at 180.
  let moon = 232, person = 262, south = false;
  const turn = (a) => (a % 360 + 360) % 360, off = (a, b) => Math.abs(turn(a - b + 180) - 180);
  const age = () => turn(moon - 180) / 360; // 0 new, 0.5 full
  const lit = () => (1 - Math.cos(age() * TAU)) / 2;
  /** How far from its highest place something in the direction [a] is, in degrees: below 0 it is still rising. */
  const past = (a) => turn(person - a + 180) - 180;
  const height = (a) => Math.cos(past(a) * RAD); // 1 at its highest, 0 at the horizon
  function phase() {
    const a = age() * 360;
    if (a < 6 || a > 354) return 'New Moon';
    if (off(a, 90) < 6) return 'Half Moon, growing';
    if (off(a, 180) < 6) return 'Full Moon';
    if (off(a, 270) < 6) return 'Half Moon, shrinking';
    return `${lit() < 0.5 ? 'Crescent' : 'More than half'}, ${a < 180 ? 'growing' : 'shrinking'}`;
  }
  const hour = () => { const h = turn(person) / 15 % 24; return Math.round(h * 2) / 2 % 24; };
  const clock = (h) => (h === 0 ? 'midnight' : h === 12 ? 'noon' : `${Math.floor((h + 11) % 12 + 1)}${h % 1 ? ':30' : ''} ${h < 12 ? 'am' : 'pm'}`);

  const W = 360, H = 318, X = 118, Y = 102, ORBIT = 86, EARTH = 25, STAND = 35, FX = 288, FY = 74, FACE = 50, LAND = 294;
  const LIGHT = '#eee9da', DARK = '#34323f';
  const svg = stage.svg(W, H, 'The Moon and the Earth from above, the Moon as it is seen from the ground, and the sky over a person');
  for (const y of [38, 80, 124, 166]) svg.arrow('b bold').to(-2, y, 21, y, 9);
  svg.add('text', { x: 0, y: 14, class: 'b' }, 'sunlight');
  svg.add('circle', { cx: X, cy: Y, r: ORBIT, class: 'f dashed' });
  svg.add('circle', { cx: X, cy: Y, r: EARTH, style: 'fill:#16213d;stroke:none' });
  svg.add('path', { d: `M${X} ${Y - EARTH}A${EARTH} ${EARTH} 0 0 0 ${X} ${Y + EARTH}Z`, class: 'a solid plain' });
  const sight = svg.add('path', { class: 'f dashed' });
  const body = svg.add('path', { class: 'e solid plain' }), man = [svg.add('circle', { r: 14, class: 'e halo' }), svg.add('circle', { r: 7, class: 'e grip' })];
  const ball = svg.add('circle', { r: 11, style: `fill:${DARK};stroke:var(--muted)` }), side = svg.add('path', { style: `fill:${LIGHT};stroke:none` });
  const ring = svg.add('circle', { r: 17, class: 'b halo' });

  // The Moon as it is seen, with some of its dark plains, so that it can be seen to stand on its head in the south.
  svg.add('circle', { cx: FX, cy: FY, r: FACE, style: `fill:${DARK};stroke:var(--muted);stroke-width:1` });
  const face = svg.group(), cut = svg.add('clipPath', { id: 'moon-round-lit' }), shape = svg.add('path');
  cut.append(shape);
  const shown = face.add('path', { style: `fill:${LIGHT};stroke:none` });
  const plains = face.group({ 'clip-path': 'url(#moon-round-lit)' });
  for (const [x, y, rx, ry, a] of [[-14, -23, 14, 10, 20], [13, -19, 9, 8, 0], [20, -8, 11, 9, 30], [31, -14, 5, 7, 0], [30, 6, 7, 9, 20], [-30, -2, 11, 20, 10], [-14, 16, 10, 8, 0]]) {
    plains.add('ellipse', { rx, ry, style: 'fill:#9d998f;fill-opacity:.6;stroke:none', transform: `translate(${x} ${y}) rotate(${a})` });
  }
  plains.add('circle', { cx: -5, cy: 37, r: 3, style: 'fill:#fff;stroke:none' });
  const under = svg.add('text', { x: FX, y: FY + FACE + 22, class: 'middle' }), share = svg.add('text', { x: FX, y: FY + FACE + 42, class: 'middle strong' });

  // The sky over the person.
  const sky = svg.add('rect', { x: 12, y: 200, width: 336, height: LAND - 200, rx: 10, style: 'stroke:none' });
  const sun = svg.add('circle', { r: 11, style: 'fill:#ffd75e;stroke:none' });
  const small = svg.add('circle', { r: 11, style: 'fill:#000;fill-opacity:.25;stroke:#fff;stroke-opacity:.5;stroke-width:1' }), part = svg.add('path', { style: `fill:${LIGHT};stroke:none` });
  const down = svg.add('text', { x: W / 2, y: 250, class: 'middle', style: 'fill:#fff;stroke:none' }, 'the Moon is below the horizon');
  svg.add('rect', { x: 12, y: LAND, width: 336, height: 22, rx: 6, style: 'fill:var(--card);stroke:none' });
  svg.add('rect', { x: 12, y: LAND, width: 336, height: 22, rx: 6, class: 'd area plain' });
  const marks = [38, W / 2, 322].map((x) => svg.add('text', { x, y: LAND + 16, class: 'middle', style: 'stroke:none;fill:var(--text)' }));

  /** The lit part of a disc with radius r, lit from the right: full is 1 for a full disc, -1 for a dark one. */
  const slice = (r, full) => `M0 ${-r}A${r} ${r} 0 0 1 0 ${r}A${Math.abs(full) * r} ${r} 0 0 ${full > 0 ? 1 : 0} 0 ${-r}Z`;
  const place = (a, r) => [X + r * Math.cos(a * RAD), Y - r * Math.sin(a * RAD)];
  const over = (a) => [W / 2 + (south ? -1 : 1) * 140 * Math.sin(past(a) * RAD), LAND - 78 * height(a)];

  function draw() {
    const [mx, my] = place(moon, ORBIT), [px, py] = place(person, STAND);
    for (const e of [ball, ring]) svg.set(e, { cx: mx, cy: my });
    svg.set(side, { d: `M${mx} ${my - 11}A11 11 0 0 0 ${mx} ${my + 11}Z` });
    for (const e of man) svg.set(e, { cx: px, cy: py });
    svg.set(body, { d: `M-3 ${-EARTH}L-4 ${-STAND}H4L3 ${-EARTH}Z`, transform: `translate(${X} ${Y}) rotate(${90 - person})` });
    svg.set(sight, { d: height(moon) > 0.02 ? `M${px} ${py}L${mx} ${my}` : '' });
    // Seen from the north the growing Moon is lit on the right.
    const full = 2 * lit() - 1, right = (age() < 0.5) !== south, d = slice(FACE, full), way = `translate(${FX} ${FY})`, up = south ? ' rotate(180)' : '';
    svg.set(shown, { d, transform: way + (right ? '' : ' scale(-1 1)') });
    svg.set(shape, { d, transform: `${up}${right ? '' : ' scale(-1 1)'}` });
    svg.set(plains.root, { transform: way + up });
    svg.set(under, {}, `seen from the ${south ? 'south' : 'north'}`);
    svg.set(share, {}, `${say(lit() * 100, 0)}% lit`);

    const light = limit(height(180) * 4 + 0.5, 0, 1), mix = (a, b) => Math.round(a + (b - a) * light);
    svg.set(sky, { style: `fill:rgb(${mix(18, 74)} ${mix(20, 128)} ${mix(48, 178)});stroke:none` });
    const [sx, sy] = over(180), [ox, oy] = over(moon), here = height(moon) > 0;
    svg.show(sun, height(180) > -0.1);
    svg.set(sun, { cx: sx, cy: sy });
    for (const e of [small, part]) svg.show(e, here);
    svg.show(down, !here);
    svg.set(small, { cx: ox, cy: oy });
    svg.set(part, { d: slice(11, full), transform: `translate(${ox} ${oy})${right ? '' : ' scale(-1 1)'}` });
    ['east', south ? 'north' : 'south', 'west'].forEach((t, i) => svg.set(marks[south ? 2 - i : i], {}, t));
  }
  stage.drawn(draw);
  stage.numbers(() => `**${phase()}** | ≈ ${say(age() * 29.5, 0)} days after new Moon | [e:${clock(hour())}]`);
  const aim = (x, y) => turn(Math.round(Math.atan2(Y - y, x - X) / RAD / 2) * 2);
  stage.handle({
    at: () => place(moon, ORBIT), to: (x, y) => { moon = aim(x, y); },
    axes: [{ label: 'The Moon on its way around the Earth, in degrees after new Moon', min: 0, max: 358, step: 2, get: () => turn(moon - 180), set: (v) => { moon = turn(v + 180); }, say: (v) => `${say(v, 0)} degrees, ${phase()}` }],
  });
  stage.handle({
    at: () => place(person, STAND), to: (x, y) => { person = aim(x, y); },
    axes: [{ label: 'The person on the turning Earth: the time of day', min: 0, max: 358, step: 2, get: () => person, set: (v) => { person = v; }, say: () => clock(hour()) }],
  });
  stage.choice({ label: 'Where the person lives', options: ['In the north', 'In the south'], get: () => (south ? 1 : 0), set: (i) => { south = !!i; } });
  const near = (a) => off(moon, a) <= 6;
  const set = (m, s, p = person) => () => { [moon, south, person] = [m, s, p]; stage.update(); };
  return {
    checks: {
      full: () => near(0),
      left: () => !south && near(90),
      south: () => south && near(90),
      day: () => height(180) > 0.1 && height(moon) > 0.5 && lit() > 0.1,
    },
    solve: { full: set(0, false), left: set(90, false), south: set(90, true), day: set(90, true, 140) },
  };
});
