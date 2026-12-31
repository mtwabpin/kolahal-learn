// With compass and ruler: two circles of the same opening around two points. Where they cross is as far from one as from the other, and that halves a line or an angle.
visual('math-symmetry-compass', (stage) => {
  const U = 20, TIP = [58, 238], MARK = 110, ARM = 188, rad = (d) => d * Math.PI / 180; // 20 units are 1 cm
  let kind = 0, open = 44, angle = 64, trail = new Set();
  const line = [[120, 150], [240, 150]];
  /** The two points the compass stands in: the ends of the line, or two points on the arms, as far from the tip as each other. */
  const feet = () => (kind ? [[TIP[0] + MARK, TIP[1]], [TIP[0] + MARK * Math.cos(rad(angle)), TIP[1] - MARK * Math.sin(rad(angle))]] : line);
  /** Where circles of radius r around both cross, or null if they don't. */
  function crossings(r = open) {
    const [a, b] = feet(), [dx, dy] = [b[0] - a[0], b[1] - a[1]], half = Math.hypot(dx, dy) / 2;
    if (r < half) return null;
    const h = Math.sqrt(r * r - half * half), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], u = [-dy / half / 2, dx / half / 2];
    // P is above the line, or on the far side from the tip.
    return [1, -1].map((s) => [m[0] - s * u[0] * h * (kind ? -1 : 1), m[1] - s * u[1] * h * (kind ? -1 : 1)]);
  }
  const apart = () => { const [a, b] = feet(); return Math.hypot(a[0] - b[0], a[1] - b[1]); };
  const between = () => { const c = crossings(); return c ? Math.hypot(c[0][0] - c[1][0], c[0][1] - c[1][1]) : 0; };

  const svg = stage.svg(360, 300, 'Two equal circles drawn with a compass, and the points where they cross');
  const cut = svg.add('clipPath', { id: 'symmetry-compass' });
  cut.append(svg.add('rect', { x: 2, y: 2, width: 356, height: 296 }));
  const back = svg.group({ 'clip-path': 'url(#symmetry-compass)' }), over = svg.group();
  const n = ([x, y]) => `${round(x, 1)} ${round(y, 1)}`;
  const way = () => rad(kind ? 24 : 118); // the way from A to the pencil, down on the screen
  const pencil = () => { const [a] = feet(); return [a[0] + open * Math.cos(way()), a[1] + open * Math.sin(way())]; };
  const arm = () => [TIP[0] + ARM * Math.cos(rad(angle)), TIP[1] - ARM * Math.sin(rad(angle))];
  const text = (p, className, words) => over.add('text', { x: p[0], y: p[1] + 5, class: `${className} strong middle` }, words);
  const grip = (p, className) => { const g = over.group({ transform: `translate(${n(p)})` }); g.add('circle', { r: 14, class: `${className} halo` }); g.add('circle', { r: 8, class: `${className} grip` }); };
  const setOpen = (v) => { open = limit(Math.round(v), 32, 124); }, setAngle = (v) => { const a = limit(Math.round(v), 32, 100); if (a !== angle) { angle = a; trail.clear(); } };
  stage.handle({
    at: pencil, to: (x, y) => { const [a] = feet(); setOpen((x - a[0]) * Math.cos(way()) + (y - a[1]) * Math.sin(way())); },
    axes: [{ label: 'How far the compass is open', min: 32, max: 124, step: 1, get: () => open, set: setOpen, say: (v) => `${say(v / U, 1)} cm` }],
  });
  const armHandle = stage.handle({
    at: arm, to: (x, y) => { const v = Math.atan2(TIP[1] - y, x - TIP[0]) * 180 / Math.PI; setAngle(Math.abs(v - 90) < 2 ? 90 : v); }, // it catches at the right angle
    axes: [{ label: 'The angle', min: 32, max: 100, step: 1, get: () => angle, set: setAngle, say: (v) => `${v}°` }],
  });
  stage.drawn(() => {
    back.clear();
    over.clear();
    armHandle.show(kind === 1);
    const [a, b] = feet(), c = crossings(), tip = pencil();
    if (c) trail.add(open);
    for (const r of trail) for (const p of crossings(r) ?? []) back.add('circle', { cx: p[0], cy: p[1], r: 2.5, class: 'd solid plain' });
    if (kind) {
      back.add('path', { d: `M${n([TIP[0] + ARM + 60, TIP[1]])}L${n(TIP)}L${n(arm())}`, class: 'f heavy' });
      // The first arc, around the tip: it marks A and B.
      const e = (d) => n([TIP[0] + MARK * Math.cos(rad(d)), TIP[1] - MARK * Math.sin(rad(d))]);
      back.add('path', { d: `M${e(-8)}A${MARK} ${MARK} 0 0 0 ${e(angle + 8)}`, class: 'f dashed bold' });
    } else back.add('path', { d: `M${n(a)}L${n(b)}`, class: 'f heavy' });
    for (const [i, p] of [a, b].entries()) back.add('circle', { cx: p[0], cy: p[1], r: open, class: `${i ? 'b' : 'a'} bold` });
    if (c) {
      const [p, q] = c;
      back.add('path', { d: `M${n(a)}L${n(p)}L${n(b)}L${n(q)}Z`, class: 'd area plain' });
      for (const s of [p, q]) { back.add('path', { d: `M${n(a)}L${n(s)}`, class: 'a' }); back.add('path', { d: `M${n(b)}L${n(s)}`, class: 'b' }); }
      if (kind) {
        const h = rad(angle / 2), far = 262;
        back.add('path', { d: `M${n(TIP)}L${n([TIP[0] + far * Math.cos(h), TIP[1] - far * Math.sin(h)])}`, class: 'd heavy' });
        for (const [i, d] of [angle / 4, angle * 3 / 4].entries()) if (angle > 44) text([TIP[0] + 62 * Math.cos(rad(d)), TIP[1] - 62 * Math.sin(rad(d))], '', `${say(angle / 2, 1)}°`);
        back.add('circle', { cx: p[0], cy: p[1], r: 5, class: 'd dot' });
        text([p[0] + 20, p[1] + 9], 'd', 'P');
      } else {
        back.add('path', { d: `M180 8V292`, class: 'd bold' });
        for (const [s, name, dy] of [[p, 'P', -9], [q, 'Q', 9]]) { back.add('circle', { cx: s[0], cy: s[1], r: 5, class: 'd dot' }); text([s[0] + 17, s[1] + dy], 'd', name); }
        back.add('circle', { cx: 180, cy: 150, r: 4, class: 'd dot' });
      }
    }
    back.add('path', { d: `M${n(a)}L${n(tip)}`, class: 'e heavy' }); // the compass, seen from above
    for (const [p, color, name, dx, dy] of [[a, 'a', 'A', kind ? -4 : -17, kind ? 18 : -9], [b, 'b', 'B', kind ? -17 : 17, kind ? -7 : -9]]) {
      over.add('circle', { cx: p[0], cy: p[1], r: 5, class: `${color} dot` });
      text([p[0] + dx, p[1] + dy], color, name);
    }
    if (kind) grip(arm(), 'f');
    grip(tip, 'e');
  });
  stage.numbers(() => `[e:opening] ${is(open / U, 1)} cm${kind ? ` | angle = ${angle}°` : ` | AB = 6 cm${crossings() ? ` | [d:PQ] ${is(between() / U, 1)} cm` : ' | the circles do not cross'}`}`);
  stage.choice({ label: 'What to halve', options: ['A line', 'An angle'], get: () => kind, set: (i) => { if (i !== kind) { kind = i; open = 44; angle = 64; trail.clear(); } } });
  const set = (k, r, g) => () => { if (k !== kind) trail.clear(); [kind, open] = [k, r]; setAngle(g); stage.update(); };
  return {
    checks: { cross: () => !kind && open >= 66, square: () => !kind && Math.abs(between() - apart()) < 5, halve: () => kind === 1 && crossings() !== null && between() > 20, right: () => kind === 1 && angle === 90 && crossings() !== null },
    solve: { cross: set(0, 70, 64), square: set(0, 85, 64), halve: set(1, 80, 64), right: set(1, 95, 90) },
  };
});
