// Satellites and one clock: each satellite gives the phone an arc. The phone's clock is wrong, so all arcs are wrong by the same length. A finger pulls them together,
// until they meet in one point. In the plane three satellites are enough for place and clock; in space it takes four. All lengths are to scale.
visual('earth-where-signals', (stage) => {
  const W = 360, H = 300, KM = 90, MS = 300 / KM; // KM: kilometers for each unit. MS: units that light runs in a millisecond
  const EARTH = [180, 325], R = 6371 / KM, ORBIT = 26560 / KM, SLOW = 14; // SLOW: by how many milliseconds the clock of the phone is behind
  const on = (r, d) => [EARTH[0] + r * Math.sin(d * TAU / 360), EARTH[1] - r * Math.cos(d * TAU / 360)];
  const PHONE = on(R, -11), ALL = [['A', 'a', -30], ['B', 'b', 2], ['C', 'c', 30]].map(([name, color, d]) => { const p = on(ORBIT, d); return { name, color, p, far: Math.hypot(p[0] - PHONE[0], p[1] - PHONE[1]) }; });
  let fix = 0, count = 2; // fix: by how many milliseconds the clock was put forward
  const reach = (s, f = fix) => s.far + (f - SLOW) * MS;
  /** Where the arcs of two satellites cross, on the side of the Earth. */
  const cross = (s, t, f = fix) => {
    const [r, q] = [reach(s, f), reach(t, f)], dx = t.p[0] - s.p[0], dy = t.p[1] - s.p[1], d = Math.hypot(dx, dy), a = (r * r - q * q + d * d) / (2 * d), h = Math.sqrt(Math.max(0, r * r - a * a));
    return [s.p[0] + (a * dx - h * dy) / d, s.p[1] + (a * dy + h * dx) / d];
  };
  const P = cross(ALL[0], ALL[1], 7), meets = () => fix === SLOW;

  const svg = stage.svg(W, H, 'The Earth at the bottom and satellites high above it. Around each satellite is an arc on which the phone could be');
  const clip = svg.add('clipPath', { id: 'where-signals' });
  clip.append(svg.add('rect', { x: 0, y: 0, width: W, height: H, rx: 10 }));
  const all = svg.group({ 'clip-path': 'url(#where-signals)' });
  all.add('rect', { x: 0, y: 0, width: W, height: H, class: 'f area plain', style: 'fill-opacity:.1' });
  all.add('circle', { cx: EARTH[0], cy: EARTH[1], r: R, class: 'd area', style: 'fill-opacity:.35' });
  svg.add('text', { x: EARTH[0], y: H - 8, class: 'middle' }, 'Earth');
  const arcs = ALL.map((s) => all.add('circle', { cx: s.p[0], cy: s.p[1], class: `${s.color} bold` }));
  const spokes = ALL.map((s) => all.add('path', { class: `${s.color} dashed`, style: 'stroke-opacity:.6' }));
  const sats = ALL.map((s) => {
    const g = svg.group({ transform: `translate(${round(s.p[0])} ${round(s.p[1])})` });
    g.add('path', { d: 'M-17 -4h11v8h-11zM6 -4h11v8h-11z', class: `${s.color} area` });
    g.add('rect', { x: -5, y: -6, width: 10, height: 12, rx: 2, class: `${s.color} solid` });
    g.add('text', { x: 0, y: 24, class: `${s.color} strong middle` }, s.name);
    return g;
  });
  const mark = svg.group();
  mark.add('circle', { cx: P[0], cy: P[1], r: 10, class: 'dashed', style: 'stroke:var(--text);stroke-width:2' });
  mark.add('text', { x: P[0], y: P[1] + 26, class: 'strong middle' }, 'P');
  const dots = [[0, 1], [0, 2], [1, 2]].map(() => svg.add('circle', { r: 4, style: 'fill:var(--text);stroke:var(--card);stroke-width:1' }));
  const phone = svg.group({ transform: `translate(${round(PHONE[0])} ${round(PHONE[1])})` });
  phone.add('circle', { r: 17, class: 'e area' });
  phone.add('rect', { x: -5, y: -9, width: 10, height: 18, rx: 2.5, class: 'e solid', style: 'stroke:var(--card)' });
  const halo = svg.add('circle', { r: 14, class: 'b halo' }), grip = svg.add('circle', { r: 8, class: 'b grip' });

  const LEAN = 17 * TAU / 360, hold = () => { const s = ALL[1], r = reach(s); return [s.p[0] + r * Math.sin(LEAN), s.p[1] + r * Math.cos(LEAN)]; };
  function draw() {
    ALL.forEach((s, i) => {
      const seen = i < count, r = reach(s);
      for (const e of [arcs[i], spokes[i], sats[i]]) svg.show(e, seen);
      svg.set(arcs[i], { r });
      // The dashed line goes from the satellite toward where its arc meets the next one.
      if (!seen) return;
      const [x, y] = i < 2 ? cross(ALL[0], ALL[1]) : cross(ALL[1], s);
      svg.set(spokes[i], { d: `M${s.p[0]} ${s.p[1] + 30}L${x} ${y}` });
    });
    [[0, 1], [0, 2], [1, 2]].forEach(([i, k], n) => {
      const [cx, cy] = cross(ALL[i], ALL[k]);
      svg.set(dots[n], { cx, cy });
      svg.show(dots[n], k < count && !(count === 3 && meets()));
    });
    svg.show(mark, count === 2);
    svg.show(phone, count === 3 && meets());
    const [x, y] = hold();
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
  }
  stage.drawn(draw);
  stage.numbers(() => (fix ? `Clock put forward by ${fix} ms | Each arc ${fix * 300} km longer` : 'Clock as it is in the phone'));
  const set = (v) => { fix = limit(Math.round(v), 0, 22); }, GOALS = [7, SLOW];
  /** A finger is put exactly on the setting that the task asks for when it comes close. */
  const near = (v) => set(Math.abs(v - GOALS[count - 2]) < 1.3 ? GOALS[count - 2] : v);
  stage.handle({
    at: hold, way: 'upright', to: (x, y) => near((y - ALL[1].p[1]) / Math.cos(LEAN) / MS - ALL[1].far / MS + SLOW),
    axes: [{ label: 'Put the clock of the phone forward, in milliseconds', min: 0, max: 22, step: 1, get: () => fix, set, say: (v) => `${v} ms` }],
  });
  stage.choice({ label: 'How many satellites', options: ['2 satellites', '3 satellites'], get: () => count - 2, set: (i) => { count = i + 2; } });
  const go = (f, n) => () => { [fix, count] = [f, n]; stage.update(); };
  return {
    checks: { two: () => count === 2 && fix === 7, three: () => count === 3 && meets() },
    solve: { two: go(7, 2), three: go(SLOW, 3) },
  };
});
