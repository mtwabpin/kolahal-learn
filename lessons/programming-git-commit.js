// A row for each file, a column for each commit. What is stored is a bar: it goes on through every later commit in which the file stayed the same.
// At the right is the folder; pulled to the left, it becomes the next commit.
visual('programming-git-commit', (stage) => {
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
  const FILES = ['game.js', 'level.txt', 'style.css'], X = (k) => 40 + 62 * k, NOW = 314, ROW = (i) => 104 + 60 * i, MOST = 4;
  let commits, folder, newest, pull, said;
  function start() {
    commits = [];
    [folder, newest, pull, said] = [[1, 1, 1], [1, 1, 1], 0, ''];
    save('Start');
  }
  function save(message) {
    const files = Object.fromEntries(FILES.map((f, i) => [f, `version ${folder[i]}\n`])), last = commits.at(-1);
    commits.push({ has: [...folder], name: nameOf(files, last ? [last.name] : [], message, commits.length) });
  }
  const changed = (i) => folder[i] !== commits.at(-1).has[i];
  function take() {
    if (commits.length === MOST) said = 'room for 4 here';
    else if (![0, 1, 2].some(changed)) said = 'nothing to commit';
    else { said = ''; save(`Change ${commits.length}`); newest = [...folder]; }
  }
  /** A tap changes a file, and one more takes the change back. */
  function touch(i) { said = ''; folder[i] = changed(i) ? newest[i] : newest[i] + 1; }
  const stored = (k) => commits[k].has.filter((v, i) => !k || v !== commits[k - 1].has[i]).length, all = () => commits.reduce((n, _, k) => n + stored(k), 0);
  start();
  const svg = stage.svg(360, 268, 'Three files as rows and up to four commits as columns. A bar stands for a stored file and reaches through all commits that share it. The folder is at the right'), g = svg.group();
  stage.drawn(() => {
    if (pull && !stage.held) { const far = pull > 40; pull = 0; if (far) take(); }
    g.clear();
    commits.forEach((c, k) => {
      if (k) link(g, [X(k), 24], [X(k - 1), 24]);
      commit(g, X(k), 24, c.name, 'a');
    });
    const x = NOW - pull;
    g.add('rect', { x: x - 31, y: 42, width: 62, height: 222, rx: 10, class: 'e area plain', style: 'fill-opacity:.12' });
    g.add('text', { x, y: 62, class: 'middle strong', style: INK }, 'Folder');
    FILES.forEach((f, i) => {
      const y = ROW(i);
      g.add('text', { x: 14, y: y - 9, style: MONO }, f);
      let from = 0;
      commits.forEach((c, k) => {
        if (k < commits.length - 1 && commits[k + 1].has[i] === c.has[i]) return;
        g.add('rect', { x: X(from) - 25, y, width: X(k) - X(from) + 50, height: 30, rx: 8, class: 'a area' });
        for (let n = from; n <= k; n++) g.add('circle', { cx: X(n), cy: y + 15, r: n === from ? 11 : 4, class: n === from ? 'a solid' : 'a' });
        g.add('text', { x: X(from), y: y + 19.5, class: 'middle on' }, c.has[i]);
        from = k + 1;
      });
      g.add('rect', { x: x - 25, y, width: 50, height: 30, rx: 8, class: changed(i) ? 'd area bold' : 'f dashed' });
      g.add('text', { x, y: y + 19.5, class: 'middle', style: INK }, folder[i]);
    });
    g.add('circle', { cx: x, cy: 24, r: 15, class: 'e halo' });
    g.add('circle', { cx: x, cy: 24, r: 9, class: 'e grip' });
    if (!pull) g.add('path', { d: `M${x - 20} 18L${x - 26} 24L${x - 20} 30`, class: 'e bold' });
  });
  stage.handle({
    at: () => [NOW - pull, 24], way: 'sideways', to: (x) => { pull = limit(NOW - x, 0, 100); },
    axes: [{ label: 'The folder: 1 makes a commit of it', min: 0, max: 1, step: 1, get: () => 0, set: (v) => { if (v) take(); } }],
  });
  stage.tap((x, y) => { const i = Math.floor((y - 80) / 60); if (x > NOW - 36 && i >= 0 && i < 3) { touch(i); stage.update(); } });
  stage.numbers(() => `In the commits: **${commits.length * 3}** files | stored: **${all()}**${said ? ` | ${said}` : ''}`);
  stage.buttons([...FILES.map((f, i) => [`Edit ${f}`, () => touch(i)]), ['Start again', start]]);
  const make = (...list) => { for (const files of list) { files.forEach((i) => { if (!changed(i)) touch(i); }); take(); } };
  const from = (...list) => () => { start(); make(...list); stage.update(); };
  const show = (...files) => async (film) => { for (const i of files) await film.tap(NOW, ROW(i) + 15); await film.move([NOW, 24], [X(commits.length) + 20, 24], 1.1); };
  return {
    checks: { one: () => commits.length > 1 && stored(commits.length - 1) === 1, all: () => commits.length > 1 && stored(commits.length - 1) === 3, nine: () => commits.length === 4 && all() === 9 },
    solve: { one: from([0]), all: from([0], [0, 1, 2]), nine: from([0], [0, 1, 2], [0, 1]) },
    film: { one: show(0), all: show(0, 1, 2), nine: show(0, 1) },
  };
});
