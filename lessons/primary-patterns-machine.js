// A machine that changes numbers: one with a secret rule, and one with a rule that is set by hand. The same number falls into both.
// For one number two rules can agree, so it takes a second and a third to be sure. Above them stands what both made of each number tried so far.
visual('primary-patterns-machine', (stage) => {
  const SECRETS = [['×', 3], ['+', 5], ['×', 2], ['+', 7]], X = (n) => 60 + n * 33, MOST = 8, FIRST = 1, INK = 'stroke:none;fill:var(--text)';
  let secret = 0, input = FIRST, sign = '+', by = 1, seen = new Set();
  const work = ([s, n], x) => (s === '×' ? x * n : x + n), hidden = (x) => work(SECRETS[secret], x), mine = (x) => work([sign, by], x);
  const tried = (fit) => [...seen].filter((x) => (mine(x) === hidden(x)) === fit).sort((a, b) => a - b);

  const svg = stage.svg(360, 308, 'A number falls into two machines, one with a secret rule and one with your rule');
  const shapes = svg.group();
  /** A machine with a funnel, its name and its rule. [x] is its middle. */
  function machine(x, name, rule, color) {
    shapes.add('path', { d: `M${x - 34} 129h68l-16 18h-36Z`, class: `${color} area bold` });
    shapes.add('rect', { x: x - 72, y: 147, width: 144, height: 66, rx: 14, class: `${color} area bold` });
    shapes.add('path', { d: `M${x - 14} 213v12h28v-12`, class: `${color} area bold` });
    shapes.add('text', { x, y: 167, class: 'middle', style: INK }, name);
    shapes.add('text', { x, y: 199, class: 'middle', style: `${INK};font-size:26px;font-weight:700` }, rule);
  }
  function draw() {
    // A number counts as tried once it is let go, the one at the start only when another was tried.
    if (!stage.held && (seen.size || input !== FIRST)) seen.add(input);
    shapes.clear();
    shapes.add('text', { x: 8, y: 29 }, 'in');
    shapes.add('text', { x: 4, y: 62, class: 'b' }, 'secret');
    shapes.add('text', { x: 4, y: 88, class: 'e' }, 'yours');
    for (let n = 0; n <= MOST; n++) {
      if (n !== input) shapes.add('text', { x: X(n), y: 29, class: 'middle', style: 'font-size:15px' }, n);
      if (seen.has(n)) {
        shapes.add('text', { x: X(n), y: 62, class: 'b strong middle' }, hidden(n));
        shapes.add('text', { x: X(n), y: 88, class: `${mine(n) === hidden(n) ? 'd' : 'c'} strong middle` }, mine(n));
      } else for (const cy of [57, 83]) shapes.add('circle', { cx: X(n), cy, r: 2, class: 'f solid plain' });
    }
    const same = mine(input) === hidden(input);
    for (const x of [94, 266]) shapes.add('path', { d: `M${X(input)} 95C${X(input)} 121 ${x} 101 ${x} 127`, class: 'a dashed' });
    shapes.add('circle', { cx: X(input), cy: 24, r: 20, class: 'a halo' });
    shapes.add('circle', { cx: X(input), cy: 24, r: 15, class: 'a solid plain' });
    shapes.add('text', { x: X(input), y: 30, class: 'on middle', style: 'font-size:17px' }, input);
    machine(94, 'secret rule', '?', 'b');
    machine(266, 'your rule', `${sign} ${by}`, 'e');
    for (const [x, n, color] of [[94, hidden(input), 'b'], [266, mine(input), same ? 'd' : 'c']]) {
      shapes.add('circle', { cx: x, cy: 263, r: 24, class: `${color} area bold` });
      shapes.add('text', { x, y: 270, class: 'middle', style: `${INK};font-size:20px;font-weight:700` }, n);
    }
    shapes.add('text', { x: 180, y: 272, class: `${same ? 'd' : 'c'} middle`, style: 'font-size:26px;font-weight:700' }, same ? '=' : '≠');
  }
  stage.drawn(draw);
  const feed = (n) => { input = limit(Math.round(n), 0, MOST); };
  stage.handle({ at: () => [X(input), 24], to: (x) => feed((x - X(0)) / 33), way: 'sideways', axes: [{ label: 'The number that goes in', min: 0, max: MOST, step: 1, get: () => input, set: feed }] });
  stage.numbers(() => {
    const yes = tried(true), no = seen.size ? tried(false) : [input];
    if (!yes.length) return `Your rule doesn't fit for ${no.join(', ')}.`;
    return `Your rule fits for ${yes.join(', ')}.${no.length ? ` | Not for ${no.join(', ')}.` : ''}`;
  });
  const rule = (s, n) => { [sign, by] = [s, n]; };
  stage.choice({ label: 'Plus or times', options: ['plus', 'times'], get: () => Number(sign === '×'), set: (i) => rule(i ? '×' : '+', by) });
  stage.stepper({ label: 'Your number', color: 'e', min: 1, max: 9, get: () => by, set: (v) => rule(sign, v) });
  stage.buttons([['Another secret', () => { secret = (secret + 1) % SECRETS.length; seen = new Set(); rule('+', 1); }]]);
  return {
    checks: {
      two: () => secret === 0 && input === 2 && !stage.held,
      fit: () => secret === 0 && input === 2 && sign === '+' && by === 4 && !stage.held,
      other: () => secret === 0 && sign === '+' && by === 4 && mine(input) !== hidden(input) && !stage.held,
      sure: () => secret === 0 && sign === '×' && by === 3 && tried(true).length >= 3 && !stage.held,
    },
    solve: {
      two: () => { secret = 0; input = 2; stage.update(); },
      fit: () => { secret = 0; input = 2; rule('+', 4); stage.update(); },
      other: () => { secret = 0; rule('+', 4); input = 3; stage.update(); },
      sure: () => { secret = 0; rule('×', 3); for (const n of [2, 3, 5]) { input = n; stage.update(); } },
    },
    film: {
      sure: async (film) => { await film.set(1, 1); await film.set(2, 3); await film.wait(0.4); await film.set(0, 5); },
    },
  };
});
