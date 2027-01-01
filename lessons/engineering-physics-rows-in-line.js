// The distance between planes: a round piece of a crystal of polonium is turned in parallel light. Seen along its planes the
// shadows of many atoms fall on one place, and the gaps between the shadows are the distance between the planes.
visual('engineering-physics-rows-in-line', (stage) => {
  const EDGE = 335.9, S = 30, R = 108, X = 134, Y = 146, RIM = 124, WALL = 274, DEG = TAU / 360;
  const ATOMS = [];
  for (let i = -4; i <= 4; i++) for (let k = -4; k <= 4; k++) if (Math.hypot(i, k) * S <= R) ATOMS.push([i * S, k * S]);
  // The planes that are looked for: (h k 0), and the angle at which one looks along them.
  const PLANES = [];
  for (const [h, k] of [[1, 0], [3, 1], [2, 1], [3, 2], [1, 1]]) PLANES.push({ h, k, angle: Math.atan2(k, h) / DEG });
  let angle = 9;
  const mod = (v, n) => ((v % n) + n) % n;
  /** The planes one looks along at the angle v, and how far it is from them: after 90° all is as before. */
  function planes(v) {
    return PLANES.flatMap((p) => [p.angle, 90 - p.angle].map((a) => ({ ...p, off: mod(a - v + 45, 90) - 45 })))
      .reduce((m, p) => (Math.abs(p.off) < Math.abs(m.off) ? p : m));
  }
  const now = () => { const p = planes(angle); return Math.abs(p.off) < 0.02 ? p : null; };
  const apart = (p) => EDGE / Math.hypot(p.h, p.k), along = (p) => EDGE * Math.hypot(p.h, p.k);
  const turnTo = (v, near) => { const p = planes(v); angle = mod(v + (Math.abs(p.off) < near ? p.off : 0), 360); };

  const svg = stage.svg(360, 290, 'A round crystal in parallel light, and the shadows of its atoms on a wall');
  const rows = svg.add('path', { class: 'e', style: 'stroke-opacity:.8' });
  svg.add('circle', { cx: X, cy: Y, r: RIM, class: 'grid' });
  const cell = svg.add('path', { class: 'b area bold' });
  const atoms = ATOMS.map(() => svg.add('circle', { r: 6, class: 'a dot', style: 'stroke-width:1' }));
  svg.add('rect', { x: WALL, y: Y - R - 12, width: 26, height: 2 * R + 24, rx: 4, class: 'b area plain', style: 'fill-opacity:.65' });
  // A shadow is black in every theme.
  const shadows = ATOMS.map(() => svg.add('rect', { x: WALL, width: 26, height: 5, class: 'plain', style: 'fill:#000;fill-opacity:.2' }));
  const gap = svg.add('path', { class: 'e bold' }), words = svg.add('text', { x: 358, class: 'e strong end' });
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  stage.drawn(() => {
    const c = Math.cos(angle * DEG), s = Math.sin(angle * DEG), at = ([x, y]) => [X + x * c + y * s, Y - x * s + y * c], p = now();
    const list = ATOMS.map(at);
    list.forEach(([x, y], i) => { svg.set(atoms[i], { cx: x, cy: y }); svg.set(shadows[i], { y: y - 2.5 }); });
    svg.set(cell, { d: `M${[[0, 0], [S, 0], [S, -S], [0, -S]].map((q) => at(q).map((v) => round(v, 1)).join(' ')).join('L')}Z` });
    // A line along each row, and the distance from the middle one to the next.
    let d = '';
    if (p) for (const y of new Set(list.map((q) => round(q[1], 1)))) d += `M6 ${y}H${WALL}`;
    svg.set(rows, { d });
    const step = p ? apart(p) / EDGE * S : 0;
    svg.set(gap, { d: p ? `M304 ${Y}h8v${-step}h-8` : '' });
    svg.set(words, { y: Y - step / 2 + (step < 20 ? -14 : 5), x: step < 20 ? 352 : 358 }, p ? say(apart(p), 0) : '');
    for (const e of [halo, grip]) svg.set(e, { cx: X + RIM * c, cy: Y - RIM * s });
  });
  stage.numbers(() => {
    const p = now();
    if (!p) return 'The shadows **run together**';
    return `Planes **(${p.h} ${p.k} 0)** | [e:Distance] ≈ ${say(apart(p), 0)} pm | In a row every ${say(along(p), 0)} pm`;
  });
  stage.handle({
    at: () => [X + RIM * Math.cos(angle * DEG), Y - RIM * Math.sin(angle * DEG)],
    to: (x, y) => turnTo(Math.atan2(Y - y, x - X) / DEG, 2.2),
    // A step of a key is 1°, and puts the planes in line only from less than half of that, so that it also leads away again.
    axes: [{ label: 'Turn the crystal', min: 0, max: 359, step: 1, get: () => angle, set: (v) => turnTo(v, 0.5), say: () => { const p = now(); return p ? `along the planes ${p.h} ${p.k} 0` : `${say(angle, 0)} degrees`; } }],
  });
  const seen = (h, k) => () => { const p = now(); return !stage.held && p?.h === h && p?.k === k; };
  const go = (v) => () => { turnTo(v, 2); stage.update(); };
  return { checks: { wide: seen(1, 0), slant: seen(1, 1), narrow: seen(2, 1) }, solve: { wide: go(0), slant: go(45), narrow: go(63.4) } };
});
