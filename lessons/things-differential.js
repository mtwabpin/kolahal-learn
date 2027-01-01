// The gears between two driven wheels. A finger pulls the axle along a road with a curve, and the gears let the outer wheel go farther.
visual('things-differential', (stage) => {
  const TRACK = 1.5, RADIUS = 0.32, STRAIGHT = 7, BEND = 4.2, ARC = BEND * Math.PI / 2, ALL = STRAIGHT + ARC; // m: between the wheels, of a wheel, the road
  const SIDE = 16, PIN = 12; // teeth
  let at = 0, stiff = 0;
  /** How far the left and the right wheel have come when the middle of the axle is at [s]. The curve is to the left. */
  const ways = (s = at) => { const turned = Math.max(0, s - STRAIGHT) / BEND; return [s - turned * TRACK / 2, s + turned * TRACK / 2]; };
  /** How far each has turned, in radians: with one bar both the same. */
  const turns = () => (stiff ? [at, at] : ways()).map((m) => m / RADIUS);

  const W = 360, H = 326, M = 20, X0 = 34, Y0 = 138, CX = X0 + STRAIGHT * M, CY = Y0 - BEND * M;
  const svg = stage.svg(W, H, 'A road with a curve and a driven axle on it, and below it the gears between the two wheels');
  /** The place on the road at [s], and the way it goes there. */
  function spot(s, side = 0) {
    if (s <= STRAIGHT) return [X0 + s * M, Y0 + side * M, 0];
    const a = (s - STRAIGHT) / BEND, r = (BEND + side) * M;
    return [CX + r * Math.sin(a), CY + r * Math.cos(a), -a];
  }
  const line = (from, to, side) => { const n = Math.max(2, Math.ceil((to - from) * 3)); return `M${Array.from({ length: n + 1 }, (_, i) => spot(from + (to - from) * i / n, side).slice(0, 2).map((v) => round(v, 1)).join(' ')).join('L')}`; };
  svg.add('path', { d: line(0, ALL, 0), class: 'f', style: 'stroke-width:54;stroke-opacity:.16;stroke-linecap:butt' });
  const traces = ['a', 'b'].map((c, i) => svg.add('path', { class: `${c} bold`, style: 'stroke-linecap:butt' })), scratch = svg.add('path', { class: 'c', style: 'stroke-width:7;stroke-dasharray:2 4;stroke-linecap:butt' });
  const car = svg.group();
  car.add('path', { d: 'M-16 -19H56Q68 -17 68 0Q68 17 56 19H-16Q-22 19 -22 12V-12Q-22 -19 -16 -19Z', class: 'f area', style: 'fill-opacity:.25;stroke-opacity:.6' });
  car.add('path', { d: 'M36 -15Q44 0 36 15M0 -13Q-4 0 0 13', class: 'f' });
  for (const y of [-1, 1]) car.add('rect', { x: 43, y: y * 17 - 3, width: 15, height: 6, rx: 2, class: 'f solid plain' });
  car.add('path', { d: 'M0 -17V17', class: 'e heavy' });
  for (const [c, y] of [['a', -17], ['b', 17]]) car.add('rect', { x: -8, y: y - 4, width: 16, height: 8, rx: 2.5, class: `${c} solid plain` });
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const words = ['a', 'b'].map((c, i) => svg.add('text', { x: 6, y: 20 + i * 20, class: `${c} strong` })), third = svg.add('text', { x: 6, y: 60 });

  // ---- The gears, in space: x along the axle, y up, z toward the one who looks. ----
  const LOOK = -0.5, DOWN = 0.26, GX = 182, GY = 246, R = 39, r = R * PIN / SIDE;
  const see = ([x, y, z]) => { const u = x * Math.cos(LOOK) + z * Math.sin(LOOK), d = -x * Math.sin(LOOK) + z * Math.cos(LOOK); return [GX + u, GY - y * Math.cos(DOWN) + d * Math.sin(DOWN)]; };
  const path = (list) => `M${list.map((p) => see(p).map((v) => round(v, 1)).join(' ')).join('L')}Z`;
  const scene = svg.group();
  /** A bevel gear whose cone ends in the middle of all: [n] teeth, its rim at put(angle, 1, 1); a smaller second number is nearer to the middle of all, a smaller third one nearer to its own axis. */
  function bevel(n, angle, put, color) {
    const rim = [], inner = [], lines = [];
    for (let i = 0; i < n; i++) {
      const a = angle + i * TAU / n;
      for (const [off, high] of [[-0.3, 0], [-0.14, 1], [0.14, 1], [0.3, 0]]) { const b = a + off * TAU / n; rim.push(put(b, 1, high ? 1.07 : 0.93)); inner.push(put(b, 0.72, high ? 1.07 : 0.93)); }
      lines.push(`M${see(put(a, 1, 1.07)).map((v) => round(v, 1)).join(' ')}L${see(put(a, 0.72, 1.07)).map((v) => round(v, 1)).join(' ')}`);
    }
    return { color, rim: path(rim), inner: path(inner), lines: lines.join(''), marks: [1, 0.72].map((k) => path([put(angle - 0.13, k, 1.07), put(angle + 0.13, k, 1.07), put(angle + 0.2, k, 0.34), put(angle - 0.2, k, 0.34)])) };
  }
  function gear(g, back) {
    // The face that is turned to the one who looks is drawn last.
    const two = back ? ['rim', 'inner'] : ['inner', 'rim'];
    for (const k of two) scene.add('path', { d: g[k], class: `${g.color}`, style: `fill:color-mix(in srgb, var(--c) ${k === (back ? 'inner' : 'rim') ? 55 : 30}%, var(--card));stroke-width:1.2` });
    scene.add('path', { d: g.lines, class: g.color, style: 'stroke-width:1;stroke-opacity:.55' });
    scene.add('path', { d: g.marks[back ? 1 : 0], class: `${g.color} solid plain` });
  }
  function rod(a, b, color, wide) { const [p, q] = [see(a), see(b)]; scene.add('path', { d: `M${round(p[0], 1)} ${round(p[1], 1)}L${round(q[0], 1)} ${round(q[1], 1)}`, class: color, style: `stroke-width:${wide}` }); }
  function wheel(x, angle, color) {
    const ring = (k, n = 28) => Array.from({ length: n }, (_, i) => [x, k * Math.cos(i * TAU / n), k * Math.sin(i * TAU / n)]), out = ring(54);
    scene.add('path', { d: path(out.map(([u, v, w]) => [u - 12, v, w])), class: 'f', style: 'fill:color-mix(in srgb, var(--c) 60%, var(--card))' });
    scene.add('path', { d: path(out), class: 'f', style: 'fill:color-mix(in srgb, var(--c) 35%, var(--card))' });
    scene.add('path', { d: path(ring(38)), class: color, style: 'fill:color-mix(in srgb, var(--c) 18%, var(--card))' });
    for (let i = 0; i < 5; i++) { const a = angle + i * TAU / 5; rod([x, 0, 0], [x, 37 * Math.cos(a), 37 * Math.sin(a)], color, i ? 2 : 6); }
  }
  function gears() {
    scene.clear();
    const [left, right] = turns(), cage = (left + right) / 2, spin = (left - right) / 2 * SIDE / PIN;
    // Rolling forward the top of a wheel goes away from us: z gets smaller.
    const around = (a, k) => [k * Math.cos(a), -k * Math.sin(a)];
    const END = 152, IN = r;
    wheel(-END, left, 'a');
    rod([-END, 0, 0], [stiff ? 0 : -IN, 0, 0], 'a', 7);
    if (stiff) {
      rod([-64, 0, 0], [END, 0, 0], 'e', 9);
    } else {
      // The cage that the engine turns: a ring on the left shaft, and two arms that hold the pins of the small gears.
      const ring = (k, x = -IN - 20, n = 40) => Array.from({ length: n }, (_, i) => [x, ...around(i * TAU / n + cage, k + (i % 2 ? 2.5 : -2.5))]);
      scene.add('path', { d: path(ring(66)) + path(ring(51)), class: 'e', 'fill-rule': 'evenodd', style: 'fill:color-mix(in srgb, var(--c) 40%, var(--card));stroke-width:1.2' });
      const g1 = bevel(SIDE, left, (a, k, out) => [-IN * k, ...around(a, R * k * out)], 'a');
      gear(g1, true);
      const u = (k) => [0, ...around(cage, k)], axis = around(cage, 1), cross = [-axis[1], axis[0]];
      const small = (s) => bevel(PIN, TAU / PIN / 2 - s * spin, (a, k, out) => { const q = r * k * out; return [q * Math.sin(a), s * axis[0] * R * k + cross[0] * q * Math.cos(a), s * axis[1] * R * k + cross[1] * q * Math.cos(a)]; }, 'd');
      const arm = (s) => {
        const far = R + 15, x = -IN - 20;
        rod([x, ...around(cage, s * 58)], [0, ...around(cage, s * far)], 'e', 7);
        rod([0, ...around(cage, s * far)], [0, ...around(cage, s * 8)], 'e', 5);
      };
      // What is farther away comes first.
      const order = [1, -1].sort((p, q) => p * axis[1] - q * axis[1]);
      for (const s of order) {
        const toward = s * (axis[1] * Math.cos(LOOK) * Math.cos(DOWN) + axis[0] * Math.sin(DOWN)) > 0;
        if (!toward) arm(s);
        gear(small(s), !toward);
        if (toward) arm(s);
      }
      const g2 = bevel(SIDE, right, (a, k, out) => [IN * k, ...around(a, R * k * out)], 'b');
      gear(g2, false);
      rod([IN, 0, 0], [END, 0, 0], 'b', 7);
    }
    wheel(END, right, 'b');
  }

  function draw() {
    const [x, y, a] = spot(at), [l, rr] = ways();
    svg.set(traces[0], { d: line(0, Math.max(at, 0.01), -TRACK / 2) });
    svg.set(traces[1], { d: line(0, Math.max(at, 0.01), TRACK / 2) });
    svg.set(scratch, { d: stiff && at > STRAIGHT ? line(STRAIGHT, at, -TRACK / 2) + line(STRAIGHT, at, TRACK / 2) : '' });
    svg.set(car.root, { transform: `translate(${round(x, 1)} ${round(y, 1)}) rotate(${round(a * 360 / TAU, 1)}) scale(0.87)` });
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
    svg.set(words[0], {}, `left ${say(l, 1)} m`);
    svg.set(words[1], {}, `right ${say(rr, 1)} m`);
    svg.set(third, { class: stiff && rr - l > 0.05 ? 'c strong' : '' }, rr - l < 0.05 ? '' : stiff ? `each scrapes ${say((rr - l) / 2, 1)} m` : `${say(rr - l, 1)} m more`);
    gears();
  }
  stage.drawn(draw);
  const set = (s) => { at = limit(round(s, 1), 0, ALL); };
  stage.handle({
    at: () => spot(at).slice(0, 2),
    to: (x, y) => set(x <= CX && y > CY ? (x - X0) / M : STRAIGHT + limit(Math.atan2(x - CX, Math.max(0.01, y - CY)), 0, TAU / 4) * BEND),
    axes: [{ label: 'How far the car has come', min: 0, max: round(ALL, 1), step: 0.1, get: () => at, set, say: (s) => `${say(s, 1)} m` }],
  });
  stage.choice({ label: 'What is between the wheels', options: ['Gears', 'One stiff bar'], get: () => stiff, set: (i) => { stiff = i; at = 0; } });
  const put = (kind, s) => () => { stiff = kind; at = s; stage.update(); };
  const end = round(ALL, 1);
  return {
    checks: { curve: () => !stiff && at > end - 0.4, bar: () => stiff === 1 && at > end - 0.4 },
    solve: { curve: put(0, end), bar: put(1, end) },
  };
});
