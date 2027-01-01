// y from x² + y² = 25: a boat is 5 km from a lighthouse and x km east of it, and that fits two places.
visual('math-rearrange-boat', (stage) => {
  const U = 23, CX = 180, CY = 152, FAR = 5;
  let x = -2, y = 1, seen = new Set();
  const X = (v) => CX + v * U, Y = (v) => CY - v * U, away = () => Math.hypot(x, y);
  const svg = stage.svg(360, 304, 'A sea map with a lighthouse, a ring 5 km around it and a boat');
  svg.add('rect', { x: X(-6.5), y: Y(6.3), width: 13 * U, height: 12.6 * U, rx: 12, class: 'a area plain', style: 'fill-opacity:.1' });
  for (let k = -6; k <= 6; k++) svg.add('path', { d: `M${X(k)} ${Y(6.3)}V${Y(-6.3)}M${X(-6.5)} ${Y(k)}H${X(6.5)}`, class: 'grid' });
  svg.add('circle', { cx: CX, cy: CY, r: FAR * U, class: 'd bold dashed' });
  const far = svg.add('text', { y: Y(4.55), class: 'd strong middle' }, '5 km');
  svg.add('path', { d: 'M345 52V28M340 34l5 -7l5 7', class: 'f bold' });
  svg.add('text', { x: 345, y: 20, class: 'middle' }, 'north');
  const line = svg.add('path', { class: 'b bold dashed' }), legs = svg.group(), fits = [0, 1].map(() => svg.add('circle', { r: 5, class: 'd solid' }));
  // The lighthouse.
  svg.add('path', { d: `M${CX - 7} ${CY + 8}l3 -18h8l3 18z`, class: 'c solid plain' });
  svg.add('circle', { cx: CX, cy: CY - 14, r: 5, class: 'b solid plain' });
  const boat = svg.group();
  boat.add('circle', { r: 15, class: 'e halo' });
  boat.add('path', { d: 'M-11 3h22l-5 8h-12z', class: 'e solid plain' });
  boat.add('path', { d: 'M-1 1v-13l9 11z', class: 'e solid plain' });

  function draw() {
    if (!stage.held && x === 3 && Math.abs(y) === 4) seen.add(y);
    svg.set(far, { x: X(x < -2.5 ? 4.7 : -4.7) });
    svg.set(line, { d: `M${X(x)} ${Y(6.3)}V${Y(-6.3)}` });
    const inside = FAR * FAR - x * x;
    fits.forEach((f, i) => { svg.show(f, inside >= 0 && Math.abs((i ? -1 : 1) * Math.sqrt(inside) - y) > 0.4); if (inside >= 0) svg.set(f, { cx: X(x), cy: Y((i ? -1 : 1) * Math.sqrt(inside)) }); });
    legs.clear();
    legs.add('path', { d: `M${CX} ${CY}H${X(x)}`, class: 'b heavy' });
    legs.add('path', { d: `M${X(x)} ${CY}V${Y(y)}`, class: 'c heavy' });
    legs.add('path', { d: `M${CX} ${CY}L${X(x)} ${Y(y)}`, class: 'e bold' });
    svg.set(boat.root, { transform: `translate(${X(x)} ${Y(y)})` });
  }
  stage.drawn(draw);
  const setX = (v) => { x = limit(snap(v, 0.5), -6, 6); }, setY = (v) => { y = limit(snap(v, 0.5), -6, 6); };
  stage.handle({
    at: () => [X(x), Y(y)], to: (px, py) => { setX((px - CX) / U); setY((CY - py) / U); },
    axes: [{ label: 'East', min: -6, max: 6, step: 0.5, get: () => x, set: setX, say: (v) => `${say(v)} km` }, { label: 'North', min: -6, max: 6, step: 0.5, get: () => y, set: setY, say: (v) => `${say(v)} km` }],
  });
  stage.numbers(() => `[b:x ${is(x)}] | [c:y ${is(y)}] | [e:${is(away(), 1).replace('= ', '')} km] from the light`);
  const to = (...v) => () => { [x, y] = v; seen = new Set(v[2] ?? []); stage.update(); };
  const there = () => !stage.held && x === 3 && Math.abs(y) === 4;
  return {
    checks: { one: there, other: () => there() && seen.size === 2, single: () => !stage.held && Math.abs(x) === 5 && y === 0 },
    solve: { one: to(3, 4), other: to(3, -4, [4]), single: to(5, 0) },
  };
});
