// A machine that learns from eight pictures, right here: one weight for each pixel. All boats lie on water and all cars stand on land, so it learns the ground.
// A tap on a training picture changes its ground, and everything is learned again.
visual('learning-machines-seeing-shortcut', (stage) => {
  const N = 10, GROUND = 7, ROUNDS = 60, RATE = 0.05, CELL = 5, LEFT = 50, STEP = 76, HIGH = 62, TOP = 20, LOW = 176, MAP = 7.6, MX = 282;
  // # is the thing, and o a dark window or wheel.
  const BOAT = ['..........', '....#.....', '....##....', '....###...', '....####..', '....#.....', '.########.', '..######..'];
  const CAR = ['..........', '..........', '..........', '...####...', '..#o##o#..', '.########.', '.########.', '..o....o..'];
  const START = [0, 0, 0, 0, 1, 1, 1, 1], TESTS = [[0, 0], [0, 1], [1, 1], [1, 0]], NAMES = ['boat', 'car'], PLACES = ['water', 'land'];
  let grounds = [...START]; // of the training pictures, first four boats, then four cars: 0 for water, 1 for land
  /** A picture as 100 numbers from 0, black, to 1, white. No two are quite alike: the thing stands a little to the side, is turned, more or less bright, with some noise. */
  function picture(kind, ground, seed) {
    let s = seed * 7919 + 13;
    const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (let i = 0; i < 5; i++) r();
    const dx = Math.floor(r() * 3) - 1, turned = r() < 0.5, bright = 0.6 + r() * 0.4, shape = kind ? CAR : BOAT;
    return Array.from({ length: N * N }, (_, i) => {
      const x = i % N, y = Math.floor(i / N), q = turned ? N - 1 - x + dx : x - dx;
      return limit((shape[y]?.[q] === '#' ? bright : shape[y]?.[q] === 'o' ? 0.05 : y >= GROUND ? [0.08, 0.66][ground] : 0.38) + (r() - 0.5) * 0.1, 0, 1);
    });
  }
  const examples = () => grounds.map((g, i) => [picture(i < 4 ? 0 : 1, g, i + 1), i < 4 ? 0 : 1]);
  const tests = TESTS.map(([kind, ground], i) => picture(kind, ground, i + 21));
  /** How sure it is that this is a car, from 0 to 1. The last of the 101 weights is the bias. */
  const says = (w, p) => 1 / (1 + Math.exp(-p.reduce((s, v, i) => s + w[i] * (v - 0.5), w[N * N])));
  /** Gradient descent from weights of 0: each round all pictures are looked at, and each weight goes a step downhill on the error. */
  function train(list) {
    const w = Array(N * N + 1).fill(0);
    for (let k = 0; k < ROUNDS; k++) {
      const g = w.map(() => 0);
      for (const [p, right] of list) { const off = says(w, p) - right; p.forEach((v, i) => { g[i] += off * (v - 0.5); }); g[N * N] += off; }
      g.forEach((v, i) => { w[i] -= RATE * v; });
    }
    return w;
  }
  let key = '', set, weights;
  function learned() { const now = grounds.join(''); if (now !== key) { key = now; set = examples(); weights = train(set); } return weights; }
  const answers = () => tests.map((p) => says(learned(), p));
  const right = () => answers().map((a, i) => (a > 0.5 ? 1 : 0) === TESTS[i][0]);

  const svg = stage.svg(360, 276, 'Eight small training pictures of boats and cars, four other pictures with what the machine says about them, and a map of its weights');
  svg.add('text', { x: 2, y: 13 }, 'training pictures: tap one to change its ground');
  const paint = (x, y, cell, p) => {
    const g = svg.group();
    svg.add('rect', { x: x - 1, y: y - 1, width: N * cell + 2, height: N * cell + 2, rx: 3 });
    const list = Array.from({ length: N * N }, (_, i) => g.add('rect', { x: x + i % N * cell, y: y + Math.floor(i / N) * cell, width: cell + 0.2, height: cell + 0.2, class: 'plain' }));
    const again = (q) => q.forEach((v, i) => { const c = Math.round(30 + v * 215); svg.set(list[i], { style: `fill:rgb(${c},${c},${c})` }); });
    if (p) again(p);
    return again;
  };
  const X = (i) => LEFT + (i % 4) * STEP, Y = (i) => TOP + Math.floor(i / 4) * HIGH;
  NAMES.forEach((n, k) => svg.add('text', { x: 2, y: TOP + k * HIGH + 30, class: 'strong' }, n));
  const small = START.map((_, i) => paint(X(i), Y(i), CELL));
  svg.add('text', { x: 2, y: LOW - 14 }, 'other pictures');
  svg.add('text', { x: MX, y: LOW - 14 }, 'weights');
  TESTS.forEach((_, i) => paint(2 + i * 68, LOW, CELL + 0.6, tests[i]));
  const words = TESTS.map((_, i) => [svg.add('text', { x: 30 + i * 68, y: LOW + 76, class: 'middle strong' }), svg.add('text', { x: 30 + i * 68, y: LOW + 93, class: 'middle' })]);
  const map = Array.from({ length: N * N }, (_, i) => svg.add('rect', { x: MX + i % N * MAP, y: LOW + Math.floor(i / N) * MAP, width: MAP - 0.6, height: MAP - 0.6, rx: 1.5 }));
  const flip = (i) => { grounds[i] = 1 - grounds[i]; };
  const zones = START.map((_, i) => {
    const e = svg.add('rect', { x: X(i) - 12, y: Y(i) - 5, width: STEP - 2, height: HIGH - 2, class: 'plain', role: 'button', tabindex: 0, style: 'pointer-events:all;cursor:pointer' });
    e.addEventListener('keydown', (k) => { if (k.key === 'Enter' || k.key === ' ') { k.preventDefault(); flip(i); stage.update(); } });
    return e;
  });
  stage.drawn(() => {
    const w = learned(), most = Math.max(...w.slice(0, N * N).map(Math.abs)), ok = right();
    set.forEach(([p], i) => small[i](p));
    answers().forEach((a, i) => {
      svg.set(words[i][0], { class: `${ok[i] ? 'd' : 'c'} middle strong` }, NAMES[a > 0.5 ? 1 : 0]);
      svg.set(words[i][1], {}, ok[i] ? 'right' : 'wrong');
    });
    map.forEach((e, i) => svg.set(e, { class: `${w[i] > 0 ? 'b' : 'a'} solid plain`, style: `fill-opacity:${Math.abs(w[i]) / most}` }));
    zones.forEach((e, i) => e.setAttribute('aria-label', `Training picture ${i + 1}: a ${NAMES[i < 4 ? 0 : 1]} on ${PLACES[grounds[i]]}. Tap to change its ground`));
  });
  stage.tap((x, y) => {
    const c = Math.floor((x - LEFT + 12) / STEP), r = Math.floor((y - TOP + 5) / HIGH);
    if (c < 0 || c > 3 || r < 0 || r > 1) return;
    flip(r * 4 + c);
    stage.update();
  });
  stage.numbers(() => `right in new pictures: **${right().filter(Boolean).length} of 4** | weights: [a:■] for boat, [b:■] for car`);
  stage.buttons([['Start again', () => { grounds = [...START]; }]]);
  const put = (list) => () => { grounds = [...list]; stage.update(); };
  const tapAll = async (film, list) => { for (const i of list) await film.tap(X(i) + 25, Y(i) + 25); await film.wait(0.5); };
  return {
    checks: {
      one: () => right()[1], all: () => right().every(Boolean),
      swapped: () => grounds.every((g, i) => g !== START[i]),
    },
    solve: { one: put([0, 0, 0, 1, 1, 1, 1, 1]), all: put([0, 0, 0, 1, 0, 1, 1, 1]), swapped: put([1, 1, 1, 1, 0, 0, 0, 0]) },
    film: {
      one: (film) => tapAll(film, [3]), all: (film) => tapAll(film, [4]),
      swapped: async (film) => { for (let i = 0; i < 8; i++) if (grounds[i] === START[i]) await film.tap(X(i) + 25, Y(i) + 25); await film.wait(0.5); },
    },
  };
});
