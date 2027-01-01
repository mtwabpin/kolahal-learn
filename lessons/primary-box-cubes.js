// A glass box is filled with cubes of one centimeter: a row, rows to a layer, layers to the top.
visual('primary-box-cubes', (stage) => {
  const A = 4, B = 3, C = 4, U = 36, DX = U * Math.cos(Math.PI / 6), DY = U / 2, O = [166, 300]; // the box in cubes, and the corner in front
  let along = 1, back = 1, up = 1;
  const px = (x, y, z) => [O[0] + (x - y) * DX, O[1] - (x + y) * DY - z * U];
  const path = (list, close = true) => `M${list.map((p) => px(...p).map((v) => round(v, 1)).join(' ')).join('L')}${close ? 'Z' : ''}`;
  const svg = stage.svg(360, 322, 'A glass box with cubes in it, seen from one corner. Rows, layers and their number can be pulled');
  // The edges behind the cubes first, then the cubes, then the edges in front.
  svg.add('path', { d: path([[A, 0, 0], [A, B, 0], [0, B, 0]], false) + path([[A, B, 0], [A, B, C]], false), class: 'f dashed' });
  const left = svg.add('path', { class: 'b area' }), right = svg.add('path', { class: 'a area' }), top = svg.add('path', { class: 'd area' });
  svg.add('path', { d: path([[A, 0, 0], [0, 0, 0], [0, B, 0], [0, B, C], [A, B, C], [A, 0, C], [A, 0, 0]], false) + path([[0, B, C], [0, 0, C], [A, 0, C]], false) + path([[0, 0, 0], [0, 0, C]], false), class: 'f' });
  const arrow = (color, label) => { const line = svg.add('line', { class: `${color} bold` }), g = svg.group(); g.add('circle', { r: 20, class: `${color} halo` }); g.add('circle', { r: 13, class: `${color} grip` }); return { line, g, n: g.add('text', { y: 5, class: 'on middle', style: 'font-size:15px' }, label) }; };
  const grips = ['a', 'b', 'd'].map((c) => arrow(c, ''));
  // Each grip is a little outside of the cubes, on the line in which it pulls.
  const ENDS = [() => [along, 0.5, 0.5], () => [0.5, back, 0.5], () => [along / 2, back / 2, up]], OUT = 1.25;
  const tip = (i) => { const p = ENDS[i](); p[i] += OUT; return px(...p); };
  stage.drawn(() => {
    // The three sides that are seen, each face of a cube with its edges.
    let r = '', l = '', t = '';
    for (let x = 0; x < along; x++) for (let z = 0; z < up; z++) r += path([[x, 0, z], [x + 1, 0, z], [x + 1, 0, z + 1], [x, 0, z + 1]]);
    for (let y = 0; y < back; y++) for (let z = 0; z < up; z++) l += path([[0, y, z], [0, y + 1, z], [0, y + 1, z + 1], [0, y, z + 1]]);
    for (let x = 0; x < along; x++) for (let y = 0; y < back; y++) t += path([[x, y, up], [x + 1, y, up], [x + 1, y + 1, up], [x, y + 1, up]]);
    svg.set(right, { d: r });
    svg.set(left, { d: l });
    svg.set(top, { d: t });
    grips.forEach((g, i) => {
      const a = px(...ENDS[i]()), b = tip(i);
      svg.set(g.line, { x1: a[0], y1: a[1], x2: b[0], y2: b[1] });
      svg.set(g.g.root, { transform: `translate(${b.map((v) => round(v, 1)).join(' ')})` });
      svg.set(g.n, {}, [along, back, up][i]);
    });
  });
  stage.numbers(() => `[a:${along}] × [b:${back}] × [d:${up}] = **${along * back * up}** ${along * back * up === 1 ? 'cube' : 'cubes'}`);
  const pull = (i, label, most, get, put, dir) => {
    const set = (v) => put(limit(Math.round(v), 1, most));
    stage.handle({ at: () => tip(i), axes: [{ label, min: 1, max: most, step: 1, get, set }],
      // How far the finger is along the line in which this one pulls.
      to: (x, y) => { const p = tip(i); set(get() + ((x - p[0]) * dir[0] + (y - p[1]) * dir[1]) / (dir[0] ** 2 + dir[1] ** 2)); } });
  };
  pull(0, 'Cubes in a row', A, () => along, (v) => { along = v; }, [DX, -DY]);
  pull(1, 'Rows in a layer', B, () => back, (v) => { back = v; }, [-DX, -DY]);
  pull(2, 'Layers', C, () => up, (v) => { up = v; }, [0, -U]);
  const go = (a, b, c) => () => { [along, back, up] = [a, b, c]; stage.update(); };
  return {
    checks: {
      layer: () => !stage.held && along === A && back === B && up === 1,
      full: () => along * back * up === A * B * C,
      half: () => !stage.held && along * back * up === 24,
    },
    solve: { layer: go(A, B, 1), full: go(A, B, C), half: go(A, B, 2) },
  };
});
