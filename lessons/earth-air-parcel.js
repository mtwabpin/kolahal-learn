// A parcel of air between a High and a Low in the north, at 45°. The finger gives it its first speed, and the path for a day is calculated: a steady push toward the Low, a turning push to
// the right that grows with the speed, and near the ground friction. Where the pushes cancel, the path is straight.
visual('earth-air-parcel', (stage) => {
  const W = 360, H = 300, F = 1.031e-4, ALONG = 10, FROM = [64, 172], EACH = 6, KM = 4, STEP = 300, LONG = 288; // m/s of the balanced wind; units for each m/s; km for each unit; a step of 300 s, for a day
  let v0 = [0, 8], low = false; // the first speed: to the right and up, in m/s; low: near the ground

  // ---- The numbers ----
  const drag = () => (low ? F / 2 : 0);
  /** How the speed changes, in m/s². */
  const pull = ([u, v]) => [F * v - drag() * u, F * ALONG - F * u - drag() * v];
  function path() {
    let [x, y] = [0, 0], v = [...v0];
    const out = [[0, 0, ...v]];
    for (let i = 0; i < LONG; i++) {
      const a = pull(v), m = pull([v[0] + a[0] * STEP / 2, v[1] + a[1] * STEP / 2]), half = [v[0] + a[0] * STEP / 2, v[1] + a[1] * STEP / 2];
      x += half[0] * STEP / 1000 / KM; y += half[1] * STEP / 1000 / KM;
      v = [v[0] + m[0] * STEP, v[1] + m[1] * STEP];
      out.push([x, y, ...v]);
    }
    return out;
  }
  const best = () => (low ? [8, 4] : [ALONG, 0]), off = () => Math.hypot(v0[0] - best()[0], v0[1] - best()[1]);

  const svg = stage.svg(W, H, 'Lines of equal pressure with a High below and a Low above, a parcel of air with an arrow for its first speed, and its path in a day');
  const clip = svg.add('clipPath', { id: 'air-parcel' });
  clip.append(svg.add('rect', { x: 2, y: 2, width: W - 4, height: H - 4, rx: 12 }));
  const map = svg.group({ 'clip-path': 'url(#air-parcel)' });
  map.add('rect', { x: 0, y: 0, width: W, height: H, class: 'f area plain', style: 'fill-opacity:.1' });
  for (const [y, p] of [[32, 1000], [113, 1004], [194, 1008], [275, 1012]]) { map.add('path', { d: `M0 ${y}H${W}`, style: 'stroke:var(--muted);stroke-width:1.2' }); map.add('text', { x: W - 8, y: y - 5, class: 'end' }, p === 1000 ? '1000 hPa' : String(p)); }
  map.add('text', { x: 16, y: 25, class: 'strong', style: 'fill:var(--text)' }, 'Low'); map.add('text', { x: 16, y: 292, class: 'strong', style: 'fill:var(--text)' }, 'High');
  const way = map.add('path', { class: 'd heavy' }), hours = map.add('path', { class: 'd solid plain' }), rider = map.add('circle', { r: 7, class: 'd dot' });
  const push = svg.arrow('c bold'), turn = svg.arrow('a bold'), rub = svg.arrow('b bold'), speed = svg.arrow('e heavy');
  const start = svg.add('circle', { cx: FROM[0], cy: FROM[1], r: 5, class: 'dot' }), halo = svg.add('circle', { r: 15, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const X = (x) => FROM[0] + x, Y = (y) => FROM[1] - y, tip = () => [FROM[0] + v0[0] * EACH, FROM[1] - v0[1] * EACH];
  let run = 0, list = path(), before = '';
  function draw() {
    const key = `${v0} ${low}`;
    if (key !== before) {
      before = key;
      list = path();
      svg.set(way, { d: list.filter((_, i) => i % 6 === 0).map(([x, y], i) => `${i ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(y).toFixed(1)}`).join('') });
      svg.set(hours, { d: list.filter((_, i) => i && i % 36 === 0).map(([x, y]) => `M${round(X(x) - 4.5, 1)} ${round(Y(y), 1)}a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0 -9 0Z`).join('') });
    }
    // All pushes to one scale: that toward the Low is 44 long.
    const k = 4.4, [u, v] = v0, [x, y] = FROM, r = low ? k / 2 : 0;
    push.to(x, y, x, y - ALONG * k);
    turn.to(x, y, x + v * k, y + u * k);
    rub.to(x, y, x - u * r, y + v * r);
    const [tx, ty] = tip();
    speed.to(x, y, tx, ty, 13);
    for (const e of [halo, grip]) svg.set(e, { cx: tx, cy: ty });
    const p = list[Math.min(LONG, Math.floor(run))];
    svg.set(rider, { cx: X(p[0]), cy: Y(p[1]) });
    svg.show(rider, !stage.calm && run > 0);
    svg.set(start, {});
  }
  stage.drawn(draw);
  stage.motion((s) => { run = (run + s * 48) % (LONG + 60); draw(); });
  const end = () => (off() < 0.3 ? 'a straight path' : off() <= 0.8 ? 'nearly a straight path' : low ? 'it swings, and nears the Low' : 'it swings along the lines');
  stage.numbers(() => `Start: **${say(Math.hypot(...v0), 1)} m/s** | ${end()}`);
  const set = (u, v) => { const s = Math.hypot(u, v), k = s > 14 ? 14 / s : 1; v0 = [snap(u * k, 0.5), snap(v * k, 0.5)]; if (v0[0] < -8) v0[0] = -8; run = 0; };
  stage.handle({
    at: tip, to: (x, y) => set((x - FROM[0]) / EACH, (FROM[1] - y) / EACH),
    axes: [
      { label: 'Speed along the lines', min: -8, max: 14, step: 0.5, get: () => v0[0], set: (u) => set(u, v0[1]), say: (v) => `${v} meters per second, ${end()}` },
      { label: 'Speed toward the Low', min: -14, max: 14, step: 0.5, get: () => v0[1], set: (v) => set(v0[0], v), say: (v) => `${v} meters per second, ${end()}` },
    ],
  });
  stage.choice({ label: 'Where the air is', options: ['High up', 'Near the ground'], get: () => (low ? 1 : 0), set: (i) => { low = !!i; run = 0; } });
  const solve = (u, v, l) => () => { v0 = [u, v]; low = l; run = 0; stage.update(); };
  return {
    checks: { rest: () => !stage.held && !low && Math.hypot(...v0) < 0.8, straight: () => !stage.held && !low && off() <= 0.8, ground: () => !stage.held && low && off() <= 0.8 },
    solve: { rest: solve(0, 0, false), straight: solve(10, 0, false), ground: solve(8, 4, true) },
  };
});
