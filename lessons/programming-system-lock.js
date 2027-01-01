// The lock file: nixpkgs goes on from month to month. Without a lock each computer takes what is newest on its day, with one both take the revision under the pin.
visual('programming-system-lock', (stage) => {
  const W = 360, H = 330, INK = 'stroke:none;fill:var(--text)', LINE = 88, PIN = 42, DAY = 140;
  const MONO = 'font-family:var(--mono);font-variant-ligatures:none;stroke:none;white-space:pre;font-size:12px';
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'June'], LONG = ['January', 'February', 'March', 'April', 'May', 'June'];
  const REVS = ['a1c9', '7f3d', 'e05b', '2b8a', 'd46f', '9c71'], CURL = [['v1k5', 'a'], ['c8n2', 'b'], ['j4r9', 'd'], ['s6y3', 'c'], ['m7b4', 'e'], ['z2p8', 'a']].map(([h, c], i) => [h, c, `curl 8.${18 + i}`]);
  let lock, day, pin, pull = null; // lock: whether there is a lock file. day: when the server is set up. pin: the revision that the lock names. pull: { what: 'day' or 'pin', x }
  const start = () => { [lock, day, pin] = [0, 0, 0]; };
  start();
  const X = (i) => 32 + i * 59, near = (x) => limit(Math.round((x - 32) / 59), 0, 5);
  const setDay = (v) => { day = v; if (lock) pin = Math.min(pin, day); }, setPin = (v) => { pin = Math.min(v, day); };
  const svg = stage.svg(W, H, 'The months with the revisions of nixpkgs on a line, a laptop and a server below it, and the lock file');
  const g = svg.group(), over = svg.group();
  const text = (x, y, words, c = '', style = null, to = g) => to.add('text', { x, y, class: c, style }, words);
  const grip = (x, y) => { over.add('circle', { cx: x, cy: y, r: 13, class: 'e halo' }); over.add('circle', { cx: x, cy: y, r: 7, class: 'e grip' }); };
  function draw() {
    if (pull && !stage.held) { const { what, x } = pull; pull = null; if (what === 'day') setDay(near(x)); else setPin(near(x)); }
    g.clear();
    over.clear();
    const d = pull?.what === 'day' ? near(pull.x) : day, p = Math.min(pull?.what === 'pin' ? near(pull.x) : pin, d), from = lock ? [p, p] : [0, d];
    if (!lock) text(8, 20, 'nixpkgs, and its newest revision in each month');
    g.add('path', { d: `M${X(0)} ${LINE}H${X(5)}`, class: 'f bold' });
    REVS.forEach((rev, i) => {
      const used = from.includes(i), ahead = i > d;
      g.add('circle', { cx: X(i), cy: LINE, r: 7, class: used ? 'd solid' : ahead ? 'f' : 'f solid', style: ahead && !used ? 'fill:var(--card)' : null });
      if (!lock) text(X(i), LINE - 18, rev, 'middle', `${MONO};fill:var(--text);${used ? 'font-weight:700' : ''}`);
      text(X(i), LINE + 25, MONTHS[i], 'middle', used ? INK : null);
    });
    const dx = pull?.what === 'day' ? pull.x : X(day);
    over.add('path', { d: `M${dx} ${DAY - 8}V${LINE + 32}`, class: 'e' });
    grip(dx, DAY);
    text(dx > 200 ? dx - 20 : dx + 20, DAY + 5, `server: ${LONG[d]}`, dx > 200 ? 'end' : '');
    if (lock) {
      const px = pull?.what === 'pin' ? Math.min(pull.x, X(d)) : X(pin);
      over.add('path', { d: `M${px} ${PIN + 8}V${LINE - 9}`, class: 'e bold' });
      grip(px, PIN);
      text(px > 200 ? px - 20 : px + 20, PIN - 4, 'flake.lock', px > 200 ? 'end' : '', `${INK};font-weight:600`);
      text(px > 200 ? px - 20 : px + 20, PIN + 14, `names ${REVS[p]}`, px > 200 ? 'end' : '');
    }
    ['Laptop', 'Server'].forEach((name, c) => {
      const x = c ? 184 : 6, [hash, hue, curl] = CURL[from[c]];
      g.add('rect', { x, y: 166, width: 170, height: 86, rx: 10, class: from[0] === from[1] ? 'd' : 'c' });
      text(x + 12, 186, name, 'strong');
      text(x + 158, 186, lock ? 'reads the lock' : `set up in ${MONTHS[from[c]]}`, 'end');
      text(x + 12, 206, `nixpkgs ${REVS[from[c]]}`, '', null);
      g.add('rect', { x: x + 10, y: 216, width: 150, height: 28, rx: 10, class: `${hue} area` });
      text(x + 20, 234, hash, hue, `${MONO};font-weight:700`);
      text(x + 56, 235, curl, '', INK);
    });
    // The line of the lock file, and the change of it.
    text(8, 276, lock ? 'flake.lock' : 'No lock file', '', null);
    g.add('rect', { x: 6, y: 284, width: 348, height: 42, rx: 10, class: lock ? 'f' : 'f dashed' });
    if (!lock) text(180, 310, 'each computer takes the newest', 'middle');
    else if (!p) text(16, 309, `  "rev": "${REVS[0]}…"`, '', `${MONO};fill:var(--text)`);
    else {
      text(16, 301, `- "rev": "${REVS[0]}…"`, 'c', `${MONO};font-weight:700`);
      text(16, 318, `+ "rev": "${REVS[p]}…"`, 'd', `${MONO};font-weight:700`);
      text(344, 310, 'one change, to keep or undo', 'end');
    }
  }
  stage.drawn(draw);
  stage.handle({
    way: 'sideways', at: () => [pull?.what === 'day' ? pull.x : X(day), DAY], to: (x) => { pull = { what: 'day', x: limit(x, X(0), X(5)) }; },
    axes: [{ label: 'When the server is set up', min: 0, max: 5, step: 1, get: () => day, set: setDay, say: (v) => LONG[v] }],
  });
  const own = stage.handle({
    way: 'sideways', at: () => [pull?.what === 'pin' ? pull.x : X(pin), PIN], to: (x) => { pull = { what: 'pin', x: limit(x, X(0), X(day)) }; },
    axes: [{ label: 'The revision in the lock file', min: 0, max: 5, step: 1, get: () => pin, set: setPin, say: (v) => `${REVS[v]}, ${LONG[v]}` }],
  });
  const show = () => own.show(!!lock);
  stage.again.push(show);
  show();
  stage.choice({ label: 'Lock file', options: ['Without a lock', 'With a lock file'], get: () => lock, set: (v) => { if (v !== lock) [lock, pin] = [v, 0]; } });
  const go = (l, d, p) => () => { pull = null; [lock, day, pin] = [l, d, p]; stage.update(); };
  return {
    checks: { apart: () => !pull && !lock && day === 4, same: () => !pull && !!lock && day === 5 && !pin, update: () => !pull && !!lock && day > 0 && pin === day },
    solve: { apart: go(0, 4, 0), same: go(1, 5, 0), update: go(1, 5, 5) },
    film: {
      apart: (film) => film.move([X(0), DAY], [X(4), DAY], 1.4),
      same: async (film) => { await film.press('With a lock file'); await film.move([X(4), DAY], [X(5), DAY], 0.9); },
      update: (film) => film.move([X(0), PIN], [X(5), PIN], 1.4),
    },
  };
});
