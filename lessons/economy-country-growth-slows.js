// Solow's growth model: machines, what is made with them, what is saved of it for new machines, and what wears out. Pull the machines away and let go: years pass,
// and every five leave a dot. The dots get closer and closer, until as much wears out as is saved.
visual('economy-country-growth-slows', (stage) => {
  const WEAR = 0.1, FAR = 64, TALL = 20, HAND = 64;
  let machines = 16, saved = 0.2, better = 0, from = 16, year = 0, trail = [], going = false;
  const skill = () => (better ? 2.5 : 2), made = (k) => skill() * Math.sqrt(k), rest = () => (skill() * saved / WEAR) ** 2;
  /** By how much more is made in the next year than in this one. */
  const grows = () => Math.sqrt(1 + saved * made(machines) / machines - WEAR) - 1;
  /** A part of a year: new machines come in, a tenth wears out. */
  const pass = (t) => {
    machines += (saved * made(machines) - WEAR * machines) * t;
    if (Math.floor((year + t) / 5) > Math.floor(year / 5)) trail.push(machines);
    year += t;
  };
  const still = () => Math.abs(machines / rest() - 1) < 0.01;

  const svg = stage.svg(360, 318, 'Against the number of machines: a bent curve for what is made, a lower one for what is saved of it, and a straight line for what wears out');
  const plot = stage.plot({ svg, x: [0, FAR], y: [0, TALL], box: [34, 14, 340, 272], xStep: 10, yStep: 5, ySay: (v) => String(v) }), { X, Y } = plot;
  svg.add('text', { x: 340, y: 308, class: 'end' }, 'machines for each worker');
  const curves = [plot.curve(made, 'e heavy'), plot.curve((k) => saved * made(k), 'd heavy'), plot.curve((k) => WEAR * k, 'c heavy')];
  const dots = plot.inside.add('path', { class: 'e dot' }), goal = svg.add('path', { class: 'f dashed' });
  const grow = svg.add('line', { class: 'd', style: 'stroke-width:7;stroke-opacity:.55' }), shrink = svg.add('line', { class: 'c', style: 'stroke-width:7;stroke-opacity:.55' });
  const names = [['made', 'e'], ['saved', 'd'], ['worn out', 'c']].map(([t, c]) => svg.add('text', { class: `${c} strong end` }, t));
  const grips = ['e', 'd'].map((c) => [svg.add('circle', { r: 14, class: `${c} halo` }), svg.add('circle', { r: 8, class: `${c} grip` })]);

  stage.drawn(() => {
    if (stage.calm && going && !stage.held) settle(); // where nothing should move, all years pass when the finger lets go
    curves[0].redo(made);
    curves[1].redo((k) => saved * made(k));
    const k = machines, x = X(k), s = saved * made(k), w = WEAR * k;
    svg.set(dots, { d: trail.map((v) => `M${(X(v) - 5).toFixed(1)} ${Y(made(v)).toFixed(1)}a5 5 0 1 0 10 0a5 5 0 1 0-10 0`).join('') });
    svg.set(goal, { d: `M${X(rest())} ${Y(0)}V${Y(made(rest()))}` });
    svg.set(grow, { x1: x - 4, x2: x - 4, y1: Y(0), y2: Y(s) });
    svg.set(shrink, { x1: x + 4, x2: x + 4, y1: Y(0), y2: Y(w) });
    [[x, Y(made(k))], [X(HAND), Y(saved * made(HAND))]].forEach(([cx, cy], i) => { for (const e of grips[i]) svg.set(e, { cx, cy }); });
    // The names stand where the machines aren't.
    svg.set(names[0], { x: X(k > 36 ? 26 : 58), y: Y(made(k > 36 ? 26 : 58)) - 12 });
    // The upper of the two lines has its name on the left above it, the lower one on the right below it.
    const at = k > 30 && k < 62 ? 18 : 46, over = saved * made(at) > WEAR * at;
    [[names[1], saved * made(at), over, 'd'], [names[2], WEAR * at, !over, 'c']].forEach(([e, v, up, c]) => svg.set(e, { x: X(at), y: Y(v) + (up ? -10 : 19), class: `${c} strong ${up ? 'end' : ''}` }));
    // With little saved there is no room under that line: then its name stands between the two.
    const free = k > 46 ? 44 : 60;
    if (!over && Y(saved * made(at)) + 22 > Y(0)) svg.set(names[1], { x: X(free), y: Y(saved * made(free)) - 7, class: 'd strong end' });
  });
  stage.numbers(() => `year ${Math.round(year)} | [e:made ${say(made(machines), 1)}] | ${still() ? 'at rest' : `${say(grows() * 100, 1)}% a year`}`);
  const motion = stage.motion((t) => { for (let i = 0; i < 4 && !still(); i++) pass(t * 7.5); if (still()) { machines = rest(); going = false; motion.rest(); } stage.update(); }, { go: false });
  const start = () => { going = true; if (stage.calm) settle(); else motion.go(); };
  const settle = () => { for (let i = 0; i < 400 && !still(); i++) pass(1); machines = rest(); going = false; motion.rest(); };
  const fresh = () => { from = machines; year = 0; trail = [machines]; };
  const pull = (v) => { machines = limit(Math.round(v), 1, FAR); fresh(); begin(); };
  /** While a finger holds the machines no year passes; with a key they pass at once. */
  const begin = () => { if (stage.calm && stage.held) going = true; else start(); };
  const setSaved = (v) => { const w = limit(snap(v, 0.05), 0.1, 0.3); if (w !== saved) { saved = w; fresh(); begin(); } };
  stage.handle({ at: () => [X(machines), Y(made(machines))], way: 'sideways', to: (x) => pull(plot.xAt(x)), axes: [{ label: 'Machines for each worker', min: 1, max: FAR, step: 1, get: () => machines, set: pull, say: (v) => say(v, 0) }] });
  stage.handle({ at: () => [X(HAND), Y(saved * made(HAND))], way: 'upright', to: (x, y) => setSaved(plot.yAt(y) / made(HAND)), axes: [{ label: 'Share that is saved', min: 0.1, max: 0.3, step: 0.05, get: () => saved, set: setSaved, say: (v) => `${say(v * 100)}%` }] });
  stage.choice({ label: 'Methods', options: ['Today\'s methods', 'Better methods'], get: () => better, set: (i) => { if (i !== better) { better = i; fresh(); start(); } } });
  const go = (k, s, b) => () => { [machines, saved, better] = [k, s, b]; fresh(); settle(); stage.update(); }, done = () => !stage.held && !going && still();
  const watch = (move) => async (film) => { await move(film); await film.wait(3.7); };
  return {
    checks: { few: () => done() && from <= 2, save: () => done() && !better && Math.abs(saved - 0.3) < 0.001, method: () => done() && better === 1 },
    solve: { few: go(1, 0.2, 0), save: go(16, 0.3, 0), method: go(36, 0.3, 1) },
    film: { few: watch((film) => film.set(0, 1)), save: watch((film) => film.set(1, 0.3)), method: watch((film) => film.press('Better methods')) },
  };
});
