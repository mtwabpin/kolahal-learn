// An orbit around the Earth, to scale. A finger moves a spacecraft along it and lets it push forward or back, and the other side of the orbit rises or sinks.
visual('earth-space-far-side', (stage) => {
  // Lengths in 1000 km from the middle of the Earth, speeds in km/s. MU is the Earth's pull in these units.
  const MU = 398.6, EARTH = 6.371, AIR = 6.5, START = 12, FAR = 29, ZOOM = 5;
  let place = { r: START, a: -Math.PI / 2 }, orbit = { near: START, far: START, turn: -Math.PI / 2 }, push = 0, fired = [], lap = null, down = false;
  // An orbit is its nearest and farthest distance, and the direction of its nearest point. Everything goes around to the left, as seen from over the North Pole.
  const long = (o) => (o.near + o.far) / 2, oval = (o) => (o.far - o.near) / (o.far + o.near), at = (o, a) => long(o) * (1 - oval(o) ** 2) / (1 + oval(o) * Math.cos(a - o.turn));
  const speed = (o, a) => Math.sqrt(MU * (2 / at(o, a) - 1 / long(o)));
  /** The speed along the circle and away from the Earth. */
  const split = (o, a) => { const p = long(o) * (1 - oval(o) ** 2), k = Math.sqrt(MU / p); return [k * (1 + oval(o) * Math.cos(a - o.turn)), k * oval(o) * Math.sin(a - o.turn)]; };
  function after(o, a, dv) {
    const [t, r] = split(o, a), v = Math.hypot(t, r), k = (v + dv) / v, [T, V] = [t * k, r * k], d = at(o, a), p = (d * T) ** 2 / MU, ec = p / d - 1, es = V * d * T / MU, e = Math.hypot(ec, es);
    return { near: p / (1 + e), far: e < 1 ? p / (1 - e) : 1e9, turn: e < 1e-4 ? a : a - Math.atan2(es, ec) };
  }
  /** The largest push that keeps the orbit in the picture, and out of the middle of the Earth. */
  const fits = (dv) => { let v = dv; while (Math.abs(v) > 1e-9) { const o = after(orbit, place.a, v); if (o.far <= FAR && o.near >= 4) break; v = snap(v - Math.sign(v) * 0.05, 0.05); } return v || 0; };
  const here = () => ({ r: at(orbit, place.a), a: place.a });

  const W = 360, H = 300, CX = 180, CY = 150, svg = stage.svg(W, H, 'The Earth with an orbit around it, and a spacecraft on the orbit');
  const X = (r, a) => CX + r * ZOOM * Math.cos(a), Y = (r, a) => CY - r * ZOOM * Math.sin(a);
  svg.add('circle', { cx: CX, cy: CY, r: AIR * ZOOM + 3, class: 'a area plain', style: 'fill-opacity:.25' });
  svg.add('circle', { cx: CX, cy: CY, r: EARTH * ZOOM, class: 'a area' });
  svg.add('path', { d: `M${CX - 12} ${CY - 24}q14 -6 20 2t-4 12t-10 8t-12 -8zM${CX + 2} ${CY + 8}q10 -4 14 4t-8 12t-6 -16z`, class: 'd area plain', style: 'fill-opacity:.6' });
  const path = svg.add('path', { class: 'a bold' }), plan = svg.add('path', { class: 'e bold dashed' });
  const nearWord = svg.add('text', { class: 'middle' }), farWord = svg.add('text', { class: 'strong middle' });
  const ticks = [svg.add('circle', { r: 4, class: 'f solid' }), svg.add('circle', { r: 4, class: 'f solid' })], burns = svg.add('path', { class: 'c bold' });
  const arrow = svg.arrow('e heavy'), jet = svg.add('path', { class: 'c area' });
  const halo = svg.add('circle', { r: 15, class: 'e halo' }), craft = svg.add('path', { d: 'M9 0L-5 -7V7Z', class: 'e grip', style: 'stroke-width:2' });
  const ellipse = (o) => `${Array.from({ length: 73 }, (_, k) => { const a = o.turn + k / 72 * TAU, r = at(o, a); return `${k ? 'L' : 'M'}${round(X(r, a), 1)} ${round(Y(r, a), 1)}`; }).join('')}Z`;
  const km = (r) => `${Math.round(r * 10) * 100}`.replace(/(\d)(\d{3})$/, '$1 $2');
  function draw() {
    const p = here(), x = X(p.r, p.a), y = Y(p.r, p.a), [t, r] = split(orbit, p.a), dirX = -Math.sin(p.a) * t + Math.cos(p.a) * r, dirY = -(Math.cos(p.a) * t + Math.sin(p.a) * r), l = Math.hypot(dirX, dirY), u = [dirX / l, dirY / l];
    const show = push ? after(orbit, p.a, push) : orbit;
    svg.set(path, { d: ellipse(orbit) });
    svg.set(plan, { d: push ? ellipse(show) : '' });
    svg.set(craft, { transform: `translate(${round(x, 1)} ${round(y, 1)}) rotate(${round(Math.atan2(u[1], u[0]) * 360 / TAU)})` });
    svg.set(halo, { cx: x, cy: y });
    const s = Math.sign(push), len = 20 + Math.abs(push) * 32;
    if (push) arrow.to(x + u[0] * s * 15, y + u[1] * s * 15, x + u[0] * s * len, y + u[1] * s * len); else arrow.show(false);
    svg.set(jet, { d: push ? `M${x - u[0] * s * 9 - u[1] * 4} ${y - u[1] * s * 9 + u[0] * 4}L${x - u[0] * s * 24} ${y - u[1] * s * 24}L${x - u[0] * s * 9 + u[1] * 4} ${y - u[1] * s * 9 - u[0] * 4}Z` : '' });
    svg.set(burns, { d: fired.slice(-3).map(([q, a]) => `M${round(X(q, a) - 4, 1)} ${round(Y(q, a) - 4, 1)}l8 8m0 -8l-8 8`).join('') });
    const oval_ = oval(show) > 0.015, ends = [[show.near, show.turn], [show.far, show.turn + Math.PI]];
    ticks.forEach((e, k) => { svg.show(e, oval_); svg.set(e, { cx: X(...ends[k]), cy: Y(...ends[k]) }); });
    // The words stand inside the orbit, by their points, and keep away from the craft.
    const word = (e, q, a, text) => { svg.show(e, oval_ || e === farWord); const wide = 3 * Math.abs(Math.cos(a)), d = e === nearWord ? q + 5.4 + wide : q - 3.6 - wide, wx = limit(X(d, a), 40, W - 40), wy = limit(Y(d, a) + 5, 14, H - 4); svg.set(e, { x: wx, y: wy }, text); };
    word(farWord, show.far, oval_ ? show.turn + Math.PI : Math.PI / 2, km(show.far));
    svg.show(nearWord, oval_ && show.near > 7);
    if (show.near > 7) word(nearWord, show.near, show.turn, km(show.near));
  }
  stage.drawn(draw);
  const shown = () => (push ? after(orbit, place.a, push) : orbit);
  stage.numbers(() => `near side **${km(Math.max(shown().near, 0))} km** | far side **${km(shown().far)} km** | speed here [a:${say(speed(orbit, place.a), 1)} km/s]`);
  const DEG = TAU / 360, angle = () => Math.round((((place.a - orbit.turn) / DEG) % 360 + 360) % 360);
  function put(a) {
    if (lap || down) return;
    // Near one of the two ends it goes exactly there.
    let d = ((a - orbit.turn) / DEG % 360 + 360) % 360;
    if (oval(orbit) > 0.01) for (const e of [0, 180, 360]) if (Math.abs(d - e) < 7) d = e;
    place = { a: orbit.turn + d * DEG };
    push = fits(push);
  }
  stage.handle({
    at: () => { const p = here(); return [X(p.r, p.a), Y(p.r, p.a)]; }, to: (x, y) => put(Math.atan2(CY - y, x - CX)),
    axes: [{ label: 'Where the craft is, in degrees from the nearest point', min: 0, max: 360, step: 5, get: angle, set: (v) => put(orbit.turn + v * DEG), say: (v) => `${Math.round(v)}°` }],
  });
  stage.slider({ label: 'Push: back or forward', color: 'e', min: -1.5, max: 1.5, step: 0.05, get: () => push, set: (v) => { if (!lap && !down) push = fits(snap(v, 0.05)); }, say: (v) => (v ? `${say(Math.abs(v))} km/s ${v > 0 ? 'forward' : 'back'}` : 'none') });
  // After a push the craft flies once around: it comes back to where it was.
  const run = stage.motion((s) => {
    if (!lap) { run.rest(); return; }
    const r = at(orbit, place.a), turn = Math.sqrt(MU * long(orbit) * (1 - oval(orbit) ** 2)) / r / r, rate = turn / Math.sqrt(MU / long(orbit) ** 3) * TAU / 3.2 * s;
    lap.left -= rate;
    place = { a: place.a + Math.min(rate, rate + lap.left) };
    if (lap.left <= 0 || (down && at(orbit, place.a) <= AIR)) { lap = null; stage.update(); } else draw();
  }, { go: false, held: false });
  function fire(fly = true) {
    if (!push || lap || down) return;
    const p = here();
    orbit = after(orbit, p.a, push);
    fired.push([p.r, p.a]);
    push = 0;
    down = orbit.near <= AIR;
    if (fly && !stage.calm) { lap = { left: TAU }; run.go(); } else if (down) place = { a: orbit.turn };
  }
  const fresh = (o = { near: START, far: START, turn: -Math.PI / 2 }, a = -Math.PI / 2) => { orbit = { ...o }; place = { a }; push = 0; fired = []; lap = null; down = false; };
  stage.buttons([['Fire', () => fire()], ['Start again', () => fresh()]]);
  const Q = Math.PI / 2;
  return {
    checks: { rise: () => !lap && fired.length > 0 && orbit.far >= 20, round: () => !lap && fired.length > 0 && oval(orbit) < 0.03 && orbit.near > 18, down: () => !lap && down },
    solve: {
      rise: () => { fresh(); push = 0.9; fire(false); stage.update(); },
      round: () => { fresh(); push = 0.9; fire(false); place = { a: orbit.turn + Math.PI }; push = 0.75; fire(false); stage.update(); },
      down: () => { fresh({ near: 24, far: 24, turn: Q }, Q); push = -1.45; fire(false); stage.update(); },
    },
    film: {
      rise: async (m) => { await m.set(1, 0.9); await m.press('Fire', 3.5); },
      round: async (m) => { await m.set(0, 180); await m.set(1, 0.75); await m.press('Fire', 3.5); },
      down: async (m) => { await m.set(1, -1.45); await m.press('Fire', 2.5); },
    },
  };
});
