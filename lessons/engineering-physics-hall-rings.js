// A hall from the side, and how a clap dies away in it. A finger pulls at the corner of the hall; soft surfaces swallow part of the sound at each
// meeting with a wall. The time until 60 dB are gone is Sabine's formula.
visual('engineering-physics-hall-rings', (stage) => {
  const W = 360, H = 316, M = 8, LEFT = 20, FLOOR = 142, DEEP = 10, HARD = 0.04, SOFT = 0.5, CLAP = 100, GONE = 60;
  let long = 30, high = 12, soft = 10, time = -1;
  const volume = () => long * high * DEEP, walls = () => 2 * (long * high + long * DEEP + high * DEEP);
  const mean = () => HARD + (SOFT - HARD) * soft / 100, swallow = () => mean() * walls(), ring = () => 0.161 * volume() / swallow();
  const svg = stage.svg(W, H, 'A hall from the side with the path of a sound in it, and below how the loudness of a clap falls with time');
  const air = svg.add('rect', { x: LEFT, class: 'a solid plain' }), shell = svg.add('path', { class: 'f heavy' }), cloth = svg.add('path', { class: 'd', style: 'stroke-width:7;stroke-linecap:butt' });
  const path = Array.from({ length: 13 }, () => svg.add('path', { class: 'a bold' }));
  const source = svg.add('circle', { r: 5, class: 'b dot' }), words = svg.add('text', { class: 'middle', y: FLOOR + 17 });
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const plot = stage.plot({ svg, x: [0, 6], y: [40, 100], box: [56, 178, 346, 290], xStep: 1, yStep: 20, xName: 's', ySay: (v) => `${v} dB` });
  const fall = plot.curve(() => 40, 'a bold', 0, 6), end = plot.inside.add('path', { class: 'e dashed bold' }), mark = svg.add('text', { class: 'e strong middle', y: plot.Y(40) - 8 }), dot = svg.add('circle', { r: 7, class: 'a dot' });
  const corner = () => [LEFT + long * M, FLOOR - high * M];
  function draw() {
    const [x, y] = corner(), t = ring(), at = (s) => CLAP - GONE * s / t, now = time < 0 ? null : at(time);
    svg.set(air, { y, width: x - LEFT, height: FLOOR - y, style: `fill-opacity:${now === null ? 0.06 : round(0.06 + 0.4 * limit((now - 40) / 60, 0, 1), 3)}` });
    const box = `M${LEFT} ${FLOOR}V${y}H${x}V${FLOOR}Z`;
    svg.set(shell, { d: box });
    svg.set(cloth, { d: box, style: `stroke-width:7;stroke-linecap:butt;stroke-dasharray:${round(24 * soft / 100, 1)} ${round(24 - 24 * soft / 100, 1)}` });
    svg.show(cloth, soft > 0);
    // One piece of the sound, thinner after each wall.
    let px = 4, py = 1.5, vx = 0.83, vy = 0.56;
    svg.set(source, { cx: LEFT + px * M, cy: FLOOR - py * M });
    path.forEach((p, i) => {
      const s = Math.min((vx > 0 ? long - px : px) / Math.abs(vx), (vy > 0 ? high - py : py) / Math.abs(vy)), qx = px + vx * s, qy = py + vy * s, left = (1 - mean()) ** i;
      svg.set(p, { d: `M${round(LEFT + px * M, 1)} ${round(FLOOR - py * M, 1)}L${round(LEFT + qx * M, 1)} ${round(FLOOR - qy * M, 1)}`, style: `stroke-opacity:${round(left, 3)};stroke-width:${round(0.6 + 2.2 * left, 2)}` });
      if (qx < 1e-6 || qx > long - 1e-6) vx = -vx;
      if (qy < 1e-6 || qy > high - 1e-6) vy = -vy;
      [px, py] = [limit(qx, 0, long), limit(qy, 0, high)];
    });
    svg.set(words, { x: Math.max(70, (LEFT + x) / 2) }, `${say(long)} m long, ${say(high, 1)} m high`);
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
    fall.redo(at, 0, Math.min(6, t));
    svg.set(end, { d: `M${round(plot.X(Math.min(t, 7)), 1)} ${plot.top}V${plot.bottom}` });
    svg.set(mark, { x: limit(plot.X(t) + 26, 70, 318), y: plot.top + 30 }, t <= 6 ? `${say(t, 1)} s` : 'longer');
    svg.show(dot, now !== null);
    if (now !== null) svg.set(dot, { cx: plot.X(time), cy: plot.Y(now) });
  }
  const clap = stage.motion((s) => { time += s; if (time >= Math.min(6, ring())) { time = -1; clap.rest(); } draw(); }, { go: false });
  const change = (l, h) => { long = limit(Math.round(l), 6, 40); high = limit(snap(h, 0.5), 3, 15); time = -1; clap.rest(); };
  stage.drawn(draw);
  stage.handle({
    at: corner, to: (x, y) => change((x - LEFT) / M, (FLOOR - y) / M),
    axes: [
      { label: 'Length of the hall', min: 6, max: 40, step: 1, get: () => long, set: (v) => change(v, high), say: (v) => `${v} m` },
      { label: 'Height of the hall', min: 3, max: 15, step: 0.5, get: () => high, set: (v) => change(long, v), say: (v) => `${v} m` },
    ],
  });
  stage.numbers(() => `V = ${volume()} m³ | A ≈ ${say(swallow(), 0)} m² | **T ≈ ${say(ring(), 1)} s**`);
  stage.slider({ label: 'Soft surfaces', color: 'd', min: 0, max: 80, step: 5, get: () => soft, set: (v) => { soft = v; time = -1; clap.rest(); }, say: (v) => `${v}% of all walls` });
  stage.buttons([['Clap', () => { if (stage.calm) return; time = 0; clap.go(); }]]);
  const go = (l, h, s) => () => { change(l, h); soft = s; stage.update(); };
  return {
    checks: {
      concert: () => volume() >= 3000 && ring() > 1.75 && ring() < 2.25, lesson: () => long <= 10 && ring() > 0.45 && ring() < 0.75, bare: () => long <= 10 && soft === 0,
    },
    solve: { concert: go(30, 12, 30), lesson: go(10, 3, 45), bare: go(10, 3, 0) },
  };
});
