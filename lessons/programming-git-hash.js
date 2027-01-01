// Four commits, each with the name that Git would give it. What is in one is pulled, and its name and all later ones are worked out again.
visual('programming-git-hash', (stage) => {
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
  /** The arrow from a commit to the one before it. */
  function link(g, [x1, y1], [x2, y2], c = 'f bold') {
    const l = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / l, uy = (y2 - y1) / l;
    g.arrow(c).to(x1 + ux * 13, y1 + uy * 13, x2 - ux * 14, y2 - uy * 14, 9);
  }
  const FIRST = [3, 5, 4, 6], Y = (k) => 30 + 78 * k, LEFT = 226, STEP = 14, CX = 26;
  let lives = [...FIRST], been = false;
  const chain = (values) => values.reduce((out, v, k) => [...out, nameOf({ 'game.js': `let lives = ${v}\n` }, out.slice(-1), k ? `Change ${k}` : 'Start', k)], []);
  const old = chain(FIRST);
  let names = old;
  const fresh = () => names.filter((n, k) => n !== old[k]).length, X = (k) => LEFT + STEP * (lives[k] - 1);
  const svg = stage.svg(360, 316, 'Four commits one below the other. Each has its content, the name of the commit before it, and its own name'), g = svg.group();
  stage.drawn(() => {
    names = chain(lives);
    if (fresh() > 1) been = true;
    g.clear();
    names.forEach((name, k) => {
      const y = Y(k), now = name !== old[k], c = now ? 'c' : 'a';
      g.add('rect', { x: 48, y: y - 26, width: 308, height: 66, rx: 12, class: `${c} area${now ? ' bold' : ' plain'}`, style: `fill-opacity:${now ? 0.16 : 0.12}` });
      if (k) link(g, [CX, y + 7], [CX, Y(k - 1) + 7]);
      g.add('circle', { cx: CX, cy: y + 7, r: 11, class: `${c} area bold` });
      g.add('text', { x: 60, y: y - 5, class: 'strong', style: `${INK};font-family:var(--mono)` }, name.slice(0, 7));
      g.add('text', { x: 60, y: y + 13, style: 'stroke:none' }, now ? `was ${old[k].slice(0, 7)}` : 'name as before');
      g.add('text', { x: 60, y: y + 31, style: 'stroke:none' }, k ? 'after ' : 'the first one');
      if (k) g.add('text', { x: 95, y: y + 31, style: `font-family:var(--mono);font-size:12px;stroke:none${names[k - 1] === old[k - 1] ? '' : ';fill:var(--bad);font-weight:700'}` }, names[k - 1].slice(0, 7));
      g.add('text', { x: LEFT - 8, y: y - 5, style: MONO }, `lives = ${lives[k]}`);
      g.add('line', { x1: LEFT, x2: LEFT + STEP * 8, y1: y + 19, y2: y + 19, class: 'f bold' });
      g.add('line', { x1: LEFT + STEP * (FIRST[k] - 1), x2: LEFT + STEP * (FIRST[k] - 1), y1: y + 12, y2: y + 26, class: 'f bold' });
      g.add('circle', { cx: X(k), cy: y + 19, r: 14, class: 'e halo' });
      g.add('circle', { cx: X(k), cy: y + 19, r: 8, class: 'e grip' });
    });
  });
  FIRST.forEach((_, k) => stage.handle({
    at: () => [X(k), Y(k) + 19], way: 'sideways', to: (x) => { lives[k] = limit(Math.round((x - LEFT) / STEP) + 1, 1, 9); },
    axes: [{ label: `Content of commit ${k + 1}`, min: 1, max: 9, step: 1, get: () => lives[k], set: (v) => { lives[k] = v; }, say: (v) => `lives = ${v}` }],
  }));
  stage.numbers(() => `Commits with another name: **${fresh()}** of 4`);
  const go = (list, was = false) => () => { lives = [...list]; been ||= was; stage.update(); };
  return {
    checks: { last: () => fresh() === 1, old: () => fresh() === 3 && lives[2] === FIRST[2], back: () => been && !fresh(), first: () => fresh() === 4 },
    solve: { last: go([3, 5, 4, 9]), old: go([3, 8, 4, 6]), back: go(FIRST, true), first: go([5, 5, 4, 6]) },
    film: { last: (film) => film.set(3, 9), old: (film) => film.set(1, 8), back: async (film) => { await film.set(1, FIRST[1]); await film.set(3, FIRST[3]); } },
  };
});
