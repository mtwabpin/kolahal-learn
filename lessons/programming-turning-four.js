// A cube on an axis. Where the axis points and how far it turns make four numbers, and their squares fill a strip of length 1.
visual('programming-turning-four', (stage) => {
  const W = 360, H = 286, CX = 180, CY = 118, R = 100, HALF = 36, BAR = [20, 246, 320, 30];
  const dot = (a, b) => a.reduce((t, v, i) => t + v * b[i], 0), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => a.map((v) => v / Math.hypot(...a));
  const EYE = unit([1, 0.42, 0.38]), SIDE = unit(cross([0, 0, 1], EYE)), UP = cross(EYE, SIDE), K = 1 / Math.sqrt(3);
  const see = (p) => [CX + dot(p, SIDE), CY - dot(p, UP)];
  const MARKS = [[[1, 0, 0], 'x', 'c'], [[0, 1, 0], 'y', 'd'], [[0, 0, 1], 'z', 'a'], [[K, K, K], '', 'f']];
  let axis = unit([0.5, -0.45, 0.6]), angle = 40;

  // ---- The numbers ----
  const four = () => { const h = angle * TAU / 720; return [Math.cos(h), ...axis.map((v) => v * Math.sin(h))]; };
  /** Turns a point about the axis (Rodrigues' formula). */
  const turn = (p) => { const c = Math.cos(angle * TAU / 360), s = Math.sin(angle * TAU / 360), q = cross(axis, p), k = dot(axis, p) * (1 - c); return p.map((v, i) => v * c + q[i] * s + axis[i] * k); };
  const flat = () => [dot(axis, SIDE), dot(axis, UP)];
  function aim(x, y) {
    const far = Math.hypot(x, y), k = far > 0.985 ? 0.985 / far : 1; // always on the side of the ball that is seen
    const a = x * k, b = y * k, c = Math.sqrt(1 - a * a - b * b), n = SIDE.map((v, i) => v * a + UP[i] * b + EYE[i] * c);
    axis = (MARKS.find(([m]) => dot(m, n) > Math.cos(9 * TAU / 360)) ?? [n])[0];
  }

  const svg = stage.svg(W, H, 'A cube with an axis through it, and a strip with four parts');
  svg.add('circle', { cx: CX, cy: CY, r: R, class: 'f area', style: 'fill-opacity:.1' });
  const behind = svg.add('line', { class: 'e heavy', style: 'stroke-opacity:.5' });
  const faces = Array.from({ length: 6 }, () => svg.add('path')), dots = Array.from({ length: 3 }, () => svg.add('path', { style: 'fill:var(--card);stroke:none' }));
  for (const [m, t, c] of MARKS) { const [x, y] = see(m.map((v) => v * R)); svg.add('circle', { cx: x, cy: y, r: 5, class: `${c} dot` }); if (t) svg.add('text', { x: x + (t === 'x' ? -16 : t === 'y' ? 12 : -4), y: y + (t === 'z' ? -12 : 5), class: `${c} strong` }, t); }
  const ahead = svg.add('line', { class: 'e heavy' }), halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const [bx, by, bw, bh] = BAR, strip = ['e', 'c', 'd', 'a'].map((c, i) => [svg.add('rect', { y: by, height: bh, class: `${c} solid`, style: 'stroke:var(--card)' }), svg.add('text', { y: by + 20, class: 'middle on strong' }, 'wxyz'[i])]);
  svg.add('text', { x: bx, y: by - 8 }, 'the squares of the four numbers');

  stage.drawn(() => {
    const [hx, hy] = see(axis.map((v) => v * R)), [ox, oy] = see(axis.map((v) => -v * R));
    svg.set(behind, { x1: CX, y1: CY, x2: ox, y2: oy });
    // The axis comes out where it leaves the cube. In the cube's own directions it is the same axis.
    const out = HALF / Math.max(...axis.map(Math.abs)), [sx, sy] = see(axis.map((v) => v * out));
    svg.set(ahead, { x1: sx, y1: sy, x2: hx, y2: hy });
    let n = 0, seen = 0;
    for (const d of dots) svg.show(d, false);
    for (let k = 0; k < 3; k++) for (const s of [1, -1]) {
      const [a, b] = [0, 1, 2].filter((q) => q !== k), o = [0, 0, 0]; o[k] = s;
      const front = dot(turn(o), EYE), at = (u, v) => { const p = [0, 0, 0]; p[k] = s * HALF; p[a] = u * HALF; p[b] = v * HALF; return see(turn(p)).map((v2) => v2.toFixed(1)).join(' '); };
      svg.show(faces[n], front > 0);
      // Sides that face each other have one color. The one at the front of its axis has a dot.
      svg.set(faces[n], { class: `${['c', 'd', 'a'][k]} solid`, d: `M${at(1, 1)}L${at(1, -1)}L${at(-1, -1)}L${at(-1, 1)}Z`, style: `stroke:var(--card);fill-opacity:${round(0.55 + 0.45 * Math.max(0, front), 2)}` });
      if (s > 0 && front > 0 && seen < 3) { const d = dots[seen++]; svg.show(d, true); svg.set(d, { d: `M${Array.from({ length: 16 }, (_, i) => at(0.3 * Math.cos(i * TAU / 16), 0.3 * Math.sin(i * TAU / 16))).join('L')}Z` }); }
      n++;
    }
    for (const e of [halo, grip]) svg.set(e, { cx: hx, cy: hy });
    let x = bx;
    four().forEach((v, i) => { const wide = v * v * bw, [box, name] = strip[i]; svg.set(box, { x, width: wide }); svg.show(box, wide > 0.5); svg.set(name, { x: x + wide / 2 }); svg.show(name, wide > 18); x += wide; });
  });
  stage.handle({
    at: () => see(axis.map((v) => v * R)), to: (x, y) => aim((x - CX) / R, (CY - y) / R),
    axes: [{ label: 'The axis, left to right', min: -0.98, max: 0.98, step: 0.02, get: () => flat()[0], set: (v) => aim(v, flat()[1]) }, { label: 'The axis, down to up', min: -0.98, max: 0.98, step: 0.02, get: () => flat()[1], set: (v) => aim(flat()[0], v) }],
  });
  stage.slider({ label: 'Turned by', color: 'e', min: 0, max: 360, step: 10, get: () => angle, set: (v) => { angle = v; }, say: (v) => `${v}°` });
  stage.numbers(() => { const two = (v) => say(round(v, 2) || 0); const [w, x, y, z] = four(); return `[e:w = ${two(w)}] | [c:x = ${two(x)}] | [d:y = ${two(y)}] | [a:z = ${two(z)}]`; });
  const on = (i) => dot(axis, MARKS[i][0]) > 0.9999, go = (i, g) => () => { if (i !== null) axis = MARKS[i][0]; angle = g; stage.update(); };
  return {
    checks: { quarter: () => !stage.held && on(2) && angle === 90, equal: () => !stage.held && on(3) && angle === 120, full: () => !stage.held && angle === 360 },
    solve: { quarter: go(2, 90), equal: go(3, 120), full: go(null, 360) },
  };
});
