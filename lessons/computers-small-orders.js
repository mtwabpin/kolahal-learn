// All numbers that eight bits can have, as a map: a row for each order and a column for each cell. A finger pulls a point over it, and the same eight bits are read in both ways.
visual('computers-small-orders', (stage) => {
  const WORDS = ['STOP', 'LOAD', 'ADD', 'SUB', 'STORE', 'JUMP', 'JUMPZ', 'CALL', 'RETURN'], ALONE = [0, 8]; // ALONE: orders that use no cell
  let value = 67;
  const word = () => value >> 4, cell = () => value & 15, order = () => WORDS[word()] + (ALONE.includes(word()) ? '' : ` ${cell()}`);

  const W = 360, H = 318, LEFT = 66, WIDE = 18, TOP = 82, TALL = 21, X = (c) => LEFT + c * WIDE + WIDE / 2, Y = (r) => TOP + r * TALL + TALL / 2, FOOT = TOP + 9 * TALL;
  const INK = 'stroke:none;fill:var(--text)', svg = stage.svg(W, H, 'Eight bits, and a map of all numbers with a row for each order and a column for each cell');
  const map = svg.group(), shapes = svg.group();
  const BOX = (k) => 6 + k * 27 + (k > 3 ? 12 : 0);
  stage.drawn(() => {
    map.clear();
    shapes.clear();
    const r = word(), c = cell();
    for (let k = 0; k < 8; k++) {
      const on = (value >> (7 - k)) & 1, color = k < 4 ? 'a' : 'b';
      shapes.add('rect', { x: BOX(k), y: 4, width: 25, height: 34, rx: 6, class: `${color} ${on ? 'solid' : 'bold'}`, style: on ? '' : 'fill:var(--card)' });
      shapes.add('text', { x: BOX(k) + 12.5, y: 27, class: `middle strong ${on ? 'on' : color}`, style: 'font-size:18px' }, on);
    }
    shapes.add('text', { x: BOX(0) + 53, y: 58, class: 'middle strong a', style: 'font-size:16px' }, WORDS[r]);
    shapes.add('text', { x: BOX(4) + 53, y: 58, class: 'middle strong b', style: 'font-size:16px' }, `cell ${c}`);
    shapes.add('text', { x: 300, y: 32, class: 'middle strong d', style: 'font-size:30px' }, value);
    shapes.add('text', { x: 300, y: 58, class: 'middle d' }, 'as a number');
    // The map: the row and the column of now are filled.
    map.add('rect', { x: LEFT, y: Y(r) - TALL / 2, width: 16 * WIDE, height: TALL, class: 'a area plain' });
    map.add('rect', { x: X(c) - WIDE / 2, y: TOP, width: WIDE, height: 9 * TALL, class: 'b area plain' });
    let d = '';
    for (let k = 0; k <= 16; k++) d += `M${LEFT + k * WIDE} ${TOP}V${FOOT}`;
    for (let k = 0; k <= 9; k++) d += `M${LEFT} ${TOP + k * TALL}H${LEFT + 16 * WIDE}`;
    map.add('path', { d, class: 'grid' });
    WORDS.forEach((w, k) => map.add('text', { x: LEFT - 5, y: Y(k) + 5, class: `end ${k === r ? 'strong a' : ''}`, style: k === r ? '' : INK }, w));
    map.add('rect', { x: LEFT, y: FOOT, width: 16 * WIDE, height: 18, class: 'f area plain', style: 'fill-opacity:.12' });
    map.add('text', { x: LEFT + 8 * WIDE, y: FOOT + 14, class: 'middle' }, '144 to 255: no order');
    for (const k of [0, 5, 10, 15]) if (Math.abs(k - c) > 1) map.add('text', { x: X(k), y: FOOT + 34, class: 'middle' }, k);
    map.add('text', { x: X(c), y: FOOT + 34, class: 'middle strong b' }, c);
    map.add('text', { x: LEFT - 5, y: FOOT + 34, class: 'end' }, 'cell');
    shapes.add('circle', { cx: X(c), cy: Y(r), r: 14, class: 'e halo' });
    shapes.add('circle', { cx: X(c), cy: Y(r), r: 8, class: 'e grip' });
  });
  const put = (r, c) => { value = limit(Math.round(r), 0, 8) * 16 + limit(Math.round(c), 0, 15); };
  stage.handle({
    at: () => [X(cell()), Y(word())], to: (x, y) => put((y - TOP) / TALL - 0.5, (x - LEFT) / WIDE - 0.5),
    axes: [
      { label: 'Cell, the right half', min: 0, max: 15, step: 1, get: cell, set: (c) => put(word(), c) },
      { label: 'Order, the left half', min: 0, max: 8, step: 1, get: word, set: (r) => put(r, cell()), say: (r) => WORDS[r] },
    ],
  });
  stage.numbers(() => `fetched as an order: **${order()}** | loaded as a number: [d:${value}]`);
  const at = (n) => () => !stage.held && value === n, go = (n) => () => { value = n; stage.update(); };
  return { checks: { add: at(38), number: at(63), bits: at(85) }, solve: { add: go(38), number: go(63), bits: go(85) } };
});
