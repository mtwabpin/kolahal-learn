// Two computers, each with commits and a label main. Yours is pulled down to the server (push), the server's up to you (fetch). A push that would leave a commit behind is refused.
visual('programming-git-remote', (stage) => {
  // ---- The names, worked out as Git does it: SHA-1 of what a commit consists of. So they are those a real repository with these files would show ----
  const bytes = (text) => [...text].map((c) => c.charCodeAt(0)), raw = (hex) => hex.match(/../g).map((h) => parseInt(h, 16));
  function sha1(list) {
    const n = list.length, all = new Uint8Array(((n + 72) >> 6) << 6), view = new DataView(all.buffer), turn = (v, k) => (v << k) | (v >>> (32 - k));
    all.set(list);
    all[n] = 128;
    view.setUint32(all.length - 4, n * 8);
    const h = [0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476, 0xc3d2e1f0], w = [];
    for (let at = 0; at < all.length; at += 64) {
      let [a, b, c, d, e] = h;
      for (let i = 0; i < 80; i++) {
        w[i] = i < 16 ? view.getInt32(at + i * 4) : turn(w[i - 3] ^ w[i - 8] ^ w[i - 14] ^ w[i - 16], 1);
        const [f, k] = i < 20 ? [(b & c) | (~b & d), 0x5a827999] : i < 40 ? [b ^ c ^ d, 0x6ed9eba1] : i < 60 ? [(b & c) | (b & d) | (c & d), 0x8f1bbcdc] : [b ^ c ^ d, 0xca62c1d6];
        [a, b, c, d, e] = [(turn(a, 5) + f + e + k + w[i]) | 0, a, turn(b, 30), c, d];
      }
      [a, b, c, d, e].forEach((v, i) => { h[i] = (h[i] + v) | 0; });
    }
    return h.map((v) => (v >>> 0).toString(16).padStart(8, '0')).join('');
  }
  const object = (kind, list) => sha1([...bytes(`${kind} ${list.length}\0`), ...list]);
  /** The name of a commit: files is { name: text }, before are the full names of its parents, and hour is when it was made. */
  function nameOf(files, before, message, hour) {
    const tree = object('tree', Object.keys(files).sort().flatMap((f) => [...bytes(`100644 ${f}\0`), ...raw(object('blob', bytes(files[f])))]));
    const who = `Robin <robin@example.com> ${1767258000 + 3600 * hour} +0000`;
    return object('commit', bytes(`tree ${tree}\n${before.map((p) => `parent ${p}\n`).join('')}author ${who}\ncommitter ${who}\n\n${message}\n`));
  }
  const INK = 'stroke:none;fill:var(--text)', MONO = `${INK};font-family:var(--mono);font-size:12px`;
  /** A commit: a circle with its short name under it, or over it with [up]. link() is the arrow to the one before it. */
  function commit(g, x, y, name, c, seen = 1, up = false) {
    const d = g.group({ style: `opacity:${seen}` });
    d.add('circle', { cx: x, cy: y, r: 11, style: 'fill:var(--card);stroke:none' });
    d.add('circle', { cx: x, cy: y, r: 11, class: `${c} area bold` });
    d.add('text', { x, y: up ? y - 18 : y + 26, class: 'middle', style: MONO }, name.slice(0, 7));
  }
  function link(g, [x1, y1], [x2, y2], c = 'f bold') {
    const l = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / l, uy = (y2 - y1) / l;
    g.arrow(c).to(x1 + ux * 13, y1 + uy * 13, x2 - ux * 14, y2 - uy * 14, 9);
  }
  /** A label in a pill, with its middle at x, y. */
  function tag(g, x, y, words, c) {
    const w = words.length * 7.3 + 16;
    g.add('rect', { x: x - w / 2, y: y - 12, width: w, height: 24, rx: 12, style: 'fill:var(--card);stroke:none' });
    g.add('rect', { x: x - w / 2, y: y - 12, width: w, height: 24, rx: 12, class: c === 'e' ? 'e solid' : `${c} area bold` });
    g.add('text', { x, y: y + 4.5, class: c === 'e' ? 'middle on' : 'middle', style: c === 'e' ? 'font-family:var(--mono);font-size:12px' : MONO }, words);
  }
  const X = (k) => 32 + 60 * k, UP = [74, 124], LOW = [254, 294], TOP = 24, MID = 206, DEEP = 5;
  let list, main, origin, server, turn, said, bad, drag = null; // list: every commit there is. main and origin are your labels, server is the one over there. drag: { what, dy }
  const way = (i) => [...new Set([i, ...list[i].before.flatMap(way)])];
  function add(before, message, line) {
    const k = before.length ? Math.max(...before.map((b) => list[b].k)) + 1 : 0, all = (f) => [...new Set(before.flatMap((b) => list[b][f]))];
    const c = { before, k, row: line === 'level' ? 1 : 0, game: all('game'), level: all('level') };
    if (line) c[line] = [...c[line], message];
    const files = { 'game.js': c.game.map((l) => `${l}\n`).join('') };
    if (c.level.length) files['level.txt'] = c.level.map((l) => `${l}\n`).join('');
    c.name = nameOf(files, before.map((b) => list[b].name), message, k);
    return list.push(c) - 1;
  }
  function start() {
    [list, turn, said, bad] = [[], [0, 0], '', false];
    main = origin = server = add([add([], 'Start', 'game')], 'Menu', 'game');
  }
  const note = (words, no = false) => { [said, bad] = [words, no]; }, full = (k) => { if (k < DEEP) return false; note('no room for more here'); return true; };
  const save = () => { if (!full(list[main].k)) { main = add([main], `Yours ${++turn[0]}`, 'game'); note(''); } };
  const friend = () => { if (!full(list[server].k)) { server = add([server], `Friend ${++turn[1]}`, 'level'); note('the friend has pushed'); } };
  function push() {
    if (main === server) note('everything is up to date');
    else if (way(main).includes(server)) { server = origin = main; note('pushed'); }
    else note(`rejected (${way(origin).includes(server) ? 'non-fast-forward' : 'fetch first'})`, true);
  }
  function fetch() { note(origin === server ? 'nothing is missing' : 'fetched'); origin = server; }
  function merge() {
    if (way(main).includes(origin)) note('already up to date');
    else if (way(origin).includes(main)) { main = origin; note('fast forward'); }
    else if (!full(Math.max(list[main].k, list[origin].k))) { main = add([main, origin], "Merge remote-tracking branch 'origin/main'"); note('merged'); }
  }
  start();
  const svg = stage.svg(360, 326, 'Above the commits on your computer, below those on the server, each with the label main'), g = svg.group();
  const label = (what) => [X(list[what === 'push' ? main : server].k), (what === 'push' ? TOP : MID) + (drag?.what === what ? drag.dy : 0)];
  stage.drawn(() => {
    if (drag && !stage.held) { const { what, dy } = drag; drag = null; if (Math.abs(dy) > 70) (what === 'push' ? push : fetch)(); }
    g.clear();
    g.add('rect', { x: 2, y: 2, width: 356, height: 182, rx: 14, class: 'a area plain', style: 'fill-opacity:.1' });
    g.add('rect', { x: 2, y: 188, width: 356, height: 136, rx: 14, class: `${bad ? 'c' : 'f'} area plain`, style: 'fill-opacity:.14' });
    g.add('text', { x: 12, y: 24, class: 'strong', style: INK }, 'You');
    g.add('text', { x: 12, y: 210, class: 'strong', style: INK }, 'Server');
    const draw = (all, rows) => {
      const spot = (i) => [X(list[i].k), rows[list[i].row]];
      for (const i of all) for (const b of list[i].before) link(g, spot(i), spot(b));
      for (const i of all) commit(g, ...spot(i), list[i].name, list[i].row ? 'b' : list[i].before.length > 1 ? 'd' : 'a', 1, !list[i].row);
    };
    draw([...new Set([...way(main), ...way(origin)])], UP);
    draw(way(server), LOW);
    // Beside the two arrows of a merge commit, so that both are seen.
    const o = list[origin], ox = X(o.k) + (o.before.length > 1 ? 30 : 0), oy = UP[o.row] + (o.row ? 46 : 28);
    tag(g, limit(ox, 54, 308), oy, 'origin/main', 'f');
    for (const what of ['push', 'fetch']) {
      const [x, y] = label(what), c = list[what === 'push' ? main : server], cy = (what === 'push' ? UP : LOW)[c.row];
      if (drag?.what !== what) g.arrow('a bold').to(x, y + 12, x, cy - (c.row ? 13 : 29), 7);
      g.add('rect', { x: x - 30, y: y - 17, width: 60, height: 34, rx: 17, class: 'e halo' });
      tag(g, x, y, 'main', bad && what === 'fetch' ? 'c' : 'a');
    }
  });
  for (const what of ['push', 'fetch']) {
    const down = what === 'push';
    stage.handle({
      at: () => label(what), way: 'upright', to: (x, y) => { const dy = y - (down ? TOP : MID); drag = { what, dy: down ? limit(dy, 0, 200) : limit(dy, -170, 0) }; },
      axes: [{ label: down ? 'Your main: 1 pushes it' : 'The server\'s main: 1 fetches it', min: 0, max: 1, step: 1, get: () => 0, set: (v) => { if (v) (down ? push : fetch)(); } }],
    });
  }
  stage.numbers(() => (said ? `**${said}**` : 'Your main down: push. Its main up: fetch'));
  stage.buttons([['Commit', save], ['Merge', merge], ['A friend pushes', friend], ['Start again', start]]);
  const from = (...steps) => () => { drag = null; start(); for (const s of steps) s(); stage.update(); };
  const pull = (film, what) => { const [x, y] = label(what); return film.move([x, y], [x, y + (what === 'push' ? 176 : -130)], 1.1); };
  const one = [save, push], no = [...one, friend, save, push];
  const merged = () => way(server).some((i) => list[i].before.length > 1) && main === server;
  return {
    checks: { pushed: () => main === server && list.length > 2 && turn[0] > 0, refused: () => bad, both: merged },
    solve: { pushed: from(...one), refused: from(...no), both: from(...no, fetch, merge, push) },
    film: {
      pushed: async (film) => { await film.press('Commit', 0.2); await pull(film, 'push'); },
      refused: async (film) => { await film.press('A friend pushes', 0.3); await film.press('Commit', 0.2); await pull(film, 'push'); },
      both: async (film) => { await pull(film, 'fetch'); await film.press('Merge', 0.5); await pull(film, 'push'); },
    },
  };
});
