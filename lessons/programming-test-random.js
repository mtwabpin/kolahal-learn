// Tests with inputs from chance: dots fall on a plane of two inputs, and each is checked against a property. A finger pulls the frame that the inputs come from.
visual('programming-test-random', (stage) => {
  const W = 360, H = 304, N = 24, CELL = 11, LEFT = 52, TOP = 6, SIDE = N * CELL;
  let n, m, tests, red, old, last, seed; // the inputs are now from 0 to n and then from m to 23. tests and red: the places in this frame. old: what was red before
  const start = () => { [n, m, tests, red, old, last, seed] = [23, 0, [], new Set(), new Set(), null, 1]; };
  // ---- The function with its mistake, and what has to hold for each answer ----
  const wait = (now, then) => (then > now ? then - now : 24 - now + then);
  const holds = (now, then) => { const h = wait(now, then); return h >= 0 && h < 24 && (now + h) % 24 === then; };
  const chance = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  function test(times) {
    for (let k = 0; k < times; k++) {
      const a = Math.floor(chance() * (n + 1)), b = m + Math.floor(chance() * (N - m));
      tests.push([a, b]);
      if (!holds(a, b)) { red.add(`${a} ${b}`); old.add(`${a} ${b}`); last = [a, b]; }
    }
  }
  start();
  const X = (a) => LEFT + (a + 0.5) * CELL, Y = (b) => TOP + SIDE - (b + 0.5) * CELL, corner = () => [LEFT + (n + 1) * CELL, TOP + (N - m) * CELL];
  const svg = stage.svg(W, H, 'A plane with the hour now along the bottom and the hour then up the side. Each test is a dot in it'), shapes = svg.group();
  stage.drawn(() => {
    shapes.clear();
    const [cx, cy] = corner();
    shapes.add('rect', { x: LEFT, y: TOP, width: SIDE, height: SIDE, rx: 4, class: 'f', style: 'stroke-opacity:.5' });
    shapes.add('rect', { x: LEFT, y: TOP, width: cx - LEFT, height: cy - TOP, rx: 4, class: 'e bold', style: 'fill:color-mix(in srgb, var(--c) 7%, var(--card))' });
    for (const v of [0, 6, 12, 18]) {
      shapes.add('text', { x: X(v), y: TOP + SIDE + 19, class: 'middle' }, v);
      shapes.add('text', { x: LEFT - 7, y: Y(v) + 5, class: 'end' }, v);
    }
    shapes.add('text', { x: X(21) - 6, y: TOP + SIDE + 32, class: 'middle strong' }, 'now');
    shapes.add('text', { x: 2, y: Y(22) + 5, class: 'strong' }, 'then');
    const cross = (key, c, more) => { const [a, b] = key.split(' ').map(Number); shapes.add('path', { d: `M${X(a) - 4} ${Y(b) - 4}l8 8m0 -8l-8 8`, class: `c ${c}`, style: more }); };
    for (const key of old) if (!red.has(key)) cross(key, '', 'stroke-opacity:.45');
    const seen = new Set(tests.map((t) => t.join(' ')));
    for (const key of seen) if (!red.has(key)) { const [a, b] = key.split(' ').map(Number); shapes.add('circle', { cx: X(a), cy: Y(b), r: 3.2, class: 'd solid plain' }); }
    for (const key of red) cross(key, 'heavy');
    shapes.add('circle', { cx, cy, r: 14, class: 'e halo' });
    shapes.add('circle', { cx, cy, r: 8, class: 'e grip' });
  });
  const failed = () => tests.filter(([a, b]) => !holds(a, b)).length;
  stage.numbers(() => `tests: **${tests.length}** | failed: [${failed() ? 'c' : 'd'}:${failed()}]`);
  stage.numbers(() => (last ? `\`wait(${last.join(', ')})\` gives [c:${wait(...last)}]` : 'no test has failed'));
  const frame = (a, b) => { [a, b] = [limit(a, 3, 23), limit(b, 0, 20)]; if (a === n && b === m) return; [n, m] = [a, b]; tests = []; red = new Set(); last = null; };
  stage.handle({
    at: corner, to: (x, y) => frame(Math.round((x - LEFT) / CELL) - 1, N - Math.round((y - TOP) / CELL)),
    axes: [{ label: 'The latest hour for now', min: 3, max: 23, step: 1, get: () => n, set: (v) => frame(Math.round(v), m) }, { label: 'The earliest hour for then', min: 0, max: 20, step: 1, get: () => m, set: (v) => frame(n, Math.round(v)) }],
  });
  stage.buttons([['10 tests', () => test(10)], ['100 tests', () => test(100)], ['Start again', start]]);
  const five = () => { start(); while (red.size < 5) test(100); };
  return {
    checks: { first: () => red.size > 0, line: () => red.size >= 5, hidden: () => !stage.held && old.size > 0 && !red.size && tests.length >= 100 && [...old].every((key) => { const [a, b] = key.split(' ').map(Number); return a > n || b < m; }) },
    solve: { first: () => { start(); while (!red.size) test(10); stage.update(); }, line: () => { five(); stage.update(); }, hidden: () => { five(); frame(10, 12); test(100); stage.update(); } },
    film: {
      first: async (film) => { while (!red.size) await film.press('10 tests', 0.3); await film.wait(0.4); }, line: async (film) => { while (red.size < 5) await film.press('100 tests', 0.5); },
      hidden: async (film) => { await film.move(corner(), [LEFT + 11 * CELL, TOP + 12 * CELL], 1.1); await film.press('100 tests', 0.6); },
    },
  };
});
