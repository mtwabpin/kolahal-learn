// The cut in an address: the bits before it name a block of addresses, those after it a device in it. A finger pulls the cut, and the device.
visual('programming-address-cut', (stage) => {
  const W = 360, H = 316, BIT = 26, FIRST = 142, BITS = 34, CELL = 13, LEFT = 10, TOP = 100, PRINTER = 90;
  let cut = 0, you = 77; // cut: how many of the last eight bits belong to the block. The 24 before them always do.
  const size = () => 2 ** (8 - cut), start = (n) => Math.floor(n / size()) * size(), same = () => start(you) === start(PRINTER);
  const bit = (n, i) => Math.floor(n / 2 ** (7 - i)) % 2;
  const place = (n) => [LEFT + (n % 16 + 0.5) * CELL, TOP + (Math.floor(n / 16) + 0.5) * CELL];
  /** The outline of a block that starts at [from]: whole rows, or a part of one. */
  const box = (from) => ({ x: LEFT + from % 16 * CELL, y: TOP + Math.floor(from / 16) * CELL, width: Math.min(size(), 16) * CELL, height: Math.max(size() / 16, 1) * CELL });
  const svg = stage.svg(W, H, 'An address with its last eight bits, a cut through them, and all 256 addresses as a square of cells');
  const back = svg.group(), shapes = svg.group();
  for (let n = 0; n < 256; n++) { const [cx, cy] = place(n); back.add('circle', { cx, cy, r: 1.6, class: 'f solid plain', style: 'fill-opacity:.6' }); }
  const gripX = () => FIRST + cut * BIT;
  function draw() {
    shapes.clear();
    // The address: the three numbers that stay, and the bits of the last one.
    shapes.add('rect', { x: LEFT, y: BITS - 14, width: gripX() - LEFT, height: 28, rx: 6, class: 'a area plain' });
    shapes.add('rect', { x: gripX(), y: BITS - 14, width: FIRST + 8 * BIT - gripX(), height: 28, rx: 6, class: 'b area plain' });
    shapes.add('text', { x: FIRST - 12, y: BITS + 5, class: 'a strong end', style: 'stroke:none' }, '192 . 0 . 2 .');
    for (let i = 0; i < 8; i++) shapes.add('text', { x: FIRST + (i + 0.5) * BIT, y: BITS + 6, class: `middle strong ${i < cut ? 'a' : 'b'}`, style: 'stroke:none;font-family:var(--mono);font-size:18px' }, bit(you, i));
    shapes.add('text', { x: FIRST + 8 * BIT, y: 13, class: 'end' }, `the last number, ${you}, in bits`);
    shapes.add('line', { x1: gripX(), x2: gripX(), y1: BITS - 14, y2: 60, class: 'e bold' });
    shapes.add('circle', { cx: gripX(), cy: 68, r: 14, class: 'e halo' });
    shapes.add('circle', { cx: gripX(), cy: 68, r: 8, class: 'e grip' });
    // All blocks of this size, and yours.
    for (let from = 0; from < 256; from += size()) shapes.add('rect', { ...box(from), class: 'f', style: 'stroke-opacity:.45;stroke-width:1' });
    shapes.add('rect', { ...box(start(you)), rx: 3, class: 'a area bold' });
    const [px, py] = place(PRINTER), [x, y] = place(you);
    shapes.add('rect', { x: px - 6, y: py - 6, width: 12, height: 12, rx: 3, class: 'd dot' });
    shapes.add('circle', { cx: x, cy: y, r: 14, class: 'e halo' });
    shapes.add('circle', { cx: x, cy: y, r: 7, class: 'e grip' });
    const RIGHT = 234;
    [['Your block', 'strong a'], [`${size()} addresses`, 'strong'], [`from .${start(you)}`, ''], [`to .${start(you) + size() - 1}`, '']].forEach(([t, c], k) => shapes.add('text', { x: RIGHT, y: 116 + k * 21, class: c }, t));
    shapes.add('circle', { cx: RIGHT + 6, cy: 229, r: 7, class: 'e grip' });
    shapes.add('text', { x: RIGHT + 20, y: 234 }, `you, .${you}`);
    shapes.add('rect', { x: RIGHT, y: 247, width: 12, height: 12, rx: 3, class: 'd dot' });
    shapes.add('text', { x: RIGHT + 20, y: 258 }, `printer, .${PRINTER}`);
    shapes.add('text', { x: RIGHT, y: 286, class: same() ? 'd' : 'c' }, same() ? 'in your block' : 'outside your block');
  }
  stage.drawn(draw);
  stage.numbers(() => `Block: **192.0.2.${start(you)}/${24 + cut}** | ${256 / size()} ${cut ? 'blocks' : 'block'} of ${size()}`);
  stage.handle({ at: () => [gripX(), 68], way: 'sideways', to: (x) => { cut = limit(Math.round((x - FIRST) / BIT), 0, 6); },
    axes: [{ label: 'Bits of the last number that belong to the block', min: 0, max: 6, step: 1, get: () => cut, set: (v) => { cut = v; } }] });
  const move = (column, row) => { const n = row * 16 + column; if (n !== PRINTER) you = n; };
  stage.handle({ at: () => place(you), to: (x, y) => move(limit(Math.floor((x - LEFT) / CELL), 0, 15), limit(Math.floor((y - TOP) / CELL), 0, 15)),
    axes: [{ label: 'Your place in the row', min: 0, max: 15, step: 1, get: () => you % 16, set: (v) => move(v, Math.floor(you / 16)) },
      { label: 'Your row', min: 0, max: 15, step: 1, get: () => Math.floor(you / 16), set: (v) => move(you % 16, v) }] });
  const set = (c, n) => () => { [cut, you] = [c, n ?? you]; stage.update(); };
  return {
    checks: { quarter: () => cut === 2, both: () => cut === 3 && you === 77, closer: () => cut === 4 && same() },
    solve: { quarter: set(2), both: set(3, 77), closer: set(4, 84) },
  };
});
