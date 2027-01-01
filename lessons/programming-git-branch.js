// Two labels on a chain of commits, and HEAD on one of them. A commit is added where HEAD is, and only that label moves along.
visual('programming-git-branch', (stage) => {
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
  const X = (k) => 32 + 58 * k, Y = [112, 200], DEEP = 5, NEXT = { main: ['Sound', 'Levels', 'Pause', 'Music'], idea: ['Timer', 'Clock', 'Alarm', 'Bell'] };
  let list, at, head, pull = null, said; // list: [{ text, before, name, k, row }]. at: where each label is
  function start() {
    [list, at, head, said] = [[], { main: 0, idea: null }, 'main', ''];
    save('Start');
    save('Menu');
  }
  function save(message) {
    const from = list[at[head]], k = from ? from.k + 1 : 0;
    if (k > DEEP) { said = 'no room for more here'; return; }
    const text = `${from?.text ?? ''}${message}\n`, before = from ? [from.name] : [];
    // The same work at the same hour would get the same name, so no commit is made twice.
    list.push({ text, before: from ? at[head] : null, name: nameOf({ 'game.js': text }, before, message, k), k, row: head === 'idea' ? 1 : 0 });
    at[head] = list.length - 1;
    said = '';
  }
  const more = () => save(NEXT[head][list.filter((c, i) => i > 1 && c.row === (head === 'idea' ? 1 : 0)).length] ?? 'More');
  function branch() { if (at.idea === null) { at.idea = at.main; said = 'written: **41** bytes'; } else said = 'idea is there already'; }
  /** How many commits label [a] has that label [b] doesn't lead to. */
  const way = (i) => { const out = []; for (let n = i; n !== null; n = list[n].before) out.push(n); return out; };
  const alone = (a, b) => (at.idea === null ? 0 : way(at[a]).filter((n) => !way(at[b]).includes(n)).length);
  start();
  const label = (b) => { const c = list[at[b]]; return [X(c.k), b === 'main' ? Y[0] - 48 : Y[c.row] + (c.row ? 46 : 34)]; };
  const grip = () => { if (pull) return pull; const [x, y] = label(head); return [x, y + (head === 'main' ? -30 : 30)]; };
  const svg = stage.svg(360, 296, 'A chain of commits with the labels main and idea, and HEAD at one of them'), g = svg.group();
  stage.drawn(() => {
    if (pull && !stage.held) {
      const far = (b) => { const [x, y] = label(b); return Math.hypot(x - pull[0], y - pull[1]); };
      if (at.idea !== null) { const to = far('idea') < far('main') ? 'idea' : 'main'; if (to !== head) said = `\`git switch ${to}\``; head = to; }
      pull = null;
    }
    g.clear();
    const spot = (c) => [X(c.k), Y[c.row]];
    for (const c of list) if (c.before !== null) link(g, spot(c), spot(list[c.before]));
    for (const c of list) commit(g, ...spot(c), c.name, c.row ? 'b' : 'a', 1, !c.row);
    for (const b of at.idea === null ? ['main'] : ['main', 'idea']) {
      const [x, y] = label(b), c = list[at[b]];
      if (b === 'main') g.arrow('a bold').to(x, y + 12, x, Y[c.row] - 29, 7); else g.arrow('b bold').to(x, y - 12, x, Y[c.row] + (c.row ? 29 : 13), 7);
      tag(g, x, y, b, b === 'main' ? 'a' : 'b');
    }
    const [x, y] = grip();
    g.add('rect', { x: x - 30, y: y - 17, width: 60, height: 34, rx: 17, class: 'e halo' });
    tag(g, x, y, 'HEAD', 'e');
  });
  stage.handle({
    at: grip, to: (x, y) => { pull = [limit(x, 30, 330), limit(y, 20, 278)]; },
    axes: [{ label: 'HEAD', min: 0, max: 1, step: 1, get: () => (head === 'idea' ? 1 : 0), set: (v) => { if (at.idea !== null) head = v ? 'idea' : 'main'; }, say: (v) => (v ? 'at idea' : 'at main') }],
  });
  stage.numbers(() => `Commits: **${list.length}** | labels: **${at.idea === null ? 1 : 2}**${said ? ` | ${said}` : ''}`);
  stage.buttons([['Make a branch', branch], ['Commit', more], ['Start again', start]]);
  const from = (...steps) => () => { pull = null; start(); for (const s of steps) s(); stage.update(); };
  const go = (b) => () => { head = b; }, two = [branch, go('idea'), more, more];
  const pullTo = (film, b) => { const [x, y] = label(b); return film.move(grip(), [x, y + (b === 'main' ? -24 : 24)], 1); };
  return {
    checks: { made: () => at.idea !== null, two: () => alone('idea', 'main') >= 2 && !alone('main', 'idea'), fork: () => alone('main', 'idea') > 0 && alone('idea', 'main') > 0 },
    solve: { made: from(branch), two: from(...two), fork: from(...two, go('main'), more) },
    film: {
      made: (film) => film.press('Make a branch', 0.5),
      two: async (film) => { await pullTo(film, 'idea'); await film.press('Commit', 0.5); await film.press('Commit', 0.3); },
      fork: async (film) => { await pullTo(film, 'main'); await film.press('Commit', 0.5); },
    },
  };
});
