// A picture of 32 by 32 grays as a sum of patterns, each a column of numbers times a row of numbers. The bars are the singular values, the strength of each
// pattern, and the finger moves the border between those that are kept and those that are left out.
visual('engineering-math-singular-picture', (stage) => {
  const W = 360, H = 326, N = 32, LEFT = 12, STEP = 10.5, BASE = 300, TOP = 232;
  const soft = (d) => limit(0.5 - d, 0, 1); // 1 inside, 0 outside, with a soft edge one cell wide
  /** A cat with its head a little to one side, from 0 for the background to 1, at the middle of a cell. */
  function cat(c, r) {
    const x = 16 + (c - 16) * 0.97 - (r - 17) * 0.23, y = 17 + (c - 16) * 0.23 + (r - 17) * 0.97;
    const head = Math.hypot((x - 16) / 1.12, y - 18.5) - 10.5;
    const ear = (cx, s) => { const u = (x - cx) * s, v = y - 3; return Math.max(-v, u - 1 - v * 0.28, -u - 1 - v * 0.62) * 0.9; };
    let g = 0.1 + 0.55 * Math.max(soft(head), soft(Math.max(ear(8.4, 1), y - 14)), soft(Math.max(ear(23.6, -1), y - 14)));
    for (const s of [-1, 1]) {
      const d = Math.hypot((x - 16 - s * 4.6) / 1.15, y - 16.5) - 2.3;
      g += (1 - g) * soft(d);
      g -= g * soft(Math.max(Math.abs(x - 16 - s * 4.6) - 0.6, Math.abs(y - 16.5) - 1.8));
      for (const k of [0, 1]) g += (1 - g) * 0.8 * soft(Math.max(Math.abs(y - 21.5 - k * 2.4 - (Math.abs(x - 16) - 5) * (k ? 0.25 : -0.1)) - 0.2, 4.5 - s * (x - 16), s * (x - 16) - 14.5));
    }
    g -= g * 0.85 * soft(Math.abs(x - 16) * 0.9 + (y - 20.5) - 1.4 + 9 * Math.max(0, 20 - y));
    return g - g * 0.7 * soft(Math.abs(Math.hypot(Math.abs(x - 16) - 1.9, y - 22.6) - 1.9) - 0.1 + 9 * Math.max(0, 22.6 - y));
  }
  const cell = (f) => Array.from({ length: N }, (_, r) => Array.from({ length: N }, (__, c) => f(c, r)));
  const wide = (i) => [3, 4, 11, 12, 13, 14, 20, 27, 28].includes(i) ? 1 : 0;
  const ALL = [
    { name: 'Cat', rows: cell((c, r) => cat(c + 0.5, r + 0.5)) },
    { name: 'Cloth', rows: cell((c, r) => 0.1 + 0.4 * wide(c) + 0.4 * wide(r)) },
    { name: 'Line', rows: cell((c, r) => (c === r ? 1 : 0)) },
  ];

  // ---- The numbers ----
  /** The singular values of a square matrix with their patterns, largest first: columns are turned in pairs until all stand at right angles (Jacobi). */
  function parts(rows) {
    const A = Array.from({ length: N }, (_, c) => rows.map((r) => r[c])), V = A.map((_, i) => A.map((__, j) => (i === j ? 1 : 0)));
    const dot = (p, q) => p.reduce((s, v, i) => s + v * q[i], 0);
    for (let round = 0, off = 1; round < 40 && off > 1e-13; round++) {
      off = 0;
      for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
        const a = dot(A[i], A[i]), b = dot(A[j], A[j]), g = dot(A[i], A[j]);
        if (Math.abs(g) < 1e-15 || a * b < 1e-26) continue;
        off = Math.max(off, Math.abs(g) / Math.sqrt(a * b));
        const z = (b - a) / (2 * g), t = (z < 0 ? -1 : 1) / (Math.abs(z) + Math.sqrt(1 + z * z)), c = 1 / Math.sqrt(1 + t * t), s = c * t;
        for (const M of [A, V]) for (let k = 0; k < N; k++) { const p = M[i][k], q = M[j][k]; M[i][k] = c * p - s * q; M[j][k] = s * p + c * q; }
      }
    }
    return A.map((col, i) => { const s = Math.sqrt(dot(col, col)); return { s: s < 1e-9 ? 0 : s, u: col.map((v) => (s < 1e-9 ? 0 : v / s)), v: V[i] }; }).sort((p, q) => q.s - p.s);
  }
  let which = 0, kept = 3;
  const made = (k) => (ALL[k].parts ??= parts(ALL[k].rows));
  /** How far the picture is off with [k] patterns: the part of all of it, 0 to 1. */
  const error = (k = kept) => { const s = made(which).map((p) => p.s ** 2), all = s.reduce((a, b) => a + b); return Math.sqrt(Math.max(0, s.slice(k).reduce((a, b) => a + b, 0)) / all); };
  const fewest = (most) => { for (let k = 1; k <= N; k++) if (error(k) < most) return k; return N; };
  const sum = (k) => cell((c, r) => made(which).slice(0, k).reduce((a, p) => a + p.s * p.u[r] * p.v[c], 0));

  // ---- The drawing ----
  const svg = stage.svg(W, H, 'A picture made of patterns, the last pattern that was added, and a bar for the strength of each');
  const pixels = document.createElement('canvas'), pen = pixels.getContext('2d', { willReadFrequently: true });
  const rgb = (name) => { pen.fillStyle = stage.color(name); pen.fillRect(0, 0, 1, 1); return [...pen.getImageData(0, 0, 1, 1).data].slice(0, 3); };
  /** Grays from 0 to 1 as an image, from the card's color to the text's. With [two], from -1 in red over the card to 1 in blue. */
  function paint(image, rows, two) {
    const h = rows.length, w = rows[0].length;
    [pixels.width, pixels.height] = [w, h];
    const low = rgb('card'), high = rgb(two ? 'a' : 'text'), minus = rgb('c'), data = pen.createImageData(w, h);
    rows.forEach((row, r) => row.forEach((v, c) => { const t = limit(Math.abs(v), 0, 1), to = two && v < 0 ? minus : high; for (let i = 0; i < 4; i++) data.data[(r * w + c) * 4 + i] = i === 3 ? 255 : low[i] + (to[i] - low[i]) * (two || v > 0 ? t : 0); }));
    pen.putImageData(data, 0, 0);
    svg.set(image, { href: pixels.toDataURL() });
  }
  const frame = (x, y, w, h) => { const e = svg.add('image', { x, y, width: w, height: h, preserveAspectRatio: 'none', style: 'image-rendering:pixelated' }); svg.add('rect', { x, y, width: w, height: h, class: 'f' }); return e; };
  const main = frame(LEFT, 6, 200, 200), col = frame(232, 58, 10, 106), row = frame(248, 42, 106, 10), one = frame(248, 58, 106, 106);
  const name = svg.add('text', { x: 232, y: 30, class: 'e' });
  svg.add('text', { x: 232, y: 184 }, 'column × row,');
  svg.add('text', { x: 232, y: 202 }, 'blue +, red −');
  const bars = Array.from({ length: N }, (_, i) => svg.add('rect', { x: LEFT + i * STEP + 1.5, width: STEP - 3, class: 'e solid plain' }));
  svg.add('path', { d: `M${LEFT} ${BASE}H${LEFT + N * STEP}`, class: 'axis' });
  const border = svg.add('path', { class: 'f dashed' }), halo = svg.add('circle', { r: 13, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const labels = ['end', null].map((c) => svg.add('text', { y: TOP + 8, class: c }));
  function draw() {
    const p = made(which)[kept - 1], most = (l) => Math.max(...l.map(Math.abs), 1e-9), u = most(p.u), v = most(p.v), x = LEFT + kept * STEP;
    paint(main, sum(kept));
    paint(one, p.u.map((a) => p.v.map((b) => a * b / u / v)), true);
    paint(col, p.u.map((a) => [a / u]), true);
    paint(row, [p.v.map((b) => b / v)], true);
    svg.set(name, {}, `Pattern ${kept}`);
    // The first bar of a picture is much longer than the others. So the heights are on a scale of roots.
    made(which).forEach(({ s }, i) => { const h = Math.sqrt(s / made(which)[0].s) * (BASE - TOP - 14); svg.set(bars[i], { y: BASE - h, height: h, class: `${i < kept ? 'e' : 'f'} solid plain`, style: i < kept ? '' : 'fill-opacity:.4' }); });
    svg.set(border, { d: `M${x} ${TOP - 4}V${BASE}` });
    for (const c of [halo, grip]) svg.set(c, { cx: x, cy: BASE });
    svg.set(labels[0], { x: x - 6 }, kept > 5 ? 'kept' : '');
    svg.set(labels[1], { x: x + 6 }, kept < 24 ? 'left out' : '');
  }
  stage.drawn(draw);
  const percent = (e) => (e < 1e-9 ? 'exact' : `off by ${say(e * 100, e < 0.0995 ? 1 : 0)}%`);
  stage.numbers(() => `[e:${kept}] of ${N} patterns | ${kept * (2 * N + 1)} numbers for 1024 cells | ${percent(error())}`);
  stage.handle({
    at: () => [LEFT + kept * STEP, BASE], way: 'sideways', to: (x) => { kept = limit(Math.round((x - LEFT) / STEP), 1, N); },
    axes: [{ label: 'How many patterns are kept', min: 1, max: N, step: 1, get: () => kept, set: (v) => { kept = v; }, say: (v) => `${v}, ${percent(error())}` }],
  });
  stage.choice({ label: 'The picture', options: ALL.map((a) => a.name), get: () => which, set: (k) => { which = k; } });
  const goal = (k, most) => () => { const old = which; which = k; const n = fewest(most); which = old; return n; };
  const want = { cat: goal(0, 0.09), cloth: goal(1, 1e-9), line: goal(2, 0.1) };
  const go = (k, n) => () => { which = k; kept = n(); stage.update(); };
  const is_ = (k, n) => () => !stage.held && which === k && kept === n();
  return {
    checks: { cat: is_(0, want.cat), cloth: is_(1, want.cloth), line: is_(2, want.line) },
    solve: { cat: go(0, want.cat), cloth: go(1, want.cloth), line: go(2, want.line) },
  };
});
