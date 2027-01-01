// Three drawings that calculate with light in 31 steps of wavelength, from 400 to 700 nm: two sheets of colored film (films), two paints that
// are stirred together (paints), and two cloths under another lamp (lamps). What a lamp, a film or a paint does is a simple invented curve; the eye's
// three curves and the daylight are the standard ones (CIE 1931, in the formula of Wyman, Sloan and Shirley, and D65).
visual('pictures-color-spectra', (stage, options) => {
  const WAVES = Array.from({ length: 31 }, (_, i) => 400 + 10 * i), all = (f) => WAVES.map(f);
  const hill = (l, at, left, right = left) => Math.exp(-(((l - at) / (l < at ? left : right)) ** 2) / 2);
  /** From 0 to 1 around a wavelength, over about four times [soft]. */
  const rise = (l, at, soft) => 1 / (1 + Math.exp((at - l) / soft));
  const EYE = all((l) => [1.056 * hill(l, 599.8, 37.9, 31) + 0.362 * hill(l, 442, 16, 26.7) - 0.065 * hill(l, 501.1, 20.4, 26.2), 0.821 * hill(l, 568.8, 46.9, 40.5) + 0.286 * hill(l, 530.9, 16.3, 31.1), 1.217 * hill(l, 437, 11.8, 36) + 0.681 * hill(l, 459, 26, 13.8)]);
  const DAY = [82.75, 91.49, 93.43, 86.68, 104.86, 117.01, 117.81, 114.86, 115.92, 108.81, 109.35, 107.8, 104.79, 107.69, 104.41, 104.05, 100, 96.33, 95.79, 88.69, 90.01, 89.6, 87.7, 83.29, 83.7, 80.03, 80.21, 82.28, 78.28, 69.72, 71.61];
  const ONE = all(() => 1);
  /** The three numbers that an eye makes of a light after it met a thing: each step of light counts as much as the eye's curve says. White gives 1 for the middle one. */
  const sums = (light, thing) => { const whole = light.reduce((s, v, i) => s + v * EYE[i][1], 0); return [0, 1, 2].map((k) => light.reduce((s, v, i) => s + v * thing[i] * EYE[i][k], 0) / whole); };
  const linear = ([x, y, z]) => [3.2406 * x - 1.5372 * y - 0.4986 * z, -0.9689 * x + 1.8758 * y + 0.0415 * z, 0.0557 * x - 0.204 * y + 1.057 * z];
  /** For the screen. A light brighter than white is made darker, so that it keeps its hue. */
  const css = (three) => `rgb(${linear(three).map((v, _, c) => v / Math.max(1, ...c)).map((v) => Math.round(255 * (v <= 0.0031308 ? 12.92 * Math.max(0, v) : 1.055 * Math.min(1, v) ** (1 / 2.4) - 0.055))).join(' ')})`;
  /** The color of one step of light alone, as well as a screen can show it. */
  const pure = EYE.map((e) => { const c = linear(e).map((v) => Math.max(0, v)), m = Math.max(...c, 0.05); return `rgb(${c.map((v) => Math.round(255 * (v / m) ** (1 / 2.2))).join(' ')})`; });
  const DARK = 'fill:#3b3750;stroke:#ffffff;stroke-width:3', RING = 'stroke:#3b3750;stroke-width:1.5;stroke-opacity:.7';
  const names = (svg, y, x) => [['blue light', 450], ['green light', 540], ['red light', 640]].forEach(([t, l]) => svg.add('text', { x: x(l), y, class: 'middle' }, t));

  function films() {
    const FILM = all((l) => 0.05 + 0.9 * rise(l, 505, 10));
    const SECOND = [['Sky blue', all((l) => 0.05 + 0.85 * (1 - rise(l, 560, 14)))], ['Violet-blue', all((l) => 0.04 + 0.85 * (1 - rise(l, 488, 8)) + 0.12 * rise(l, 660, 10))], ['Red', all((l) => 0.04 + 0.88 * rise(l, 600, 8))]];
    const W = 360, H = 312, BLUE = { x: 190, y: 16, w: 140, h: 104 }, MINE = { y: 34, w: 130, h: 104 }, SPOT = [262, 56], FLOOR = 288, TALL = 110, X = (l) => 20 + (l - 400) / 10 * 10.3;
    let kind = 0, x = 24;
    const svg = stage.svg(W, H, 'Two sheets of colored film on white paper, and below them the light that comes through at one spot');
    svg.add('rect', { x: 6, y: 4, width: 348, height: 146, rx: 10, style: 'fill:#ffffff;stroke:var(--line)' });
    const sheet = svg.add('rect', { ...{ x: BLUE.x, y: BLUE.y, width: BLUE.w, height: BLUE.h }, class: 'plain' }), mine = svg.add('rect', { y: MINE.y, width: MINE.w, height: MINE.h, class: 'plain' }), both = svg.add('rect', { y: MINE.y, height: BLUE.y + BLUE.h - MINE.y, class: 'plain' });
    svg.add('circle', { cx: SPOT[0], cy: SPOT[1], r: 9, style: 'stroke:#ffffff;stroke-width:5' });
    svg.add('circle', { cx: SPOT[0], cy: SPOT[1], r: 9, style: 'stroke:#3b3750;stroke-width:2' });
    svg.add('path', { d: `M${SPOT[0]} 153V${FLOOR - TALL - 12}m-5 -6l5 6l5 -6`, class: 'bold', style: 'stroke:var(--text)' });
    WAVES.forEach((l) => svg.add('rect', { x: X(l), y: FLOOR - TALL, width: 9.3, height: TALL, class: 'f area plain', style: 'fill-opacity:.2' }));
    const bars = WAVES.map((l, i) => svg.add('rect', { x: X(l), width: 9.3, style: `fill:${pure[i]};stroke:none` }));
    names(svg, FLOOR + 18, X);
    const halo = svg.add('circle', { r: 14, style: RING }), grip = svg.add('circle', { r: 8, style: DARK });
    const over = () => x <= SPOT[0] - 9 && x + MINE.w >= SPOT[0] + 9;
    function draw() {
      const second = SECOND[kind][1], two = second.map((v, i) => v * FILM[i]), left = Math.max(x, BLUE.x), right = Math.min(x + MINE.w, BLUE.x + BLUE.w);
      svg.set(sheet, { style: `fill:${css(sums(DAY, second))}` });
      svg.set(mine, { x, style: `fill:${css(sums(DAY, FILM))}` });
      svg.set(both, { x: left, width: Math.max(0, right - left), style: `fill:${css(sums(DAY, two))}` });
      (over() ? two : second).forEach((v, i) => svg.set(bars[i], { y: FLOOR - TALL * v, height: TALL * v }));
      for (const e of [halo, grip]) svg.set(e, { cx: x + 30, cy: MINE.y + 84 });
    }
    stage.drawn(draw);
    const put = (v) => { x = limit(snap(v, 2), 10, 214); };
    stage.handle({ at: () => [x + 30, MINE.y + 84], way: 'sideways', to: (px) => put(px - 30), axes: [{ label: 'The yellow film', min: 10, max: 214, step: 2, get: () => x, set: put, say: () => (over() ? 'over the spot' : 'beside the spot') }] });
    stage.choice({ label: 'The other film', options: SECOND.map(([n]) => n), get: () => kind, set: (v) => { kind = v; } });
    const at = (k) => () => !stage.held && kind === k && over(), go = (k) => () => { kind = k; put(200); stage.update(); };
    return { checks: { green: at(0), dark: at(1), red: at(2) }, solve: { green: go(0), dark: go(1), red: go(2) } };
  }

  function paints() {
    const back = (k) => 1 + k - Math.sqrt(k * k + 2 * k);
    /** How much a paint swallows, compared with how much it scatters, for each step: one half of the spectrum bent to a ring is taken, and the opposite paint takes the other half. */
    const paint = (t) => all((_, i) => { const d = Math.abs((((i + 0.5) / 31 - t + 1.5) % 1) - 0.5); return 4 - 3.99 * rise(-d, -0.25, 0.03); });
    const stir = (p, q, part) => p.map((v, i) => v * (1 - part) + q[i] * part), three = (p) => sums(DAY, p.map(back)), white = sums(DAY, ONE);
    /** Hue as an angle, strength as a length (the plane of CIELUV). */
    const place = (p) => {
      const uv = ([x, y, z]) => { const n = x + 15 * y + 3 * z; return [4 * x / n, 9 * y / n]; }, c = three(p), a = uv(c), b = uv(white), l = 116 * Math.cbrt(c[1]) - 16, [u, v] = [13 * l * (a[0] - b[0]), 13 * l * (a[1] - b[1])];
      return { angle: Math.atan2(v, u), strong: Math.hypot(u, v) };
    };
    const COUNT = 100, FULL = Array.from({ length: 400 }, (_, i) => place(paint(i / 400))), RING_OF = Array.from({ length: COUNT }, (_, i) => ({ ...place(paint(i / COUNT)), fill: css(three(paint(i / COUNT))) }));
    const FIRST = [['Red', 0.81], ['Blue', 0.14], ['Green', 0.44]], W = 360, H = 252, CX = 122, CY = 126, R = 104;
    let kind = 0, second = 0.58, part = 0.5;
    const svg = stage.svg(W, H, 'A ring of paints. Two of them are stirred together, and a curve shows all colors that come out');
    const turned = (a) => a + Math.PI * 0.5, xy = (a, r) => [CX + r * Math.cos(turned(a)), CY - r * Math.sin(turned(a))].map((v) => round(v, 1));
    RING_OF.forEach((c, i) => { // a wedge from half way to the one before to half way to the one after
      const way = (p, q) => { let d = q - p; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; return p + d / 2; };
      const a = way(c.angle, RING_OF[(i + COUNT - 1) % COUNT].angle), b = way(c.angle, RING_OF[(i + 1) % COUNT].angle);
      svg.add('path', { d: `M${xy(a, R + 10)}L${xy(b, R + 10)}L${xy(b, R - 10)}L${xy(a, R - 10)}Z`, style: `fill:${c.fill};stroke:${c.fill};stroke-width:.8` });
    });
    svg.add('circle', { cx: CX, cy: CY, r: 11, style: `fill:${css(three(stir(paint(0), paint(0.5), 0.5)))};stroke:none` });
    svg.add('text', { x: CX, y: CY + 38, class: 'middle' }, 'gray');
    const way = svg.add('path', { style: 'stroke:var(--text);stroke-width:2' });
    const mark = svg.add('circle', { r: 11, style: 'stroke:var(--text);stroke-width:3' }), mix = svg.add('circle', { r: 10, style: 'stroke:var(--text);stroke-width:2.5' });
    const halo = svg.add('circle', { r: 15, style: 'stroke:var(--text);stroke-width:2' }), grip = svg.add('circle', { r: 9, style: DARK });
    const pots = ['first paint', 'second paint', 'stirred'].map((name, i) => { const y = [6, 84, 162][i], e = svg.add('rect', { x: 258, y, width: 94, height: 52, rx: i === 2 ? 10 : 26 }); svg.add('text', { x: 305, y: y + 67, class: 'middle' }, name); return e; });
    const colors = () => [paint(FIRST[kind][1]), paint(second)], index = (t) => RING_OF[Math.round(t * COUNT) % COUNT];
    /** Where a mixture lies: its hue, and its strength beside that of the strongest paint with this hue. */
    const spot = (m) => { const p = place(m), near = FULL.reduce((a, b) => (Math.cos(b.angle - p.angle) > Math.cos(a.angle - p.angle) ? b : a)); return { ...p, part: Math.min(1, p.strong / near.strong) }; };
    const now = () => spot(stir(...colors(), part));
    function draw() {
      const [p, q] = colors(), points = Array.from({ length: 31 }, (_, i) => { const s = spot(stir(p, q, i / 30)); return xy(s.angle, s.part * R); }), m = stir(p, q, part), s = spot(m);
      svg.set(way, { d: `M${points.join('L')}` });
      const [fx, fy] = xy(index(FIRST[kind][1]).angle, R), [gx, gy] = xy(index(second).angle, R), [mx, my] = xy(s.angle, s.part * R);
      svg.set(mark, { cx: fx, cy: fy });
      for (const e of [halo, grip]) svg.set(e, { cx: gx, cy: gy });
      svg.set(mix, { cx: mx, cy: my, style: `fill:${css(three(m))};stroke:var(--text);stroke-width:2.5` });
      [p, q, m].forEach((c, i) => svg.set(pots[i], { style: `fill:${css(three(c))};stroke:none` }));
    }
    stage.drawn(draw);
    const put = (t) => { second = round(((t % 1) + 1) % 1, 2); };
    stage.handle({
      at: () => xy(index(second).angle, R),
      to: (x, y) => { const a = Math.atan2(CY - y, x - CX) - Math.PI * 0.5; let best = 0; RING_OF.forEach((c, i) => { if (Math.cos(c.angle - a) > Math.cos(RING_OF[best].angle - a)) best = i; }); put(best / COUNT); },
      axes: [{ label: 'The second paint, around the ring', min: 0, max: 0.99, step: 0.01, get: () => second, set: put }],
    });
    stage.slider({ label: 'Second paint in the mixture', min: 0, max: 100, step: 5, get: () => round(part * 100), set: (v) => { part = v / 100; }, say: (v) => `${v}%` });
    stage.choice({ label: 'The first paint', options: FIRST.map(([n]) => n), get: () => kind, set: (v) => { kind = v; } });
    const opposite = (k) => (FIRST[k][1] + 0.5) % 1, gray = () => now().strong < 8 && part > 0.35 && part < 0.65, go = (k, t, f) => () => { kind = k; put(t); part = f; stage.update(); };
    return {
      checks: { gray: () => !stage.held && kind === 0 && gray(), dull: () => { const a = now(), b = index(FIRST[0][1]); return !stage.held && kind === 0 && part >= 0.1 && part <= 0.25 && a.part > 0.2 && a.part < 0.65 && Math.cos(a.angle - b.angle) > 0.95; }, blue: () => !stage.held && kind === 1 && gray() },
      solve: { gray: go(0, opposite(0), 0.5), dull: go(0, opposite(0), 0.15), blue: go(1, opposite(1), 0.5) },
    };
  }

  function lamps() {
    const LAMPS = [['Bulb', all((l) => (560 / l) ** 5 * (Math.exp(1.4388e7 / (2856 * 560)) - 1) / (Math.exp(1.4388e7 / (2856 * l)) - 1))], ['White LED', all((l) => 1.1 * hill(l, 452, 11) + 0.95 * hill(l, 560, 42, 62))], ['Street lamp', all((l) => (l === 590 ? 1 : 0))]];
    const turn3 = ([[a, b, c], [d, e, f], [g, h, i]]) => { const D = a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g); return [[e * i - f * h, c * h - b * i, b * f - c * e], [f * g - d * i, a * i - c * g, c * d - a * f], [d * h - e * g, b * g - a * h, a * e - b * d]].map((r) => r.map((v) => v / D)); };
    const dot = (p, q) => p.reduce((s, v, i) => s + v * q[i], 0), times = (m, v) => m.map((r) => dot(r, v));
    /** The second cloth: the first one and a wave on it from which everything is taken that an eye would notice by day. */
    const PLAIN = all(() => 0.3), OTHER = (() => {
      const wave = all((l) => Math.cos((l - 430) / 130 * TAU)), curves = [0, 1, 2].map((k) => all((_, i) => DAY[i] * EYE[i][k] / 1000)), c = times(turn3(curves.map((p) => curves.map((q) => dot(p, q)))), curves.map((p) => dot(p, wave)));
      const hidden = wave.map((v, i) => v - curves.reduce((s, p, k) => s + p[i] * c[k], 0)), most = Math.min(...hidden.map((v) => (v > 0 ? 0.62 : 0.27) / Math.abs(v)));
      return hidden.map((v, i) => PLAIN[i] + most * v);
    })();
    const PINS = [all((l) => 0.04 + 0.8 * rise(l, 600, 8)), all((l) => 0.05 + 0.5 * hill(l, 530, 28)), all((l) => 0.04 + 0.7 * (1 - rise(l, 490, 10)))];
    // An eye gets used to the light around it. Here to three quarters (Bradford's numbers), so paper looks nearly white under a bulb, but not quite.
    const CONES = [[0.8951, 0.2664, -0.1614], [-0.7502, 1.7135, 0.0367], [0.0389, -0.0685, 1.0296]], BACK = turn3(CONES), day = times(CONES, sums(DAY, ONE));
    const seen = (light, thing) => { const w = times(CONES, sums(light, ONE)); return times(BACK, times(CONES, sums(light, thing)).map((v, i) => v * (0.75 * day[i] / Math.max(w[i], 0.02) + 0.25))); };
    /** How far apart two colors look: about 1 is the least that an eye notices (CIELAB, 1976). */
    const apart = (p, q) => { const white = sums(DAY, ONE), lab = (c) => { const [x, y, z] = c.map((v, i) => { const t = Math.max(0, v) / white[i]; return t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116; }); return [116 * y - 16, 500 * (x - y), 200 * (y - z)]; }, [a, b] = [lab(p), lab(q)]; return Math.hypot(...a.map((v, i) => v - b[i])); };
    const scaled = (light) => { const m = light.reduce((s, v, i) => s + v * EYE[i][1], 0); return light.map((v) => v / m); }, SUN = scaled(DAY), LIGHT = LAMPS.map(([, l]) => scaled(l));
    const W = 360, H = 316, FLOOR = 292, TALL = 104, X = (l) => 28 + (l - 400) / 300 * 304, LOW = 104, HIGH = 256;
    let kind = 0, at = 0.5;
    const mixed = (u) => SUN.map((v, i) => v * (1 - u) + LIGHT[kind][i] * u);
    const svg = stage.svg(W, H, 'A table between a window and a lamp, with two pieces of cloth on a sheet of paper. Below, the light that comes from each cloth');
    const shade = `lamps${Stage.count = (Stage.count ?? 0) + 1}`, fade = svg.add('linearGradient', { id: shade }), stops = [0, 0.25, 0.5, 0.75, 1].map((u) => { const e = document.createElementNS('http://www.w3.org/2000/svg', 'stop'); e.setAttribute('offset', (LOW - 50 + u * (HIGH - LOW + 100) - 4) / 352); fade.append(e); return e; });
    svg.add('rect', { x: 4, y: 4, width: 352, height: 152, rx: 12, style: `fill:url(#${shade});stroke:none` });
    svg.add('path', { d: 'M12 30h32v84h-32ZM28 30v84M12 72h32', style: 'fill:#dcebfa;stroke:#4a5666;stroke-width:3' });
    const glow = svg.add('circle', { cx: 332, cy: 74, r: 15 });
    svg.add('path', { d: 'M332 4V48M316 64q0 -17 16 -17q16 0 16 17Z', style: 'fill:#4a5666;stroke:#4a5666;stroke-width:3' });
    const paper = svg.add('rect', { y: 16, width: 104, height: 100, rx: 3 }), cloths = [0, 1].map(() => svg.add('rect', { y: 24, width: 44, height: 60 })), pins = PINS.map(() => svg.add('circle', { cy: 100, r: 8 }));
    const halo = svg.add('circle', { cy: 134, r: 14, style: 'stroke:#3b3750;stroke-width:1.5' }), grip = svg.add('circle', { cy: 134, r: 8, style: DARK });
    svg.add('line', { x1: X(400), x2: X(700), y1: FLOOR, y2: FLOOR, class: 'axis' });
    const light = svg.add('path', { class: 'f area plain' }), curves = ['a', 'b'].map((k) => svg.add('path', { class: `${k} bold` }));
    names(svg, FLOOR + 18, X);
    const px = () => LOW + at * (HIGH - LOW), two = () => [PLAIN, OTHER].map((c) => seen(mixed(at), c));
    function draw() {
      const now = mixed(at), x = px(), most = Math.max(...now), y = (v) => round(FLOOR - v / most * TALL, 1), path = (c) => c.map((v, i) => `${i ? 'L' : 'M'}${round(X(WAVES[i]), 1)} ${y(now[i] * v)}`).join('');
      stops.forEach((e, i) => e.setAttribute('stop-color', css(seen(mixed(i / 4), ONE).map((v) => v * 0.72))));
      const white = css(seen(now, ONE));
      svg.set(glow, { style: `fill:${css(seen(LIGHT[kind], ONE))};stroke:#4a5666;stroke-width:2` });
      svg.set(paper, { x: x - 52, style: `fill:${white};stroke:#00000040;stroke-width:1` });
      two().forEach((c, i) => svg.set(cloths[i], { x: x - 44 + i * 44, style: `fill:${css(c)};stroke:none` }));
      PINS.forEach((p, i) => svg.set(pins[i], { cx: x + (i - 1) * 28, style: `fill:${css(seen(now, p))};stroke:none` }));
      for (const e of [halo, grip]) svg.set(e, { cx: x });
      svg.set(light, { d: `M${X(400)} ${FLOOR}${path(ONE).replace('M', 'L')}L${X(700)} ${FLOOR}Z` });
      [PLAIN, OTHER].forEach((c, i) => svg.set(curves[i], { d: path(c) }));
    }
    stage.drawn(draw);
    const put = (v) => { at = limit(snap(v, 0.02), 0, 1); };
    stage.handle({ at: () => [px(), 134], way: 'sideways', to: (x) => put((x - LOW) / (HIGH - LOW)), axes: [{ label: 'From the window to the lamp', min: 0, max: 1, step: 0.02, get: () => at, set: put, say: (v) => `${say(round(v * 100))}% of the way to the lamp` }] });
    stage.numbers(() => { const d = apart(...two()); return `[a:Left] and [b:right] cloth look ${d < 1.5 ? '**the same**' : d < 6 ? '**a little different**' : '**clearly different**'}`; });
    stage.choice({ label: 'The lamp', options: LAMPS.map(([n]) => n), get: () => kind, set: (v) => { kind = v; } });
    const go = (k, u) => () => { kind = k; put(u); stage.update(); }, lit = (k) => () => !stage.held && kind === k && at >= 0.94;
    return { checks: { window: () => !stage.held && at <= 0.04, bulb: lit(0), street: lit(2) }, solve: { window: go(0, 0), bulb: go(0, 1), street: go(2, 1) } };
  }
  return { films, paints, lamps }[options.show]();
});
