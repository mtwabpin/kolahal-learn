// An atom with two levels. A finger brings a photon to it: it is taken in, passes by, or calls a second one that is its twin. Waiting lets the electron fall by itself.
visual('engineering-physics-three-ways', (stage) => {
  const GAP = 1.96, KINDS = [1.17, 1.96, 2.33], FITS = 1;
  const W = 360, H = 270, X = 180, Y = 135, TOP = 76, LOW = 204, HOME = [44, Y];
  // Where the photons of spontaneous emission go, one after the other: no direction is special.
  const WAYS = [-76, 24, -112, 100, -20, 72];
  let kind = 0, up = false, last = '', falls = 0, hand = [...HOME], out = [], from = false, p = 1;

  /** What an atom does when a photon comes. */
  const meet = (excited, fits) => (!fits ? 'passes' : excited ? 'stimulated' : 'absorbed');

  const svg = stage.svg(W, H, 'Two energy levels of an atom, an electron on one of them, and a photon beside it');
  const light = svg.group();
  for (const [y, name] of [[TOP, 'E₂'], [LOW, 'E₁']]) {
    svg.add('line', { x1: 112, x2: 248, y1: y, y2: y, class: 'd heavy' });
    svg.add('text', { x: 256, y: y + 5, class: 'd strong' }, name);
  }
  svg.arrow('d').to(232, LOW - 5, 232, TOP + 5, 9);
  svg.arrow('d').to(232, TOP + 5, 232, LOW - 5, 9);
  svg.add('text', { x: 224, y: Y - 14, class: 'd strong end' }, `${GAP} eV`);
  const electron = svg.group(), ball = electron.add('circle', { r: 11, class: 'a dot' });
  electron.add('path', { d: 'M-5 0h10', style: 'stroke:var(--card);stroke-width:2.5' });
  const loose = svg.group();

  /** A photon as a short wave that goes along [turn]. More energy is a shorter wave. */
  function photon(into, x, y, turn = 0) {
    const wave = 1.96 / KINDS[kind] * 13, h = (s) => 10 * Math.exp(-((s / 15) ** 2)) * Math.sin(s / wave * TAU);
    const d = Array.from({ length: 53 }, (_, i) => `${i ? 'L' : 'M'}${i - 32} ${h(i - 32).toFixed(1)}`).join('');
    const g = into.group({ transform: `translate(${round(x, 1)} ${round(y, 1)}) rotate(${turn})` });
    g.add('path', { d, class: 'b bold' });
    g.add('path', { d: 'M20 0h6', class: 'b bold' });
    g.add('path', { d: 'M34 0l-9 -5v10Z', class: 'b solid' });
  }
  const motion = stage.motion((s) => { p = Math.min(1, p + s / 0.9); if (p >= 1) motion.rest(); draw(); }, { go: false });
  /** Something happened: what leaves is shown on its way, or at once when animations are off. */
  function happen(what, leaves) {
    [last, out, p] = [what, leaves, stage.calm ? 1 : 0];
    if (p < 1) motion.go();
  }
  function bring() {
    from = up;
    const what = meet(up, kind === FITS);
    if (what === 'absorbed') up = true;
    if (what === 'stimulated') up = false;
    happen(what, { passes: [[0, 0]], absorbed: [], stimulated: [[0, -17], [0, 17]] }[what]);
  }
  function wait() {
    from = up;
    if (!up) { happen('waits', []); return; }
    up = false;
    happen('spontaneous', [[WAYS[falls++ % WAYS.length], 0]]);
  }
  function draw() {
    if (stage.held) { out = []; } else if (hand[0] !== HOME[0] || hand[1] !== HOME[1]) {
      const near = Math.hypot(hand[0] - X, hand[1] - Y) < 72;
      hand = [...HOME];
      if (near) bring();
    }
    light.clear();
    for (const [turn, side] of out) {
      const a = turn / 360 * TAU, r = 20 + 108 * p;
      photon(light, X + r * Math.cos(a), Y + side + r * 0.72 * Math.sin(a), turn);
    }
    const a = from ? TOP : LOW, b = up ? TOP : LOW, k = Math.min(1, p * 2.2);
    svg.set(electron.root, { transform: `translate(150 ${round(a + (b - a) * k - 13, 1)})` });
    loose.clear();
    photon(loose, ...hand);
    loose.add('circle', { cx: hand[0], cy: hand[1], r: 22, class: 'b halo' });
  }
  stage.drawn(draw);
  stage.numbers(() => ({
    '': 'The electron is on the lower level', passes: 'It **passes by**. 1 photon in, 1 out', absorbed: '**Absorption**: 1 photon in, 0 out', waits: 'It is at the bottom already: nothing happens',
    spontaneous: '**Spontaneous emission**: 0 in, 1 out', stimulated: '**Stimulated emission**: 1 in, 2 out',
  })[last]);
  stage.handle({
    at: () => hand, to: (x, y) => { hand = [limit(x, 24, W - 24), limit(y, 24, H - 24)]; },
    axes: [{ label: 'The photon', min: 0, max: 1, step: 1, get: () => 0, set: (v) => { if (v) hand = [X, Y]; }, say: () => '1 brings it to the atom' }],
  });
  stage.choice({ label: 'Energy of the photon', options: KINDS.map((e) => `${e} eV`), get: () => kind, set: (i) => { kind = i; out = []; last = ''; from = up; } });
  stage.buttons([['Wait', wait]]);
  const bringTwice = (n) => async (film) => { await film.set(1, FITS); for (let i = 0; i < n; i++) { await film.move(HOME, [X, Y], 1); await film.wait(1); } };
  return {
    checks: { lift: () => up, fall: () => last === 'spontaneous', twin: () => last === 'stimulated' },
    solve: {
      lift: () => { kind = FITS; if (!up) bring(); stage.update(); },
      fall: () => { kind = FITS; if (!up) bring(); wait(); stage.update(); },
      twin: () => { kind = FITS; if (!up) bring(); bring(); stage.update(); },
    },
    film: { lift: bringTwice(1), fall: (film) => film.press('Wait', 1.5), twin: bringTwice(2) },
  };
});
