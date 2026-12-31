// Kepler's laws: a planet that is dragged along its ellipse, and the wedge it sweeps in a twelfth of its year. A second point makes the ellipse longer.
visual('physics-orbit-wedges', (stage) => {
  // In distances Earth to Sun, and years: then T² = a³ for everything that goes around the Sun.
  const NEAR = 1, PARTS = 12, LONGEST = 4;
  let a = 2.5, mean = 1.9; // mean: the time since the nearest point, as an angle of the whole year
  const e = (l = a) => 1 - NEAR / l, year = () => a ** 1.5;
  /** From the time to the place: Kepler's equation, solved step by step. */
  const spotAt = (m) => {
    const turns = Math.floor(m / TAU), x = m - turns * TAU;
    let lo = 0, hi = TAU;
    for (let k = 0; k < 40; k++) { const mid = (lo + hi) / 2; if (mid - e() * Math.sin(mid) < x) lo = mid; else hi = mid; }
    return lo + turns * TAU;
  };
  const speed = (r) => 29.8 * Math.sqrt(2 / r - 1 / a); // km/s

  const W = 360, H = 292, SUN = 58, CY = 122, AU = 41, RULE = 262;
  // The nearest point is on the left.
  const place = (E) => [SUN + (a * e() - a * Math.cos(E)) * AU, CY + a * Math.sqrt(1 - e() ** 2) * Math.sin(E) * AU];
  const distance = (E) => a * (1 - e() * Math.cos(E));
  const svg = stage.svg(W, H, 'A planet on an ellipse around the Sun, with the area it sweeps in a twelfth of its year');
  const far = svg.add('path', { class: 'f area' }), wedge = svg.add('path', { class: 'b area' });
  const orbit = svg.add('ellipse', { cy: CY, class: 'a' }), arc = svg.add('path', { class: 'b heavy' }), ticks = svg.group();
  svg.add('circle', { cx: SUN, cy: CY, r: 10, class: 'b solid' });
  svg.add('text', { x: SUN, y: CY + 27, class: 'middle' }, 'Sun');
  const ruler = svg.add('path', { class: 'd bold' }), name = svg.add('text', { y: RULE - 9, class: 'd middle strong' });
  const end = svg.add('circle', { cy: RULE, r: 8, class: 'd grip' }), endHalo = svg.add('circle', { cy: RULE, r: 14, class: 'd halo' });
  const planet = svg.add('circle', { r: 9, class: 'a grip' }), halo = svg.add('circle', { r: 15, class: 'a halo' });

  const along = (from, to) => Array.from({ length: 25 }, (_, k) => place(spotAt(from + (to - from) * k / 24)).map((n) => n.toFixed(1)).join(' ')).join('L');
  function draw() {
    const b = a * Math.sqrt(1 - e() ** 2), step = TAU / PARTS, [x, y] = place(spotAt(mean));
    svg.set(orbit, { cx: SUN + a * e() * AU, rx: a * AU, ry: b * AU });
    svg.set(far, { d: `M${SUN} ${CY}L${along(Math.PI - step / 2, Math.PI + step / 2)}Z` });
    svg.set(wedge, { d: `M${SUN} ${CY}L${along(mean, mean + step)}Z` });
    svg.set(arc, { d: `M${along(mean, mean + step)}` });
    ticks.clear();
    for (let k = 0; k < PARTS; k++) { const [px, py] = place(spotAt(k * step)); ticks.add('circle', { cx: px, cy: py, r: 2.5, class: 'a solid' }); }
    for (const s of [planet, halo]) svg.set(s, { cx: x, cy: y });
    const left = SUN - NEAR * AU, right = left + 2 * a * AU;
    svg.set(ruler, { d: `M${left} ${RULE - 6}v12M${left} ${RULE}H${right}` });
    svg.set(name, { x: (left + right) / 2 }, '2a');
    for (const s of [end, endHalo]) svg.set(s, { cx: right });
  }
  const motion = stage.motion((s) => { mean = (mean + s * TAU / (2 * year())) % TAU; stage.update(); }, { go: false });
  stage.drawn(draw);
  stage.numbers(() => `[d:a] = ${say(a)} | Its year: ${exact(year()) ? '' : '≈ '}${say(year())} ${year() === 1 ? 'year' : 'years'} | [a:Speed] ≈ ${say(speed(distance(spotAt(mean))), 0)} km/s`);
  /** The time at which the planet is where the finger points to, seen from the middle of the ellipse. */
  const follow = (px, py) => {
    const b = a * Math.sqrt(1 - e() ** 2), E = (Math.atan2((py - CY) / b, (SUN + a * e() * AU - px) / a) + TAU) % TAU;
    mean = E - e() * Math.sin(E);
  };
  stage.handle({
    at: () => place(spotAt(mean)), to: follow,
    axes: [{ label: 'Place on the orbit, as time since the nearest point', min: 0, max: 1, step: 0.01, get: () => mean / TAU, set: (v) => { mean = v % 1 * TAU; }, say: (v) => `${say(v * 100, 0)} percent of its year` }],
  });
  const stretch = (v) => { a = snap(limit(v, 1, LONGEST), 0.1); };
  stage.handle({
    at: () => [SUN - NEAR * AU + 2 * a * AU, RULE], way: 'sideways', to: (x) => stretch((x - SUN + NEAR * AU) / 2 / AU),
    axes: [{ label: 'Half of the long axis', min: 1, max: LONGEST, step: 0.1, get: () => a, set: stretch }],
  });
  stage.buttons([[() => (motion.on ? 'Stop' : 'Let it go'), () => { if (motion.on) motion.rest(); else if (stage.calm) mean = (mean + TAU / PARTS) % TAU; else motion.go(); }]]);
  const set = (l, m) => () => { motion.rest(); [a, mean] = [l, m]; stage.update(); };
  return {
    checks: {
      fast: () => !motion.on && a > 1.5 && Math.min(mean, TAU - mean) < 0.12,
      circle: () => a === 1,
      eight: () => a === 4,
    },
    solve: { fast: set(2.5, TAU - 0.05), circle: set(1, 0.9), eight: set(4, 1.2) },
  };
});
