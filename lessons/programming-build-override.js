// Change a package without copying its recipe: a change is pulled to the arguments or to the recipe, and a sheet with the changed package over the whole set.
visual('programming-build-override', (stage) => {
  const W = 360, H = 330, INK = 'stroke:none;fill:var(--text)', CHIP = [[22, 20], [204, 20]], ROWS = [200, 242, 294], FAR = 206, EDGE = 338;
  const MONO = 'font-family:var(--mono);font-variant-ligatures:none;stroke:none;white-space:pre;font-size:13px';
  const CURL = ['v1k5', 'c8n2', 'j4r9', 's6y3'], GIT = ['m3x7', 'f2q8', 'w5b1', 'l9h4'], HUES = ['b', 'c', 'e', 'd'], OTHER = ['e', 'd', 'b', 'c'];
  const WORDS = ['gssSupport = false', 'patches = [ fix ]'];
  let put, over_, said, pull = null; // put: whether each of the two changes is made. over_: the sheet lies over the set. pull: { n: 0 or 1 for a change, 2 for the sheet, x, y }
  const start = () => { [put, over_, said] = [[false, false], 0, '']; };
  start();
  const kind = () => Number(put[0]) + 2 * Number(put[1]);
  function drop(n, part) {
    said = '';
    if (n === part) put[n] = true;
    else said = n ? 'curl has no argument named patches' : 'The recipe has no line for that: it is an argument';
  }
  const sheet = () => (pull?.n === 2 ? pull.x - EDGE + FAR : over_ ? 6 : FAR);
  const svg = stage.svg(W, H, 'Two changes on top, the arguments and the recipe of curl below them, and a set of packages with a sheet beside it');
  const g = svg.group(), uses = svg.arrow('f bold'), over = svg.group();
  const text = (x, y, words, c = '', style = null, to = g) => to.add('text', { x, y, class: c, style }, words);
  const code = (x, y, words, c = '', to = g) => text(x, y, words, c, `${MONO};${c ? 'font-weight:700' : 'fill:var(--text)'}`, to);
  const grip = ([x, y]) => { over.add('circle', { cx: x, cy: y, r: 13, class: 'e halo' }); over.add('circle', { cx: x, cy: y, r: 7, class: 'e grip' }); };
  function path(to, x, y, hash, hue, name, c = '') {
    to.add('rect', { x, y: y - 14, width: 108, height: 28, rx: 10, style: 'fill:var(--card);stroke:none' });
    to.add('rect', { x, y: y - 14, width: 108, height: 28, rx: 10, class: `${hue} area ${c}` });
    code(x + 8, y + 4, hash, hue, to);
    text(x + 42, y + 5, name, '', INK, to);
  }
  function made(y, words) {
    g.add('rect', { x: 200, y, width: 148, height: 18, rx: 6, class: 'd', style: 'fill:var(--card)' });
    text(274, y + 13, words, 'd middle', `${MONO};font-weight:700`);
  }
  function draw() {
    if (pull && !stage.held) {
      const { n, x, y } = pull;
      pull = null;
      if (n === 2) over_ = x < (EDGE + EDGE - FAR + 6) / 2 ? 1 : 0; else if (y > 56) drop(n, y < 104 ? 0 : 1);
    }
    g.clear();
    over.clear();
    const k = kind(), covered = over_ && !pull, sx = sheet();
    // The recipe of curl: a function, with its arguments first.
    g.add('rect', { x: 6, y: 58, width: 348, height: 44, rx: 10, class: 'a area' });
    text(14, 74, 'Arguments of curl', '', INK);
    code(14, 93, '{ openssl, gssSupport ? true, … }:');
    if (put[0]) made(61, 'gssSupport = false');
    g.add('rect', { x: 6, y: 106, width: 348, height: 44, rx: 10, class: 'e area' });
    text(14, 122, 'Recipe of curl', '', INK);
    code(14, 141, 'mkDerivation { patches = [ ]; … }');
    if (put[1]) made(109, 'patches = [ fix ]');
    // The set of packages.
    text(8, 174, 'The set pkgs');
    g.add('rect', { x: 6, y: 180, width: 148, height: 144, rx: 10, class: 'f' });
    path(g, 14, ROWS[0], 'r2d6', 'a', 'nano');
    path(g, 14, ROWS[1], GIT[covered ? k : 0], OTHER[covered ? k : 0], 'git', covered && k ? 'heavy' : '');
    if (!covered || !k) path(g, 14, ROWS[2], CURL[0], HUES[0], 'curl');
    uses.to(70, ROWS[1] + 15, 70, ROWS[2] - 16, 9);
    text(80, ROWS[1] + 31, 'uses');
    // The sheet: clear as glass, with the changed curl in the place of the other one.
    text(Math.max(sx, 162) + 2, 174, covered ? 'The overlay lies over it' : 'Overlay', '', null, over);
    over.add('rect', { x: sx, y: 180, width: 148, height: 144, rx: 10, class: 'd area bold', style: 'fill-opacity:.12' });
    if (k) path(over, sx + 8, ROWS[2], CURL[k], HUES[k], 'curl', 'heavy'); else if (!covered) text(sx + 74, ROWS[2] + 5, 'no change yet', 'middle', null, over);
    grip([sx + EDGE - FAR, ROWS[0]]);
    WORDS.forEach((w, n) => {
      if (put[n]) return;
      const [x, y] = pull?.n === n ? [pull.x, pull.y] : CHIP[n];
      over.add('rect', { x: x - 16, y: y - 16, width: 168, height: 32, rx: 10, class: 'd', style: 'fill:var(--card)' });
      over.add('rect', { x: x - 16, y: y - 16, width: 168, height: 32, rx: 10, class: 'd area' });
      code(x + 16, y + 4, w, '', over);
      grip([x, y]);
    });
    if (put[0] && put[1]) text(180, 24, 'Both changes are made', 'middle');
  }
  stage.drawn(draw);
  const grips = WORDS.map((w, n) => stage.handle({
    at: () => (pull?.n === n ? [pull.x, pull.y] : CHIP[n]), to: (x, y) => { if (!put[n]) pull = { n, x: limit(x, 22, 204), y: limit(y, 18, 140) }; },
    axes: [{ label: w, min: 0, max: 2, step: 1, get: () => (put[n] ? n + 1 : 0), set: (v) => { if (v) drop(n, v - 1); }, say: (v) => ['not used', 'to the arguments', 'to the recipe'][v] }],
  }));
  stage.handle({
    way: 'sideways', at: () => [sheet() + EDGE - FAR, ROWS[0]], to: (x) => { pull = { n: 2, x: limit(x, 6 + EDGE - FAR, EDGE), y: 0 }; },
    axes: [{ label: 'The overlay', min: 0, max: 1, step: 1, get: () => over_, set: (v) => { over_ = v; }, say: (v) => (v ? 'over the set' : 'beside the set') }],
  });
  const show = () => WORDS.forEach((w, n) => grips[n].show(!put[n]));
  stage.again.push(show);
  show();
  stage.numbers(() => said || (!kind() ? 'git uses the **only** curl there is' : over_ ? 'git uses the **changed** curl' : 'git uses the **first** curl'));
  stage.buttons([['Start again', start]]);
  const go = (a, b, o) => () => { pull = null; said = ''; [put, over_] = [[a, b], o]; stage.update(); };
  return {
    checks: { argument: () => !pull && put[0] && !over_, recipe: () => !pull && put[1] && !over_, overlay: () => !pull && kind() > 0 && !!over_ },
    solve: { argument: go(true, false, 0), recipe: go(true, true, 0), overlay: go(true, true, 1) },
    film: {
      argument: (film) => film.move(CHIP[0], [40, 82], 1),
      recipe: (film) => film.move(CHIP[1], [120, 128], 1),
      overlay: (film) => film.move([EDGE, ROWS[0]], [6 + EDGE - FAR, ROWS[0]], 1.3),
    },
  };
});
