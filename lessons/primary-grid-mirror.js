// A mirror on the grid: a butterfly with a mirror through its body, and a hill at a lake. A finger pulls one side, and the other does the same, with one sign changed.
visual('primary-grid-mirror', (stage) => {
  const S = 27, X0 = 180, Y0 = 146, WIDE = 6, HIGH = 5;
  let lake = 0, tips = [[3, 3], [4, -3]], peak = [-2, 3];
  const X = (v) => X0 + v * S, Y = (v) => Y0 - v * S, px = ([x, y]) => `${round(X(x), 1)} ${round(Y(y), 1)}`;
  const mirrored = ([x, y]) => (lake ? [x, -y] : [-x, y]);
  const svg = stage.svg(360, 292, 'A shape on a grid with a mirror line through zero, and its mirror image');
  let lines = '';
  for (let v = -WIDE; v <= WIDE; v++) lines += `M${X(v)} ${Y(HIGH)}V${Y(-HIGH)}`;
  for (let v = -HIGH; v <= HIGH; v++) lines += `M${X(-WIDE)} ${Y(v)}H${X(WIDE)}`;
  svg.add('path', { d: lines, class: 'grid', style: 'stroke-width:1.5' });
  svg.add('path', { d: `M${X(-WIDE)} ${Y0}H${X(WIDE)}M${X0} ${Y(HIGH)}V${Y(-HIGH)}`, class: 'axis' });
  const image = svg.add('path', { class: 'b area bold' }), own = svg.add('path', { class: 'a area bold' });
  for (let v = -WIDE; v <= WIDE; v += 2) if (v) svg.add('text', { x: X(v), y: Y0 + 16, class: 'middle' }, say(v));
  for (let v = -4; v <= HIGH; v += 2) if (v) svg.add('text', { x: X0 - 8, y: Y(v) + 5, class: 'end' }, say(v));
  const mirror = svg.add('path', { class: 'e', style: 'stroke-width:5;stroke-linecap:round' }), head = svg.add('path', { d: `M${X0} ${Y(1.2)}q-3 -14 -12 -17M${X0} ${Y(1.2)}q3 -14 12 -17`, class: 'e bold' });
  const way = svg.add('path', { class: 'c bold dashed' });
  const dots = [0, 1].map(() => svg.add('circle', { r: 6, class: 'b dot' }));
  const big = 'font-size:16px;font-weight:600;fill:var(--c);paint-order:stroke;stroke:var(--card);stroke-width:5';
  const names = ['a', 'b'].map((c) => svg.add('text', { class: `${c} middle`, style: big }));
  const grips = [0, 1].map(() => { const g = svg.group(); g.add('circle', { r: 14, class: 'a halo' }); g.add('circle', { r: 8, class: 'a grip' }); return g; });
  /** The side that a finger pulls: a start, and then for each curve the point that bends it and its end. */
  function shape() {
    const [[x, y], [u, v]] = tips, [p, q] = peak;
    if (lake) return [[-5.5, 0], [p / 2 - 2, q * 0.35], peak, [p / 2 + 2, q * 0.35], [5.5, 0]];
    return [[0, 1.1], [x * 0.4, y + 0.3], tips[0], [x + 0.3, y * 0.15], [0.3, 0], [u + 0.3, v * 0.15], tips[1], [u * 0.4, v - 0.3], [0, -1.1]];
  }
  const path = ([from, ...list]) => `M${px(from)}${list.map((p, i) => `${i % 2 ? ' ' : 'Q'}${px(p)}`).join('')}Z`, main = () => (lake ? peak : tips[0]);
  const words = ([x, y]) => `(${say(x)}, ${say(y)})`;
  stage.drawn(() => {
    svg.set(own, { d: path(shape()), style: 'stroke-linejoin:round' });
    svg.set(image, { d: path(shape().map(mirrored)), style: 'stroke-linejoin:round' });
    svg.set(mirror, { d: lake ? `M${X(-WIDE)} ${Y0}H${X(WIDE)}` : `M${X0} ${Y(HIGH)}V${Y(-HIGH)}` });
    svg.show(head, !lake);
    const a = main(), b = mirrored(a), meet = a[0] === b[0] && a[1] === b[1];
    svg.set(way, { d: `M${px(a)}L${px(b)}` });
    (lake ? [peak] : tips).forEach((t, i) => { const m = mirrored(t); svg.set(dots[i], { cx: X(m[0]), cy: Y(m[1]) }); svg.set(grips[i].root, { transform: `translate(${X(t[0])} ${Y(t[1])})` }); });
    svg.show(dots[1], !lake);
    svg.show(grips[1], !lake);
    // Above the point, or beside the picture's edge below it. Next to each other they would touch, so each goes to its own side, and on the left past the numbers of the axis.
    [a, b].forEach(([x, y], i) => {
      const side = lake ? (x < 0 ? -1 : 1) : i ? -1 : 1, room = side < 0 ? 52 : 34, low = lake && i;
      const over = low ? (y === -HIGH ? -18 : 31) : y === HIGH ? 31 : -20;
      svg.set(names[i], { x: limit(X(x) + side * Math.max(0, room - Math.abs(x) * S), 34, 326), y: Y(y) + over }, words([x, y]));
    });
    svg.show(names[1], !meet);
  });
  stage.numbers(() => `[a:${words(main())}] | mirror image [b:${words(mirrored(main()))}]`);
  const put = (p, i, v, low, high) => { p[i] = limit(Math.round(v), low, high); };
  const point = (name, get, [x1, x2, y1, y2]) => stage.handle({
    at: () => [X(get()[0]), Y(get()[1])], to: (x, y) => { put(get(), 0, (x - X0) / S, x1, x2); put(get(), 1, (Y0 - y) / S, y1, y2); },
    axes: [{ label: `${name}, to the side`, min: x1, max: x2, step: 1, get: () => get()[0], set: (v) => put(get(), 0, v, x1, x2) },
      { label: `${name}, up`, min: y1, max: y2, step: 1, get: () => get()[1], set: (v) => put(get(), 1, v, y1, y2) }],
  });
  const wing = [point('The upper tip of the wing', () => tips[0], [0, WIDE, 1, HIGH]), point('The lower tip of the wing', () => tips[1], [1, WIDE, -HIGH, -1])];
  const hill = point('The top of the hill', () => peak, [-4, 4, 1, HIGH]);
  stage.again.push(() => { for (const h of wing) h.show(!lake); hill.show(!!lake); });
  stage.again.at(-1)();
  stage.choice({ label: 'The picture', options: ['Butterfly', 'Lake'], get: () => lake, set: (i) => { lake = i; } });
  const set = (k, x, y) => () => { lake = k; if (k) peak = [x, y]; else tips[0] = [x, y]; stage.update(); };
  return {
    checks: {
      tip: () => !lake && tips[0][0] === 5 && tips[0][1] === 4, meet: () => !lake && tips[0][0] === 0,
      lake: () => lake === 1 && peak[0] === 2 && peak[1] === 4,
    },
    solve: { tip: set(0, 5, 4), meet: set(0, 0, 4), lake: set(1, 2, 4) },
  };
});
