// How it is checked that a name is yours: a note has to lie where the name leads to, and it is looked for from several places far apart.
// A finger lays the note down. When a stranger asks, it pulls the eye of the authority in and out of a region where directions are false.
visual('computers-encrypted-name', (stage) => {
  const W = 360, H = 322, SEES = [[40, 62], [92, 112], [126, 34], [196, 84], [240, 34]], MINE = 3, LIE = [302, 116], R = 44, APART = 42, BOX = [4, 188], HAND = [180, 196], LIES = (s) => [BOX[s] + 138, 266], CALM = 'stroke:none;fill:var(--text)';
  // at: where the note is, 0 on your server, 1 on the other one, -1 in the hand.
  let stranger = false, five = true, at = -1, eye = SEES[MINE], pull = null;
  const used = () => (five ? SEES.map((_, i) => i) : [MINE]);
  /** The authority's own eye moves only while it checks a stranger. The other places stay where they are. */
  const spot = (i) => (i === MINE && stranger ? eye : SEES[i]);
  const misled = (i) => stranger && Math.hypot(spot(i)[0] - LIE[0], spot(i)[1] - LIE[1]) < R;
  /** Places that look are far apart, so the eye keeps its distance from the others when all five look. */
  function apart([x, y]) {
    let p = [limit(x, 36, 324), limit(y, 34, 190)];
    if (five) SEES.forEach((s, i) => {
      const d = Math.hypot(p[0] - s[0], p[1] - s[1]);
      if (i !== MINE && d < APART) p = d ? [s[0] + (p[0] - s[0]) * APART / d, s[1] + (p[1] - s[1]) * APART / d] : [s[0], s[1] + APART];
    });
    return [limit(p[0], 36, 324), limit(p[1], 34, 190)];
  }
  const note = () => (stranger ? 1 : at), leads = (i) => (misled(i) ? 1 : 0), finds = (i) => leads(i) === note();
  const found = () => used().filter(finds).length, needed = () => (five ? 4 : 1), given = () => found() >= needed();

  const svg = stage.svg(W, H, 'Places that look up a name, the two servers they can be led to, and a note with a number');
  const g = svg.group();
  function paper(x, y, hot) {
    g.add('rect', { x: x - 23, y: y - 17, width: 46, height: 34, rx: 5, style: 'fill:var(--card);stroke:none' });
    g.add('rect', { x: x - 23, y: y - 17, width: 46, height: 34, rx: 5, class: 'b area bold' });
    g.add('text', { x, y: y + 5, class: 'middle', style: `${CALM};font-weight:600` }, '7315');
    if (hot) g.add('rect', { x: x - 29, y: y - 23, width: 58, height: 46, rx: 11, class: 'e halo' });
  }
  function draw() {
    if (!stage.held) pull = null;
    g.clear();
    if (stranger) g.add('circle', { cx: LIE[0], cy: LIE[1], r: R, class: 'c area dashed', style: 'fill-opacity:.2' });
    for (const i of used()) {
      const [x, y] = spot(i), s = leads(i), ok = finds(i);
      g.add('line', { x1: x, y1: y + 12, x2: BOX[s] + 30 + i * 27, y2: 236, class: misled(i) ? 'c bold' : ok ? 'd bold' : 'f' });
    }
    BOX.forEach((x, s) => {
      g.add('rect', { x, y: 236, width: 168, height: 60, rx: 14, style: 'fill:var(--card);stroke:none' });
      g.add('rect', { x, y: 236, width: 168, height: 60, rx: 14, class: s ? 'f area' : 'a area', style: 'fill-opacity:.16' });
      g.add('text', { x: x + 12, y: 260, style: `${CALM};font-weight:600` }, s ? 'a stranger\'s' : 'your server');
      g.add('text', { x: x + 12, y: 280, style: CALM }, s ? 'server' : 'garden.example');
    });
    for (const i of used()) {
      const [x, y] = spot(i), c = misled(i) ? 'c' : finds(i) ? 'd' : 'f';
      g.add('circle', { cx: x, cy: y, r: 15, class: c, style: 'fill:var(--card)' });
      g.add('path', { d: `M${x - 9} ${y}q9 -11 18 0q-9 11 -18 0Z`, class: c });
      g.add('circle', { cx: x, cy: y, r: 3.2, class: `${c} solid plain` });
    }
    if (stranger) {
      paper(...LIES(1));
      g.add('text', { x: LIE[0] + 2, y: LIE[1] - R - 8, class: 'middle strong c', style: 'font-size:13px' }, 'false directions');
      g.add('circle', { cx: eye[0], cy: eye[1], r: 20, class: 'e halo' });
    } else paper(...(pull ?? (at < 0 ? HAND : LIES(at))), true);
    g.add('text', { x: 180, y: 317, class: `middle strong ${given() ? (stranger ? 'c' : 'd') : ''}` },
      !five ? (given() ? `It sees the note: certificate for ${stranger ? 'the stranger' : 'you'}` : 'It doesn\'t see the note: no certificate')
        : `${found()} of 5 see the note: ${given() ? 'you get a certificate' : 'no certificate'}`);
  }
  stage.drawn(draw);
  const lay = stage.handle({
    at: () => pull ?? (at < 0 ? HAND : LIES(at)),
    to: (x, y) => { pull = [limit(x, 28, W - 28), limit(y, 150, 280)]; at = pull[1] < 224 ? -1 : pull[0] < 180 ? 0 : 1; },
    axes: [{ label: 'Where the note lies', min: -1, max: 1, step: 1, get: () => at, set: (v) => { at = Math.round(v); }, say: (v) => ['in the hand', 'on your server', 'on the stranger\'s server'][Math.round(v) + 1] }],
  });
  const axis = (k, label, min, max) => ({ label, min, max, step: 2, get: () => eye[k], set: (v) => { eye = apart(eye.map((w, j) => (j === k ? v : w))); } });
  const move = stage.handle({ at: () => eye, to: (x, y) => { eye = apart([x, y]); }, axes: [axis(0, 'Your eye, sideways', 36, 324), axis(1, 'Your eye, down', 34, 190)] });
  const show = () => { lay.show(!stranger); move.show(stranger); };
  show();
  const ask = (v) => { stranger = v; show(); };
  stage.choice({ label: 'Who asks for a certificate', options: ['You ask', 'A stranger asks'], get: () => Number(stranger), set: (i) => ask(i === 1) });
  stage.choice({ label: 'Places that look', options: ['From one place', 'From five places'], get: () => Number(five), set: (i) => { five = i === 1; eye = apart(eye); } });
  const rest = () => !stage.held, put = (who, many, to) => () => { ask(who); five = many; if (who) eye = apart(to); else at = to; stage.update(); };
  return {
    checks: { yours: () => rest() && !stranger && at === 0, one: () => rest() && stranger && !five && given(), five: () => rest() && stranger && five },
    solve: { yours: put(false, true, 0), one: put(true, false, LIE), five: put(true, true, LIE) },
    film: {
      yours: async (film) => { await film.move(HAND, LIES(0), 1.2); },
      one: async (film) => { await film.press('A stranger asks', 0.4); await film.press('From one place', 0.4); await film.move(eye, LIE, 1); },
      five: async (film) => { await film.press('From five places', 1); },
    },
  };
});
