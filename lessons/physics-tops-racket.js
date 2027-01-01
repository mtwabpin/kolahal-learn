// A book thrown with a spin. Seen from the book, its angular momentum wanders over a ball: in small rings around two of the book's axes, and far away from the third. A finger chooses where it starts.
visual('physics-tops-racket', (stage) => {
  const SIZE = [20, 13, 2], RAW = [SIZE[1] ** 2 + SIZE[2] ** 2, SIZE[0] ** 2 + SIZE[2] ** 2, SIZE[0] ** 2 + SIZE[1] ** 2], I = RAW.map((v) => v / RAW[2]); // moments of inertia about the long, middle and short axis
  const W = 360, H = 258, CX = 100, CY = 128, R = 88, BX = 276, BY = 128, PACE = 3.2;
  const scale = (k, a) => a.map((v) => v * k), plus = (a, b) => a.map((v, i) => v + b[i]), dot = (a, b) => a.reduce((t, v, i) => t + v * b[i], 0), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => scale(1 / Math.hypot(...a), a);
  // How the ball is seen: along its diagonal, with the short axis up.
  const EYE = unit([1, 1, 1]), UP = unit([-1, -1, 2]), SIDE = cross(UP, EYE);
  const from = (x, y) => unit(plus(plus(scale(x, SIDE), scale(y, UP)), scale(Math.sqrt(Math.max(0, 1 - x * x - y * y)), EYE)));
  const ball = (p) => [CX + R * dot(p, SIDE), CY - R * dot(p, UP)];

  // ---- The numbers: Euler's equations, with the angular momentum 1 long ----
  const rate = (l) => cross(l, l.map((v, i) => v / I[i]));
  const step = (l, s) => { const a = rate(l), b = rate(plus(l, scale(s / 2, a))), c = rate(plus(l, scale(s / 2, b))), d = rate(plus(l, scale(s, c))); return unit(plus(l, scale(s / 6, plus(plus(a, d), scale(2, plus(b, c)))))); };
  const degrees = (a, b) => Math.acos(limit(dot(a, b), -1, 1)) * 360 / TAU;
  let start, x0 = 0.22, y0 = 0.1, path = [], most = 0;
  function follow() {
    path = [start]; most = 0;
    let l = start, away = false;
    for (let k = 0; k < 1800; k++) {
      l = step(l, 0.02);
      const d = degrees(l, start);
      most = Math.max(most, d);
      if (k % 3 === 0) path.push(l);
      if (d > 1.2) away = true; else if (away && k > 20) break;
    }
  }
  /** Which axis the start is nearest to, and how far from it, in degrees. Exactly on the middle axis nothing would happen, so it is kept 2 degrees away. */
  const near = (i) => degrees(start, [0, 1, 2].map((k) => k === i ? Math.sign(start[i]) || 1 : 0));
  function put(x, y) {
    const far = Math.hypot(x, y), k = far > 0.96 ? 0.96 / far : 1;
    [x0, y0] = [x * k, y * k];
    start = from(x0, y0);
    if (near(1) < 2) start = unit([start[0] >= 0 ? 0.03 : -0.03, 1, 0.02]);
    follow(); reset();
  }
  let now, turned, clock = 0; // the angular momentum seen from the book, and the book's own three directions in space
  const SPACE = { eye: unit([0.25, -1, 0.42]) }; SPACE.up = unit(plus([0, 0, 1], scale(-SPACE.eye[2], SPACE.eye))); SPACE.side = cross(SPACE.up, SPACE.eye);
  function reset() {
    now = start; clock = 0;
    // The angular momentum points to the right in space all the time. The book is laid so that it fits.
    const a = now, b = unit(cross(a, Math.abs(a[2]) < 0.8 ? [0, 0, 1] : [0, 1, 0])), c = cross(a, b), A = [1, 0, 0], B = [0, -1, 0], C = cross(A, B);
    turned = [0, 1, 2].map((i) => plus(plus(scale(a[i], A), scale(b[i], B)), scale(c[i], C)));
  }
  put(x0, y0);
  function move(s) {
    for (let k = 0; k < 4; k++) {
      const h = s * PACE / 4, w = now.map((v, i) => v / I[i]), inSpace = plus(plus(scale(w[0], turned[0]), scale(w[1], turned[1])), scale(w[2], turned[2])), big = Math.hypot(...inSpace), n = scale(1 / big, inSpace), c = Math.cos(big * h), q = Math.sin(big * h);
      turned = turned.map((e) => plus(plus(scale(c, e), scale(q, cross(n, e))), scale((1 - c) * dot(n, e), n)));
      now = step(now, h);
    }
    clock += s;
  }

  const svg = stage.svg(W, H, 'A ball with a track on it, which shows where the angular momentum points seen from a book, and beside it the book that tumbles');
  svg.add('circle', { cx: CX, cy: CY, r: R, class: 'f area', style: 'fill-opacity:.12' });
  const lines = svg.add('path', { class: 'grid' });
  const big = (n) => { const a = unit(cross(n, Math.abs(n[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0])), b = cross(n, a); return Array.from({ length: 61 }, (_, i) => plus(scale(Math.cos(i / 60 * TAU), a), scale(Math.sin(i / 60 * TAU), b))); };
  const pieces = (list, front) => { let d = '', pen = false; for (const p of list) { const on = dot(p, EYE) >= 0 === front; d += on ? `${pen ? 'L' : 'M'}${ball(p).map((v) => v.toFixed(1)).join(' ')}` : ''; pen = on; } return d; };
  svg.set(lines, { d: [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map((n) => pieces(big(n), true)).join('') });
  const behind = svg.add('path', { class: 'a dashed', style: 'stroke-opacity:.6' }), ahead = svg.add('path', { class: 'a heavy' });
  const poles = ['d', 'c', 'd'].map((c, i) => { const [x, y] = ball([0, 1, 2].map((k) => +(k === i))); return svg.add('circle', { cx: x, cy: y, r: 5, class: `${c} dot` }); });
  for (const [x, y, c, t] of [[100, 28, 'd middle', 'short axis'], [2, 232, 'd', 'long axis'], [204, 232, 'c end', 'middle axis']]) svg.add('text', { x, y, class: c }, t);
  void poles;
  const runner = svg.add('circle', { r: 6, class: 'a dot' });
  const faces = Array.from({ length: 6 }, () => svg.add('path', { style: 'stroke:var(--card)' })), mark = svg.add('path', { style: 'stroke:var(--card);stroke-width:3' });
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const arrow = svg.arrow('a bold');
  svg.add('text', { x: BX, y: 28, class: 'middle' }, 'the book in the air');
  stage.drawn(() => {
    svg.set(behind, { d: pieces(path, false) }); svg.set(ahead, { d: pieces(path, true) });
    const [rx, ry] = ball(now), shown = dot(now, EYE) >= 0;
    svg.set(runner, { cx: rx, cy: ry, style: shown ? null : 'fill-opacity:.35' });
    svg.show(runner, degrees(now, start) > 3);
    const [gx, gy] = ball(start);
    for (const e of [halo, grip]) svg.set(e, { cx: gx, cy: gy });
    const half = SIZE.map((v) => v * 3), see = (p) => `${(BX + dot(p, SPACE.side)).toFixed(1)} ${(BY - dot(p, SPACE.up)).toFixed(1)}`, place = (c) => c.reduce((t, k, i) => plus(t, scale(k * half[i], turned[i])), [0, 0, 0]);
    let n = 0;
    for (let i = 0; i < 3; i++) for (const s of [1, -1]) {
      const [j, k] = [0, 1, 2].filter((q) => q !== i), toEye = dot(scale(s, turned[i]), SPACE.eye), corner = (a, b) => { const c = [0, 0, 0]; c[i] = s; c[j] = a; c[k] = b; return see(place(c)); };
      svg.show(faces[n], toEye > 0);
      svg.set(faces[n], { class: i === 2 ? (s > 0 ? 'b solid' : 'e solid') : 'f solid', d: `M${corner(1, 1)}L${corner(1, -1)}L${corner(-1, -1)}L${corner(-1, 1)}Z`, style: `stroke:var(--card);fill-opacity:${round(0.6 + 0.4 * Math.max(0, toEye), 2)}` });
      if (i === 2 && toEye > 0) svg.set(mark, { d: `M${see(place([0.6, 0.45, s]))}L${see(place([0.6, -0.45, s]))}M${see(place([0.3, 0.3, s]))}L${see(place([0.3, -0.3, s]))}`, style: `stroke:var(--card);stroke-width:3;stroke-opacity:${round(Math.min(1, toEye * 4), 2)}` });
      n++;
    }
    arrow.to(BX - 52, 222, BX + 52, 222, 12);
  });
  svg.add('text', { x: BX, y: 244, class: 'a middle' }, 'L is fixed in space');
  stage.numbers(() => `The [a:arrow L] wanders up to **${Math.round(most)}°** from its start, seen from the book`);
  stage.handle({ at: () => ball(start), to: (x, y) => put((x - CX) / R, (CY - y) / R), axes: [
    { label: 'Start of the arrow, left to right', min: -0.95, max: 0.95, step: 0.02, get: () => x0, set: (x) => put(x, y0) }, { label: 'Start of the arrow, down to up', min: -0.95, max: 0.95, step: 0.02, get: () => y0, set: (y) => put(x0, y) }] });
  stage.motion((s) => { move(s); stage.draw(); });
  const go = (p) => () => { const a = unit(p); put(dot(a, SIDE), dot(a, UP)); stage.update(); }, close = (i) => () => !stage.held && near(i) <= 14;
  stage.update();
  return { checks: { short: close(2), long: close(0), middle: close(1) }, solve: { short: go([0.1, 0.08, 1]), long: go([1, 0.08, 0.1]), middle: go([0.08, 1, 0.06]) } };
});
