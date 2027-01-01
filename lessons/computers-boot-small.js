// The small start system: the kernel gets a bag with the parts it needs to reach its disk. A finger packs them, and the kernel goes as far as they let it.
visual('computers-boot-small', (stage) => {
  const W = 360, H = 306, BAG = 166, SHELF = 262, INK = 'stroke:none;fill:var(--text)', X = (i) => 44 + i * 68;
  const PARTS = [['Fast', 'disk'], ['Cable', 'disk'], ['Unlock', ''], ['Join', 'disks'], ['Read', 'files']];
  // What lies between the kernel and its system, from the outside in. The last door is the same for both.
  const MACHINES = [{ name: 'Laptop', doors: [0, 2, 4], words: ['fast disk', 'locked', 'files'] }, { name: 'Server', doors: [1, 3, 4], words: ['cable disks', 'two in one', 'files'] }];
  let machine = 0, held = -1, heldY = 0;
  const packed = PARTS.map(() => false);

  /** How many doors the kernel gets through with what is in the bag. */
  const reach = (m = machine) => { const n = MACHINES[m].doors.findIndex((d) => !packed[d]); return n < 0 ? 3 : n; };
  const count = () => packed.filter(Boolean).length;

  const DOOR = [108, 180, 252], Y = 50;
  const svg = stage.svg(W, H, 'A kernel, three doors on the way to its system, a bag, and five parts that can be packed into it');
  const g = svg.group(), way = svg.arrow('d heavy'), chips = svg.group();
  stage.drawn(() => {
    g.clear();
    chips.clear();
    const n = reach(), m = MACHINES[machine];
    g.add('path', { d: `M62 ${Y}H302`, class: 'f dashed' });
    g.add('rect', { x: 6, y: Y - 22, width: 58, height: 44, rx: 10, class: 'e area bold' });
    g.add('text', { x: 35, y: Y + 5, class: 'middle', style: INK }, 'Kernel');
    g.add('rect', { x: 298, y: Y - 22, width: 58, height: 44, rx: 10, class: `${n === 3 ? 'd' : 'f'} area bold`, style: n === 3 ? null : 'fill-opacity:.1;stroke-opacity:.5' });
    g.add('text', { x: 327, y: Y + 5, class: 'middle', style: INK }, 'System');
    DOOR.forEach((x, i) => {
      const open = i < n, c = open ? 'd' : i === n ? 'c' : 'f';
      // An open door is seen from its edge, a shut one stands across the way.
      if (open) g.add('path', { d: `M${x - 9} ${Y - 30}V${Y - 12}M${x - 9} ${Y + 12}V${Y + 30}M${x - 9} ${Y - 30}l20 -7v18M${x - 9} ${Y + 30}l20 -7v-11`, class: `${c} bold` });
      else g.add('rect', { x: x - 9, y: Y - 30, width: 18, height: 60, rx: 3, class: `${c} area bold` });
      g.add('text', { x, y: Y + 50, class: `${c} middle` }, m.words[i]);
    });
    way.to(68, Y, n === 3 ? 295 : DOOR[n] - 13, Y, 12);
    g.add('path', { d: `M8 ${BAG - 34}V${BAG + 22}a14 14 0 0 0 14 14H338a14 14 0 0 0 14 -14V${BAG - 34}`, class: 'b area bold', style: 'fill-opacity:.12' });
    g.add('path', { d: `M8 ${BAG - 34}H352`, class: 'b dashed' });
    if (!count()) g.add('text', { x: 180, y: BAG + 5, class: 'b middle' }, 'the small system: still empty');
    PARTS.forEach(([a, b], i) => {
      const x = X(i), y = held === i ? heldY : packed[i] ? BAG : SHELF, c = packed[i] ? 'b' : 'f';
      if (packed[i] || held === i) chips.add('rect', { x: x - 30, y: SHELF - 25, width: 60, height: 50, rx: 10, class: 'f dashed', style: 'stroke-opacity:.5' });
      chips.add('rect', { x: x - 30, y: y - 25, width: 60, height: 50, rx: 10, style: 'fill:var(--card);stroke:none' });
      chips.add('rect', { x: x - 30, y: y - 25, width: 60, height: 50, rx: 10, class: `${c} area bold` });
      chips.add('text', { x, y: y + (b ? -3 : 5), class: 'middle', style: INK }, a);
      if (b) chips.add('text', { x, y: y + 14, class: 'middle', style: INK }, b);
    });
  });
  const settle = stage.draw;
  stage.draw = () => { if (!stage.held) held = -1; settle(); };
  PARTS.forEach((words, i) => stage.handle({
    at: () => [X(i), held === i ? heldY : packed[i] ? BAG : SHELF], way: 'upright',
    to: (x, y) => { held = i; heldY = limit(y, BAG - 6, SHELF + 6); packed[i] = y < (BAG + SHELF) / 2; },
    axes: [{ label: `${words.join(' ').trim()}: in the bag`, min: 0, max: 1, step: 1, get: () => Number(packed[i]), set: (v) => { packed[i] = v >= 0.5; }, say: (v) => (v ? 'packed' : 'not packed') }],
  }));
  stage.numbers(() => `In the small system: **${count()}** ${count() === 1 ? 'part' : 'parts'} | ${reach() === 3 ? 'the system starts' : `stops at: ${MACHINES[machine].words[reach()]}`}`);
  stage.choice({ label: 'Computer', options: MACHINES.map((m) => m.name), get: () => machine, set: (v) => { machine = v; } });
  const pack = (m, list) => () => { machine = m; PARTS.forEach((_, i) => { packed[i] = list.includes(i); }); stage.update(); };
  return {
    checks: {
      laptop: () => !stage.held && machine === 0 && reach() === 3,
      server: () => !stage.held && machine === 1 && reach() === 3 && count() === 3,
      both: () => !stage.held && reach(0) === 3 && reach(1) === 3,
    },
    solve: { laptop: pack(0, [0, 2, 4]), server: pack(1, [1, 3, 4]), both: pack(1, [0, 1, 2, 3, 4]) },
  };
});
