// A container is replaced by a new one. What was written in its own layer goes with it, and what was written to the volume stays. A port of the computer leads in.
visual('programming-container-volume', (stage) => {
  const W = 360, H = 296, INK = 'stroke:none;fill:var(--text)', DOOR = [[88, 100], [140, 100]], SPOT = [[250, 102], [250, 256]];
  let joined = false, number = 1, where = 0, pull = null, said = ''; // where: the entry is in 0 the layer, 1 the volume, -1 nowhere. pull: { n, x, y }, n 0 is the line from the port, 1 the entry
  const svg = stage.svg(W, H, 'A computer with a container in it, a volume under the container, and a port in the wall of each');
  const g = svg.group();
  const text = (x, y, words, c = '', style = null) => g.add('text', { x, y, class: c, style }, words);
  const grip = (x, y) => { g.add('circle', { cx: x, cy: y, r: 13, class: 'e halo' }); g.add('circle', { cx: x, cy: y, r: 7, class: 'e grip' }); };
  const held = (n) => (pull?.n === n && stage.held ? [pull.x, pull.y] : null);
  const end = () => held(0) ?? DOOR[joined ? 1 : 0], entry = () => held(1) ?? SPOT[Math.max(where, 0)];
  function replace() {
    number++;
    if (where === 0) [where, said] = [-1, 'guest book gone']; else said = where === 1 ? 'guest book still there' : '';
  }
  stage.drawn(() => {
    if (pull && !stage.held) {
      if (pull.n === 0) joined = pull.x > 116; else where = pull.y > 165 ? 1 : 0;
      [pull, said] = [null, ''];
    }
    g.clear();
    g.add('rect', { x: 46, y: 8, width: 308, height: 280, rx: 14, class: 'f' });
    text(58, 28, 'Computer');
    g.add('rect', { x: 140, y: 18, width: 204, height: 186, rx: 12, class: 'a bold' });
    text(168, 38, `Container ${number}`, 'a', INK);
    g.add('rect', { x: 168, y: 48, width: 166, height: 76, rx: 8, class: 'a dashed' });
    text(176, 66, 'Its own layer', '', INK);
    g.add('rect', { x: 168, y: 132, width: 166, height: 30, rx: 8, class: 'f area' });
    text(251, 152, 'Image, read only', 'middle', INK);
    // The volume, and the way to it.
    g.add('rect', { x: 168, y: 170, width: 166, height: 26, rx: 8, class: 'd area' });
    text(251, 188, 'Folder /data', 'middle', INK);
    for (const x of [200, 302]) g.add('line', { x1: x, x2: x, y1: 197, y2: 221, class: 'd bold' });
    g.add('rect', { x: 140, y: 222, width: 204, height: 56, rx: 12, class: 'd area' });
    text(152, 240, 'Volume', '', INK);
    // Ports.
    const [ex, ey] = end();
    g.add('circle', { cx: 46, cy: 100, r: 8, class: 'e dot' });
    text(56, 84, '8080', '', INK);
    g.add('circle', { cx: 140, cy: 100, r: 8, class: joined ? 'e dot' : 'f dot' });
    text(132, 84, '80', 'end', INK);
    g.add('line', { x1: 54, x2: ex, y1: 100, y2: ey, class: joined ? 'e heavy' : 'e dashed bold' });
    text(22, 132, joined ? 'page' : 'no', 'middle', INK);
    text(22, 148, joined ? 'comes' : 'answer', 'middle', INK);
    g.add('path', { d: 'M4 100H34', class: joined ? 'd bold' : 'f' });
    grip(ex, ey);
    if (where >= 0) {
      const [x, y] = entry();
      g.add('rect', { x: x - 46, y: y - 15, width: 92, height: 30, rx: 8, style: 'fill:var(--card);stroke:none' });
      g.add('rect', { x: x - 46, y: y - 15, width: 92, height: 30, rx: 8, class: 'b area bold' });
      text(x, y + 5, 'guest book', 'middle', INK);
    }
  });
  stage.handle({
    at: end, way: 'sideways', to: (x) => { pull = { n: 0, x: limit(x, 70, 140), y: 100 }; },
    axes: [{ label: 'Port 8080 of the computer', min: 0, max: 1, step: 1, get: () => (joined ? 1 : 0), set: (v) => { joined = v > 0.5; }, say: (v) => (v ? 'leads to port 80 of the container' : 'leads nowhere') }],
  });
  const book = stage.handle({
    at: entry, to: (x, y) => { pull = { n: 1, x: limit(x, 196, 300), y: limit(y, 70, 262) }; },
    axes: [{ label: 'Where the guest book is stored', min: 0, max: 1, step: 1, get: () => Math.max(where, 0), set: (v) => { [where, said] = [Math.round(v), '']; }, say: (v) => (v ? 'in the volume' : 'in the layer of the container') }],
  });
  const show = () => book.show(where >= 0);
  stage.again.push(show);
  show();
  stage.numbers(() => `Container **${number}** runs${said ? ` | ${said}` : ''}`);
  stage.buttons([['Replace container', replace], ['New book', () => { if (where < 0) [where, said] = [0, '']; }]]);
  const go = (w, n) => () => { pull = null; [joined, number, where, said] = [true, 1, w, '']; if (n) replace(); stage.update(); };
  return {
    checks: { port: () => joined && !pull, gone: () => where === -1, stays: () => where === 1 && said !== '' },
    solve: { port: go(0, false), gone: go(0, true), stays: go(1, true) },
    film: {
      port: (film) => film.move(DOOR[0], DOOR[1], 0.9),
      gone: (film) => film.press('Replace container', 0.7),
      stays: async (film) => { if (where < 0) await film.press('New book', 0.2); await film.move(SPOT[0], SPOT[1], 1.2); await film.press('Replace container', 0.7); },
    },
  };
});
