// A wing cut across, in moving air. The flow is calculated: a circle in a stream, bent into the shape of a wing (Joukowski), with as much turning that it leaves the back edge smoothly.
visual('things-airplane-wing', (stage) => {
  // A small airplane: 900 kg, so about 9 kN, on 16 m² of wing. The air has 1.2 kg for each cubic meter.
  const WEIGHT = 9, AREA = 16, AIR = 1.2, DEG = TAU / 360, W = 360, H = 306, PX = 41;
  let tilt = 0, speed = 30, phase = 0;
  // Complex numbers as [real, imaginary].
  const mul = ([a, b], [c, d]) => [a * c - b * d, a * d + b * c], add = ([a, b], [c, d]) => [a + c, b + d], over = ([a, b], [c, d]) => { const n = c * c + d * d; return [(a * c + b * d) / n, (b * c - a * d) / n]; };
  const root = ([a, b]) => { const r = Math.hypot(a, b), x = Math.sqrt((r + a) / 2), y = Math.sqrt(Math.max(0, (r - a) / 2)); return [x, b < 0 ? -y : y]; }, turn = (a) => [Math.cos(a), Math.sin(a)];
  const MID = [-0.08, 0.1], R = Math.hypot(1 - MID[0], MID[1]), FLAT = Math.asin(MID[1] / R);
  /** From the circle's plane to the wing's. */
  const wing = (c) => add(c, over([1, 0], c));
  /** And back: of two answers the one outside of the circle. */
  const back = (z) => { const s = root(add(mul(z, z), [-4, 0])), p = [(z[0] + s[0]) / 2, (z[1] + s[1]) / 2], q = [(z[0] - s[0]) / 2, (z[1] - s[1]) / 2], far = (c) => Math.hypot(c[0] - MID[0], c[1] - MID[1]); return far(p) > far(q) ? p : q; };
  const PIVOT = [-1, 0.1], CENTER = [150, 182];
  /** A place of the drawing for one of the wing, and back. The air comes from the left, and the wing is turned in it. */
  const place = (z, a = tilt * DEG) => { const [x, y] = mul(add(z, [-PIVOT[0], -PIVOT[1]]), turn(-a)); return [CENTER[0] + x * PX, CENTER[1] - y * PX]; };
  const from = ([x, y], a = tilt * DEG) => add(mul([(x - CENTER[0]) / PX, (CENTER[1] - y) / PX], turn(a)), PIVOT);
  /** How the air moves at a place of the drawing. Far away it is [1, 0]. */
  function air(p, a = tilt * DEG) {
    const c = back(from(p, a)), d = add(c, [-MID[0], -MID[1]]), round2 = 2 * R * Math.sin(a + FLAT);
    const w = add(add(turn(-a), over([0, round2], d)), over([-R * R * Math.cos(a), -R * R * Math.sin(a)], mul(d, d)));
    const v = over(w, add([1, 0], over([-1, 0], mul(c, c))));
    // v is the flow with its upward part turned round; back into the directions of the drawing.
    const [x, y] = mul([v[0], -v[1]], turn(-a)), n = Math.hypot(x, y);
    return n > 4 ? [x / n * 4, -y / n * 4] : [x, -y];
  }
  /** The lift in kilonewtons. A wing of finite length has about 0.78 of what one without ends would have. */
  const share = () => 0.78 * 8 * Math.PI * R / 4.03 * Math.sin(tilt * DEG + FLAT), lift = () => AIR / 2 * speed * speed * AREA * share() / 1000;

  const svg = stage.svg(W, H, 'A wing cut across in a stream of air: lines show the way of the air, dots how far it gets in equal times');
  const lines = svg.add('path', { class: 'f', style: 'stroke-width:1.2;stroke-opacity:.55' }), dots = svg.add('path', { class: 'b', style: 'stroke-width:4.5' });
  const level = svg.add('path', { class: 'f dashed' }), down = svg.arrow('d bold'), body = svg.add('path', { class: 'e area bold' });
  const up = svg.arrow('a heavy'), weight = svg.arrow('c heavy'), upText = svg.add('text', { class: 'a strong end' }), weightText = svg.add('text', { class: 'c strong end' });
  // Where the cut is: the airplane from above.
  const plane = svg.group({ transform: 'translate(40 30)' });
  plane.add('path', { d: 'M-30 0C-28 -5 -18 -5 -8 -4L-4 -26H5L4 -4L24 -3L28 -10H33V10H28L24 3L4 4L5 26H-4L-8 4C-18 5 -28 5 -30 0Z', class: 'f area' });
  plane.add('path', { d: 'M-10 15H11', class: 'e bold' });
  svg.add('text', { x: 84, y: 28 }, 'cut here,');
  svg.add('text', { x: 84, y: 45 }, 'seen from the side');
  const says = svg.add('text', { x: W - 10, y: 28, class: 'strong end' });
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });

  const EVERY = 27, STEP = 3;
  let ways = [], key = null;
  /** The ways of the air, each a list of places after equal times: [x, y] for every STEP units of free flow. */
  function trace() {
    if (key === tilt) return;
    key = tilt;
    ways = [];
    for (let y = 66; y <= H + 8; y += 15.5) {
      const list = [];
      let p = [-40, y];
      for (let t = 0; t < 520 && p[0] < W + 6; t += STEP) {
        list.push(p);
        // Two half steps near the wing, where the air turns sharply.
        for (let k = 0; k < 2; k++) { const h = STEP / 2, a = air(p), b = air([p[0] + a[0] * h / 2, p[1] + a[1] * h / 2]); p = [p[0] + b[0] * h, p[1] + b[1] * h]; }
      }
      ways.push(list);
    }
  }
  function flow() {
    let d = '';
    for (const list of ways) for (let t = phase; t < list.length * STEP - STEP; t += EVERY) {
      const i = Math.floor(t / STEP), f = t / STEP - i, [a, b] = [list[i], list[i + 1]], x = a[0] + (b[0] - a[0]) * f, y = a[1] + (b[1] - a[1]) * f;
      if (b && x > 2 && x < W - 2 && y < H - 2) d += `M${round(x, 1)} ${round(y, 1)}h.01`;
    }
    svg.set(dots, { d });
  }
  function draw() {
    trace();
    svg.set(lines, { d: ways.map((l) => l.filter((p, i) => i % 2 === 0 && p[0] > -12).map(([x, y], i) => `${i ? 'L' : 'M'}${round(x, 1)} ${round(y, 1)}`).join('')).join('') });
    flow();
    svg.set(body, { d: `M${Array.from({ length: 72 }, (_, i) => place(wing(add(MID, mul([R, 0], turn(i / 72 * TAU))))).map((v) => round(v, 1)).join(' ')).join('L')}Z` });
    const tail = place([2, 0]), at = [tail[0] + 20, tail[1] + 6], v = air([at[0] + 62, at[1] + 4]);
    svg.set(level, { d: `M${at[0]} ${at[1]}h72` });
    down.to(...at, at[0] + 72 * v[0] / Math.hypot(...v), at[1] + 72 * v[1] / Math.hypot(...v), 11);
    const x = CENTER[0] - 14, K = 8.2, l = lift();
    up.to(x, CENTER[1] - 6, x, CENTER[1] - 6 - limit(l, -12, 13.4) * K, 13);
    weight.to(x, CENTER[1] + 6, x, CENTER[1] + 6 + WEIGHT * K, 13);
    svg.set(upText, { x: x - 9, y: l >= 0 ? limit(CENTER[1] - l * K / 2, 88, 158) : CENTER[1] + 30 }, 'lift');
    svg.show(upText, Math.abs(l) > 1);
    svg.set(weightText, { x: x - 9, y: CENTER[1] + 68 }, 'weight');
    svg.set(says, {}, Math.abs(l - WEIGHT) <= 0.5 ? 'stays level' : l < WEIGHT ? 'sinks' : 'rises');
    for (const e of [halo, grip]) svg.set(e, { cx: tail[0], cy: tail[1] });
  }
  stage.drawn(draw);
  const turned = () => { const t = place([2, 0]), v = air([t[0] + 82, t[1] + 10]); return Math.atan2(v[1], v[0]) / DEG; };
  stage.numbers(() => `[a:Lift] ≈ ${say(lift(), 1)} kN | [c:Weight] ${WEIGHT} kN | Behind the wing the air goes [d:${say(Math.abs(snap(turned(), 0.5)), 1)}° ${turned() > -0.25 ? 'down' : 'up'}]`);
  const set = (v) => { tilt = limit(snap(v, 0.25), -8, 12); };
  stage.handle({
    at: () => place([2, 0]), way: 'upright', to: (x, y) => { const l = Math.hypot(2 - PIVOT[0], PIVOT[1]) * PX; set((Math.asin(limit((y - CENTER[1]) / l, -1, 1)) - Math.atan2(PIVOT[1], 3)) / DEG); },
    axes: [{ label: 'Tilt of the wing', min: -8, max: 12, step: 0.25, get: () => tilt, set, say: (v) => `${say(v, 2)} degrees` }],
  });
  stage.slider({ label: 'Speed', min: 28, max: 60, step: 1, get: () => speed, set: (v) => { speed = v; }, say: (v) => `${say(v)} m/s, ${say(v * 3.6, 0)} km/h` });
  stage.motion((s) => { phase = (phase + s * speed * 1.3) % EVERY; flow(); });
  const even = () => Math.abs(lift() - WEIGHT) <= 0.5, put = (a, v) => () => { tilt = a; speed = v; stage.update(); };
  return {
    checks: { carry: even, fast: () => even() && speed >= 48, none: () => Math.abs(tilt + FLAT / DEG) < 0.5 },
    solve: { carry: put(6, 30), fast: put(-1, 50), none: put(-5.25, 50) },
  };
});
