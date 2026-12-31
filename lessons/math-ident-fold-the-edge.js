// cos 2α by folding: a sheet is folded along a crease through its corner, so the edge of length 1 turns by twice the angle of the
// crease. Its end goes to the left in two equal steps, each sin² α long.
visual('math-ident-fold-the-edge', (stage) => {
  const W = 360, H = 326, X = 142, Y = 258, U = 196, TOP = 150;
  let alpha = 18;
  const rad = (d) => d * Math.PI / 180, at = (r, d) => [X + r * Math.cos(rad(d)), Y - r * Math.sin(rad(d))];
  const cos2 = () => round(Math.cos(rad(2 * alpha)), 12), step = () => round(Math.sin(rad(alpha)) ** 2, 12);
  const to = (v) => { alpha = limit(Math.round(v), 10, 65); };
  /** Where the crease leaves the sheet, and the corners of the part below it. */
  function below() {
    const t = Math.tan(rad(alpha));
    return U * t <= TOP ? [[U, 0], [U, U * t]] : [[U, 0], [U, TOP], [TOP / t, TOP]];
  }
  const path = (list) => `M${X} ${Y}${list.map(([x, y]) => `L${round(X + x)} ${round(Y - y)}`).join('')}Z`;
  /** A point on the other side of the crease. */
  const mirror = ([x, y]) => { const c = Math.cos(rad(2 * alpha)), s = Math.sin(rad(2 * alpha)); return [x * c + y * s, x * s - y * c]; };

  const svg = stage.svg(W, H, 'A sheet of paper folded at a crease through its corner, and how far left the end of its lower edge goes');
  const kept = svg.add('path', { class: 'f area' }), gone = svg.add('path', { class: 'f dashed' });
  svg.add('line', { x1: 10, x2: X + U + 14, y1: Y, y2: Y, class: 'axis' });
  svg.add('line', { x1: X, x2: X, y1: Y + 6, y2: 22, class: 'axis' });
  const flap = svg.add('path', { class: 'e area' }), crease = svg.add('line', { class: 'e bold' });
  const way = svg.add('path', { class: 'c dashed bold' }), square = svg.add('path', { class: 'c' }), drops = [0, 1].map(() => svg.add('line', { y2: Y + 22, class: 'grid' }));
  const old = svg.add('line', { x1: X, y1: Y, x2: X + U, y2: Y, class: 'b dashed bold' }), edge = svg.add('line', { x1: X, y1: Y, class: 'b heavy' }), one = svg.add('text', { class: 'b strong middle' }, '1');
  svg.add('circle', { cx: X + U, cy: Y, r: 5, class: 'b dot' });
  const middle = svg.add('circle', { r: 5, class: 'c dot' });
  const bows = [0, 1].map(() => [svg.add('path', { class: 'e' }), svg.add('text', { class: 'e strong middle' }, 'α')]);
  const steps = [0, 1].map(() => [svg.arrow('c bold'), svg.add('text', { y: Y + 36, class: 'c strong middle' }, 'sin² α')]);
  const reach = svg.add('line', { x1: X, y1: Y + 48, y2: Y + 48, class: 'a heavy' }), reachText = svg.add('text', { y: Y + 66, class: 'a strong middle' }, 'cos 2α');
  const halo = svg.add('circle', { r: 14, class: 'b halo' }), grip = svg.add('circle', { r: 8, class: 'b grip' });

  function draw() {
    const part = below(), last = part.at(-1), p = at(U, 2 * alpha), m = at(U * Math.cos(rad(alpha)), alpha), a = [X + U, Y];
    svg.set(gone, { d: path(part) });
    svg.set(kept, { d: path([...(last[0] === U ? [last, [U, TOP]] : [last]), [0, TOP]]) });
    svg.set(flap, { d: path(part.map(mirror)) });
    svg.set(crease, { x1: X, y1: Y, x2: X + last[0], y2: Y - last[1] });
    svg.set(way, { d: `M${a.join(' ')}L${p.join(' ')}` });
    const u = [Math.cos(rad(alpha)) * 10, -Math.sin(rad(alpha)) * 10], v = [-u[1], u[0]];
    svg.set(square, { d: `M${m[0] - u[0]} ${m[1] - u[1]}l${v[0]} ${v[1]}l${u[0]} ${u[1]}` });
    svg.set(edge, { x2: p[0], y2: p[1] });
    const o = at(U * 0.6, 2 * alpha);
    svg.set(one, { x: o[0] - 14 * Math.sin(rad(2 * alpha)), y: o[1] - 14 * Math.cos(rad(2 * alpha)) + 5 });
    svg.set(middle, { cx: m[0], cy: m[1] });
    bows.forEach(([arc, text], i) => {
      const r = 44 + i * 6, from = at(r, i * alpha), end = at(r, (i + 1) * alpha), mid = at(Math.max(r + 13, 15 / rad(alpha)), (i + 0.5) * alpha); // farther out where the angle is narrow
      svg.set(arc, { d: `M${from.join(' ')}A${r} ${r} 0 0 0 ${end.join(' ')}` });
      svg.set(text, { x: mid[0], y: mid[1] + 5 });
    });
    const places = [a[0], m[0], p[0]];
    drops.forEach((l, i) => svg.set(l, { x1: places[i + 1], x2: places[i + 1], y1: [m, p][i][1] }));
    steps.forEach(([arrow, text], i) => {
      arrow.to(places[i], Y + 16, places[i + 1] + 1, Y + 16, 9);
      // One text for both where they are short.
      const wide = places[i] - places[i + 1] > 44;
      svg.set(text, { x: wide ? (places[i] + places[i + 1]) / 2 : m[0] }, wide ? 'sin² α' : '2 · sin² α');
      svg.show(text, wide || i === 0);
    });
    svg.set(reach, { x2: p[0] });
    svg.set(reachText, { x: Math.abs(p[0] - X) > 60 ? (X + p[0]) / 2 : X });
    for (const e of [halo, grip]) svg.set(e, { cx: p[0], cy: p[1] });
  }
  stage.drawn(draw);
  stage.numbers(() => `[e:α = ${alpha}°] | [c:sin² α ${is(step())}] | [a:cos ${2 * alpha}° ${is(cos2())}]`);
  stage.handle({ at: () => at(U, 2 * alpha), to: (x, y) => to(Math.atan2(Y - y, x - X) * 90 / Math.PI), axes: [{ label: 'The angle alpha of the crease', min: 10, max: 65, step: 1, get: () => alpha, set: to, say: (v) => `${v}°` }] });
  const set = (v) => () => { alpha = v; stage.update(); };
  return {
    checks: { quarter: () => alpha === 30, upright: () => alpha === 45, beyond: () => alpha === 60 },
    solve: { quarter: set(30), upright: set(45), beyond: set(60) },
  };
});
