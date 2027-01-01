// A century is a sheet with a hundred squares, one for each year. Full sheets lie on the right, the one that is being filled on the left.
visual('people-ago-sheets', (stage) => {
  const W = 360, H = 268, L = 12, TOP = 40, CELL = 20, TX = 262, TY = 28, TW = 32, TH = 30, SHEETS = 21;
  let full = 3, cell = 45; // the year is 100 · full + cell, with cell from 1 to 100
  const year = () => full * 100 + cell, nth = (n) => `${n}${n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th'}`;
  const place = (c) => [L + ((c - 1) % 10 + 0.5) * CELL, TOP + (Math.floor((c - 1) / 10) + 0.5) * CELL], thumb = (i) => [TX + i % 3 * TW, TY + Math.floor(i / 3) * TH];

  const svg = stage.svg(W, H, 'A sheet with a hundred squares, filled up to a year, and small sheets for the centuries before it');
  const title = svg.add('text', { x: L, y: 18, class: 'b strong' }), last = svg.add('text', { x: L + 200, y: TOP + 220, class: 'end' }), first = svg.add('text', { x: L, y: TOP - 7 });
  for (let c = 1; c <= 100; c++) { const [x, y] = place(c); svg.add('rect', { x: x - 9, y: y - 9, width: 18, height: 18, rx: 3, class: 'f area plain', style: 'fill-opacity:.13' }); }
  const filled = svg.add('path', { class: 'b solid plain', style: 'fill-opacity:.75' });
  const small = Array.from({ length: SHEETS }, (_, i) => { const [x, y] = thumb(i); return { box: svg.add('rect', { x: x - 13, y: y - 12, width: 26, height: 24, rx: 4 }), text: svg.add('text', { x, y: y + 5, class: 'middle', style: 'stroke:none;font-weight:600' }, i + 1) }; });
  const ring = svg.add('rect', { width: 34, height: 32, rx: 8, class: 'e bold' });
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });

  function draw() {
    let d = '';
    for (let c = 1; c <= cell; c++) { const [x, y] = place(c); d += `M${x - 9} ${y - 9}h18v18h-18Z`; }
    svg.set(filled, { d });
    svg.set(title, { x: L + 200, class: 'b strong end' }, `${nth(full + 1)} century`);
    svg.set(first, {}, `from ${full * 100 + 1}`); svg.set(last, {}, `to ${full * 100 + 100}`);
    const done = full + (cell === 100 ? 1 : 0);
    small.forEach(({ box, text }, i) => {
      svg.set(box, { class: i < done ? 'b solid plain' : 'f area plain', style: i < done ? 'fill-opacity:.75' : 'fill-opacity:.13' });
      svg.set(text, { style: `stroke:none;font-weight:600;fill:var(--${i < done ? 'card' : 'muted'})` });
    });
    const [tx, ty] = thumb(full), [x, y] = place(cell);
    svg.set(ring, { x: tx - 17, y: ty - 16 });
    svg.set(halo, { cx: x, cy: y }); svg.set(grip, { cx: x, cy: y });
  }
  stage.drawn(draw);
  stage.numbers(() => cell === 100 ? `Year **${year()}**: ${full + 1} full ${full ? 'centuries' : 'century'}` : `Year **${year()}**: ${full} full ${full === 1 ? 'century' : 'centuries'} and [b:${cell} ${cell === 1 ? 'year' : 'years'}] of the next`);
  stage.handle({
    at: () => place(cell), to: (x, y) => { cell = limit(Math.floor((y - TOP) / CELL), 0, 9) * 10 + limit(Math.floor((x - L) / CELL), 0, 9) + 1; },
    axes: [{ label: 'Year on the sheet', min: 1, max: 100, step: 1, get: () => cell, set: (v) => { cell = v; }, say: () => `year ${year()}` }],
  });
  stage.handle({
    at: () => thumb(full), to: (x, y) => { full = limit(limit(Math.round((y - TY) / TH), 0, 6) * 3 + limit(Math.round((x - TX) / TW), 0, 2), 0, SHEETS - 1); },
    axes: [{ label: 'Full sheets', min: 0, max: SHEETS - 1, step: 1, get: () => full, set: (v) => { full = v; }, say: (v) => `${v} full, the ${nth(v + 1)} century` }],
  });
  const on = (f, c) => () => !stage.held && full === f && cell === c, go = (f, c) => () => { [full, cell] = [f, c]; stage.update(); };
  return { checks: { mid: on(17, 50), last: on(17, 100), new: on(20, 1) }, solve: { mid: go(17, 50), last: go(17, 100), new: go(20, 1) } };
});
