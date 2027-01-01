// Two double pendulums, one behind the other. They are let go from nearly the same height: the second 0.1° higher. Lifted a little they stay together, lifted high they part within seconds.
visual('math-chaos-two-arms', (stage) => {
  const W = 360, H = 324, PX = 180, PY = 122, S = 54, G = 9.81, HAIR = 0.1, END = 10, FINE = 32, RATE = 60; // S: units for 1 m. FINE: steps of the calculation in a 60th of a second
  const PARTED = 0.5, L = 30, R = 348, TOP = 266, BASE = 304; // they have parted when their ends are half a meter from each other. The rest is the strip below
  let lift = 90, t = 0, before = null, runs = []; // runs: from where they were let go, one after another

  // ---- The motion: two arms of 1 m with equal weights at their ends, no friction. Angles from straight down, in radians ----
  const slope = ([a, b, u, v]) => {
    const d = a - b, s = Math.sin(d), c = Math.cos(d), k = 3 - Math.cos(2 * d);
    return [u, v, (-3 * G * Math.sin(a) - G * Math.sin(a - 2 * b) - 2 * s * (v * v + u * u * c)) / k, 2 * s * (2 * u * u + 2 * G * Math.cos(a) + v * v * c) / k];
  };
  const step = (x, h) => {
    const plus = (d, k) => x.map((w, i) => w + d[i] * k), a = slope(x), b = slope(plus(a, h / 2)), c = slope(plus(b, h / 2)), d = slope(plus(c, h));
    return x.map((w, i) => w + h / 6 * (a[i] + 2 * b[i] + 2 * c[i] + d[i]));
  };
  // Checked with a calculation of 33 digits: up to second 10, every place is right to less than 1 cm, from all heights that can be chosen.
  const run = (degrees) => { let x = [degrees * TAU / 360, degrees * TAU / 360, 0, 0]; const list = [x]; for (let k = 0; k < END * RATE; k++) { for (let n = 0; n < FINE; n++) x = step(x, 1 / RATE / FINE); list.push(x); } return list; };
  const elbow = ([a]) => [Math.sin(a), Math.cos(a)], end = ([a, b]) => [Math.sin(a) + Math.sin(b), Math.cos(a) + Math.cos(b)];
  const known = new Map();
  /** Both motions from a height, how far their ends are apart at each time, and when they part (Infinity if they don't). */
  const motion = () => {
    if (!known.has(lift)) {
      const one = run(lift), two = run(lift + Math.sign(lift) * HAIR), gap = one.map((x, k) => { const p = end(x), q = end(two[k]); return Math.hypot(p[0] - q[0], p[1] - q[1]); }), k = gap.findIndex((g) => g > PARTED);
      known.set(lift, { one, two, gap, parted: k < 0 ? Infinity : k / RATE });
    }
    return known.get(lift);
  };
  const at = (k = Math.round(t * RATE)) => (t || k ? [motion().one[k], motion().two[k], motion().gap[k]] : [[lift * TAU / 360, lift * TAU / 360], [(lift + Math.sign(lift) * HAIR) * TAU / 360, (lift + Math.sign(lift) * HAIR) * TAU / 360], 2 * HAIR * TAU / 360]);

  const svg = stage.svg(W, H, 'Two double pendulums, one behind the other, and below how far apart their ends are over time');
  const old = svg.add('path', { class: 'f', style: 'stroke-width:5;stroke-opacity:.45;stroke-linejoin:round' }), trails = ['c', 'a'].map((c) => svg.add('path', { class: c, style: 'stroke-width:2;stroke-opacity:.75;stroke-linejoin:round' }));
  const from = svg.add('path', { class: 'f dashed' });
  const arms = ['c', 'a'].map((c) => ({ line: svg.add('path', { class: `${c} heavy`, style: 'stroke-linejoin:round' }), balls: [7, 10].map((r) => svg.add('circle', { r, class: `${c} dot` })) }));
  svg.add('circle', { cx: PX, cy: PY, r: 5, class: 'f dot' });
  const halo = svg.add('circle', { r: 15, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  // The strip: how far apart, from 0 to 4 m.
  const X = (s) => L + s / END * (R - L), Y = (m) => BASE - m / 4 * (BASE - TOP);
  svg.add('path', { d: `M${L} ${BASE}H${R}`, class: 'axis' });
  const graph = svg.add('path', { class: 'b bold', style: 'stroke-linejoin:round' }), cross = svg.add('path', { class: 'c dashed' });
  for (const s of [0, 5, 10]) svg.add('text', { x: X(s), y: 258, class: s ? 'middle' : '', style: 'paint-order:stroke;stroke:var(--card);stroke-width:4px' }, s ? `${s} s` : 'Apart:');
  const timeHalo = svg.add('circle', { cy: BASE, r: 14, class: 'b halo' }), timeGrip = svg.add('circle', { cy: BASE, r: 8, class: 'b grip' });

  const see = ([x, y]) => `${(PX + x * S).toFixed(1)} ${(PY + y * S).toFixed(1)}`;
  const path = (list) => (list.length > 1 ? `M${list.map((x) => see(end(x))).join('L')}` : '');
  const start = () => [PX + 2 * S * Math.sin(lift * TAU / 360), PY + 2 * S * Math.cos(lift * TAU / 360)];
  stage.drawn(() => {
    const k = Math.round(t * RATE), [one, two] = at();
    [two, one].forEach((x, i) => {
      const p = elbow(x), q = end(x), { line, balls } = arms[i];
      svg.set(line, { d: `M${PX} ${PY}L${see(p)}L${see(q)}` });
      [p, q].forEach(([u, v], n) => svg.set(balls[n], { cx: PX + u * S, cy: PY + v * S }));
      svg.set(trails[i], { d: t ? path(motion()[i ? 'one' : 'two'].slice(Math.max(0, k - 80), k + 1)) : '' });
    });
    svg.set(old, { d: before && before.lift === lift ? path(motion().one.slice(0, before.k + 1)) : '' });
    const [x, y] = start();
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
    svg.set(from, { d: t ? `M${PX} ${PY}L${round(x, 1)} ${round(y, 1)}` : '' });
    svg.set(graph, { d: t ? motion().gap.slice(0, k + 1).map((g, i) => (i % 3 && i !== k ? '' : `${i ? 'L' : 'M'}${X(i / RATE).toFixed(1)} ${Y(g).toFixed(1)}`)).join('') : '' });
    svg.set(cross, { d: t && t >= motion().parted ? `M${X(motion().parted)} ${TOP}V${BASE}` : '' });
    for (const e of [timeHalo, timeGrip]) svg.set(e, { cx: X(t) });
  });
  const words = (m) => (m < 0.01 ? 'less than 1 cm' : m < 1 ? `≈ ${Math.round(m * 100)} cm` : `≈ ${say(m, 1)} m`);
  stage.numbers(() => `lifted to ${Math.abs(lift)}° | time ${t.toFixed(1)} s | [b:apart ${words(at()[2])}]`);

  const go = stage.motion((s) => { setTime(t + s); stage.update(); if (t >= END) go.rest(); }, { go: false });
  const setTime = (v) => { t = limit(Math.round(v * RATE) / RATE, 0, END); };
  const setLift = (v) => { let a = Math.round(v / 5) * 5; a = (a < 0 ? -1 : 1) * limit(Math.abs(a), 20, 170); go.rest(); t = 0; if (a !== lift) { lift = a; before = null; runs = []; } };
  function letGo() {
    const last = runs.at(-1);
    if (last === lift && t > 0) before = { lift, k: Math.round(Math.max(t, before?.k / RATE || 0) * RATE) };
    runs.push(lift);
    t = 0;
    if (stage.calm) t = END; else go.go();
  }
  stage.handle({
    at: start, to: (x, y) => setLift(Math.atan2(x - PX, y - PY) * 360 / TAU),
    axes: [{ label: 'How far they are lifted, in degrees from straight down', min: -170, max: 170, step: 5, get: () => lift, set: setLift, say: (v) => `${say(v)} degrees` }],
  });
  stage.handle({ at: () => [X(t), BASE], to: (x) => { go.rest(); setTime((x - L) / (R - L) * END); }, way: 'sideways', axes: [{ label: 'Time since they were let go', min: 0, max: END, step: 0.1, get: () => round(t, 1), set: (v) => { go.rest(); setTime(v); }, say: (v) => `${say(v, 1)} seconds, apart ${words(at()[2])}` }] });
  stage.buttons([['Let go', letGo]]);
  const high = () => Math.abs(lift) >= 120, apart = () => t > 0 && t >= motion().parted;
  const play = (a, n) => () => { setLift(a); if (n > 1) { runs = [lift]; t = Math.min(END, motion().parted + 1); before = { lift, k: Math.round(t * RATE) }; } runs.push(lift); go.rest(); setTime(Math.abs(a) > 60 ? motion().parted + 0.4 : END); stage.update(); };
  const film = (a, wait) => async (f) => { if (lift !== a) await f.set(0, a); await f.press('Let go', wait); };
  return {
    checks: {
      wild: () => high() && runs.length > 0 && apart() && !stage.held,
      again: () => high() && runs.length > 1 && !!before && apart() && !stage.held,
      calm: () => Math.abs(lift) <= 45 && runs.length > 0 && t >= END && !stage.held,
    },
    solve: { wild: play(150, 1), again: play(150, 2), calm: play(40, 1) },
    film: { wild: film(150, 3.7), again: film(150, 3.7), calm: async (f) => { await film(40, 2.5)(f); await f.set(1, END); } },
  };
});
