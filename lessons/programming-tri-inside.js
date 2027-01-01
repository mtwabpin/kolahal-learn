// Three corners over a grid of pixels. A pixel is painted when its center is inside, and three edge functions say so. C can be pulled.
visual('programming-tri-inside', (stage) => {
  const S = 24, COLS = 15, ROWS = 10, W = COLS * S, H = ROWS * S, A = [30, 160], B = [330, 176], MARK = [6, 4]; // the marked pixel: column, row
  const C = [130, 110], middle = (i) => (i + 0.5) * S;
  /** Twice the area of the triangle p, q, r in pixels: above 0 when the way round is against the clock on the screen. Also the edge function of p to q at r. */
  const edge = (p, q, r) => -((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])) / S / S;
  const front = () => edge(A, B, C) > 0;
  const signs = (p) => [edge(A, B, p), edge(B, C, p), edge(C, A, p)];
  /** A center exactly on an edge counts for a left edge (it goes down, this way round) and for a flat one at the top, so that of two triangles side by side only one gets it. */
  const first = (p, q) => q[1] > p[1] || (q[1] === p[1] && q[0] < p[0]);
  const drawn = (p) => { const e = signs(p), ends = [[A, B], [B, C], [C, A]]; return e.every((v, i) => v > 0 || (v === 0 && first(...ends[i]))); };
  const pixels = () => { const out = []; for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (drawn([middle(c), middle(r)])) out.push([c, r]); return out; };

  const svg = stage.svg(W, H, 'A triangle with the corners A, B and C over a grid of pixels. Pixels with their center inside are filled');
  let lines = '', dots = '';
  for (let c = 0; c <= COLS; c++) lines += `M${c * S} 0V${H}`;
  for (let r = 0; r <= ROWS; r++) lines += `M0 ${r * S}H${W}`;
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) dots += `M${middle(c)} ${middle(r)}h.01`;
  svg.add('path', { d: lines, class: 'grid' });
  const fill = svg.add('path', { class: 'c area plain', style: 'fill-opacity:.5' });
  svg.add('path', { d: dots, class: 'f', style: 'stroke-width:3' });
  const inside = svg.add('path', { class: 'c', style: 'stroke-width:4.5' });
  svg.add('rect', { x: MARK[0] * S, y: MARK[1] * S, width: S, height: S, class: 'e bold' });
  const sides = ['a', 'b', 'd'].map((k) => svg.add('path', { class: `${k} bold` }));
  for (const p of [A, B]) svg.add('circle', { cx: p[0], cy: p[1], r: 5, class: 'dot' });
  const ends = [[A, 'A', -8], [B, 'B', 8]].map(([p, t, x]) => [p, x, svg.add('text', { class: 'strong middle' }, t)]);
  const halo = svg.add('circle', { r: 14, class: 'halo' }), grip = svg.add('circle', { r: 8, class: 'grip' }), name = svg.add('text', { class: 'strong middle' }, 'C');

  function draw() {
    const on = pixels();
    svg.set(fill, { d: on.map(([c, r]) => `M${c * S} ${r * S}h${S}v${S}h${-S}z`).join('') || 'M0 0' });
    svg.set(inside, { d: on.map(([c, r]) => `M${middle(c)} ${middle(r)}h.01`).join('') || 'M-9 -9' });
    [[A, B], [B, C], [C, A]].forEach(([p, q], i) => svg.set(sides[i], { d: `M${p}L${q}`, class: `${'abd'[i]} bold${front() ? '' : ' dashed'}` }));
    for (const g of [halo, grip]) svg.set(g, { cx: C[0], cy: C[1] });
    // A and B have their names below, or above while C is there.
    const named = ends.map(([[x, y], by, e]) => { const at = [x + by, y + (Math.hypot(C[0] - x - by, C[1] - y - 18) < 32 ? -12 : 23)]; svg.set(e, { x: at[0], y: at[1] }); return at; });
    // C has its name above or below, or beside it where that is taken or outside.
    const want = C[1] < 40 || !front() && C[1] < H - 40 ? 32 : -20, out = C[0] < W / 2 ? 26 : -26;
    const free = ([dx, dy]) => C[1] + dy > 12 && C[1] + dy < H - 4 && named.every(([x, y]) => Math.abs(C[0] + dx - x) > 16 || Math.abs(C[1] + dy - y) > 18);
    const [dx, dy] = [[0, want], [0, 12 - want], [out, 5]].find(free) ?? [-out, 5];
    svg.set(name, { x: C[0] + dx, y: C[1] + dy });
  }
  stage.drawn(draw);
  const X = (v) => { C[0] = limit(snap(v, 4), 16, W - 16); }, Y = (v) => { C[1] = limit(snap(v, 4), 16, H - 16); };
  stage.handle({ at: () => C, to: (x, y) => { X(x); Y(y); },
    axes: [{ label: 'Corner C, from left to right', min: 16, max: W - 16, step: 4, get: () => C[0], set: X }, { label: 'Corner C, from top to bottom', min: 16, max: H - 16, step: 4, get: () => C[1], set: Y }] });
  const sign = (v) => (v > 0 ? '+' : v < 0 ? '−' : '0');
  stage.numbers(() => { const [ab, bc, ca] = signs(MARK.map(middle)); return `Framed pixel: [a:AB ${sign(ab)}] | [b:BC ${sign(bc)}] | [d:CA ${sign(ca)}]`; });
  stage.numbers(() => `Area ≈ ${say(Math.abs(edge(A, B, C)) / 2, 1)} pixels | [c:Painted: ${pixels().length}]`);
  const thin = [240, 160]; // here the area is 2.9 pixels, and no center is covered
  const big = () => edge(A, B, C) / 2 >= 1;
  return {
    checks: {
      framed: () => !stage.held && signs(MARK.map(middle)).every((v) => v > 0),
      none: () => !stage.held && big() && !pixels().length,
      back: () => !stage.held && edge(A, B, C) / 2 <= -5,
    },
    solve: {
      framed: () => { C[0] = 180; C[1] = 48; stage.update(); },
      none: () => { [C[0], C[1]] = thin; stage.update(); },
      back: () => { C[0] = 240; C[1] = 216; stage.update(); },
    },
  };
});
