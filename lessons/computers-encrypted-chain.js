// A chain of certificates. Each has a signature that opens only with the key of the one above it, worked out as real ones are (RSA) with tiny numbers.
// A finger hangs a certificate into the gap, and pulls the day.
visual('computers-encrypted-chain', (stage) => {
  const power = (b, e, n) => { let out = 1; for (let k = 0; k < e; k++) out = out * b % n; return out; };
  /** A fingerprint of two digits of a name and its key. A toy, not a safe hash. */
  const print = (c) => [...`${c.name}${c.n}`].reduce((s, ch) => (s * 31 + ch.charCodeAt(0)) % 89, 7) + 10;
  // n and open are the public key, own the private one, which its owner keeps.
  const OAK = { name: 'Oak', n: 187, open: 3, own: 107 };
  const HILL = { name: 'Hill', n: 253, open: 3, own: 147, by: 'Oak' }, FALSE = { name: 'Mill', n: 209, open: 7, own: 103, by: 'Oak' }, MILL = { name: 'Mill', n: 221, open: 5, own: 77, by: 'Oak' };
  const SITE = { name: 'garden.example', n: 143, by: 'Mill' };
  const sign = (c, key) => { c.signature = power(print(c), key.own, key.n); };
  sign(HILL, OAK); sign(MILL, OAK); sign(SITE, MILL);
  sign(FALSE, FALSE); // Whoever made it doesn't have Oak's private key, and so took the own one.
  const TRAY = [HILL, FALSE, MILL], ENDS = 90, LAST = 300;
  const opened = (c, above) => power(c.signature, above.open, above.n), fits = (c, above) => opened(c, above) === print(c);

  const W = 360, H = 322, ROWS = [40, 120, 200], HIGH = 46, WIDE = 190, SLOT = [99, ROWS[1] + HIGH / 2], HOME = (i) => [60 + i * 120, 297], FROM = 216, TO = 348, CALM = 'stroke:none;fill:var(--text)';
  let hung = -1, day = 20, held = -1, pull = null;
  const X = (d) => FROM + d / LAST * (TO - FROM);
  const where = (i) => (held === i && pull ? pull : hung === i ? SLOT : HOME(i));
  const svg = stage.svg(W, H, 'A chain of three certificates with a gap in the middle, three to hang into it, and the days on which each is valid');
  const g = svg.group();
  function card(x, y, w, h, c, color) {
    g.add('rect', { x, y, width: w, height: h, rx: 12, style: 'fill:var(--card);stroke:none' });
    g.add('rect', { x, y, width: w, height: h, rx: 12, class: `${color} area`, style: 'fill-opacity:.16' });
    if (w > 150) {
      g.add('text', { x: x + 12, y: y + 19, style: `${CALM};font-weight:600` }, c.name);
      g.add('text', { x: x + w - 12, y: y + 19, class: 'end', style: CALM }, `key ${c.n}`);
      g.add('text', { x: x + 12, y: y + 37, style: CALM }, c.by ? `signed by ${c.by}` : 'was on your device');
      if (c.by) g.add('text', { x: x + w - 12, y: y + 37, class: 'end b', style: 'stroke:none;font-weight:600' }, c.signature);
    } else {
      g.add('text', { x: x + w / 2, y: y + 18, class: 'middle', style: CALM }, `${c.name}, key ${c.n}`);
      g.add('text', { x: x + w / 2, y: y + 36, class: 'middle', style: CALM }, `by ${c.by}: ${c.signature}`);
    }
  }
  /** The joint under row [i]: two links, whole or apart, and what the signature opens to. */
  function joint(i, lower, above) {
    const y = ROWS[i] + HIGH + 17, ok = lower && above && fits(lower, above), c = !lower || !above ? 'f' : ok ? 'd' : 'c', gap = ok ? 5 : 9;
    for (const s of [-1, 1]) g.add('rect', { x: 20 - 5 + (ok ? 0 : s * 3), y: y + s * gap - 9, width: 10, height: 18, rx: 5, class: `${c} bold` });
    if (lower && above) g.add('text', { x: 38, y: y + 5, class: `${c} strong`, style: 'font-size:13px' }, `${lower.signature} opens to ${opened(lower, above)}${ok ? ' =' : ', not'} ${print(lower)}`);
    else g.add('text', { x: 38, y: y + 5 }, 'nothing to check it with');
  }
  const state = () => {
    const mid = TRAY[hung];
    if (!mid) return ['f', 'The chain has a gap'];
    if (!fits(SITE, mid)) return ['c', 'A signature doesn\'t fit'];
    return day > ENDS ? ['c', 'Not accepted: too old'] : ['d', 'Accepted'];
  };
  function draw() {
    if (!stage.held) { held = -1; pull = null; }
    g.clear();
    const mid = TRAY[hung] ?? null, [c, words] = state();
    g.add('text', { x: 4, y: 24, class: 'strong' }, 'Root');
    g.add('text', { x: 196, y: 24, class: 'end strong e' }, `Day ${day}`);
    // The days on which each is valid. Those of the upper two go on beyond the drawing.
    [[OAK, LAST + 20], [mid, LAST + 20], [SITE, ENDS]].forEach(([cert, until], i) => {
      if (!cert) return;
      const y = ROWS[i] + HIGH / 2, on = day <= until;
      g.add('rect', { x: FROM, y: y - 7, width: X(until) - FROM, height: 14, rx: 4, class: `${on ? 'd' : 'c'} area plain` });
      if (i === 2) g.add('text', { x: X(until) + 14, y: 264, class: 'middle' }, `until day ${ENDS}`);
    });
    g.add('line', { x1: X(day), x2: X(day), y1: 20, y2: ROWS[2] + HIGH, class: 'e bold' });
    g.add('circle', { cx: X(day), cy: 20, r: 14, class: 'e halo' });
    g.add('circle', { cx: X(day), cy: 20, r: 8, class: 'e grip' });
    joint(0, mid, OAK);
    joint(1, SITE, mid);
    card(4, ROWS[0], WIDE, HIGH, OAK, 'a');
    card(4, ROWS[2], WIDE, HIGH, SITE, 'a');
    g.add('rect', { x: 4, y: ROWS[1], width: WIDE, height: HIGH, rx: 12, class: 'f dashed' });
    if (!mid) g.add('text', { x: 99, y: ROWS[1] + 28, class: 'middle' }, 'hang one in here');
    g.add('text', { x: 4, y: 265, class: `${c} strong` }, words);
    for (const i of [0, 1, 2].filter((k) => k !== held).concat(held >= 0 ? held : [])) { // what is held lies on top
      const cert = TRAY[i], [x, y] = where(i);
      if (hung === i && !(held === i && pull)) card(4, ROWS[1], WIDE, HIGH, cert, 'e');
      else card(x - 56, y - 22, 112, 44, cert, 'e');
    }
  }
  stage.drawn(draw);
  const setDay = (v) => { day = limit(snap(v, 5), 0, LAST); };
  TRAY.forEach((cert, i) => stage.handle({
    at: () => where(i),
    to: (x, y) => {
      [held, pull] = [i, [limit(x, 58, W - 58), limit(y, 60, 298)]];
      const near = Math.abs(pull[0] - SLOT[0]) < 90 && Math.abs(pull[1] - SLOT[1]) < 50;
      if (near) hung = i; else if (hung === i) hung = -1;
    },
    axes: [{ label: `${cert.name} with key ${cert.n} hangs in the gap`, min: 0, max: 1, step: 1, get: () => Number(hung === i), set: (v) => { if (v > 0.5) hung = i; else if (hung === i) hung = -1; }, say: (v) => (v ? 'yes' : 'no') }],
  }));
  stage.handle({ at: () => [X(day), 20], to: (x) => setDay((x - FROM) / (TO - FROM) * LAST), way: 'sideways', axes: [{ label: 'Day', min: 0, max: LAST, step: 5, get: () => day, set: setDay }] });
  const rest = () => !stage.held, put = (i, d) => () => { hung = i; day = d; stage.update(); };
  return {
    checks: { whole: () => rest() && hung === 2 && day <= ENDS, same: () => rest() && hung === 1, old: () => rest() && hung === 2 && day > ENDS },
    solve: { whole: put(2, 20), same: put(1, 20), old: put(2, 150) },
    film: {
      whole: async (film) => { await film.move(HOME(2), SLOT, 1.2); },
      same: async (film) => { await film.move(HOME(1), SLOT, 1.2); },
      old: async (film) => { await film.move(HOME(2), SLOT, 1); await film.set(3, 150); },
    },
  };
});
