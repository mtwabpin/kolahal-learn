// A set square pushed between two nails: both its edges stay against them. Its corner can be in many places, and all of them lie on an arc. With a right angle it is a half circle.
visual('math-loci-corner-nails', (stage) => {
  const W = 360, H = 262, A = [92, 200], B = [268, 200], HALF = 88, LEAST = 8, rad = (d) => d * Math.PI / 180;
  let wide = 90, seen = new Map([[90, new Set()], [60, new Set()], [120, new Set()]]);

  // The corner P sees A and B under the angle `wide`. So it is on a circle with this radius, whose center is `up` above the line of the nails.
  const radius = (w = wide) => HALF / Math.sin(rad(w)), up = (w = wide) => HALF / Math.tan(rad(w));
  /** The angle at A, in degrees: how steeply the edge through A rises. It goes from LEAST to what is left. */
  let atA = 34;
  const most = () => 180 - wide - LEAST;
  const corner = (a = atA, w = wide) => { const l = 2 * HALF * Math.sin(rad(180 - w - a)) / Math.sin(rad(w)); return [A[0] + l * Math.cos(rad(a)), A[1] - l * Math.sin(rad(a))]; };
  const set = (a) => {
    const old = atA;
    atA = limit(Math.round(a), LEAST, most());
    const had = seen.get(wide);
    for (let k = Math.min(old, atA); k <= Math.max(old, atA); k++) if ((k - LEAST) % 4 === 0) had.add(k);
  };
  const full = (w) => seen.get(w).size >= Math.floor((180 - w - 2 * LEAST) / 4) + 1;

  const svg = stage.svg(W, H, 'A sheet with a corner, held against two nails, and the places where its corner has been');
  const cut = svg.add('clipPath', { id: 'loci-nails' });
  cut.append(svg.add('rect', { x: 2, y: 2, width: W - 4, height: H - 4 }));
  const back = svg.group({ 'clip-path': 'url(#loci-nails)' });
  const arcs = [90, 60, 120].map((w) => back.add('path', { class: w === 90 ? 'e heavy' : 'd heavy' }));
  const sheet = back.add('path', { class: 'b area plain', style: 'fill-opacity:.22' }), edges = back.add('path', { class: 'b bold' });
  const base = svg.add('line', { x1: A[0], x2: B[0], y1: A[1], y2: B[1], class: 'f dashed' }), angle = svg.add('path', { class: 'b' }), angleText = svg.add('text', { class: 'strong middle' });
  const height = svg.add('line', { class: 'a bold' }), foot = svg.add('text', { class: 'a strong' });
  const dots = svg.group();
  for (const [q, name, dx] of [[A, 'A', -16], [B, 'B', 16]]) { svg.add('circle', { cx: q[0], cy: q[1], r: 6, class: 'f dot' }); svg.add('text', { x: q[0] + dx, y: q[1] + 22, class: 'strong middle' }, name); }
  svg.root.insertBefore(base, dots.root);
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const n = ([x, y]) => `${round(x, 1)} ${round(y, 1)}`;
  const cm = (v) => v / 11; // the nails are 16 cm apart
  stage.drawn(() => {
    const P = corner(), dir = (q) => { const l = Math.hypot(q[0] - P[0], q[1] - P[1]); return [(q[0] - P[0]) / l, (q[1] - P[1]) / l]; }, [u, v] = [dir(A), dir(B)], far = (d, l) => [P[0] + d[0] * l, P[1] + d[1] * l];
    svg.set(sheet, { d: `M${n(P)}L${n(far(u, 420))}L${n(far(v, 420))}Z` });
    svg.set(edges, { d: `M${n(far(u, 420))}L${n(P)}L${n(far(v, 420))}` });
    const mid = [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2], ml = Math.hypot(...mid);
    svg.set(angle, { d: wide === 90 ? `M${n(far(u, 15))}l${n([v[0] * 15, v[1] * 15])}L${n(far(v, 15))}` : `M${n(far(u, 22))}A22 22 0 0 0 ${n(far(v, 22))}` });
    svg.set(angleText, { x: P[0] - mid[0] / ml * 31, y: P[1] - mid[1] / ml * 31 + 5 }, `${wide}°`);
    svg.set(height, { x1: P[0], x2: P[0], y1: P[1], y2: A[1] });
    const room = A[1] - P[1] > 66;
    svg.show(foot, room);
    svg.set(foot, { x: P[0] + (P[0] > 180 ? -8 : 8), y: A[1] - 10, 'text-anchor': P[0] > 180 ? 'end' : 'start' }, `${say(cm(A[1] - P[1]), 1)} cm`);
    [90, 60, 120].forEach((w, k) => { // the whole arc, once it has been gone along
      svg.set(arcs[k], { d: `M${n(A)}A${round(radius(w), 1)} ${round(radius(w), 1)} 0 ${w < 90 ? 1 : 0} 1 ${n(B)}`, style: w === wide ? '' : 'stroke-width:2;stroke-opacity:.6' });
      svg.show(arcs[k], full(w));
    });
    dots.clear();
    for (const a of seen.get(wide)) { const q = corner(a); dots.add('circle', { cx: q[0], cy: q[1], r: 4, class: `${wide === 90 ? 'e' : 'd'} dot`, style: 'stroke-width:1.5' }); }
    for (const e of [halo, grip]) svg.set(e, { cx: P[0], cy: P[1] });
  });
  stage.numbers(() => `corner ${wide}° | [a:${say(cm(A[1] - corner()[1]), 1)} cm] over the line AB | AB = 16 cm`);
  /** The finger pulls the corner: it goes to the place on its arc in the same direction from the circle's center. */
  const to = (x, y) => {
    const c = [180, A[1] - up()], v = Math.atan2(c[1] - y, x - c[0]) * 180 / Math.PI, on = ((v - 90 + 540) % 360) - 180; // 0 at the top, more toward A
    const end = 180 - wide, a = (end + on) / 2; // the angle at the rim is half of that at the center
    set(a);
  };
  stage.handle({ at: () => corner(), to, axes: [{ label: 'Corner of the sheet, along its arc', min: LEAST, max: 164, step: 1, get: () => atA, set, say: () => `${say(cm(A[1] - corner()[1]), 1)} cm over the line` }] });
  const ANGLES = [60, 90, 120];
  stage.choice({ label: 'The corner', options: ['60°', '90°', '120°'], get: () => ANGLES.indexOf(wide), set: (k) => { if (ANGLES[k] !== wide) { wide = ANGLES[k]; atA = (180 - wide) / 2 - 10; } } });
  const sweep = (w) => () => { wide = w; atA = LEAST; set(most()); stage.update(); };
  return {
    checks: { half: () => wide === 90 && full(90) && !stage.held, top: () => wide === 90 && Math.abs(atA - 45) <= 1 && !stage.held, sixty: () => wide === 60 && full(60) && !stage.held },
    solve: { half: sweep(90), top: () => { wide = 90; set(45); stage.update(); }, sixty: sweep(60) },
    film: {
      half: async (film) => { await film.set(0, LEAST); await film.set(0, 90 - LEAST); },
      sixty: async (film) => { await film.press('60°', 0.2); await film.set(0, LEAST); await film.set(0, 120 - LEAST); },
    },
  };
});
