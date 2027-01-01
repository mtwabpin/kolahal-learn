// A surface of tiny mirrors. Pull a tip up: the mirrors tilt more, the light goes apart, and the bright spot on a metal ball gets wide and dim.
visual('programming-light-rough', (stage) => {
  const W = 360, H = 236, X0 = 10, WIDE = 178, BASE = 196, BALL = [278, 104, 72], PIX = 144, LEAST = 0.1;
  let rough = 0.3;
  // ---- The surface: 14 mirrors, whose slopes are spread as the formula says (Trowbridge and Reitz, also called GGX). Roughness makes all of them steeper ----
  const SLOPES = [3, 9, 13, 5, 7, 11, -5, -11, -13, -9, 1, -3, -7, -1].map((k) => k / 14 / Math.sqrt(1 - (k / 14) ** 2)), DX = WIDE / SLOPES.length, TIP = 6;
  const heights = () => SLOPES.reduce((h, m) => [...h, h.at(-1) + m * rough * DX], [0]);
  const RISE = SLOPES.slice(0, TIP).reduce((a, b) => a + b) * DX; // how high the tip is at roughness 1

  // ---- The ball ----
  const unit = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); }, LAMP = unit([-0.5, 0.62, 0.6]), HALF = unit([LAMP[0], LAMP[1], LAMP[2] + 1]);
  /** How bright a place with the normal n is, seen from the front: the share of mirrors that stand right, times what they can see. */
  function bright(nx, ny, nz) {
    const nl = nx * LAMP[0] + ny * LAMP[1] + nz * LAMP[2];
    if (nl <= 0 || nz <= 0) return 0;
    const nh = nx * HALF[0] + ny * HALF[1] + nz * HALF[2], a = rough * rough, q = nh * nh * (a - 1) + 1, d = a / (Math.PI * q * q);
    const g = 2 / (nz * Math.sqrt(a + (1 - a) * nl * nl) + nl * Math.sqrt(a + (1 - a) * nz * nz)); // Smith, both sides together
    return d * g * nl / 4 * 2;
  }
  /** The brightest direction of the mirrors, compared with the smoothest surface here. */
  const peak = () => (LEAST / rough) ** 2;

  const svg = stage.svg(W, H, 'On the left a rough surface from the side with rays of light, on the right a metal ball with a bright spot');
  const picture = svg.add('image', { x: BALL[0] - BALL[2], y: BALL[1] - BALL[2], width: 2 * BALL[2], height: 2 * BALL[2], preserveAspectRatio: 'none' });
  const still = make('canvas'), pen = still.getContext('2d');
  still.width = still.height = PIX;
  const cells = pen.createImageData(PIX, PIX);
  svg.add('text', { x: BALL[0], y: 20, class: 'middle' }, 'a ball of this metal');
  svg.add('text', { x: X0 + WIDE / 2, y: 20, class: 'middle' }, 'its surface, enlarged');
  const inward = svg.add('path', { class: 'b' }), out = Array.from({ length: 7 }, () => svg.arrow('b bold')), ground = svg.add('path', { class: 'f area' }), skin = svg.add('path', { style: 'stroke:var(--text);stroke-width:2.5;stroke-linejoin:round;fill:none' });
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  let before = 0;
  const grow = () => [X0 + TIP * DX, BASE - RISE * rough];

  stage.drawn(() => {
    if (rough !== before) {
      before = rough;
      const r = PIX / 2;
      for (let j = 0; j < PIX; j++) for (let i = 0; i < PIX; i++) {
        const x = (i + 0.5 - r) / r, y = (r - j - 0.5) / r, e = Math.hypot(x, y), at = (j * PIX + i) * 4;
        if (e >= 1) { cells.data[at + 3] = 0; continue; }
        const v = 1 - Math.exp(-1.5 * bright(x, y, Math.sqrt(1 - e * e))), lit = (c) => Math.round(255 * Math.min(1, 0.045 + 0.95 * v * c) ** (1 / 2.2));
        cells.data[at] = lit(1); cells.data[at + 1] = lit(0.97); cells.data[at + 2] = lit(0.92); cells.data[at + 3] = 255 * limit((1 - e) * r, 0, 1);
      }
      pen.putImageData(cells, 0, 0);
      svg.set(picture, { href: still.toDataURL() });
    }
    const h = heights(), p = h.map((v, i) => [X0 + i * DX, BASE - v]), d = p.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L');
    svg.set(skin, { d: `M${d}` });
    svg.set(ground, { d: `M${d}L${X0 + WIDE} 222L${X0} 222Z`, style: 'stroke:none' });
    // Parallel rays from the upper left. Each leaves its mirror as slanted as it came.
    let rays = '';
    out.forEach((arrow, k) => {
      const i = k * 2, m = SLOPES[i] * rough, x = X0 + (i + 0.5) * DX, y = BASE - (h[i] + h[i + 1]) / 2, l = Math.hypot(1, m), n = [-m / l, 1 / l], v = [0.5, -0.866], q = v[0] * n[0] + v[1] * n[1], o = [v[0] - 2 * q * n[0], v[1] - 2 * q * n[1]];
      const back = Math.min(116, (x - 4) / 0.5);
      rays += `M${(x - v[0] * back).toFixed(1)} ${(y + v[1] * back).toFixed(1)}L${x.toFixed(1)} ${y.toFixed(1)}`;
      if (o[1] < 0.12) return arrow.show(false); // it would hit the next mirror
      const long = Math.min(96, o[0] > 0 ? (BALL[0] - BALL[2] - 6 - x) / o[0] : (x - 4) / -o[0]);
      arrow.to(x, y, x + o[0] * long, y - o[1] * long, 8);
    });
    svg.set(inward, { d: rays, style: 'stroke-opacity:.45' });
    const [gx, gy] = grow();
    for (const e of [halo, grip]) svg.set(e, { cx: gx, cy: gy });
  });
  stage.handle({
    at: grow, way: 'upright', to: (x, y) => { rough = limit(snap((BASE - y) / RISE, 0.02), LEAST, 1); if (Math.abs(rough - 0.2) < 0.045) rough = 0.2; } /* a finger isn't exact, and 0.2 is asked for */,
    axes: [{ label: 'Roughness', min: LEAST, max: 1, step: 0.02, get: () => rough, set: (v) => { rough = v; }, say: (v) => say(v) }],
  });
  stage.numbers(() => `[e:Roughness α ${is(rough)}] | [b:Brightest direction: ${peak() >= 0.1 ? Math.round(peak() * 100) : round(peak() * 100, 1)}%]`);
  const go = (v) => () => { rough = v; stage.update(); };
  return {
    checks: { smooth: () => !stage.held && rough <= 0.11, quarter: () => !stage.held && rough > 0.175 && rough < 0.225, chalk: () => !stage.held && rough >= 0.9 },
    solve: { smooth: go(0.1), quarter: go(0.2), chalk: go(1) },
  };
});
