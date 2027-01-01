// Nine requests come at once, some long and some short. A finger gives each to one of three servers, and the highest stack says when all is done.
visual('computers-servers-in-turn', (stage) => {
  const JOBS = [6, 1, 1, 6, 1, 1, 6, 1, 1], NAMES = ['A', 'B', 'C']; // seconds of work, in the order they come
  const W = 360, H = 318, ONE = 9.6, WIDE = 74, BASE = 292, HIGH = 62, INK = 'stroke:none;fill:var(--text)';
  let given = [], at = null; // the server of each request so far, and where the finger has the next one
  const work = (s, list = given) => list.reduce((sum, g, i) => sum + (g === s ? JOBS[i] : 0), 0);
  const done = () => Math.max(...NAMES.map((_, s) => work(s)));
  const all = () => given.length === JOBS.length;
  const X = (s) => 72 + 108 * s, HOME = [36, 38];
  const svg = stage.svg(W, H, 'Nine requests in a line above, and three servers below with a stack of work on each');
  const low = svg.group(), g = svg.group(), next = svg.group();
  for (const [s, name] of NAMES.entries()) {
    low.add('rect', { x: X(s) - WIDE / 2 - 6, y: HIGH + 26, width: WIDE + 12, height: BASE - HIGH - 26, rx: 10, class: 'f area plain', style: 'fill-opacity:.12' });
    low.add('text', { x: X(s), y: BASE + 18, class: 'middle strong' }, `Server ${name}`);
  }
  const even = BASE - 8 * ONE;
  low.add('path', { d: `M14 ${even}H346`, class: 'd dashed' });
  const block = (to, x, y, i, wide) => {
    const long = JOBS[i] > 1, h = JOBS[i] * ONE;
    to.add('rect', { x: x - wide / 2, y: y - h / 2 + 0.5, width: wide, height: h - 1.5, rx: 3, class: `${long ? 'b' : 'a'} area` });
    if (long) to.add('text', { x, y: y + 5, class: 'middle', style: INK }, `${JOBS[i]} s`);
  };
  stage.drawn(() => {
    g.clear(); next.clear();
    const n = given.length;
    for (const [s] of NAMES.entries()) {
      let y = BASE;
      given.forEach((to, i) => { if (to === s) { y -= JOBS[i] * ONE; block(g, X(s), y + JOBS[i] * ONE / 2, i, WIDE); } });
      // A number that would lie on the line for an even share stands above it.
      if (work(s)) g.add('text', { x: X(s), y: y - 6 > even - 3 && y - 6 < even + 12 ? even - 5 : y - 6, class: `middle strong ${all() && work(s) > 8 && work(s) === done() ? 'c' : ''}` }, `${work(s)} s`);
    }
    for (let i = n + 1; i < JOBS.length; i++) block(g, HOME[0] + 38 * (i - n), HOME[1], i, 26);
    if (n < JOBS.length) {
      const [x, y] = at ?? HOME, near = at && y > HIGH + 24 ? nearest(x) : -1;
      if (near >= 0) g.add('rect', { x: X(near) - WIDE / 2 - 6, y: HIGH + 26, width: WIDE + 12, height: BASE - HIGH - 26, rx: 10, class: 'e dashed' });
      block(next, x, y, n, 30);
      next.add('rect', { x: x - 21, y: y - Math.max(JOBS[n] * ONE / 2, 9) - 5, width: 42, height: Math.max(JOBS[n] * ONE, 18) + 10, rx: 9, class: 'e bold' });
    }
  });
  const nearest = (x) => limit(Math.round((x - 72) / 108), 0, 2);
  const give = (s) => { if (!all()) given.push(s); at = null; };
  stage.handle({ at: () => at ?? HOME, to: (x, y) => { at = [limit(x, 16, W - 16), limit(y, 30, BASE - 20)]; } });
  // Let go over a server, the request stays there. Else it goes back.
  const grip = stage.parts.at(-1).box;
  for (const end of ['pointerup', 'pointercancel']) grip.addEventListener(end, () => {
    if (!at) return;
    const [x, y] = at;
    if (end === 'pointerup' && y > HIGH + 24) give(nearest(x));
    at = null;
    stage.update();
  });
  const sure = () => { grip.hidden = all(); };
  stage.again.push(sure);
  stage.tap((x, y) => { if (y > HIGH + 24 && !all()) { give(nearest(x)); stage.update(); } });
  stage.numbers(() => (all() ? `All is done after **${done()} s**` : `${JOBS.length - given.length} to give out`) + ' | [d:even: 8 s each]');
  stage.buttons(NAMES.map((n, s) => [`To ${n}`, () => give(s)]));
  stage.buttons([['One back', () => { given.pop(); }], ['Start again', () => { given = []; }]]);
  const turn = [0, 1, 2, 0, 1, 2, 0, 1, 2], least = [];
  for (let i = 0; i < JOBS.length; i++) least.push([0, 1, 2].reduce((m, s) => (work(s, least) < work(m, least) ? s : m), 0));
  const plan = [0, 0, 0, 1, 1, 1, 2, 2, 2];
  const set = (list) => () => { given = [...list]; stage.update(); };
  // In the film a finger gives out the first three, and the others follow by themselves.
  const deal = (list) => async (film) => {
    if (given.length) await film.press('Start again', 0.1);
    for (const s of list.slice(0, 3)) await film.tap(X(s), 200);
    for (const s of list.slice(3)) { await film.wait(0.28); give(s); stage.update(); }
  };
  return {
    checks: {
      turn: () => all() && new Set(given.slice(0, 3)).size === 3 && given.every((s, i) => s === given[i % 3]),
      least: () => all() && done() <= 9,
      plan: () => all() && done() === 8,
    },
    solve: { turn: set(turn), least: set(least), plan: set(plan) },
    film: { turn: deal(turn), least: deal(least), plan: deal(plan) },
  };
});
