// Tests at a border: a finger chooses an age and asks the program for its price. It is wrong at two ages only, each right beside a border.
visual('programming-test-border', (stage) => {
  const W = 360, H = 236, N = 30, CELL = 11.6, LEFT = 6, BAND = 40, SAYS = 92, AXIS = 128, PROBE = 176;
  const MONO = 'font-family:var(--mono);font-variant-ligatures:none;stroke:none;fill:var(--text);font-size:15px';
  let age = 9, tested = new Map(), last = null; // tested: age and what the program gave
  // ---- The program, with its two mistakes, and the rule ----
  const program = (a) => { if (a <= 6) return 0; if (a < 17) return 3; return 6; }, rule = (a) => (a < 6 ? 0 : a < 18 ? 3 : 6);
  const wrong = (a) => program(a) !== rule(a), test = () => { tested.set(age, program(age)); last = age; };
  const X = (a) => LEFT + (a + 0.5) * CELL;
  const svg = stage.svg(W, H, 'The ages from 0 to 29, above them the price by the rule, and below it what the program said for each age tested'), shapes = svg.group();
  stage.drawn(() => {
    shapes.clear();
    shapes.add('text', { x: LEFT, y: 16 }, 'what the rule says');
    for (const [from, to, words] of [[0, 6, 'free'], [6, 18, '3 coins'], [18, 30, '6 coins']]) {
      shapes.add('rect', { x: LEFT + from * CELL + 1, y: BAND - 15, width: (to - from) * CELL - 2, height: 30, rx: 8, class: 'a area' });
      shapes.add('text', { x: LEFT + (from + to) / 2 * CELL, y: BAND + 5, class: 'middle', style: 'stroke:none;fill:var(--text);font-size:14px;font-weight:600' }, words);
    }
    shapes.add('text', { x: LEFT, y: 72 }, 'what the program said');
    for (let a = 0; a < N; a++) {
      const was = tested.has(a), c = wrong(a) ? 'c' : 'd';
      shapes.add('rect', { x: LEFT + a * CELL + 0.8, y: SAYS - 13, width: CELL - 1.6, height: 28, rx: 3, class: was ? `${c} solid plain` : 'f', style: was ? '' : 'stroke-opacity:.35;stroke-width:1' });
      if (was) shapes.add('text', { x: X(a), y: SAYS + 6, class: 'middle on' }, tested.get(a));
      if (was && wrong(a)) shapes.add('path', { d: `M${X(a) - 4} ${AXIS - 15}l8 8m0 -8l-8 8`, class: 'c bold' });
    }
    for (const a of [0, 5, 10, 15, 20, 25]) { shapes.add('path', { d: `M${X(a)} ${AXIS - 2}v4`, class: 'axis' }); if (a !== age) shapes.add('text', { x: X(a), y: AXIS + 16, class: 'middle' }, a); }
    shapes.add('path', { d: `M${LEFT} ${AXIS - 2}H${LEFT + N * CELL}`, class: 'axis' });
    const x = X(age);
    shapes.add('rect', { x: x - CELL / 2, y: SAYS - 14, width: CELL, height: 30, rx: 4, class: 'e bold' });
    shapes.add('path', { d: `M${x} ${PROBE - 8}V${AXIS + 2}`, class: 'e bold', style: 'stroke-opacity:.8' });
    shapes.add('circle', { cx: x, cy: PROBE, r: 14, class: 'e halo' });
    shapes.add('circle', { cx: x, cy: PROBE, r: 8, class: 'e grip' });
    const end = x > W - 80;
    shapes.add('text', { x: x + (end ? -20 : 20), y: PROBE + 5, class: `e strong ${end ? 'end' : ''}` }, `age ${age}`);
    shapes.add('text', { x: W / 2, y: 222, class: 'middle', style: `${MONO}${last !== null && wrong(last) ? ';fill:var(--bad);font-weight:700' : ''}` }, last === null ? 'price(…)' : `price(${last}) gives ${program(last)}${wrong(last) ? `, not ${rule(last)}` : ', right'}`);
  });
  const found = () => [...tested.keys()].filter(wrong).length;
  stage.numbers(() => `ages tested: **${tested.size}** | wrong: [${found() ? 'c' : 'd'}:${found()}]`);
  stage.handle({
    at: () => [X(age), PROBE], way: 'sideways', to: (x) => { age = limit(Math.round((x - LEFT) / CELL - 0.5), 0, N - 1); },
    axes: [{ label: 'The age to test', min: 0, max: N - 1, step: 1, get: () => age, set: (v) => { age = Math.round(v); } }],
  });
  const clear = () => { tested = new Map(); last = null; };
  stage.buttons([['Test this age', test], ['Clear', clear]]);
  const good = (from, to) => [...tested.keys()].some((a) => a >= from && a <= to), EDGE = [5, 6, 17, 18];
  const go = (...list) => () => { clear(); for (const a of list) { age = a; test(); } stage.update(); };
  const tries = (...list) => async (film) => { for (const a of list) { await film.set(0, a); await film.press('Test this age', 0.25); } };
  return {
    checks: { middle: () => good(1, 4) && good(9, 14) && good(21, 28), both: () => found() === 2, four: () => tested.size === 4 && EDGE.every((a) => tested.has(a)) },
    solve: { middle: go(3, 12, 25), both: go(3, 12, 25, 6, 17), four: go(...EDGE) },
    film: { middle: tries(3, 12, 25), both: tries(6, 17), four: async (film) => { await film.press('Clear', 0.2); await tries(...EDGE)(film); } },
  };
});
