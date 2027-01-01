// The chain of DNSSEC with keys that are far too small, but real: each level names the fingerprint of the next key, and the last key has signed the answer. Three numbers can be pulled, and the links that don't match open.
visual('computers-dns-signed', (stage) => {
  // RSA with tiny primes: the public part is n and 17, the secret part d.
  const E = 17, power = (b, x, n) => { let r = 1; for (b %= n; x > 0; x >>= 1) { if (x & 1) r = r * b % n; b = b * b % n; } return r; };
  const key = (p, q) => { const n = p * q, f = (p - 1) * (q - 1); let d = 1; while (d * E % f !== 1) d++; return { n, d, print: (n * 31 + E) % 97 + 2 }; };
  const ROOT = key(61, 53), ORG = key(67, 71), KEYS = [key(59, 73), key(61, 79), key(83, 71), key(53, 73)];
  /** A number for the record, smaller than every n: from each letter of its text. */
  const digest = (text) => [...text].reduce((h, c) => (h * 33 + c.charCodeAt(0)) % 2999, 7);
  const record = (n) => `www.example.org A 192.0.2.${n}`, sign = (n, k) => power(digest(record(n)), KEYS[k].d, KEYS[k].n), fits = (n, s, k) => power(s, E, KEYS[k].n) === digest(record(n));
  const MINE = 1;
  let last = 10, mine = MINE, told = MINE, by = MINE, seal = sign(10, MINE); // by: the key that made the seal. mine: the key of example.org now. told: the key that .org names. seal: the signature under the answer
  const named = () => KEYS[told].print === KEYS[mine].print, signed = () => fits(last, seal, mine), holds = () => named() && signed();

  const ROWS = [34, 112, 190, 268], CHAIN = 24;
  const svg = stage.svg(360, 306, 'A chain from the root over .org and example.org to an answer'), shapes = svg.group();
  const at = { told: [300, 125], mine: [300, 190], last: [300, 264] };
  function pill([x, y], c, text, w = 74) {
    shapes.add('rect', { x: x - w / 2, y: y - 15, width: w, height: 30, rx: 10, class: `${c} area` });
    shapes.add('path', { d: `M${x - w / 2 + 11} ${y - 4}l-4 4l4 4M${x + w / 2 - 11} ${y - 4}l4 4l-4 4`, class: `${c} bold` });
    shapes.add('text', { x, y: y + 5, class: `middle strong ${c}`, style: 'stroke:none' }, text);
  }
  function link(y1, y2, ok) {
    const c = ok ? 'd' : 'c', mid = (y1 + y2) / 2;
    if (ok) { for (const d of [-13, 0, 13]) shapes.add('ellipse', { cx: CHAIN, cy: mid + d, rx: d ? 6 : 3, ry: 10, class: `${c} bold` }); } else {
      shapes.add('path', { d: `M${CHAIN - 6} ${mid - 9}v-7a6 9 0 0 1 12 0v4M${CHAIN + 6} ${mid + 9}v7a6 9 0 0 1 -12 0v-4`, class: `${c} bold` });
      shapes.add('path', { d: `M${CHAIN - 8} ${mid + 3}l5 -6m6 6l5 -6`, class: `${c} bold` });
    }
  }
  function draw() {
    shapes.clear();
    const links = [true, named(), signed()];
    ROWS.forEach((y, i) => {
      const reached = links.slice(0, i).every(Boolean), c = reached ? 'd' : 'c';
      shapes.add('rect', { x: 4, y: y - 30, width: 352, height: 60, rx: 10, class: `${c} area plain`, style: 'fill-opacity:.1' });
      shapes.add('rect', { x: 4, y: y - 30, width: 352, height: 60, rx: 10, class: c });
    });
    const T = (x, y, c, t) => shapes.add('text', { x, y, class: c, style: 'stroke:none' }, t);
    T(44, 27, 'strong', 'root'); T(346, 27, 'end d', `key ${ROOT.print}: known from the start`); T(44, 49, '', 'says: the key of .org is'); T(300, 49, 'middle strong', ORG.print);
    T(44, 102, 'strong', '.org'); T(300, 102, 'middle strong', `key ${ORG.print}`); T(44, 133, '', 'says: the key of example.org is');
    T(44, 185, 'strong', 'example.org'); T(44, 208, '', 'signs its answers with this key');
    T(44, 263, 'strong', 'www is 192.0.2.'); T(44, 286, '', 'signature'); T(112, 286, signed() ? 'strong d' : 'strong c', `${seal} ${signed() ? 'fits' : 'doesn\'t fit'}`);
    pill(at.told, 'b', KEYS[told].print); pill(at.mine, 'a', `key ${KEYS[mine].print}`, 92); pill(at.last, 'e', last);
    [[0, 1], [1, 2], [2, 3]].forEach(([a, b], i) => link(ROWS[a] + 8, ROWS[b] - 8, links[i]));
  }
  stage.drawn(draw);
  // A number is pulled sideways: it changes by the way from where the finger began.
  const puller = (place, step, get, set, axis) => {
    let from = null;
    stage.again.push(() => { if (!stage.held) from = null; });
    stage.handle({ at: () => place, way: 'sideways', to: (x) => { from ??= get(); set(from + Math.round((x - place[0]) / step)); }, axes: [{ get, set, step: 1, ...axis }] });
  };
  const some = (v) => limit(Math.round(v), 0, KEYS.length - 1);
  puller(at.told, 30, () => told, (v) => { told = some(v); }, { label: 'The key that .org names for example.org', min: 0, max: 3, say: (v) => KEYS[v].print });
  puller(at.mine, 30, () => mine, (v) => { mine = some(v); }, { label: 'The key of example.org', min: 0, max: 3, say: (v) => `key ${KEYS[v].print}` });
  puller(at.last, 7, () => last, (v) => { last = limit(Math.round(v), 1, 30); }, { label: 'The last number of the address', min: 1, max: 30 });
  stage.numbers(() => (holds() ? '[d:The chain holds: the answer is believed]' : `[c:Thrown away]: ${!named() ? '.org names another key' : 'the signature doesn\'t fit'}`));
  stage.buttons([['Sign with this key', () => { seal = sign(last, mine); by = mine; }]]);
  const put = (l, m, t, again) => () => { last = l; mine = m; told = t; by = again ? m : MINE; seal = again ? sign(l, m) : sign(10, MINE); stage.update(); };
  const pullTo = async (film, place, step, by) => { await film.move(place, [place[0] + step * by, place[1]], 1); await film.wait(0.8); };
  return {
    checks: { changed: () => !stage.held && named() && mine === by && !signed(), other: () => !stage.held && signed() && !named() && last !== 10, again: () => !stage.held && holds() && last !== 10 },
    solve: { changed: put(15, MINE, MINE), other: put(15, 2, MINE, true), again: put(15, 2, 2, true) },
    film: {
      changed: (film) => pullTo(film, at.last, 7, 5),
      other: async (film) => { await pullTo(film, at.mine, 30, 1); await film.press('Sign with this key', 1); },
      again: async (film) => { if (told !== mine) await pullTo(film, at.told, 30, mine - told); if (!signed()) await film.press('Sign with this key', 1); },
    },
  };
});
