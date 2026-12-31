// Binary search: a finger puts the arrow at a card of a sorted row and opens it, and what can't be right any more goes away.
visual('programming-sorted-search', (stage) => {
  const W = 360, H = 306, LEFT = 122, RIGHT = 354, STRIP = 30, ROWS = 126, ROW = 18, SHOWN = 10;
  const NAMES = 'Ada Ali Amy Ben Bo Cem Dan Eli Eva Finn Gus Hal Ida Ivo Jan Kai Kim Leo Liv Max Mia Ned Nora Oda Pia Rob Sam Tom Uma Vera Zoe'.split(' ');
  // A thousand numbers that grow by uneven steps.
  const NUMBERS = [];
  for (let i = 0, n = 0; i < 1000; i++) { n += 1 + (i * 37 + i * i) % 13; NUMBERS.push(n); }
  const LISTS = [{ all: NAMES, sought: [12, 26, 8], word: 'names' }, { all: NUMBERS, sought: [632, 363, 813], word: 'numbers' }];
  let which = 0, turn = 0, low, high, at, looks; // low to high: where it can still be. looks: { at, low, high } after each look
  const list = () => LISTS[which], size = () => list().all.length, goal = () => list().sought[turn % 3];
  const start = () => { [low, high, looks] = [0, size() - 1, []]; at = high >> 1; };
  const found = () => looks.length > 0 && looks.at(-1).at === goal();
  function look() {
    if (found()) return;
    if (at < goal()) low = at + 1; else if (at > goal()) high = at - 1; else low = high = at;
    looks.push({ at, low, high });
    if (!found()) at = (low + high) >> 1;
  }
  start();

  const svg = stage.svg(W, H, 'A row of closed cards in order, with an arrow under one, and a line for each look with what is left after it');
  const X = (i) => LEFT + i / size() * (RIGHT - LEFT);
  const shapes = svg.group(), pin = svg.group();
  pin.add('circle', { r: 14, class: 'e halo' });
  pin.add('circle', { r: 8, class: 'e grip' });
  pin.add('path', { d: 'M0 -25L-6 -16H6Z', class: 'e solid' });
  function draw() {
    shapes.clear();
    const n = size(), few = n < 100, wide = X(1) - X(0);
    shapes.add('text', { x: 6, y: 18 }, 'Looking for');
    shapes.add('text', { x: LEFT, y: 18, class: 'e strong' }, list().all[goal()]);
    shapes.add('text', { x: 6, y: STRIP + 25 }, `${n} ${list().word}`);
    if (few) {
      for (let i = 0; i < n; i++) {
        const seen = looks.some((l) => l.at === i), right = found() && i === goal(), left = i >= low && i <= high;
        shapes.add('rect', { x: X(i) + 0.8, y: STRIP, width: wide - 1.6, height: 40, rx: 2, class: right ? 'd solid' : seen ? 'b area' : left ? 'e area' : 'grid' });
      }
    } else {
      shapes.add('rect', { x: LEFT, y: STRIP, width: RIGHT - LEFT, height: 40, rx: 4, class: 'grid' });
      shapes.add('rect', { x: X(low), y: STRIP, width: Math.max(2, X(high + 1) - X(low)), height: 40, rx: 2, class: found() ? 'd solid' : 'e area' });
    }
    // One line for each look: what was there, where to go on, and what is left.
    looks.slice(-SHOWN).forEach((l, k) => {
      const y = ROWS + k * ROW, no = looks.length - Math.min(looks.length, SHOWN) + k + 1, hit = l.at === goal();
      shapes.add('text', { x: 6, y: y + 5, class: hit ? 'd' : '' }, `${no}. ${list().all[l.at]}: ${hit ? 'found' : l.at < goal() ? 'go right' : 'go left'}`);
      shapes.add('line', { x1: LEFT, x2: RIGHT, y1: y, y2: y, class: 'grid' });
      shapes.add('line', { x1: X(l.low) + 1, x2: Math.max(X(l.high + 1) - 1, X(l.low) + 2), y1: y, y2: y, class: `${hit ? 'd' : 'e'} heavy` });
    });
    if (!looks.length) shapes.add('text', { x: (LEFT + RIGHT) / 2, y: ROWS + 14, class: 'middle' }, 'Here you will see what is left');
    svg.show(pin, !found());
    svg.set(pin.root, { transform: `translate(${X(at + 0.5)} ${STRIP + 68})` });
  }
  stage.drawn(draw);
  const grip = stage.handle({
    at: () => [X(at + 0.5), STRIP + 68], way: 'sideways',
    to: (x) => { if (!found()) at = limit(Math.floor((x - LEFT) / (RIGHT - LEFT) * size()), low, high); },
    axes: [{ label: 'The card to open', min: 0, max: 999, step: 1, get: () => at, set: (v) => { if (!found()) at = limit(v, low, high); }, say: (v) => `card ${v + 1}` }],
  });
  stage.numbers(() => {
    const left = high - low + 1, count = `${looks.length} ${looks.length === 1 ? 'look' : 'looks'}`;
    return found() ? `**Found** after ${count}` : `${count} | ${left} ${left === 1 ? 'card' : 'cards'} left`;
  });
  stage.buttons([['Open the card', () => { look(); grip.show(!found()); }], ['New search', () => { turn++; start(); grip.show(true); }]]);
  stage.choice({ label: 'How many cards', options: ['31 names', '1000 numbers'], get: () => which, set: (i) => { which = i; start(); grip.show(true); } });
  const solve = (list, t) => () => { [which, turn] = [list, t]; start(); while (!found()) look(); stage.update(); };
  return {
    checks: {
      first: () => which === 0 && found(),
      five: () => which === 0 && turn > 0 && found() && looks.length <= 5,
      thousand: () => which === 1 && found() && looks.length <= 10,
    },
    solve: { first: solve(0, 0), five: solve(0, 1), thousand: solve(1, 1) },
  };
});
