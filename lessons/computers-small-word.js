// A memory of eight words with four bits each. A finger taps the three address bits: each leaves half of the rows that were still in, and the one that is left takes the bits at Write.
visual('computers-small-word', (stage) => {
  const START = [3, 12, 7, 0, 10, 5, 14, 1], ROWS = 8;
  let words = [...START], address = 2, data = 9, wrote = false;
  const bit = (n, k) => (n >> k) & 1, bits = (n, wide) => n.toString(2).padStart(wide, '0');
  /** How many of the address bits a row agrees with, from the left, before the first that differs. */
  const agrees = (row) => { let n = 0; while (n < 3 && bit(row, 2 - n) === bit(address, 2 - n)) n++; return n; };

  const W = 360, H = 318, TOP = 74, TALL = 30, COL = 58, Y = (i) => TOP + i * TALL + TALL / 2, X = (k) => 8 + k * COL + COL / 2, CELL = 38, CX = (k) => 210 + k * CELL + CELL / 2 - 6;
  const INK = 'stroke:none;fill:var(--text)', svg = stage.svg(W, H, 'Three address bits choose one of eight rows, and each row keeps four bits');
  stage.view.root.setAttribute('role', 'group');
  svg.add('text', { x: X(1), y: 14, class: 'middle b strong' }, 'address');
  svg.add('text', { x: (CX(0) + CX(3)) / 2, y: 14, class: 'middle a strong' }, 'bits to write');
  const shapes = svg.group(), flip = (k) => { address ^= 1 << (2 - k); wrote = false; };
  const keys = [0, 1, 2].map((k) => {
    const e = svg.add('rect', { x: X(k) - COL / 2 + 1, y: 20, width: COL - 2, height: H - 24, rx: 12, class: 'plain', role: 'button', tabindex: 0, style: 'fill:none;pointer-events:all;cursor:pointer' });
    e.addEventListener('keydown', (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); flip(k); stage.update(); } });
    return e;
  });
  stage.tap((x) => { const k = Math.floor((x - 8) / COL); if (k >= 0 && k < 3) { flip(k); stage.update(); } });
  stage.drawn(() => {
    shapes.clear();
    for (let k = 0; k < 3; k++) {
      const on = bit(address, 2 - k);
      svg.set(keys[k], { 'aria-label': `Address bit worth ${4 >> k}: ${on}. Switch it` });
      shapes.add('rect', { x: X(k) - 22, y: 22, width: 44, height: 40, rx: 10, class: on ? 'b solid' : 'b bold', style: on ? '' : 'fill:var(--card)' });
      shapes.add('text', { x: X(k), y: 50, class: `middle strong ${on ? 'on' : 'b'}`, style: 'font-size:22px' }, on);
    }
    // The bits to write stand at every row, on four wires from top to bottom.
    for (let k = 0; k < 4; k++) {
      shapes.add('path', { d: `M${CX(k)} 62V${TOP + ROWS * TALL}`, class: 'a', style: 'stroke-opacity:.35' });
      shapes.add('rect', { x: CX(k) - 15, y: 22, width: 30, height: 40, rx: 8, class: 'a area' });
      shapes.add('text', { x: CX(k), y: 50, class: 'middle strong a', style: 'font-size:22px' }, bit(data, 3 - k));
    }
    words.forEach((word, i) => {
      const n = agrees(i), y = Y(i), full = n === 3, end = full ? CX(0) - 17 : X(n) - 13;
      shapes.add('path', { d: `M2 ${y}H${CX(0) - 17}`, class: 'grid' });
      if (end > 2) shapes.add('path', { d: `M2 ${y}H${end}`, class: `b ${full ? 'heavy' : 'bold'}` });
      for (let k = 0; k < 3; k++) {
        const in_ = k < n;
        shapes.add('circle', { cx: X(k), cy: y, r: 11.5, class: in_ ? 'b solid plain' : 'grid', style: in_ ? '' : 'fill:var(--card)' });
        shapes.add('text', { x: X(k), y: y + 5, class: `middle ${in_ ? 'on strong' : ''}`, style: 'stroke:none' }, bit(i, 2 - k));
      }
      for (let k = 0; k < 4; k++) {
        shapes.add('rect', { x: CX(k) - 16, y: y - 13, width: 32, height: 26, rx: 6, class: full ? `${wrote ? 'd' : 'b'} bold` : 'grid', style: 'fill:var(--card)' });
        if (full && wrote) shapes.add('rect', { x: CX(k) - 16, y: y - 13, width: 32, height: 26, rx: 6, class: 'd area plain' });
        shapes.add('text', { x: CX(k), y: y + 5, class: `middle ${full ? 'strong' : ''}`, style: INK }, bit(word, 3 - k));
      }
    });
  });
  stage.numbers(() => `address [b:${bits(address, 3)}] = ${address} | word ${address} has ${bits(words[address], 4)} = **${words[address]}**`);
  stage.stepper({ label: 'Number to write', color: 'a', min: 0, max: 15, get: () => data, set: (v) => { data = v; wrote = false; } });
  const write = () => { words[address] = data; wrote = true; };
  stage.buttons([['Write', write], ['Start again', () => { [words, address, data, wrote] = [[...START], 2, 9, false]; }]]);
  const solve = (...list) => () => { for (const [a, v] of list) { address = a; if (v !== undefined) { data = v; write(); } } stage.update(); };
  /** For the film: the bits that differ are tapped. */
  const go = async (film, to) => { for (let k = 0; k < 3; k++) if (bit(address, 2 - k) !== bit(to, 2 - k)) await film.tap(X(k), 42); };
  return {
    checks: { five: () => address === 5, nine: () => words[5] === 9, both: () => words[5] === 9 && words[2] === 6 },
    solve: { five: solve([5]), nine: solve([5, 9]), both: solve([5, 9], [2, 6]) },
    film: {
      five: async (film) => { await go(film, 5); await film.wait(0.5); },
      nine: async (film) => { await go(film, 5); if (data !== 9) await film.set(0, 9); await film.press('Write', 0.8); },
      both: async (film) => { await go(film, 2); await film.set(0, 6); await film.press('Write', 0.8); },
    },
  };
});
