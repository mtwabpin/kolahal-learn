// A download whose hash is known beforehand: a file is pulled from its address to the recipe, which lets it into the store only with the right hash.
visual('programming-build-fetch', (stage) => {
  const W = 360, H = 318, INK = 'stroke:none;fill:var(--text)', FILE = [40, 52], GATE = [40, 186], LINE = [134, 142], GOT = [190, 196];
  const MONO = 'font-family:var(--mono);font-variant-ligatures:none;stroke:none;white-space:pre;font-size:13px';
  const SUM = [['k3f9', 'a'], ['w7j4', 'b']], PATH = [['p2v8', 'd'], ['z6c1', 'e']];
  let later, wants, got, stores, said, pull = null; // later: the other computer, where the file at the address has changed. wants: the hash in the recipe. got: the file that was brought and refused
  const start = () => { [later, wants, got, stores, said] = [0, 0, null, [[false, false], [false, false]], '']; };
  start();
  function bring() {
    said = '';
    if (stores[later][wants]) { said = 'It is in the store already, so nothing is fetched'; return; }
    if (later === wants) { stores[later][wants] = true; got = null; } else got = later;
  }
  const write = (v) => { if (v !== wants) { wants = v; said = ''; if (got === v) { stores[later][v] = true; got = null; } } };
  const svg = stage.svg(W, H, 'A file at an address on top, a recipe with a hash in the middle, and the store at the bottom');
  const g = svg.group(), into = svg.arrow('d bold'), over = svg.group();
  const text = (x, y, words, c = '', style = null) => g.add('text', { x, y, class: c, style }, words);
  const code = (x, y, words, c = '', to = g) => to.add('text', { x, y, class: c, style: `${MONO};${c ? 'font-weight:700' : 'fill:var(--text)'}` }, words);
  const sum = (i) => [`${SUM[i][0]}…`, SUM[i][1]];
  /** A line of code in pieces, each with its color: they follow each other in every font. */
  function pieces(x, y, list) { const line = code(x, y, ''); for (const [words, c] of list) line.append(g.add('tspan', { class: c, style: c ? 'fill:var(--c);font-weight:700' : null }, words)); }
  const grip = ([x, y]) => { over.add('circle', { cx: x, cy: y, r: 13, class: 'e halo' }); over.add('circle', { cx: x, cy: y, r: 7, class: 'e grip' }); };
  const at = (what, home) => (pull?.what === what ? [pull.x, pull.y] : home);
  function draw() {
    if (pull && !stage.held) {
      const { what, y } = pull;
      pull = null;
      if (what === 'file') { if (y > 110) bring(); } else if (y < 168) write(got);
    }
    g.clear();
    over.clear();
    text(8, 15, 'At the address example.org');
    g.add('rect', { x: 6, y: 22, width: 348, height: 60, rx: 10, class: 'f' });
    text(8, 110, 'Recipe');
    g.add('rect', { x: 6, y: 116, width: 348, height: 98, rx: 10, class: got === null ? 'e area' : 'c area' });
    pieces(16, 147, [['hash = "sha256-'], sum(wants), ['";']]);
    if (got === null) { g.add('rect', { x: 16, y: 166, width: 328, height: 40, rx: 8, class: 'f dashed' }); if (stores[later][wants]) pieces(30, 190, [['the file has '], sum(wants), [' as well']]); else text(180, 191, 'the file is checked here', 'middle', INK); }
    else {
      text(16, 200, 'hash mismatch', 'strong', INK);
      text(172, 174, 'the file has', '', INK);
    }
    text(8, 244, later ? 'Store of the other computer' : 'Store of your computer');
    g.add('rect', { x: 6, y: 250, width: 348, height: 62, rx: 10, class: 'f' });
    const there = [0, 1].filter((i) => stores[later][i]);
    there.forEach((i, k) => {
      const y = there.length > 1 ? 254 + k * 28 : 264;
      g.add('rect', { x: 60, y, width: 240, height: there.length > 1 ? 26 : 34, rx: 10, class: `${PATH[i][1]} area` });
      code(70, y + (there.length > 1 ? 17 : 21), PATH[i][0], PATH[i][1]);
      text(106, y + (there.length > 1 ? 18 : 22), 'hello-2.12.tar.gz', '', INK);
    });
    if (!there.length) text(180, 286, 'empty', 'middle');
    into.to(280, 215, 280, 248);
    into.show(stores[later][wants] && !pull);
    // The file, as it is at the address now, and the hash of the one that was refused.
    const [x, y] = at('file', FILE);
    over.add('rect', { x: x - 24, y: y - 21, width: 300, height: 42, rx: 8, class: SUM[later][1], style: 'fill:var(--card)' });
    over.add('rect', { x: x - 24, y: y - 21, width: 300, height: 42, rx: 8, class: `${SUM[later][1]} area` });
    over.add('text', { x: x + 22, y: y - 2, style: INK }, 'hello-2.12.tar.gz');
    over.add('text', { x: x + 22, y: y + 14, style: INK }, later ? 'with other content than before' : 'the source code');
    grip([x, y]);
    if (got !== null) {
      const [hx, hy] = at('hash', GOT);
      over.add('rect', { x: hx - 18, y: hy - 14, width: 76, height: 28, rx: 8, class: SUM[got][1], style: 'fill:var(--card)' });
      code(hx + 17, hy + 4, `${SUM[got][0]}…`, SUM[got][1], over);
      grip([hx, hy]);
    }
  }
  stage.drawn(draw);
  stage.handle({
    at: () => at('file', FILE), to: (x, y) => { pull = { what: 'file', x: limit(x, 30, 84), y: limit(y, 40, 200) }; },
    axes: [{ label: 'The file', min: 0, max: 1, step: 1, get: () => (stores[later][wants] || got !== null ? 1 : 0), set: (v) => { if (v) bring(); }, say: (v) => (v ? 'brought to the recipe' : 'at its address') }],
  });
  const hash = stage.handle({
    at: () => at('hash', GOT), to: (x, y) => { pull = { what: 'hash', x: limit(x, 30, 290), y: limit(y, 130, 200) }; },
    axes: [{ label: 'The hash in the recipe', min: 0, max: 1, step: 1, get: () => wants, set: (v) => { if (got !== null) write(v); }, say: (v) => SUM[v][0] }],
  });
  const show = () => hash.show(got !== null);
  stage.again.push(show);
  show();
  stage.numbers(() => said || (got !== null ? 'Refused: **nothing** goes into the store' : stores[later][wants] ? 'The hash is right: **let in**' : 'Not fetched yet'));
  stage.choice({ label: 'Where and when', options: ['Here, today', 'Elsewhere, in a year'], get: () => later, set: (v) => { if (v !== later) { later = v; [got, said] = [null, '']; } } });
  const go = (l, w, r, s) => () => { pull = null; said = ''; [later, wants, got, stores] = [l, w, r, s.map((x) => [...x])]; stage.update(); };
  return {
    checks: { right: () => !pull && !later && stores[0][0], changed: () => !pull && got === 1, taken: () => !pull && wants === 1 && stores[1][1] },
    solve: { right: go(0, 0, null, [[true, false], [false, false]]), changed: go(1, 0, 1, [[true, false], [false, false]]), taken: go(1, 1, null, [[true, false], [false, true]]) },
    film: {
      right: (film) => film.move(FILE, GATE, 1.2),
      changed: async (film) => { await film.press('Elsewhere, in a year', 0.5); await film.move(FILE, GATE, 1.2); await film.wait(0.5); },
      taken: (film) => film.move(GOT, LINE, 1.1),
    },
  };
});
