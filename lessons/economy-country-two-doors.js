// Unemployment as a room with two doors. Each month a share of those at work lose it, and a share of those who look find some. The finger opens the doors, months pass,
// and the room settles where as many come in as go out. Those who were marked leave, and others take their place.
visual('economy-country-two-doors', (stage) => {
  const PEOPLE = 200, LEFT = [10, 14], RIGHT = [254, 9], ROW = 13.6, COL = 11.6, FLOOR = 262, WALL = [178, 244], MID = (WALL[0] + WALL[1]) / 2;
  const TOP = 52, LOW = 262, US = 14, UF = 1.7; // where the doors begin, and how far they open for each of 100
  let lose = 2, find = 20, month = 0, looking, marked, going = false;
  const rest = () => lose / (lose + find);
  looking = marked = rest();
  /** One month, or a part of one: shares of all people, so nobody is drawn by lot. */
  const pass = (t) => {
    const out = find / 100, gone = 1 - (1 - out) ** t, speed = 1 - (1 - out - lose / 100) ** t;
    marked *= 1 - gone;
    looking += (rest() - looking) * speed;
    month += t;
  };
  const still = () => Math.abs(looking - rest()) < 0.0008 && marked * PEOPLE < 0.45;

  const svg = stage.svg(360, 300, 'Two rooms with people, one for those at work and one for those who look for work, and two doors between them');
  const person = (g, x, y) => g.add('path', { d: `M${x - 3.600} ${y + 5}v-1.500a3.600 3.600 0 0 1 7.200 0v1.500zM${x - 2.200} ${y - 2.500}a2.200 2.200 0 1 0 4.400 0a2.200 2.200 0 1 0-4.400 0z`, class: 'f solid plain' });
  const slots = (x, across, count) => { const g = svg.group(); return Array.from({ length: count }, (_, i) => person(g, x + 6 + (i % across) * COL, FLOOR - 8 - Math.floor(i / across) * ROW)); };
  const work = slots(...LEFT, PEOPLE), look = slots(...RIGHT, 84);
  const walls = svg.group(), grip = svg.group();
  svg.add('text', { x: 91, y: 20, class: 'middle strong a' }, 'at work');
  svg.add('text', { x: 304, y: 20, class: 'middle strong b' }, 'looking');
  const shares = [svg.add('text', { x: 91, y: 38, class: 'middle a' }), svg.add('text', { x: 304, y: 38, class: 'middle b' })];
  svg.add('text', { x: MID, y: TOP - 14, class: 'middle c' }, 'lose work');
  svg.add('text', { x: MID, y: LOW + 20, class: 'middle d' }, 'find work');
  svg.add('path', { d: `M4 46V${LOW}H356V46`, class: 'axis' });
  const edges = () => [TOP + lose * US, LOW - find * UF];

  /** A broad arrow through a door, as thick as the door is open. */
  const broad = (x1, x2, y, h) => { const s = Math.sign(x2 - x1), t = Math.max(h * 0.28, 1.5), head = Math.max(h * 0.46, 5); return `M${x1} ${y - t}H${x2 - s * 16}V${y - head}L${x2} ${y}L${x2 - s * 16} ${y + head}V${y + t}H${x1}Z`; };
  function draw() {
    const n = Math.round(looking * PEOPLE), old = Math.round(marked * PEOPLE), [a, b] = edges();
    work.forEach((p, i) => { svg.set(p, { class: 'a solid plain' }); svg.show(p, i < PEOPLE - n); });
    look.forEach((p, i) => { svg.set(p, { class: i < old ? 'b solid plain' : 'f solid plain' }); svg.show(p, i < n); });
    svg.set(shares[0], {}, `${say(100 - looking * 100, 0)} of 100`);
    svg.set(shares[1], {}, `${say(looking * 100, 0)} of 100`);
    walls.clear();
    grip.clear();
    for (const x of WALL) walls.add('path', { d: `M${x} ${a}V${b}M${x} 46V${TOP}`, class: 'f heavy' });
    walls.add('rect', { x: WALL[0], y: a, width: WALL[1] - WALL[0], height: b - a, class: 'f area plain', style: 'fill-opacity:.22' });
    walls.add('path', { d: broad(WALL[0] - 8, WALL[1] + 8, (TOP + a) / 2, a - TOP), class: 'c area plain', style: 'fill-opacity:.6' });
    walls.add('path', { d: broad(WALL[1] + 8, WALL[0] - 8, (LOW + b) / 2, LOW - b), class: 'd area plain', style: 'fill-opacity:.6' });
    [[a, 'c'], [b, 'd']].forEach(([y, c]) => {
      walls.add('line', { x1: WALL[0], x2: WALL[1], y1: y, y2: y, class: `${c} heavy` });
      grip.add('circle', { cx: MID, cy: y, r: 14, class: `${c} halo` });
      grip.add('circle', { cx: MID, cy: y, r: 8, class: `${c} grip` });
    });
  }
  stage.drawn(draw);
  stage.numbers(() => `[c:${say(lose, 1)} of 100 lose it] | [d:${find} of 100 find some] | month ${Math.round(month)}`);
  const motion = stage.motion((s) => { pass(s * 6); if (still()) { going = false; motion.rest(); } stage.update(); }, { go: false, held: false });
  /** Lets months pass until nothing changes any more: at once, where nothing should move. */
  const start = () => { going = true; if (stage.calm) { for (let i = 0; i < 240 && !still(); i++) pass(1); going = false; } else motion.go(); };
  const set = [(v) => { const w = limit(snap(v, 0.5), 1, 4); if (w !== lose) { lose = w; start(); } }, (v) => { const w = limit(snap(v, 5), 10, 50); if (w !== find) { find = w; start(); } }];
  stage.handle({ at: () => [MID, edges()[0]], way: 'upright', to: (x, y) => set[0]((y - TOP) / US), axes: [{ label: 'Of 100 at work, lose it each month', min: 1, max: 4, step: 0.5, get: () => lose, set: set[0] }] });
  stage.handle({ at: () => [MID, edges()[1]], way: 'upright', to: (x, y) => set[1]((LOW - y) / UF), axes: [{ label: 'Of 100 who look, find work each month', min: 10, max: 50, step: 5, get: () => find, set: set[1] }] });
  stage.buttons([['Let months pass', () => { marked = looking; month = 0; start(); }]]);
  const settle = () => { for (let i = 0; i < 400 && !still(); i++) pass(1); going = false; motion.rest(); };
  const go = (l, f) => () => { [lose, find] = [l, f]; settle(); stage.update(); }, done = () => !stage.held && !going;
  return {
    checks: {
      others: () => !stage.held && lose === 2 && find === 20 && month >= 10 && marked < looking * 0.12 && Math.abs(looking - rest()) < 0.005,
      fewer: () => done() && looking < 0.0505,
      slow: () => done() && lose === 1 && find === 10,
    },
    solve: { others: go(2, 20), fewer: go(1, 20), slow: go(1, 10) },
  };
});
