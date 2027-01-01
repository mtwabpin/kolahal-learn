// Three groups share a network of 256 addresses. Each gets a block, whose size is a power of two and which begins at a multiple of its size. A finger lays the blocks.
visual('computers-addresses-blocks', (stage) => {
  const GROUPS = [{ name: 'Office', needs: 100, color: 'a' }, { name: 'Guests', needs: 50, color: 'b' }, { name: 'Cameras', needs: 20, color: 'd' }];
  const state = GROUPS.map(() => ({ bits: 27, start: null })); // start: the first address, or null when it lies beside the network
  let chosen = 0, first = null; // first: where the office lay when all three had a place for the first time
  const size = (i) => 2 ** (32 - state[i].bits), places = (i) => size(i) - 2; // the first address names the network, the last one reaches all
  const fits = (i) => places(i) >= GROUPS[i].needs, best = (i) => fits(i) && size(i) / 2 - 2 < GROUPS[i].needs;
  const clash = (i) => state[i].start !== null && state.some((s, k) => k !== i && s.start !== null && s.start < state[i].start + size(i) && state[i].start < s.start + size(k));
  const laid = () => GROUPS.every((_, i) => state[i].start !== null && !clash(i) && best(i));
  /** A block can only begin where all bits after the cut are 0. */
  const snapTo = (i, a) => limit(Math.round(a / size(i)) * size(i), 0, 256 - size(i));

  const W = 360, H = 268, MAP = 34, WIDE = 152, TOP = 30, PART = 7 / 8, PARKED = 204, PARK = [30, 144, 206]; // PART: units for each address
  const GRIP = [18, 77, 136]; // each group has its grip at another place, so that two small blocks can be told apart by a finger
  const svg = stage.svg(W, H, 'A network of 256 addresses from top to bottom, and three blocks to lay into it');
  svg.add('text', { x: MAP, y: 16 }, '192.0.2.0 to .255');
  svg.add('text', { x: PARKED, y: 16 }, 'not in use yet');
  svg.add('rect', { x: MAP, y: TOP, width: WIDE, height: 256 * PART, rx: 6, class: 'f bold' });
  for (let a = 0; a < 256; a += 32) {
    svg.add('text', { x: MAP - 6, y: TOP + a * PART + 11, class: 'end' }, a);
    if (a) svg.add('line', { x1: MAP, x2: MAP + WIDE, y1: TOP + a * PART, y2: TOP + a * PART, class: 'grid' });
  }
  const shapes = svg.group();
  const corner = (i) => (state[i].start === null ? [PARKED, PARK[i]] : [MAP, TOP + state[i].start * PART]);
  const grip = (i) => { const [x, y] = corner(i); return [x + GRIP[i] + (i === 0 && state[i].start === null ? 7 : 0), y + (state[i].start === null ? 14 : size(i) * PART / 2)]; };
  function draw() {
    shapes.clear();
    const order = GROUPS.map((_, i) => i).sort((p, q) => (p === chosen) - (q === chosen));
    for (const i of order) {
      const { name, color } = GROUPS[i], [x, y] = corner(i), [gx, gy] = grip(i), high = size(i) * PART, parked = state[i].start === null, bad = clash(i);
      const all = { x: x + 1.5, y: y + 1.5, width: WIDE - 3, height: (parked ? Math.min(high, 56) : high) - 3, rx: 8 };
      if (bad) shapes.add('rect', { ...all, class: 'plain', style: 'fill:var(--card)' }); // the chosen one covers what lies under it
      shapes.add('rect', { ...all, class: `${bad ? 'c' : color} area ${i === chosen ? 'heavy' : 'bold'} ${parked ? 'dashed' : ''}`, style: bad ? 'fill-opacity:.45' : '' });
      const left = [40, 8, 8][i], end = [WIDE - 8, WIDE - 8, 114][i];
      shapes.add('text', { x: x + left, y: gy + 5, class: `${color} strong` }, name);
      shapes.add('text', { x: x + end, y: gy + 5, class: `end ${fits(i) ? '' : 'c'}`, style: 'font-weight:600' }, `/${state[i].bits}`);
      if (parked) shapes.add('text', { x: x + 4, y: y + (size(i) > 32 ? 46 : 44), class: fits(i) ? '' : 'c' }, `${GROUPS[i].needs} need a place`);
      shapes.add('circle', { cx: gx, cy: gy, r: 13, class: `${color} halo` });
      shapes.add('circle', { cx: gx, cy: gy, r: 8, class: `${color} grip` });
    }
  }
  stage.drawn(draw);
  const put = (i, on, start) => { chosen = i; state[i].start = on ? snapTo(i, start) : null; };
  GROUPS.forEach(({ name }, i) => stage.handle({
    at: () => grip(i),
    to: (x, y) => put(i, x - GRIP[i] < (MAP + PARKED) / 2, (y - TOP) / PART - size(i) / 2),
    axes: [{ label: `${name}: in the network`, min: 0, max: 1, step: 1, get: () => (state[i].start === null ? 0 : 1), set: (v) => put(i, v >= 0.5, state[i].start ?? 0), say: (v) => (v ? 'yes' : 'no') },
      { label: `${name}: first address`, min: 0, max: 224, step: 32, get: () => state[i].start ?? 0, set: (v) => { if (state[i].start !== null) put(i, true, v); } }],
  }));
  stage.numbers(() => { const { name, needs, color } = GROUPS[chosen], { bits, start } = state[chosen]; return `[${color}:${name}]: **${places(chosen)}** places for ${needs} devices | ${clash(chosen) ? '[c:lies on another block]' : start === null ? `mask 255.255.255.${256 - size(chosen)}` : `192.0.2.${start}/${bits}`}`; });
  stage.choice({ label: 'The block to change', options: GROUPS.map((g) => g.name), get: () => chosen, set: (v) => { chosen = v; } });
  stage.stepper({ label: 'Its cut after bit', min: 25, max: 27, get: () => state[chosen].bits, set: (v) => { const s = state[chosen]; s.bits = v; if (s.start !== null) s.start = limit(Math.floor(s.start / size(chosen)) * size(chosen), 0, 256 - size(chosen)); } });
  const set = (starts) => () => { [25, 26, 27].forEach((bits, i) => Object.assign(state[i], { bits, start: starts[i] })); stage.update(); };
  const done = (test) => () => !stage.held && test();
  return {
    checks: { sizes: done(() => GROUPS.every((_, i) => best(i))), laid: done(() => { const ok = laid(); if (ok) first ??= state[0].start; return ok; }), second: done(() => laid() && first !== null && state[0].start !== first) },
    solve: { sizes: set([null, null, null]), laid: set([0, 128, 192]), second: () => { first ??= 0; (first ? set([0, 128, 192]) : set([128, 64, 32]))(); } },
    film: {
      sizes: async (film) => { await film.set(4, 25); await film.set(3, 1); await film.set(4, 26); },
      laid: async (film) => { await film.set(0, 1, 0); await film.set(1, 1, 128); await film.set(2, 1, 192); },
      // A short film leaves out the task before, so the first way is laid here if it isn't there.
      second: async (film) => { if (state.some((t) => t.start === null)) { first = 0; set([0, 128, 192])(); await film.wait(0.8); } await film.set(0, 1, 128); await film.set(1, 1, 64); await film.set(2, 1, 32); },
    },
  };
});
