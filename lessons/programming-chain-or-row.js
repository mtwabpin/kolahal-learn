// Putting a number in at a place: what it costs a row and a chain, counted in trips to memory. The row lies in lines of eight, and each box of the chain in a line of its own somewhere.
visual('programming-chain-or-row', (stage) => {
  const W = 360, H = 306, N = 64, C = 17, LINE = 21, LEFT = 10, TOP = 30;
  let at = 44;
  /** Trips for the row: every line from the place to the end, where all move up by one. Of the 9 lines the last is empty at first. */
  const row = (i) => 9 - Math.floor(i / 8);
  /** Trips for the chain: a walk over the boxes before the place, and the new box itself. */
  const chain = (i) => i + 1;
  // Where the boxes of the chain lie: in a grid of 8 by 8, mixed and shaken a little, always the same.
  let seed = 11;
  const chance = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const spots = Array.from({ length: N }, (_, i) => i);
  for (let i = N - 1; i > 0; i--) { const k = Math.floor(chance() * (i + 1)); [spots[i], spots[k]] = [spots[k], spots[i]]; }
  const place = spots.map((s) => [196 + (s % 8) * 20.5 + chance() * 8 - 4, TOP + 8 + Math.floor(s / 8) * 24 + chance() * 8 - 4]);
  const X = (i) => LEFT + (i % 8 + 0.5) * C, Y = (i) => TOP + Math.floor(i / 8) * LINE + 8;
  const svg = stage.svg(W, H, 'Left: 64 numbers in a row, in lines of eight. Right: 64 boxes of a chain, scattered over memory. Below: how many trips each needs');
  svg.add('text', { x: LEFT, y: 16 }, 'row');
  svg.add('text', { x: 186, y: 16 }, 'chain');
  const lines = Array.from({ length: 9 }, (_, k) => svg.add('rect', { x: LEFT - 3, y: TOP + k * LINE - 2, width: C * 8 + 6, height: LINE - 2, rx: 5 }));
  const cells = Array.from({ length: N + 1 }, (_, i) => svg.add('rect', { x: X(i) - 6.5, y: Y(i) - 5.5, width: 13, height: 12, rx: 3 }));
  const walk = svg.add('path', { class: 'b', style: 'stroke-width:1.2' }), dots = place.map(([x, y]) => svg.add('circle', { cx: x, cy: y, r: 3.6 }));
  svg.add('text', { x: 198, y: 229 }, 'the new box');
  svg.add('circle', { cx: 188, cy: 225, r: 5, class: 'e solid' });
  const bars = ['row', 'chain'].map((name, k) => {
    const y = 246 + k * 28;
    svg.add('text', { x: LEFT, y: y + 14 }, name);
    return { bar: svg.add('rect', { x: 52, y, height: 18, rx: 5, class: `${k ? 'b' : 'a'} solid plain` }), text: svg.add('text', { y: y + 14, class: 'strong' }) };
  });
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  stage.drawn(() => {
    const first = Math.floor(at / 8);
    lines.forEach((l, k) => svg.set(l, { class: k >= first ? 'a area plain' : 'f area plain', style: `fill-opacity:${k >= first ? 0.3 : 0.1}` }));
    cells.forEach((c, i) => { svg.set(c, { class: i === at ? 'e solid plain' : i > at ? 'a solid plain' : 'f solid plain', style: i < at ? 'fill-opacity:.55' : '' }); });
    svg.set(walk, { d: place.slice(0, at).map(([x, y], i) => `${i ? 'L' : 'M'}${round(x, 1)} ${round(y, 1)}`).join('') });
    dots.forEach((d, i) => svg.set(d, { class: i < at ? 'b solid plain' : 'f solid plain', style: i < at ? '' : 'fill-opacity:.55' }));
    [row(at), chain(at)].forEach((n, k) => { svg.set(bars[k].bar, { width: n * 4.1 }); svg.set(bars[k].text, { x: 58 + n * 4.1 }, n); });
    for (const e of [halo, grip]) svg.set(e, { cx: X(at), cy: Y(at) });
  });
  stage.handle({
    at: () => [X(at), Y(at)],
    to: (x, y) => { const line = limit(Math.round((y - TOP - 8) / LINE), 0, 8); at = limit(line * 8 + limit(Math.round((x - LEFT) / C - 0.5), 0, 7), 0, N); },
    axes: [{ label: 'The place for the new number', min: 0, max: N, step: 1, get: () => at, set: (v) => { at = v; } }],
  });
  stage.numbers(() => `place **${at}** | row: [a:${row(at)} ${row(at) === 1 ? 'trip' : 'trips'}] | chain: [b:${chain(at)} ${chain(at) === 1 ? 'trip' : 'trips'}]`);
  const go = (i) => () => { at = i; stage.update(); };
  return {
    checks: { front: () => !stage.held && at === 0, middle: () => !stage.held && at >= 24 && at <= 40, even: () => !stage.held && at === 7 },
    solve: { front: go(0), middle: go(32), even: go(7) },
  };
});
