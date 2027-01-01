// Clocks and the Sun: a map of a wide land, with the Sun over the place that has its noon now. A finger pulls the Sun and a traveler. Each town can keep its own time,
// or each strip of 15 degrees, or the whole land.
visual('earth-time-strips', (stage) => {
  const W = 360, H = 306, LEFT = 15, DEG = 5.5, SUN = 28, FOOT = 212, STEP = 2.5; // 2.5 degrees are 10 minutes
  const X = (lon) => LEFT + lon * DEG, TOWNS = [5, 17.5, 30, 42.5, 55];
  let mode = 0, sun = 42.5, man = 20; // degrees from the western edge of the land, 0 to 60
  const zone = (lon) => Math.min(3, Math.floor(lon / 15)), middle = (z) => 7.5 + 15 * z;
  /** The place whose noon is 12:00 on the clock at lon. */
  const made = (lon) => (mode === 0 ? lon : mode === 1 ? middle(zone(lon)) : middle(3));
  /** Minutes after midnight on the clock at lon: 4 for each degree. */
  const clock = (lon) => 720 + (made(lon) - sun) * 4;
  const time = (m) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;

  const svg = stage.svg(W, H, 'A map of a wide land with clocks, the Sun above the place that has noon, and a traveler');
  svg.add('path', { d: 'M15 176C24 158 52 166 78 156C112 143 142 158 178 148C216 138 246 152 282 144C312 138 338 150 345 168C350 190 336 204 342 226C340 250 306 246 276 256C240 266 214 250 178 260C140 268 112 252 78 260C44 264 20 252 17 230C12 212 22 196 15 176Z', class: 'f area', style: 'fill-opacity:.16' });
  const strips = [0, 1, 2, 3].map((z) => svg.add('rect', { x: X(z * 15), y: 58, width: 15 * DEG, height: 216, class: `${z % 2 ? 'd' : 'a'} area plain`, style: 'fill-opacity:.24' }));
  const lines = svg.add('path', { d: [15, 30, 45].map((l) => `M${X(l)} 58V274`).join(''), style: 'stroke:var(--text)' });
  const whole = svg.add('rect', { x: X(0), y: 58, width: 60 * DEG, height: 216, class: 'a area plain', style: 'fill-opacity:.24' });
  const noon = svg.add('path', { class: 'b dashed bold' });
  const face = (r) => {
    const g = svg.group();
    g.add('circle', { r, style: 'fill:var(--card);stroke:var(--text)' });
    for (let i = 0; i < 12; i += 3) g.add('path', { d: `M0 ${-r + 2}V${-r + 6}`, class: 'f', transform: `rotate(${i * 30})` });
    const hour = g.add('path', { d: `M0 0V${-r * 0.5}`, style: 'stroke:var(--text);stroke-width:3' }), minute = g.add('path', { d: `M0 0V${-r * 0.78}`, style: 'stroke:var(--text);stroke-width:2' });
    const words = g.add('text', { y: r + 16, class: 'middle', style: 'fill:var(--text)' });
    return { ...g, put(lon, at) { const m = clock(lon); svg.set(g.root, { transform: `translate(${X(at)} 92)` }); svg.set(hour, { transform: `rotate(${m / 2})` }); svg.set(minute, { transform: `rotate(${m * 6})` }); svg.set(words, {}, time(m)); } };
  };
  const faces = TOWNS.map(() => face(19)), large = face(24);
  const houses = TOWNS.map((t) => svg.add('path', { d: `M${X(t) - 8} 180v-11l8 -8l8 8v11Z`, style: 'fill:var(--card);stroke:var(--text)' }));
  svg.add('text', { x: 15, y: 296 }, 'west');
  svg.add('text', { x: 345, y: 296, class: 'end' }, 'east');
  const light = svg.group();
  light.add('circle', { r: 22, class: 'b halo' });
  for (let i = 0; i < 12; i++) light.add('path', { d: 'M0 -15V-19', class: 'b bold', transform: `rotate(${i * 30})` });
  light.add('circle', { r: 12, class: 'b solid' });
  const person = svg.group(), shadow = person.add('path', { style: 'stroke:var(--text);stroke-width:5;stroke-opacity:.35' });
  person.add('circle', { cy: 0, r: 20, class: 'e halo' });
  person.add('path', { d: 'M-7 16C-7 0 7 0 7 16Z', class: 'e solid', style: 'stroke:var(--card)' });
  person.add('circle', { cy: -6, r: 7, class: 'e solid', style: 'stroke:var(--card)' });
  const label = person.add('text', { y: 40, class: 'e strong middle' });

  function draw() {
    svg.set(light.root, { transform: `translate(${X(sun)} ${SUN})` });
    svg.set(noon, { d: `M${X(sun)} ${SUN + 24}V274` });
    svg.set(person.root, { transform: `translate(${X(man)} ${FOOT})` });
    // The shadow falls away from the Sun, and is longer the farther the Sun is from its highest point.
    svg.set(shadow, { d: `M0 17h${limit((man - sun) * 1.1, -44, 44)}` });
    svg.set(label, {}, time(clock(man)));
    strips.forEach((s) => svg.show(s, mode === 1));
    svg.show(lines, mode === 1);
    svg.show(whole, mode === 2);
    faces.forEach((f, i) => { const on = mode === 0 || (mode === 1 && i < 4); svg.show(f, on); if (on) { const at = mode === 0 ? TOWNS[i] : middle(i); f.put(at, at); } });
    houses.forEach((h) => svg.show(h, mode === 0));
    svg.show(large, mode === 2);
    if (mode === 2) large.put(30, 30);
  }
  stage.drawn(draw);
  stage.numbers(() => `[e:Clock here] ${time(clock(man))} | [b:Sun] ${sun === man ? 'at its highest' : sun > man ? 'still rising' : 'going down'}`);
  const near = (x) => limit(snap((x - LEFT) / DEG, STEP), 0, 60);
  stage.handle({
    at: () => [X(sun), SUN], to: (x) => { sun = near(x); }, way: 'sideways',
    axes: [{ label: 'The place that has its noon, from west to east', min: 0, max: 60, step: STEP, get: () => sun, set: (v) => { sun = v; }, say: (v) => `${say(v, 1)}° from the western edge` }],
  });
  stage.handle({
    at: () => [X(man), FOOT], to: (x) => { man = near(x); }, way: 'sideways',
    axes: [{ label: 'The traveler, from west to east', min: 0, max: 60, step: STEP, get: () => man, set: (v) => { man = v; }, say: () => `the clock here shows ${time(clock(man))}` }],
  });
  stage.choice({ label: 'Whose clock counts', options: ['Each town', 'Zones', 'One for all'], get: () => mode, set: (i) => { mode = i; } });
  const go = (m, s, p) => () => { [mode, sun, man] = [m, s, p]; stage.update(); };
  return {
    checks: {
      own: () => mode === 0 && sun === man,
      late: () => mode === 1 && sun === man && clock(man) === 740,
      jump: () => mode === 1 && Math.abs(zone(man) - zone(sun)) === 1,
      wide: () => mode === 2 && sun === man && clock(man) === 900,
    },
    solve: { own: go(0, 20, 20), late: go(1, 17.5, 17.5), jump: go(1, 17.5, 10), wide: go(2, 7.5, 7.5) },
  };
});
