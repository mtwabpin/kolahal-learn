// Three places, each with a version of two files. A version is pulled to the place beside it, and is then there too: down with git add and git commit, up with git restore.
visual('programming-git-stage', (stage) => {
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
  const FILES = ['game.js', 'level.txt'], PLACES = ['Folder', 'Stage', 'Last commit'], X = (f) => 64 + 116 * f, Y = (p) => 56 + 108 * p, CX = 306;
  let has, newest, commits, drag = null, said, mixed, thrown; // has[place][file] is a version. drag: { p, f, dy }, with f = -1 for the whole stage
  function start() {
    has = [[2, 2], [1, 1], [1, 1]];
    [newest, commits, said, mixed, thrown] = [[2, 2], [], '', [false, false], false];
    commits.push(named('Start', []));
  }
  const named = (message, before) => nameOf(Object.fromEntries(FILES.map((f, i) => [f, `version ${has[2][i]}\n`])), before, message, commits.length);
  const edit = (f) => { said = ''; has[0][f] = ++newest[f]; };
  function copy(from, to, f) {
    said = ['', '`git add`', '`git restore --staged`'][to === 0 ? 0 : from === 0 ? 1 : 2] || '`git restore`';
    if (to === 0 && mixed[f]) thrown = true;
    has[to][f] = has[from][f];
  }
  function save() {
    if (has[1].every((v, f) => v === has[2][f])) { said = 'nothing staged'; return; }
    has[2] = [...has[1]];
    commits.push(named(`Change ${commits.length}`, [commits.at(-1)]));
    said = '`git commit`';
  }
  /** As `git status --short` says it: the first letter is about the stage, the second about the folder. */
  const letters = (f) => (has[1][f] !== has[2][f] ? 'M' : '\u00a0') + (has[0][f] !== has[1][f] ? 'M' : '\u00a0');
  start();
  const svg = stage.svg(360, 324, 'Three places one below the other: the folder, the stage and the last commit. Each has a version of game.js and of level.txt'), g = svg.group();
  function drop() {
    const { p, f, dy } = drag;
    drag = null;
    if (Math.abs(dy) < 54) return;
    if (f < 0) save(); else copy(p, dy > 0 ? p + 1 : p - 1, f);
    for (const k of [0, 1]) mixed[k] ||= has[0][k] !== has[1][k] && has[1][k] !== has[2][k] && has[0][k] !== has[2][k];
  }
  stage.drawn(() => {
    if (drag && !stage.held) drop();
    for (const k of [0, 1]) if (new Set([0, 1, 2].map((p) => has[p][k])).size === 3) mixed[k] = true;
    g.clear();
    const cell = (x, y, f, v, old, ghost) => {
      if (ghost) g.add('rect', { x: x - 50, y: y - 23, width: 100, height: 46, rx: 10, style: 'fill:var(--card);stroke:none' });
      g.add('rect', { x: x - 50, y: y - 23, width: 100, height: 46, rx: 10, class: `${old ? 'a' : 'd bold'} area` });
      g.add('text', { x, y: y - 4, class: 'middle', style: MONO }, FILES[f]);
      g.add('text', { x, y: y + 15, class: 'middle strong', style: INK }, `version ${v}`);
    };
    PLACES.forEach((name, p) => {
      g.add('rect', { x: 4, y: Y(p) - 50, width: 352, height: 92, rx: 14, class: 'f area plain', style: 'fill-opacity:.12' });
      g.add('text', { x: 16, y: Y(p) - 32, class: 'strong', style: INK }, name);
      for (const f of [0, 1]) cell(X(f), Y(p), f, has[p][f], has[p][f] === has[2][f]);
    });
    commit(g, CX, Y(2) - 8, commits.at(-1), 'a');
    const grip = (x, y, d) => {
      g.add('path', { d: `M${x - 6} ${y + d * 15}L${x} ${y + d * 21}L${x + 6} ${y + d * 15}`, class: 'e bold' });
      g.add('circle', { cx: x, cy: y, r: 15, class: 'e halo' });
      g.add('circle', { cx: x, cy: y, r: 9, class: 'e grip' });
    };
    grip(CX, Y(1) + (drag?.f < 0 ? drag.dy : 0), 1);
    g.add('text', { x: CX, y: Y(1) - 24, class: 'middle', style: INK }, 'commit');
    if (drag && drag.f >= 0) cell(X(drag.f), Y(drag.p) + drag.dy, drag.f, has[drag.p][drag.f], has[drag.p][drag.f] === has[2][drag.f], true);
  });
  // From the folder only down, from the last commit only up. From the stage a file goes up, and the whole stage down.
  for (const p of [0, 1, 2]) {
    for (const f of [0, 1]) {
      const way = p ? -1 : 1;
      stage.handle({
        at: () => [X(f), Y(p) + (drag?.p === p && drag.f === f ? drag.dy : 0)], way: 'upright',
        to: (x, y) => { const d = y - Y(p); drag = { p, f, dy: way > 0 ? limit(d, 0, 108) : limit(d, -108, 0) }; },
        axes: [{ label: `${FILES[f]} in ${PLACES[p]}: 1 copies it ${p ? 'up' : 'down'}`, min: 0, max: 1, step: 1, get: () => 0, set: (v) => { if (v) copy(p, p + way, f); } }],
      });
    }
  }
  stage.handle({
    at: () => [CX, Y(1) + (drag?.f < 0 ? drag.dy : 0)], way: 'upright', to: (x, y) => { drag = { p: 1, f: -1, dy: limit(y - Y(1), 0, 100) }; },
    axes: [{ label: 'The stage: 1 makes a commit of it', min: 0, max: 1, step: 1, get: () => 0, set: (v) => { if (v) save(); } }],
  });
  stage.numbers(() => [...FILES.map((f, k) => [letters(k), f]).filter(([l]) => l.trim()).map(([l, f]) => `\`${l} ${f}\``), said].filter(Boolean).join(' | ') || 'all three are the same');
  stage.buttons([...FILES.map((f, i) => [`Edit ${f}`, () => edit(i)]), ['Start again', start]]);
  const from = (...steps) => () => { drag = null; start(); for (const s of steps) { s(); stage.draw(); } stage.update(); };
  const one = [() => copy(0, 1, 0), save], three = [...one, () => copy(0, 1, 1), () => edit(1)];
  const down = (film, x, p, by = 104) => film.move([x, Y(p)], [x, Y(p) + by], 1);
  const same = (p, q, f) => has[p][f] === has[q][f];
  return {
    checks: {
      one: () => has[2][0] > 1 && has[2][1] === 1,
      three: () => [0, 1].some((f) => !same(0, 1, f) && !same(1, 2, f) && !same(0, 2, f)),
      back: () => thrown && [0, 1].some((f) => mixed[f] && same(0, 1, f) && !same(1, 2, f)),
    },
    solve: { one: from(...one), three: from(...three), back: from(...three, () => copy(1, 0, 1)) },
    film: {
      one: async (film) => { await down(film, X(0), 0); await down(film, CX, 1, 96); },
      three: async (film) => { await down(film, X(1), 0); await film.press('Edit level.txt', 0.4); },
      back: (film) => down(film, X(1), 1, -104),
    },
  };
});
