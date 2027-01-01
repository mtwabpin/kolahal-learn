// A room with nothing else in it: a build takes python3 from the computer around it, until a wall is pulled up and it has to be named as an input.
visual('programming-build-sandbox', (stage) => {
  const W = 360, H = 308, INK = 'stroke:none;fill:var(--text)', WALL = 166, FLOOR = 226, TOP = 30, HOME = [26, 122], IN = [212, 106];
  const MONO = 'font-family:var(--mono);font-variant-ligatures:none;stroke:none;white-space:pre;font-size:13px';
  let other, wall, named, pull = null; // other: the computer without python3. named: python3 is an input. pull: { what: 'wall' or 'box', x, y }
  const start = () => { [other, wall, named] = [0, 0, 0]; };
  start();
  const works = () => !!named || (!wall && !other);
  const svg = stage.svg(W, H, 'What is installed on a computer on the left, and a build in a room on the right, with a wall between them that can be pulled up');
  const g = svg.group(), reach = svg.arrow('c bold'), over = svg.group();
  const text = (x, y, words, c = '', style = null) => g.add('text', { x, y, class: c, style }, words);
  const code = (x, y, words, c = '') => text(x, y, words, c, `${MONO};${c ? 'font-weight:700' : 'fill:var(--text)'}`);
  function path(to, x, y, w, [hash, hue], name) {
    to.add('rect', { x, y: y - 15, width: w, height: 30, rx: 10, style: 'fill:var(--card);stroke:none' });
    to.add('rect', { x, y: y - 15, width: w, height: 30, rx: 10, class: `${hue} area` });
    to.add('text', { x: x + 9, y: y + 4, class: hue, style: `${MONO};font-weight:700` }, hash);
    to.add('text', { x: x + 43, y: y + 5, style: INK }, name);
  }
  const grip = ([x, y]) => { over.add('circle', { cx: x, cy: y, r: 13, class: 'e halo' }); over.add('circle', { cx: x, cy: y, r: 7, class: 'e grip' }); };
  const wallY = () => (pull?.what === 'wall' ? pull.y : wall ? TOP : FLOOR - 24);
  const boxAt = () => (pull?.what === 'box' ? [pull.x, pull.y] : named ? IN : HOME);
  function draw() {
    if (pull && !stage.held) {
      const { what, x, y } = pull;
      pull = null;
      if (what === 'wall') wall = y < (TOP + FLOOR) / 2 ? 1 : 0; else named = x > WALL - 10 ? 1 : 0;
    }
    g.clear();
    over.clear();
    const y = wallY(), up = y < FLOOR - 40;
    text(8, 18, 'Installed here');
    text(190, 18, 'The build');
    g.add('rect', { x: 6, y: TOP, width: 138, height: FLOOR - TOP, rx: 10, class: 'f' });
    // The other three sides of the room come up with the wall.
    g.add('path', { d: `M${WALL + 22} ${TOP}H344Q354 ${TOP} 354 ${TOP + 10}V${FLOOR - 10}Q354 ${FLOOR} 344 ${FLOOR}H${WALL + 22}`, class: up ? 'a bold' : 'f dashed' });
    path(g, 14, 60, 122, ['k9d2', 'a'], 'gcc');
    if (other && !named) {
      g.add('rect', { x: 14, y: HOME[1] - 15, width: 122, height: 30, rx: 8, class: 'f dashed' });
      text(75, HOME[1] + 5, 'no python3', 'middle');
    }
    text(75, 186, other ? 'The other' : 'Your', 'middle strong');
    text(75, 204, 'computer', 'middle strong');
    // In the room: the inputs, then the two steps.
    path(g, 200, 60, 146, ['k9d2', 'a'], 'gcc');
    if (!named) { g.add('rect', { x: 200, y: IN[1] - 15, width: 146, height: 30, rx: 8, class: 'f dashed' }); text(273, IN[1] + 5, 'nothing else', 'middle'); }
    const ok = works();
    code(200, 152, 'gcc main.c');
    text(346, 152, 'done', 'd end', 'font-weight:600');
    code(200, 178, 'python3 docs.py');
    if (ok) text(346, 178, 'done', 'd end', 'font-weight:600'); else text(200, 200, 'command not found', 'c', 'font-weight:600');
    const leak = !named && !other;
    reach.to(194, 172, up ? WALL + 14 : 142, up ? 162 : HOME[1] + 20);
    reach.show(leak && !pull);
    // The wall.
    g.add('rect', { x: WALL - 7, y, width: 14, height: FLOOR - y, rx: 4, class: 'a solid plain' });
    grip([WALL, y]);
    if (named || !other) {
      const [bx, by] = boxAt();
      path(over, bx - 12, by, pull?.what !== 'box' && named ? 146 : 122, ['', 'b'], '');
      over.add('text', { x: bx + 18, y: by + 4, class: 'b', style: `${MONO};font-weight:700` }, 'p3x7');
      over.add('text', { x: bx + 54, y: by + 5, style: INK }, 'python3');
      grip([bx, by]);
    }
    code(8, 260, `nativeBuildInputs = [ gcc${named ? ' python3' : ''} ];`);
    text(8, 292, ok ? 'It is built' : 'The build stops', `${ok ? 'd' : 'c'} strong`);
    text(352, 292, up ? 'in the sandbox' : 'by hand, without the sandbox', 'end');
  }
  stage.drawn(draw);
  stage.handle({
    way: 'upright', at: () => [WALL, wallY()], to: (x, y) => { pull = { what: 'wall', x: WALL, y: limit(y, TOP, FLOOR - 24) }; },
    axes: [{ label: 'The wall', min: 0, max: 1, step: 1, get: () => wall, set: (v) => { wall = v; }, say: (v) => (v ? 'up: in the sandbox' : 'down') }],
  });
  const box = stage.handle({
    at: boxAt, to: (x, y) => { pull = { what: 'box', x: limit(x, 20, 226), y: limit(y, 50, 200) }; },
    axes: [{ label: 'python3', min: 0, max: 1, step: 1, get: () => named, set: (v) => { named = v; }, say: (v) => (v ? 'an input of the build' : 'only installed') }],
  });
  const show = () => box.show(!!named || !other);
  stage.again.push(show);
  show();
  stage.choice({ label: 'Where it is built', options: ['Your computer', 'The other one'], get: () => other, set: (v) => { other = v; } });
  const go = (o, w, n) => () => { pull = null; [other, wall, named] = [o, w, n]; stage.update(); };
  const drag = (film, a, b) => film.move(a, b, 1.2);
  return {
    checks: { other: () => !pull && !!other && !works(), wall: () => !pull && !other && !!wall && !named, named: () => !pull && !!wall && !!named },
    solve: { other: go(1, 0, 0), wall: go(0, 1, 0), named: go(0, 1, 1) },
    film: {
      other: (film) => film.press('The other one', 0.6),
      wall: async (film) => { if (other) await film.press('Your computer'); await drag(film, [WALL, FLOOR - 24], [WALL, TOP]); },
      named: (film) => drag(film, HOME, IN),
    },
  };
});
