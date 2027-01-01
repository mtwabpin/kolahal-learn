// A golf ball and a smooth ball of the same size. A finger changes the speed: the curve shows the drag, the ball where the air leaves it.
visual('engineering-lift-ball', (stage) => {
  const NU = 1.5e-5, AIR = 1.2, WIDE = 0.0427, AREA = Math.PI * WIDE * WIDE / 4;
  let speed = 40, kind = 0, phase = 0;
  const re = (v) => v * WIDE / NU;
  /** Morrison's formula through the measured values of a smooth sphere. */
  const smooth = (r) => 24 / r + 2.6 * (r / 5) / (1 + (r / 5) ** 1.52) + 0.411 * (r / 2.63e5) ** -7.94 / (1 + (r / 2.63e5) ** -8) + 0.25 * (r / 1e6) / (1 + r / 1e6);
  /** A curve laid through measured values of golf balls: as the smooth one when slow, then a fall at 60 000 to 70 000, then 0.275. */
  const dimpled = (r) => 0.275 + (smooth(Math.min(r, 1.2e5)) - 0.275) / (1 + (r / 6.2e4) ** 9);
  const share = (v, k = kind) => (k ? dimpled : smooth)(re(v)), drag = (v, k = kind) => AIR / 2 * v * v * AREA * share(v, k);
  const W = 360, H = 324, CX = 138, CY = 72, R = 42;
  const svg = stage.svg(W, H, 'Above, a ball in the wind from the left with the air leaving it. Below, two curves: the drag on a smooth and on a dimpled ball for each speed');
  const clip = svg.add('clipPath', { id: 'lift-ball-air' });
  clip.append(svg.add('rect', { x: 0, y: 2, width: W, height: 140 }));
  const air = svg.group({ 'clip-path': 'url(#lift-ball-air)' }), wake = air.add('path', { class: 'c area plain' }), lines = air.add('path', { class: 'f', style: 'stroke-opacity:.6' }), swirl = air.add('path', { class: 'c bold' });
  svg.add('circle', { cx: CX, cy: CY, r: R, class: 'f area bold' });
  const dips = svg.group();
  for (const [q, n] of [[0, 1], [0.27, 6], [0.53, 12], [0.77, 17]]) for (let i = 0; i < n; i++) { const a = i / n * TAU + q * 3; dips.add('circle', { cx: CX + R * q * Math.cos(a), cy: CY + R * q * Math.sin(a), r: 4.4 * Math.sqrt(1 - q * q * 0.8), class: 'b' }); }
  const calm = svg.add('path', { class: 'a heavy' }), wild = svg.add('path', { class: 'b heavy' }), push = svg.arrow('c heavy'), says = svg.add('text', { x: W - 6, y: 16, class: 'strong end' });
  const g = stage.plot({ svg, x: [0, 150], y: [0, 4], box: [34, 166, 350, 296], xStep: 30, yStep: 1, xName: '', yName: 'drag in N' });
  svg.add('text', { x: 350, y: 288, class: 'end' }, 'm/s');
  const curves = [g.curve((v) => (v < 1 ? 0 : drag(v, 0)), 'a bold'), g.curve((v) => (v < 1 ? 0 : drag(v, 1)), 'b bold')];
  svg.add('text', { x: g.X(147), y: g.Y(1.95), class: 'a end' }, 'smooth');
  svg.add('text', { x: g.X(108), y: g.Y(3.5), class: 'b end' }, 'dimpled');
  const mark = svg.add('path', { class: 'dashed' }), halo = svg.add('circle', { r: 14 }), grip = svg.add('circle', { r: 8 });
  function draw() {
    const c = share(speed), color = kind ? 'b' : 'a', turned = re(speed) > (kind ? 4.6e4 : 2e5), late = turned ? limit((0.42 - c) / 0.14, 0, 1) : 0, angle = (82 + 38 * late) / 360 * TAU;
    // The angle counts from the front. The air leaves there, and the wake is as wide as the ball is at that place.
    const [lx, ly] = [CX - R * Math.cos(angle), R * Math.sin(angle)], edge = (x) => (x < CX - R ? 0 : x < lx ? Math.sqrt(R * R - (x - CX) ** 2) : ly * Math.exp(-(x - lx) / 330));
    svg.show(dips, !!kind);
    svg.set(wake, { d: `M${round(lx, 1)} ${round(CY - ly, 1)}L${W} ${round(CY - edge(W), 1)}V${round(CY + edge(W), 1)}L${round(lx, 1)} ${round(CY + ly, 1)}Z` });
    svg.set(lines, { d: [-58, -40, -24, -10, 10, 24, 40, 58].map((y) => `M${Array.from({ length: 62 }, (_, i) => {
      const x = -4 + i * 6;
      let sum = 0, weight = 0;
      for (let k = -4; k <= 4; k++) { const w = Math.exp(-k * k / 5); sum += w * edge(x + k * 6); weight += w; }
      const h = Math.max(sum / weight, edge(x) + 2.5);
      return `${x} ${round(CY + Math.sign(y) * Math.sqrt(y * y * 0.75 + (h + Math.abs(y) * 0.2) ** 2), 1)}`;
    }).join('L')}`).join('') });
    const arc = (from, to) => [-1, 1].map((s) => `M${Array.from({ length: 16 }, (_, i) => { const a = from + (to - from) * i / 15; return `${round(CX - (R + 3) * Math.cos(a), 1)} ${round(CY + s * (R + 3) * Math.sin(a), 1)}`; }).join('L')}`).join('');
    const change = turned ? 68 / 360 * TAU : angle;
    svg.set(calm, { d: arc(0.12, change) });
    svg.set(wild, { d: turned ? arc(change, angle) : '' });
    const r = Math.max(5, ly * 0.34), a0 = phase * TAU;
    svg.set(swirl, { d: [0, 1, 2].map((k) => `M${Array.from({ length: 15 }, (_, i) => { const way = k % 2 ? 1 : -1, a = a0 * way + i / 14 * TAU * 1.1 * way, q = r * (0.3 + 0.7 * i / 14); return `${round(CX + R + 26 + k * 34 + q * Math.cos(a), 1)} ${round(CY + (k % 2 ? 1 : -1) * ly * 0.42 + q * Math.sin(a), 1)}`; }).join('L')}`).join('') });
    const n = drag(speed);
    push.to(CX, CY, CX + Math.min(200, 12 + n * 42), CY, 13);
    svg.set(says, { class: `strong end ${turned ? 'b' : 'a'}` }, turned ? 'turbulent layer: leaves late' : 'laminar layer: leaves early');
    curves[0].e.style.strokeOpacity = kind ? 0.55 : 1;
    curves[1].e.style.strokeOpacity = kind ? 1 : 0.55;
    const x = g.X(speed), y = g.Y(Math.min(4, n));
    svg.set(mark, { d: `M${x} ${y + 9}V${g.bottom}` });
    svg.set(halo, { cx: x, cy: y, class: `${color} halo` });
    svg.set(grip, { cx: x, cy: y, class: `${color} grip` });
  }
  stage.motion((s) => { phase = (phase + s * 0.9) % 1; draw(); }, { held: false });
  stage.drawn(draw);
  stage.numbers(() => `v = ${say(speed)} m/s | Re ≈ ${say(Math.round(re(speed) / 1000), 0)} 000 | C ≈ ${say(share(speed))} | **Drag ≈ ${say(drag(speed))} N**`);
  const set = (v) => { speed = limit(snap(v, 1), 10, 150); if (kind) speed = Math.min(speed, 129); };
  stage.handle({ at: () => [g.X(speed), g.Y(Math.min(4, drag(speed)))], way: 'sideways', to: (x) => set(g.xAt(x)), axes: [{ label: 'Speed of the ball', min: 10, max: 150, step: 1, get: () => speed, set, say: (v) => `${say(v)} meters per second, drag ${say(drag(v))} newtons` }] });
  stage.choice({ label: 'The ball', options: ['Smooth ball', 'Ball with dimples'], get: () => kind, set: (i) => { kind = i; set(speed); } });
  const go = (v, k) => () => { kind = k; speed = v; stage.update(); };
  return {
    checks: {
      dimples: () => !stage.held && !!kind && Math.abs(speed - 60) <= 2,
      less: () => !stage.held && !kind && drag(speed + 1) < drag(speed) - 0.005,
      same: () => !stage.held && speed > 75 && Math.abs(drag(speed, 0) - drag(speed, 1)) < 0.12,
    },
    solve: { dimples: go(60, 1), less: go(103, 0), same: go(91, 0) },
  };
});
