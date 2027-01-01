// Data of a growing size, laid over the places in which a computer keeps it: each one larger and slower than the one before. What doesn't fit is read from the next one.
visual('computers-cache-near', (stage) => {
  const W = 360, H = 262, LEFT = 14, UNIT = 11, FROM = 10, BASE = 206; // UNIT: the width for twice as much, from 2^10 bytes on
  // Name, color, room as a power of two, the time of a read in ns, and how it is written.
  const PLACES = [['L1', 'd', 15, 1, '32 KB', '1 ns'], ['L2', 'a', 20, 4, '1 MB', '4 ns'], ['L3', 'e', 25, 12, '32 MB', '12 ns'], ['memory', 'b', 34, 100, '16 GB', '100 ns'], ['SSD', 'c', 40, 100000, '1 TB', '0.1 ms']];
  let size = 14; // as a power of two: 2^14 bytes are 16 KB

  /** Of reads at random places of the data, the share that each place answers. A place holds all that it has room for, also what is in those before it. */
  function shares(s) {
    let before = 0;
    return PLACES.map(([, , room]) => { const all = Math.min(1, 2 ** (room - s)), own = all - before; before = all; return own; });
  }
  const time = (s) => shares(s).reduce((sum, x, k) => sum + x * PLACES[k][3], 0);
  const two = (v) => Number(v.toPrecision(2));
  const bytes = (s) => { const k = Math.min(3, Math.floor(s / 10) - 1), v = 2 ** (s - 10 * (k + 1)); return `${v >= 100 ? Math.round(v) : two(v)} ${['KB', 'MB', 'GB', 'TB'][k]}`; };
  const ns = (t) => (t < 995 ? `${two(t)} ns` : `${String(two(t)).replace(/\B(?=(\d{3})+$)/g, '\u202f')} ns`);
  const human = (t) => (t < 1.05 ? '1 second' : t < 99 ? `${two(t)} seconds` : t < 5400 ? `${two(t / 60)} minutes` : `${two(t / 3600)} hours`);

  const X = (s) => LEFT + (s - FROM) * UNIT, svg = stage.svg(W, H, 'Boxes for L1, L2, L3, memory and SSD, each larger and slower, and a band of data laid over them');
  const INK = 'stroke:none;fill:var(--text)';
  [...PLACES].reverse().forEach(([, c, room], i) => { // the large ones first, the small ones in front
    const k = PLACES.length - 1 - i, top = BASE - 108 - k * 20;
    svg.add('rect', { x: LEFT, y: top, width: X(room) - LEFT, height: BASE - top, rx: 6, style: 'fill:var(--card);stroke:none' });
    svg.add('rect', { x: LEFT, y: top, width: X(room) - LEFT, height: BASE - top, rx: 6, class: `${c} area`, style: 'fill-opacity:.13' });
  });
  PLACES.forEach(([name, c, room, , large, quick], k) => {
    const x = X(room) - 6, top = BASE - 108 - k * 20;
    svg.add('text', { x, y: top + 18, class: `${c} strong end` }, name);
    svg.add('text', { x, y: top + 35, class: 'end' }, large);
    svg.add('text', { x, y: top + 52, class: 'end', style: INK }, quick);
  });
  const Y = BASE - 22, band = svg.add('rect', { x: LEFT + 3, y: Y - 13, height: 26, rx: 4, style: 'fill:var(--text);fill-opacity:.28;stroke:var(--text);stroke-width:1.5' }), g = svg.group();
  const halo = svg.add('circle', { cy: Y, r: 14, class: 'f halo' }), grip = svg.add('circle', { cy: Y, r: 8, style: 'fill:var(--text);stroke:var(--card);stroke-width:3' });
  stage.drawn(() => {
    g.clear();
    svg.set(band, { width: X(size) - LEFT - 3 });
    for (const c of [halo, grip]) svg.set(c, { cx: X(size) });
    g.add('text', { x: LEFT, y: 226 }, 'Who answers a read');
    let x = LEFT;
    shares(size).forEach((s, k) => {
      const wide = s * (W - 2 * LEFT), [name, c] = PLACES[k];
      if (wide < 0.3) return;
      g.add('rect', { x, y: 233, width: wide, height: 24, class: `${c} area plain`, style: 'fill-opacity:.45' });
      if (wide > (name.length > 3 ? 60 : 30)) g.add('text', { x: x + wide / 2, y: 250, class: 'middle', style: INK }, name);
      x += wide;
    });
  });
  const set = (v) => { size = limit(snap(v, 0.25), FROM + 1, 39); };
  stage.handle({ at: () => [X(size), Y], way: 'sideways', to: (x) => set(FROM + (x - LEFT) / UNIT), axes: [{ label: 'How much data the program uses', min: FROM + 1, max: 39, step: 0.25, get: () => size, set, say: bytes }] });
  stage.numbers(() => `Data **${bytes(size)}** | a read takes **${ns(time(size))}** | if 1 ns were 1 second: **${human(time(size))}**`);
  const go = (s) => () => { size = s; stage.update(); };
  return {
    checks: { twice: () => !stage.held && time(size) >= 2, memory: () => !stage.held && size === 34, over: () => !stage.held && size > 34 && size <= 34.75 },
    solve: { twice: go(17), memory: go(34), over: go(34.25) },
  };
});
