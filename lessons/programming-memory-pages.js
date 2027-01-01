// An address of a program isn't a place in the memory: a finger goes along the addresses, and the table of the program says where each page really lies.
visual('programming-memory-pages', (stage) => {
  const W = 360, H = 276, TOP = 28, TALL = 60, PAGE = 1000, FRAME = 24, LEFT = 10, TABLE = 180, MEM = 264, INK = 'stroke:none;fill:var(--text)';
  const PROGRAMS = [{ name: 'Music', c: 'a', table: [2, 5, 7, null] }, { name: 'Browser', c: 'b', table: [4, 0, 3, 8] }], SYSTEM = [1, 6];
  let who = 0, address = 500;

  /** The place of an address in the memory, or null when its page has none. */
  const placeOf = (a) => { const f = PROGRAMS[who].table[Math.floor(a / PAGE)]; return f === null ? null : f * PAGE + a % PAGE; };
  const Y = (a) => TOP + a / PAGE * TALL, M = (p) => TOP + p / PAGE * FRAME;

  const svg = stage.svg(W, H, 'On the left the addresses of a program in four pages, in the middle its table, on the right the memory with ten frames');
  const g = svg.group(), arrow = svg.arrow('e bold'), top = svg.group();
  stage.drawn(() => {
    g.clear();
    top.clear();
    const { name, c, table } = PROGRAMS[who], page = Math.floor(address / PAGE), place = placeOf(address);
    g.add('text', { x: LEFT, y: 16, class: `${c} strong` }, name);
    g.add('text', { x: TABLE, y: 16, class: 'strong middle' }, 'Table');
    g.add('text', { x: MEM + 36, y: 16, class: 'strong middle' }, 'Memory');
    table.forEach((f, k) => {
      const y = TOP + k * TALL, on = k === page;
      g.add('rect', { x: LEFT, y: y + 1.5, width: 92, height: TALL - 3, rx: 6, class: `${c} area${on ? ' bold' : ''}`, style: `fill-opacity:${on ? 0.45 : 0.18}` });
      g.add('text', { x: LEFT + 10, y: y + 19, style: INK }, `page ${k}`);
      g.add('text', { x: LEFT + 10, y: y + 50, style: 'stroke:none' }, k * PAGE);
      g.add('rect', { x: TABLE - 30, y: y + 15, width: 60, height: 30, rx: 6, class: on ? (f === null ? 'c area bold' : 'e area bold') : 'f' });
      g.add('text', { x: TABLE, y: y + 35, class: 'middle', style: INK }, f === null ? `${k} → ?` : `${k} → ${f}`);
    });
    for (let f = 0; f < 10; f++) {
      const owner = PROGRAMS.find((p) => p.table.includes(f)), system = SYSTEM.includes(f), y = TOP + f * FRAME, on = place !== null && Math.floor(place / PAGE) === f;
      g.add('rect', { x: MEM, y: y + 1, width: 72, height: FRAME - 2, rx: 4, class: owner ? `${owner.c} area${on ? ' bold' : ''}` : system ? 'f area plain' : 'f dashed', style: owner && !on ? 'fill-opacity:.25' : null });
      g.add('text', { x: MEM + 36, y: y + 17, class: 'middle', style: INK }, owner ? owner.name : system ? 'system' : 'free');
      g.add('text', { x: 356, y: y + 17, class: 'end', style: on ? `${INK};font-weight:700` : null }, f);
    }
    // From the address through the table to the place.
    const y = Y(address), row = TOP + page * TALL + 30;
    g.add('path', { d: `M102 ${y}L${TABLE - 32} ${row}`, class: 'e bold' });
    if (place === null) { arrow.show(false); top.add('text', { x: TABLE, y: row + 32, class: 'c middle strong' }, 'no place'); }
    else arrow.to(TABLE + 32, row, MEM - 2, M(place), 10);
    top.add('path', { d: `M76 ${y}H102`, class: 'e bold' });
    top.add('circle', { cx: 102, cy: y, r: 14, class: 'e halo' });
    top.add('circle', { cx: 102, cy: y, r: 8, class: 'e grip' });
  });
  const set = (v) => { address = limit(snap(v, 100), 0, 3900); };
  stage.handle({
    at: () => [102, Y(address)], way: 'upright', to: (x, y) => set((y - TOP) / TALL * PAGE),
    axes: [{ label: 'Address in the program', min: 0, max: 3900, step: 100, get: () => address, set }],
  });
  stage.numbers(() => {
    const place = placeOf(address);
    return `Address **${address}** | page ${Math.floor(address / PAGE)}, then ${address % PAGE} | ${place === null ? '**no place**' : `place **${place}**`}`;
  });
  stage.choice({ label: 'Program', options: PROGRAMS.map((p) => p.name), get: () => who, set: (v) => { who = v; } });
  const go = (w, a) => () => { [who, address] = [w, a]; stage.update(); };
  return {
    checks: { place: () => who === 0 && placeOf(address) === 7300, other: () => who === 1 && address === 2300, none: () => placeOf(address) === null },
    solve: { place: go(0, 2300), other: go(1, 2300), none: go(0, 3400) },
  };
});
