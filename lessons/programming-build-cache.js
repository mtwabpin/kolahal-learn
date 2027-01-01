// Somebody has built it already: the paths are known before the build, so a question with them is pulled to a cache. A key that is trusted lets its answer count.
visual('programming-build-cache', (stage) => {
  const W = 360, H = 330, INK = 'stroke:none;fill:var(--text)', ROW = [28, 76, 124, 172], ASK = [26, 242], KEY = [226, 248], SLOT = [226, 306], CACHE = [[290, 84], [290, 190]];
  const MONO = 'font-family:var(--mono);font-variant-ligatures:none;stroke:none;white-space:pre;font-size:12px';
  const NAMES = ['notes 1.0', 'curl 8.23', 'openssl 3.5', 'glibc 2.42'], HUES = ['d', 'b', 'a', 'f'];
  const HASH = [['d4s8', 'v1k5', 'h7c2', 'g6m3'], ['n9x1', 'y3r7', 'b8w4', 'g6m3']]; // without and with a patch in openssl: all above it is another path
  let patch, have, key, asked, said, pull = null; // have: which of the four were copied. asked: the cache that was asked last. pull: { what: 'ask' or 'key', x, y }
  const start = () => { [patch, have, key, asked, said] = [0, [false, false, false, false], false, null, '']; };
  start();
  /** What a cache has: the public one all of nixpkgs as it is, the team's one only notes. */
  const has = (c, i) => (c ? !patch && i === 0 : i === 3 || (!patch && i > 0));
  function ask(c) {
    asked = c;
    said = '';
    if (c && !key && has(1, 0)) { said = 'Not signed with a key that is trusted'; return; }
    have = have.map((h, i) => h || has(c, i));
  }
  const svg = stage.svg(W, H, 'Four packages that are needed on the left, two caches on the right, and the keys that are trusted at the bottom');
  const g = svg.group(), lines = [0, 1, 2].map(() => svg.arrow('f')), back = svg.arrow('d bold'), over = svg.group();
  const text = (x, y, words, c = '', style = null) => g.add('text', { x, y, class: c, style }, words);
  const grip = ([x, y]) => { over.add('circle', { cx: x, cy: y, r: 13, class: 'e halo' }); over.add('circle', { cx: x, cy: y, r: 7, class: 'e grip' }); };
  function path(x, y, w, hash, hue, name, c = '') {
    g.add('rect', { x, y, width: w, height: 28, rx: 10, class: `${hue} area ${c}` });
    text(x + 8, y + 18, hash, hue, `${MONO};font-weight:700${hue === 'f' ? ';fill:var(--text)' : ''}`);
    text(x + 42, y + 19, name, '', INK);
  }
  const at = (what, home) => (pull?.what === what ? [pull.x, pull.y] : home);
  function draw() {
    if (pull && !stage.held) {
      const { what, x, y } = pull;
      pull = null;
      if (what === 'key') key = y > 272; else if (x > 170) ask(y < 140 ? 0 : 1);
    }
    g.clear();
    over.clear();
    text(8, 16, 'Needed here');
    NAMES.forEach((n, i) => {
      path(6, ROW[i], 132, HASH[patch][i], HUES[i], n, have[i] ? 'heavy' : '');
      text(64, ROW[i] + 42, have[i] ? 'copied' : 'to build', have[i] ? 'd' : '');
      if (i < 3) lines[i].to(50, ROW[i] + 29, 50, ROW[i + 1] - 1, 8);
    });
    const caches = [['cache.nixos.org', 22, 122, [1, 2, 3]], ['Your team\'s cache', 158, 66, [0]]];
    caches.forEach(([name, y, h, list], c) => {
      g.add('rect', { x: 196, y, width: 158, height: h, rx: 10, class: asked === c ? 'e bold' : 'f' });
      text(275, y + 18, name, 'middle', INK);
      // A cache keeps what it has, also when other paths are asked for.
      list.forEach((i, k) => path(206, y + 26 + k * 31, 138, HASH[0][i], HUES[i], NAMES[i], asked === c && has(c, i) && have[i] ? 'heavy' : ''));
    });
    const some = asked !== null && !said && !pull && have.some((h, i) => h && has(asked, i));
    back.to(194, CACHE[asked ?? 0][1], 144, asked ? 52 : 120);
    back.show(some);
    text(8, 282, 'Keys that are trusted');
    g.add('rect', { x: 6, y: 288, width: 348, height: 36, rx: 10, class: 'f' });
    text(18, 311, 'cache.nixos.org', '', INK);
    const [kx, ky] = at('key', key ? SLOT : KEY);
    if (!key) text(240, 311, 'room for another', 'middle', null);
    over.add('rect', { x: kx - 18, y: ky - 15, width: 124, height: 30, rx: 15, class: 'b', style: 'fill:var(--card)' });
    over.add('rect', { x: kx - 18, y: ky - 15, width: 124, height: 30, rx: 15, class: 'b area' });
    over.add('text', { x: kx + 20, y: ky + 5, style: INK }, 'team\'s key');
    grip([kx, ky]);
    const [x, y] = at('ask', ASK);
    over.add('rect', { x: x - 20, y: y - 17, width: 132, height: 34, rx: 10, style: 'fill:var(--card)', class: 'e' });
    over.add('rect', { x: x - 20, y: y - 17, width: 132, height: 34, rx: 10, class: 'e area' });
    over.add('text', { x: x + 20, y: y + 5, style: INK }, 'Who has them?');
    grip([x, y]);
  }
  stage.drawn(draw);
  stage.handle({
    at: () => at('ask', ASK), to: (x, y) => { pull = { what: 'ask', x: limit(x, 22, 246), y: limit(y, 30, 250) }; },
    axes: [{ label: 'Ask a cache', min: 0, max: 2, step: 1, get: () => (asked === null ? 0 : asked + 1), set: (v) => { if (v) ask(v - 1); }, say: (v) => ['nobody asked yet', 'cache.nixos.org', 'the team\'s cache'][v] }],
  });
  stage.handle({
    at: () => at('key', key ? SLOT : KEY), to: (x, y) => { pull = { what: 'key', x: limit(x, 190, 246), y: limit(y, 200, 306) }; },
    axes: [{ label: 'The team\'s key', min: 0, max: 1, step: 1, get: () => Number(key), set: (v) => { key = !!v; }, say: (v) => (v ? 'trusted' : 'not trusted') }],
  });
  const left = () => have.filter((h) => !h).length;
  stage.numbers(() => said || `To build here: **${left()}** | copied: **${4 - left()}**`);
  stage.choice({ label: 'openssl', options: ['openssl as it is', 'openssl patched'], get: () => patch, set: (v) => { if (v !== patch) { patch = v; [have, asked, said] = [[false, false, false, false], null, '']; } } });
  const go = (p, h, k, a) => () => { pull = null; said = ''; [patch, have, key, asked] = [p, h.map(Boolean), k, a]; stage.update(); };
  return {
    checks: { ask: () => !pull && !patch && have[1] && have[2] && have[3], team: () => !pull && !patch && have[0], patch: () => !pull && !!patch && asked === 0 },
    solve: { ask: go(0, [0, 1, 1, 1], false, 0), team: go(0, [1, 1, 1, 1], true, 1), patch: go(1, [0, 0, 0, 1], true, 0) },
    film: {
      ask: (film) => film.move(ASK, [206, 84], 1.2),
      team: async (film) => { await film.move(KEY, SLOT, 0.9); await film.move(ASK, [206, 190], 1.1); },
      patch: async (film) => { await film.press('openssl patched'); await film.move(ASK, [206, 84], 1.1); },
    },
  };
});
