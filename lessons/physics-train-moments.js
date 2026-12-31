// At the same time for whom: a flash in the middle of a train runs to both walls. The moments are stacked, the later the higher.
// One finger tilts the stack (the train's speed), another moves the line that is one moment on the platform.
visual('physics-train-moments', (stage) => {
  // Lengths in units of the drawing, and times in the way that light goes in them: light runs at 45 degrees.
  const HALF = 70, LONG = 165, FAST = 0.6;
  let v = 0, now = 34;
  /** Half the length of the train, seen from the platform: shorter when it moves. */
  const half = () => HALF * Math.sqrt(1 - v * v);
  /** When the light meets the left wall and the right one. The one that comes to meet it is first. */
  const hits = () => [half() / (1 + v), half() / (1 - v)];

  const W = 360, H = 296, MX = 180, Y0 = 262, X = (x) => MX + x, Y = (t) => Y0 - t, SIDE = 13;
  const svg = stage.svg(W, H, 'A train drawn at moments one above the other, with a flash of light that runs from its middle to both walls');
  const stack = svg.group();
  svg.add('text', { x: 14, y: 286 }, 'platform');
  svg.add('line', { x1: 0, x2: W, y1: Y0 + 9, y2: Y0 + 9, class: 'f heavy' });
  svg.add('text', { x: 352, y: 286, class: 'end' }, 'later is higher up');
  const walls = ['c', 'a'].map((c) => svg.add('line', { class: `${c} bold` })), rays = [0, 1].map(() => svg.add('line', { class: 'b', style: 'stroke-width:3' }));
  const same = svg.add('line', { class: 'e bold dashed' }), sameName = svg.group();
  sameName.add('line', { x1: 92, x2: 118, y1: 16, y2: 16, class: 'e bold dashed' });
  sameName.add('text', { x: 128, y: 20, class: 'e' }, 'one moment on the train');
  const line = svg.add('line', { x1: SIDE, x2: W - 4, class: 'd bold' });
  const car = svg.add('rect', { height: 18, rx: 4, class: 'f', style: 'fill:var(--card);stroke-width:2.5' }), ends = ['c', 'a'].map((c) => svg.add('line', { class: `${c} heavy` }));
  const pulses = [0, 1].map(() => svg.add('circle', { r: 5, class: 'b dot' }));
  const stars = ['c', 'a'].map((c) => svg.add('path', { d: 'M0 -11L3 -3L11 0L3 3L0 11L-3 3L-11 0L-3 -3Z', class: `${c} dot`, style: 'stroke-width:1.5' }));
  const knob = [svg.add('circle', { cx: SIDE, r: 8, class: 'd grip' }), svg.add('circle', { cx: SIDE, r: 13, class: 'd halo' })];
  const TOP = LONG + 26, pull = [svg.add('circle', { cy: Y(TOP), r: 8, class: 'f grip' }), svg.add('circle', { cy: Y(TOP), r: 14, class: 'f halo' })], arrow = svg.arrow('f heavy');
  const speed = svg.add('text', { y: Y(TOP) + 5, class: 'strong' });
  const center = () => X(v * TOP);

  function draw() {
    const w = half(), t = hits(), out = [-1, 1];
    stack.clear();
    for (let k = 0; k <= 5; k++) { const s = k * 33; stack.add('rect', { x: X(v * s - w), y: Y(s) - 6, width: 2 * w, height: 12, rx: 3, class: 'f', style: 'stroke-opacity:.45' }); }
    out.forEach((s, i) => {
      const end = Math.min(now, t[i]);
      svg.set(walls[i], { x1: X(s * w), y1: Y(0), x2: X(v * LONG + s * w), y2: Y(LONG) });
      svg.set(rays[i], { x1: X(0), y1: Y(0), x2: X(s * end), y2: Y(end) });
      svg.set(ends[i], { x1: X(v * now + s * w), x2: X(v * now + s * w), y1: Y(now) - 9, y2: Y(now) + 9 });
      svg.set(pulses[i], { cx: X(s * end), cy: Y(now) });
      svg.show(pulses[i], now < t[i]);
      svg.set(stars[i], { transform: `translate(${X(s * t[i])} ${Y(t[i])})` });
      svg.show(stars[i], now >= t[i]);
    });
    svg.set(car, { x: X(v * now - w), y: Y(now) - 9, width: 2 * w });
    svg.set(line, { y1: Y(now), y2: Y(now) });
    for (const e of knob) svg.set(e, { cy: Y(now) });
    for (const e of pull) svg.set(e, { cx: center() });
    arrow.to(center() + Math.sign(v) * 16, Y(TOP), center() + Math.sign(v) * (16 + 60 * Math.abs(v)), Y(TOP));
    if (!v) arrow.show(false);
    svg.set(speed, { x: center() + (v > 0 ? -22 : 22), class: v > 0 ? 'strong end' : 'strong' }, v ? `${say(Math.abs(v))} c` : 'at rest');
    // Through both arrivals, once both have been: the walls are equally far from the middle, so in the train they are at one time.
    const both = now >= Math.max(...t) - 1e-9, a = [-t[0], t[0]], b = [t[1], t[1]], m = (b[1] - a[1]) / (b[0] - a[0]), far = 34;
    svg.show(same, both);
    svg.show(sameName, both);
    svg.set(same, { x1: X(a[0] - far), y1: Y(a[1] - far * m), x2: X(b[0] + far), y2: Y(b[1] + far * m) });
  }
  stage.drawn(draw);
  stage.numbers(() => {
    const [l, r] = hits().map((t) => now >= t - 1e-9);
    return `On the platform it is [d:this moment]. The light has reached ${l && r ? '**both walls**' : l ? 'the [c:left wall] only' : r ? 'the [a:right wall] only' : 'no wall yet'}`;
  });
  const setNow = (t) => { now = limit(Math.round(t), 0, LONG); }, setSpeed = (s) => { v = Math.abs(s) < 0.04 ? 0 : limit(snap(s, 0.05), -FAST, FAST); };
  stage.handle({
    at: () => [SIDE, Y(now)], way: 'upright', to: (x, y) => setNow(Y0 - y),
    axes: [{ label: 'The moment on the platform', min: 0, max: LONG, step: 1, get: () => now, set: setNow, say: (t) => `${say(t / LONG * 100, 0)}%` }],
  });
  stage.handle({
    at: () => [center(), Y(TOP)], way: 'sideways', to: (x) => setSpeed((x - MX) / TOP),
    axes: [{ label: 'The speed of the train, to the right', min: -FAST, max: FAST, step: 0.05, get: () => v, set: setSpeed, say: (s) => `${say(s)} times the speed of light` }],
  });
  const go = (s, t) => () => { [v, now] = [s, t]; stage.update(); };
  return {
    checks: {
      rest: () => v === 0 && now >= HALF,
      left: () => v >= 0.5 && now >= hits()[0] && now < hits()[1],
      right: () => v <= -0.3 && now >= hits()[1] && now < hits()[0],
    },
    solve: { rest: go(0, 84), left: go(0.5, 84), right: go(-0.5, 84) },
  };
});
