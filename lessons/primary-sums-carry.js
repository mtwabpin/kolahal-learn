// Carrying: cubes are pressed over until ten of them are a full rod, and the rod is pulled next door to the tens. The written sum beside it follows.
visual('primary-sums-carry', (stage) => {
  const mix = (a, b, p) => a + (b - a) * p;
  const SUMS = [[47, 38], [65, 29]], U = 16, BASE = 204, TRAY = 186, REST = 226, GAP = 14.5, FIRST = 14;
  let which = 0, pressed = 0, door = 0; // cubes pressed over, and how far the rod is on its way, 0 to 1
  const tens = (n) => Math.floor(n / 10), ones = (n) => n % 10;
  const sum = () => SUMS[which], need = () => 10 - ones(sum()[0]), full = () => pressed >= need(), carried = () => full() && door >= 0.5;
  const rods = () => tens(sum()[0]) + tens(sum()[1]);
  /** The top of the cubes that wait, and the middle of the rod. */
  const top = () => [REST, BASE - (ones(sum()[1]) - pressed) * U], home = () => FIRST + rods() * GAP + 9, rod = () => [TRAY + (home() - TRAY) * door, BASE - 2 * U];

  const svg = stage.svg(360, 240, 'Rods of ten on the left, single cubes in the middle, and the written sum on the right');
  svg.add('rect', { x: 2, y: 2, width: 152, height: 234, rx: 14, class: 'a area plain', style: 'fill-opacity:.1' });
  svg.add('rect', { x: 160, y: 2, width: 92, height: 234, rx: 14, class: 'b area plain', style: 'fill-opacity:.1' });
  svg.add('text', { x: 78, y: 20, class: 'a middle' }, 'tens');
  svg.add('text', { x: 206, y: 20, class: 'b middle' }, 'ones');
  svg.add('rect', { x: TRAY - U / 2 - 3, y: BASE - 10 * U - 3, width: U + 6, height: 10 * U + 6, rx: 6, class: 'b dashed' });
  const things = svg.group(), paper = svg.group(), count = [TRAY, REST].map((x) => svg.add('text', { x, y: BASE + 22, class: 'b strong middle' })), tensCount = svg.add('text', { x: 78, y: BASE + 22, class: 'a strong middle' });
  const grips = ['b', 'a'].map((c) => { const g = svg.group(); g.add('circle', { r: 15, class: `${c} halo` }); g.add('circle', { r: 9, class: `${c} grip` }); return g; });

  function drawRod(x, color, wide) {
    things.add('rect', { x: x - wide / 2, y: BASE - 10 * U, width: wide, height: 10 * U, rx: 4, class: `${color} area bold` });
    let lines = '';
    for (let k = 1; k < 10; k++) lines += `M${round(x - wide / 2, 1)} ${BASE - k * U}h${round(wide, 1)}`;
    things.add('path', { d: lines, class: color, style: 'stroke-opacity:.5;stroke-width:1' });
  }
  const write = (x, y, text, color, size = 28) => paper.add('text', { x, y, class: `${color} middle`, style: `font-size:${size}px;font-weight:600;stroke:none` }, text);
  function settle() { pressed = Math.round(pressed); door = full() ? Math.round(door) : 0; }
  stage.drawn(() => {
    if (!stage.held) settle();
    const [a, b] = sum(), moved = Math.round(pressed), rest = ones(b) - moved;
    things.clear();
    for (let i = 0; i < rods(); i++) drawRod(FIRST + i * GAP + (i < tens(a) ? 0 : 5), 'a', 11);
    for (let i = 0; i < rest; i++) things.add('rect', { x: REST - U / 2 + 1, y: BASE - (i + 1) * U + 1, width: U - 2, height: U - 2, rx: 3, class: 'b area bold' });
    if (full()) drawRod(rod()[0], carried() ? 'c' : 'b', mix(U, 11, door));
    else for (let i = 0; i < ones(a) + moved; i++) things.add('rect', { x: TRAY - U / 2 + 1, y: BASE - (i + 1) * U + 1, width: U - 2, height: U - 2, rx: 3, class: 'b area bold' });
    svg.set(count[0], {}, carried() ? '' : String(ones(a) + moved));
    svg.set(count[1], {}, String(rest));
    svg.set(tensCount, {}, String(rods() + (carried() ? 1 : 0)));
    [top(), rod()].forEach(([x, y], i) => svg.set(grips[i].root, { transform: `translate(${round(x, 1)} ${round(y, 1)})` }));
    svg.show(grips[0], !carried());
    svg.show(grips[1], full());
    // The sum as it is written on paper.
    paper.clear();
    const T = 306, O = 336;
    [a, b].forEach((n, i) => { write(T, 88 + i * 38, tens(n), 'a'); write(O, 88 + i * 38, ones(n), 'b'); });
    write(276, 126, '+', 'f');
    paper.add('line', { x1: 264, x2: 352, y1: 140, y2: 140, class: 'f bold' });
    if (carried()) { write(T, 56, '1', 'c', 19); write(T, 174, rods() + 1, 'a'); write(O, 174, rest, 'b'); }
    else if (full()) write(O - 4, 174, 10 + rest, 'b'); // two digits don't fit in one place
  });
  const first = stage.handle({
    at: top, way: 'upright', to: (_, y) => { pressed = limit(ones(sum()[1]) - (BASE - y) / U, 0, need()); },
    axes: [{ label: 'Cubes pressed over', min: 0, max: 5, step: 1, get: () => Math.round(pressed), set: (v) => { pressed = limit(Math.round(v), 0, need()); } }],
  });
  const second = stage.handle({
    at: rod, way: 'sideways', to: (x) => { door = limit((TRAY - x) / (TRAY - home()), 0, 1); },
    axes: [{ label: 'The full ten', min: 0, max: 1, step: 1, get: () => Math.round(door), set: (v) => { door = Math.round(v); }, say: (v) => (v ? 'with the tens' : 'with the ones') }],
  });
  const hands = () => { first.show(!carried()); second.show(full()); };
  stage.again.push(hands);
  hands();
  const choose = (i) => { which = i; pressed = 0; door = 0; };
  stage.choice({ label: 'The sum', options: SUMS.map(([a, b]) => `${a} + ${b}`), get: () => which, set: (i) => { if (i !== which) choose(i); } });
  const still = (i) => !stage.held && which === i;
  const press = async (f) => { const [x, y] = top(); await f.move([x, y], [x, y + (need() - pressed) * U], 1.2); await f.wait(0.5); }, pull = async (f) => { await f.move(rod(), [home(), rod()[1]], 1.3); await f.wait(0.5); };
  return {
    checks: { full: () => still(0) && full() && !carried(), door: () => still(0) && carried(), again: () => still(1) && carried() },
    solve: {
      full: () => { choose(0); pressed = need(); stage.update(); },
      door: () => { which = 0; pressed = need(); door = 1; stage.update(); },
      again: () => { choose(1); pressed = need(); door = 1; stage.update(); },
    },
    film: { full: press, door: pull, again: async (f) => { await f.press('65 + 29', 0.2); await press(f); await pull(f); } },
  };
});
