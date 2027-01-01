// The first instruction: a processor always begins at one fixed address. A finger pulls the chip with the start program until its first step lies there.
visual('computers-boot-first', (stage) => {
  const W = 360, CELLS = 12, TALL = 23, TOP = 16, H = TOP + CELLS * TALL + 6, LEFT = 128, WIDE = 150, GRIP = 318, INK = 'stroke:none;fill:var(--text)';
  const STEPS = ['1 set up memory', '2 wake the screen', '3 find a disk', '4 start from it'], START = 7; // START: the address at which this processor begins
  let chip = 1, cycles = 0, dark = 0; // chip: the address of its first cell. cycles: how often the power came back. dark: seconds without power that are left

  // ---- What the processor finds ----

  const random = (seed) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; };
  /** What memory has after the power came back: a number without a meaning in each cell, others each time. */
  const noise = (n) => { const r = random(977 + n * 7919); for (let i = 0; i < 5; i++) r(); return Array.from({ length: CELLS }, () => Math.floor(r() * 256).toString(16).toUpperCase().padStart(2, '0')); };
  /** The step of the chip that lies at an address, from 0, or −1 when memory is there. */
  const step = (address) => (address >= chip && address < chip + STEPS.length ? address - chip : -1);
  const first = () => step(START);

  // ---- The picture ----

  const Y = (address) => TOP + address * TALL;
  const svg = stage.svg(W, H, 'A processor on the left, a column of twelve addresses, and a chip with the start program that covers four of them');
  const g = svg.group(), arrow = svg.arrow('e bold'), top = svg.group();
  const draw = () => {
    g.clear();
    top.clear();
    const cells = noise(cycles), off = dark > 0, at = first(), good = !off && at === 0;
    for (let i = 0; i < CELLS; i++) {
      const s = step(i);
      g.add('text', { x: LEFT - 8, y: Y(i) + 16, class: `end ${i === START ? 'e strong' : ''}` }, i);
      if (s >= 0) continue;
      g.add('rect', { x: LEFT, y: Y(i) + 1, width: WIDE, height: TALL - 2, rx: 5, class: 'f area', style: 'fill-opacity:.1;stroke-opacity:.35' });
      if (!off) g.add('text', { x: LEFT + 12, y: Y(i) + 16, style: 'font-family:var(--mono)' }, cells[i]);
    }
    g.add('rect', { x: LEFT - 3, y: Y(chip) - 2, width: WIDE + 6, height: TALL * STEPS.length + 4, rx: 9, class: 'd area bold' });
    STEPS.forEach((words, s) => g.add('text', { x: LEFT + 12, y: Y(chip + s) + 16, style: INK }, words));
    g.add('path', { d: `M${LEFT + WIDE + 3} ${Y(chip + 2)}H${GRIP - 8}`, class: 'd bold' });
    // The processor stands beside the address where it begins: that is built in.
    const c = off ? 'f' : good ? 'd' : 'c', y = Y(START) + TALL / 2;
    g.add('rect', { x: 4, y: y - 27, width: 82, height: 54, rx: 10, class: `${c} area bold` });
    g.add('text', { x: 45, y: y - 5, class: 'middle', style: INK }, 'Processor');
    g.add('text', { x: 45, y: y + 15, class: `${c} middle`, style: 'font-weight:600' }, off ? 'no power' : good ? 'starts' : 'stops');
    arrow.to(88, y, LEFT - 26, y, 9);
    if (!off) g.add('rect', { x: LEFT - 1, y: Y(START), width: WIDE + 2, height: TALL, rx: 6, class: `${c} bold` });
    top.add('text', { x: GRIP, y: Y(chip + 2) + 34, class: 'd middle' }, 'chip');
    top.add('circle', { cx: GRIP, cy: Y(chip + 2), r: 14, class: 'd halo' });
    top.add('circle', { cx: GRIP, cy: Y(chip + 2), r: 8, class: 'd grip' });
  };
  stage.drawn(draw);
  const motion = stage.motion((seconds) => {
    dark -= seconds;
    if (dark <= 0) { dark = 0; cycles++; motion.rest(); stage.update(); }
  }, { go: false, held: false });
  const set = (v) => { chip = limit(Math.round(v), 0, CELLS - STEPS.length); };
  stage.handle({
    at: () => [GRIP, Y(chip + 2)], way: 'upright', to: (x, y) => set((y - TOP) / TALL - 2),
    axes: [{ label: 'First address of the chip', min: 0, max: CELLS - STEPS.length, step: 1, get: () => chip, set }],
  });
  stage.numbers(() => {
    if (dark > 0) return 'No power: memory forgets, the chip doesn\'t';
    const s = first();
    return `At address ${START}: ${s < 0 ? `**${noise(cycles)[START]}**, a leftover number. No program` : s === 0 ? '**step 1**. The start goes on from here' : `**step ${s + 1}**, but the steps before it are missing`}`;
  });
  let fixed = null; // how often the power had come back when the chip was last moved
  stage.buttons([['Turn off and on', () => { if (stage.calm) cycles++; else if (!dark) { dark = 0.9; motion.go(); } }]]);
  const right = () => !stage.held && first() === 0;
  return {
    checks: {
      found: () => { if (!right()) fixed = null; else fixed ??= cycles; return right() && !dark; },
      power: () => right() && !dark && fixed !== null && cycles > fixed,
      off: () => !stage.held && !dark && first() === 1,
    },
    solve: {
      found: () => { set(START); stage.update(); },
      power: () => { set(START); fixed = cycles; cycles++; stage.update(); },
      off: () => { set(START - 1); stage.update(); },
    },
    film: { power: async (film) => { await film.press('Turn off and on', 1.6); } },
  };
});
