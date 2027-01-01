// Who eats whom in a pond: a finger takes one bite of food along the arrows, from the algae or the dead leaves up to the heron.
// Each stop gets its number, so the same animal is the third on one way and the fourth on another.
visual('biology-ecosystem-web', (stage) => {
  const KINDS = {
    algae: { name: 'algae', x: 38, y: 172 }, leaves: { name: 'dead leaves', x: 54, y: 280 }, tadpole: { name: 'tadpole', x: 112, y: 96 }, flea: { name: 'water flea', x: 118, y: 196 },
    louse: { name: 'water louse', x: 222, y: 282 }, larva: { name: 'dragonfly larva', x: 204, y: 206 }, stickleback: { name: 'stickleback', x: 212, y: 132 }, perch: { name: 'perch', x: 308, y: 206 }, heron: { name: 'heron', x: 314, y: 50 },
  };
  // From the one that is eaten to those that eat it.
  const EATEN = { algae: ['tadpole', 'flea'], leaves: ['louse'], tadpole: ['larva', 'heron'], flea: ['larva', 'stickleback'], louse: ['larva', 'perch'], larva: ['perch'], stickleback: ['perch', 'heron'], perch: ['heron'], heron: [] };
  const IDS = Object.keys(KINDS), R = 20, GRIP = [20, -18], CATCH = 36;
  let way = ['algae'], drag = null, led = false;
  const last = () => way.at(-1), spot = (id) => [KINDS[id].x + GRIP[0], KINDS[id].y + GRIP[1]];
  function start(id) { way = [id]; drag = null; }
  function go(id) { if (EATEN[last()].includes(id)) way.push(id); }
  /** Let go: on to the nearest one that eats it, or back. */
  function settle() {
    if (!drag || stage.held || led) return;
    const near = EATEN[last()].map((id) => [Math.hypot(drag[0] - GRIP[0] - KINDS[id].x, drag[1] - GRIP[1] - KINDS[id].y), id]).sort((a, b) => a[0] - b[0])[0];
    if (near && near[0] < CATCH) go(near[1]);
    drag = null;
  }

  const svg = stage.svg(360, 320, 'A pond cut open, with algae, dead leaves, small animals, two fish and a heron, and arrows from each one to those that eat it');
  const mix = (part) => `fill:color-mix(in srgb, var(--c) ${part}%, var(--card));stroke:none`;
  svg.add('path', { d: 'M0 74H262L282 96C296 130 330 150 360 156V312A8 8 0 0 1 352 320H8A8 8 0 0 1 0 312Z', class: 'a', style: mix(13) });
  svg.add('path', { d: 'M360 84H330Q292 82 262 74L282 96C296 130 330 150 360 156Z', class: 'f', style: mix(30) });
  svg.add('path', { d: 'M0 258Q60 250 120 258T240 258T360 254V312A8 8 0 0 1 352 320H8A8 8 0 0 1 0 312Z', class: 'f', style: mix(24) });
  svg.add('path', { d: 'M0 74H262', class: 'a bold' });
  const ways = svg.group(), nodes = svg.group(), top = svg.group();

  /** The kinds as small pictures around 0, 0, in the color of the text. */
  const ART = {
    algae: (g) => { for (const [x, y, r] of [[-7, -5, 4], [3, -8, 3], [7, 1, 4.5], [-3, 5, 3.5], [-10, 5, 2.5], [5, 9, 2.5]]) g.add('circle', { cx: x, cy: y, r, class: 'd area' }); },
    leaves: (g) => { for (const [x, y, a] of [[-4, -3, -25], [3, 5, 20]]) { const l = g.group({ transform: `translate(${x} ${y}) rotate(${a})` }); l.add('path', { d: 'M-11 0Q0 -9 11 0Q0 9 -11 0Z', class: 'b area' }); l.add('path', { d: 'M-14 0H8', class: 'b' }); } },
    tadpole: (g) => { g.add('path', { d: 'M-2 0Q6 -6 14 2', class: 'f bold' }); g.add('ellipse', { cx: -5, cy: 0, rx: 8, ry: 6, class: 'f solid' }); g.add('circle', { cx: -9, cy: -2, r: 1.4, style: 'fill:var(--card);stroke:none' }); },
    flea: (g) => { g.add('path', { d: 'M-5 -9Q8 -11 9 2Q8 11 3 13L0 9Q-9 7 -5 -9Z', class: 'f area' }); g.add('circle', { cx: -2, cy: -5, r: 2, class: 'f solid' }); g.add('path', { d: 'M-5 -3L-13 -11M-9 -7L-14 -5M2 0Q5 3 2 6', class: 'f' }); },
    louse: (g) => { g.add('ellipse', { cx: 0, cy: 0, rx: 12, ry: 5.5, class: 'f area' }); g.add('path', { d: 'M-5 -5V5M0 -5.5V5.5M5 -5V5M-11 -2L-17 -7M-11 2L-17 7M-4 6L-7 12M1 6V12M6 5L9 11M-4 -6L-7 -12M1 -6V-12M6 -5L9 -11', class: 'f' }); },
    larva: (g) => { g.add('path', { d: 'M-9 -4Q0 -7 13 -1L16 0L13 1Q0 7 -9 4Z', class: 'f area' }); g.add('circle', { cx: -11, cy: 0, r: 4.5, class: 'f solid' }); g.add('path', { d: 'M-6 -5L-9 -12M-1 -5L1 -12M-6 5L-9 12M-1 5L1 12M6 -3V3M10 -2V2', class: 'f' }); },
    stickleback: (g) => { g.add('path', { d: 'M-14 1Q-4 -8 9 -1L15 -6V7L9 2Q-4 9 -14 1Z', class: 'f area' }); g.add('path', { d: 'M-5 -5L-3 -11M0 -5L3 -10M4 -3L7 -8', class: 'f bold' }); g.add('circle', { cx: -9, cy: -0.5, r: 1.6, class: 'f solid' }); },
    perch: (g) => { g.add('path', { d: 'M-17 1Q-6 -11 9 -2L17 -8V9L9 4Q-6 12 -17 1Z', class: 'f area' }); g.add('path', { d: 'M-8 -6Q-4 -14 4 -11L5 -4M-5 -5V5M0 -6V6M5 -4V5', class: 'f bold' }); g.add('circle', { cx: -12, cy: -0.5, r: 1.8, class: 'f solid' }); },
    heron: (g) => { g.add('path', { d: 'M-4 -13Q-9 -7 -2 -3Q3 0 1 3', class: 'f heavy' }); g.add('path', { d: 'M-4 -14L-15 -11', class: 'b bold' }); g.add('path', { d: 'M-1 0Q8 -3 13 8Q3 9 -1 0Z', class: 'f solid' }); g.add('path', { d: 'M3 7V18M7 8V18', class: 'f' }); },
  };
  const rings = {};
  for (const id of IDS) {
    const { x, y, name } = KINDS[id], g = nodes.group({ transform: `translate(${x} ${y})` });
    rings[id] = g.add('circle', { r: R });
    ART[id](g);
    g.add('text', { x: id === 'heron' ? 2 : 0, y: R + 13, class: 'middle', style: 'fill:var(--text)' }, name);
  }
  const arrows = [];
  for (const from of IDS) for (const to of EATEN[from]) arrows.push({ from, to, shape: ways.arrow('f') });
  function draw() {
    settle();
    for (const a of arrows) {
      const i = way.indexOf(a.from), used = i >= 0 && way[i + 1] === a.to, open = a.from === last();
      const p = KINDS[a.from], q = KINDS[a.to], l = Math.hypot(q.x - p.x, q.y - p.y), [ux, uy] = [(q.x - p.x) / l, (q.y - p.y) / l];
      // A name stands under each picture: an arrow that leaves downward or comes from below begins and ends past it.
      const gap = (dy) => R + 3 + Math.max(0, dy) * 15;
      a.shape.to(p.x + ux * gap(uy), p.y + uy * gap(uy), q.x - ux * gap(-uy), q.y - uy * gap(-uy), used ? 13 : 10);
      for (const s of [a.shape.line, a.shape.head]) { s.setAttribute('class', `${used ? 'b heavy' : open ? 'e bold' : 'f'}${s === a.shape.head ? ' solid' : ''}`); s.style.strokeOpacity = s.style.fillOpacity = used || open ? 1 : 0.45; }
    }
    for (const id of IDS) svg.set(rings[id], { class: way.includes(id) ? 'b' : EATEN[last()].includes(id) ? 'e' : 'f', style: `fill:color-mix(in srgb, var(--c) ${way.includes(id) ? 26 : 8}%, var(--card));stroke-width:${way.includes(id) || EATEN[last()].includes(id) ? 2.5 : 1}` });
    top.clear();
    way.forEach((id, i) => {
      const { x, y } = KINDS[id];
      top.add('circle', { cx: x - 18, cy: y - 16, r: 9.5, class: 'b solid', style: 'stroke:var(--card);stroke-width:2' });
      top.add('text', { x: x - 18, y: y - 11.5, class: 'on middle' }, i + 1);
    });
    const [x, y] = drag ?? spot(last());
    top.add('circle', { cx: x, cy: y, r: 14, class: 'e halo' });
    top.add('circle', { cx: x, cy: y, r: 8, class: 'e grip' });
  }
  stage.drawn(draw);
  stage.numbers(() => way.map((id, i) => `**${i + 1}** ${KINDS[id].name}`).join(' → '));
  stage.handle({
    at: () => drag ?? spot(last()), to: (x, y) => { drag = [limit(x, 12, 348), limit(y, 14, 306)]; },
    axes: [{ label: 'The bite goes to', min: 0, max: IDS.length - 1, step: 1, get: () => IDS.indexOf(last()), set: (v) => {
      // With keys: on to the next one in this direction that can eat it.
      drag = null;
      const now = IDS.indexOf(last()), next = EATEN[last()].map((id) => IDS.indexOf(id)).sort((a, b) => Math.abs(a - v) - Math.abs(b - v))[0];
      if (next !== undefined && v !== now) go(IDS[next]);
    }, say: (v) => KINDS[IDS[v]].name }],
  });
  stage.parts.pop();
  stage.buttons([['Start at the algae', () => start('algae')], ['Start at the leaves', () => start('leaves')]]);

  const path = (...list) => () => { way = list; drag = null; stage.update(); };
  const SHORT = ['algae', 'tadpole', 'heron'], LONG = ['algae', 'flea', 'stickleback', 'perch', 'heron'], DEAD = ['leaves', 'louse', 'perch', 'heron'];
  const film = (list, button) => async (f) => {
    if (button) await f.press(button, 0.4);
    for (const id of list.slice(1)) { await f.move(spot(last()), spot(id), 0.7, (x, y) => { led = true; drag = [x, y]; }); led = false; drag = null; go(id); stage.update(); await f.wait(0.3); }
  };
  const there = () => !drag && last() === 'heron';
  return {
    checks: { short: () => there() && way[0] === 'algae' && way.length === 3, long: () => there() && way[0] === 'algae' && way.length === 5, dead: () => there() && way[0] === 'leaves' },
    solve: { short: path(...SHORT), long: path(...LONG), dead: path(...DEAD) },
    film: { short: film(SHORT), long: film(LONG, 'Start at the algae'), dead: film(DEAD, 'Start at the leaves') },
  };
});
