// The colors of hydrogen: a finger lifts the electron from ledge to ledge and lets it fall. What it loses goes away as light, and leaves
// a line in the spectrum below. The heights of the ledges 2 to 6 are true to each other, the lowest one lies far deeper.
visual('physics-electron-falls', (stage) => {
  // Rydberg's constant for hydrogen, in 1/m: the one for an endless heavy nucleus, less a little for the proton that moves along.
  const R = 1.0973731568e7 / (1 + 1 / 1836.15267), HC = 1.98644586e-25, EV = 1.602176634e-19;
  const nm = (from, to) => 1e9 / (R * Math.abs(1 / to ** 2 - 1 / from ** 2));
  const energy = (from, to) => HC / (nm(from, to) * 1e-9) / EV;
  const depth = (n) => HC * R / EV / n ** 2;
  let level = 1, last = null, finger = null, keys = 0, t = 1;
  const lines = new Set();

  const W = 360, H = 306, DEEP = 226, UP = 46, place = (n) => [[36, DEEP], [94, 0], [150, 0], [206, 0], [262, 0], [318, 0]][n - 1].map((v, i) => (i && n > 1 ? 24 + depth(n) * UP : v));
  const LEVELS = [1, 2, 3, 4, 5, 6];
  const nearest = ([x, y]) => LEVELS.reduce((a, b) => (Math.hypot(place(b)[0] - x, place(b)[1] - y) < Math.hypot(place(a)[0] - x, place(a)[1] - y) ? b : a));
  function jump(to) { if (to === level) return; last = [level, to]; level = to; t = 0; if (last[1] < last[0]) lines.add(last.join(' ')); if (stage.calm) t = 1; else motion.go(); }

  /** About the color of a wavelength on a screen, or nothing for what can't be seen. */
  function color(l) {
    const PLACES = [[380, 110, 40, 170], [430, 110, 70, 255], [470, 0, 130, 255], [495, 0, 210, 230], [530, 0, 210, 70], [575, 240, 220, 0], [600, 255, 150, 0], [640, 255, 50, 40], [751, 150, 0, 0]];
    const i = PLACES.findIndex(([at]) => at >= l);
    if (i < 1) return null;
    const [p, q] = [PLACES[i - 1], PLACES[i]], k = (l - p[0]) / (q[0] - p[0]);
    return `rgb(${[1, 2, 3].map((c) => Math.round(p[c] + (q[c] - p[c]) * k))})`;
  }
  const svg = stage.svg(W, H, 'Six ledges, the levels of the electron in a hydrogen atom, and below them its spectrum');
  // The spectrum: the visible part, and beside it a piece of the ultraviolet.
  const BAND = 256, TALL = 26, SEEN = [96, 352, 380, 700], DARK = [8, 80, 90, 125], X = (l) => { const [a, b, from, to] = l < 200 ? DARK : SEEN; return a + (l - from) / (to - from) * (b - a); };
  for (const [a, b] of [DARK, SEEN]) svg.add('rect', { x: a, y: BAND, width: b - a, height: TALL, style: 'fill:#000;stroke:none' });
  for (let l = 380; l < 700; l += 5) svg.add('rect', { x: X(l), y: BAND, width: 4.3, height: TALL, style: `stroke:none;fill:${color(l + 2.5)};fill-opacity:.22` });
  for (const l of [400, 500, 600, 700]) svg.add('text', { x: Math.min(X(l), 350), y: 300, class: l === 700 ? 'end' : 'middle' }, l === 700 ? '700 nm' : l);
  svg.add('text', { x: 8, y: 300 }, 'ultraviolet');
  const made = svg.group();
  for (const n of LEVELS) {
    const [x, y] = place(n);
    svg.add('line', { x1: x - 26, x2: x + 26, y1: y + 9, y2: y + 9, class: 'f heavy' });
    svg.add('text', { x: x + 26, y: y + 26, class: 'end' }, n);
  }
  svg.arrow('f').to(14, 120, 14, 40);
  svg.add('text', { x: 22, y: 50 }, 'energy');
  // The break in the scale, over the lowest ledge.
  svg.add('path', { d: 'M8 204l8 -6 8 8 8 -8 8 8 8 -8 8 6', class: 'grid', style: 'stroke-width:2' });
  const arrow = svg.arrow('e bold'), light = svg.add('path', { style: 'stroke-width:3' }), words = [118, 138].map((y, i) => svg.add('text', { x: 354, y: y + 12, class: i ? 'end' : 'end strong' }));
  const electron = [svg.add('circle', { r: 14, class: 'a halo' }), svg.add('circle', { r: 8, class: 'a grip' })];

  function draw() {
    // A finger that has let go: the electron stays on the ledge that is nearest.
    if (finger && !stage.held && !keys) { const to = nearest(finger); finger = null; jump(to); }
    const [x, y] = finger ?? place(level), aim = finger ? nearest(finger) : level;
    for (const e of electron) svg.set(e, { cx: x, cy: y });
    made.clear();
    for (const l of lines) {
      const w = nm(...l.split(' ').map(Number)), at = X(w);
      if (w < 760) made.add('line', { x1: at, x2: at, y1: BAND + 1, y2: BAND + TALL - 1, style: `stroke-linecap:butt;stroke-width:3;stroke:${color(w) ?? '#c9c4dd'}` });
    }
    const pair = finger ? (aim === level ? null : [level, aim]) : last;
    svg.show(light, !!pair);
    for (const e of words) svg.show(e, !!pair);
    arrow.show(false);
    if (!pair) return;
    const [from, to] = pair, l = nm(from, to), gives = to < from, [a, b] = [place(from), place(to)], far = Math.hypot(a[0] - b[0], a[1] - b[1]), u = [(b[0] - a[0]) / far, (b[1] - a[1]) / far];
    arrow.to(a[0] + u[0] * 14, a[1] + u[1] * 14, b[0] - u[0] * 18, b[1] - u[1] * 18);
    svg.set(words[0], {}, `${gives ? 'gives' : 'takes'} ${say(energy(from, to))} eV`);
    svg.set(words[1], {}, `${from} → ${to}: ${say(l, 0)} nm`);
    // The portion of light: from the atom to its line, or from the lamp to the atom.
    const long = 60, k = finger ? 0 : t, wide = limit(l / 45, 4, 20), hue = color(l) ?? 'var(--muted)';
    const goal = [limit(l < 760 ? X(l) - 30 : 290, 126, 290), BAND - 22], home = [250, 180], c = [0, 1].map((i) => home[i] + (goal[i] - home[i]) * (gives ? k : 0));
    let d = '';
    for (let q = 0; q <= long; q += 1.5) d += `${d ? 'L' : 'M'}${(c[0] + q).toFixed(1)} ${(c[1] + 8 * Math.sin(q / wide * TAU) * Math.sin(q / long * Math.PI)).toFixed(1)}`;
    svg.set(light, { d, style: `stroke-width:3;stroke:${hue}` });
  }
  const motion = stage.motion((s) => { t = Math.min(1, t + s * 1.6); draw(); if (t === 1) motion.rest(); }, { go: false });
  stage.drawn(draw);
  const seen = () => LEVELS.slice(2).filter((n) => lines.has(`${n} 2`)).length;
  const what = (l) => (l < 380 ? 'ultraviolet' : l > 760 ? 'infrared, not in the picture' : l > 600 ? 'red' : l > 450 ? 'blue-green' : 'violet');
  stage.numbers(() => (last ? `${last[1] < last[0] ? 'Light goes out' : 'Light is taken in'}: ${what(nm(...last))}` : `The electron is on level ${level}${level === 1 ? ', the lowest' : ''}`) + ` | Visible lines: **${seen()}**`);
  // The keys lift the electron as a finger does, and it is let go when they rest: so it can fall past levels too.
  const rest = () => { clearTimeout(keys); keys = 0; };
  stage.ends.push(rest);
  const lift = (n) => { rest(); finger = place(n); keys = setTimeout(() => { keys = 0; stage.update(); }, 900); };
  stage.handle({
    at: () => finger ?? place(level), to: (x, y) => { rest(); finger = [limit(x, 14, 346), limit(y, 14, 240)]; },
    axes: [{ label: 'The level of the electron', min: 1, max: 6, step: 1, get: () => (finger ? nearest(finger) : level), set: lift }],
  });
  stage.buttons([['Empty the spectrum', () => { lines.clear(); last = null; }]]);
  const go = (...steps) => () => { for (const n of steps) jump(n); stage.update(); };
  // Drags from ledge to ledge. The way of a finger, so that the levels in between aren't touched.
  const drags = (seconds, ...steps) => async (film) => { let from = level; for (const n of steps) { if (n !== from) await film.move(place(from), place(n), seconds); from = n; } };
  return {
    checks: { red: () => lines.has('3 2'), four: () => seen() === 4, most: () => !!last && last[0] === 6 && last[1] === 1 },
    solve: { red: go(3, 2), four: go(3, 2, 4, 2, 5, 2, 6, 2), most: go(6, 1) },
    film: { red: drags(1.1, 3, 2), four: drags(0.35, 4, 2, 5, 2, 6, 2), most: drags(1, 6, 1) },
  };
});
