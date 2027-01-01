// What hangs on what: each animal hangs on a thread from each of its foods. A finger pulls a kind out, and whoever has no thread left falls.
// Only a whole loss counts here: an animal stays as long as one of its foods is there.
visual('biology-ecosystem-threads', (stage) => {
  const ROWS = [28, 92, 156, 220, 282];
  const KINDS = {
    algae: { name: 'algae', x: 54, row: 0, eats: [] }, plants: { name: 'water plants', x: 164, row: 0, eats: [] }, leaves: { name: 'dead leaves', x: 300, row: 0, eats: [] },
    snail: { name: 'snail', x: 48, row: 1, eats: ['algae', 'plants'] }, moth: { name: 'caterpillar', x: 142, row: 1, eats: ['plants'] }, flea: { name: 'water flea', x: 232, row: 1, eats: ['algae'] }, louse: { name: 'water louse', x: 316, row: 1, eats: ['leaves'] },
    leech: { name: 'snail leech', x: 48, row: 2, eats: ['snail'] }, stickleback: { name: 'stickleback', x: 186, row: 2, eats: ['flea', 'louse'] }, larva: { name: 'dragonfly larva', x: 308, row: 2, eats: ['flea', 'louse'] },
    kingfisher: { name: 'kingfisher', x: 84, row: 3, eats: ['stickleback'] }, perch: { name: 'perch', x: 276, row: 3, eats: ['stickleback', 'larva'] }, heron: { name: 'heron', x: 186, row: 4, eats: ['stickleback', 'perch'] },
  };
  const IDS = Object.keys(KINDS), W = 82, H = 28, out = new Set();
  let drag = null;
  /** Who is left without any food, when these are out. */
  function fallen() {
    const gone = new Set(out);
    for (let more = true; more;) {
      more = false;
      for (const id of IDS) if (!gone.has(id) && KINDS[id].eats.length && KINDS[id].eats.every((f) => gone.has(f))) { gone.add(id); more = true; }
    }
    return IDS.filter((id) => gone.has(id) && !out.has(id));
  }
  const place = (id) => (drag?.id === id ? [drag.x, drag.y] : [KINDS[id].x, ROWS[KINDS[id].row]]);

  const svg = stage.svg(360, 306, 'Thirteen kinds of a pond. Each hangs on threads from what it eats: the plants and dead leaves at the top, small animals below, hunters at the bottom');
  svg.add('path', { d: 'M6 4H354', class: 'f heavy' });
  const threads = svg.group(), boxes = svg.group();
  const FAR = 34;
  function draw() {
    if (drag && !stage.held) { if (drag.far > FAR) out.add(drag.id); drag = null; }
    threads.clear();
    boxes.clear();
    const fell = fallen();
    for (const id of IDS) {
      const { eats, row, name } = KINDS[id], isOut = out.has(id), down = fell.includes(id), [x, y0] = place(id), y = down ? y0 + 10 : y0;
      if (!row && !isOut && drag?.id !== id) threads.add('path', { d: `M${x} 4V${y - H / 2}`, class: 'd bold' });
      for (const f of eats) {
        const a = place(f), whole = !isOut && !out.has(f) && !fell.includes(f);
        const x1 = a[0] + limit((x - a[0]) * 0.25, -30, 30), y1 = a[1] + H / 2, x2 = x + limit((a[0] - x) * 0.25, -30, 30), y2 = y - H / 2;
        if (whole) threads.add('path', { d: `M${round(x1, 1)} ${y1}C${round(x1, 1)} ${y1 + 20} ${round(x2, 1)} ${y2 - 20} ${round(x2, 1)} ${y2}`, class: eats.filter((g) => !out.has(g) && !fell.includes(g)).length === 1 ? 'b bold' : 'd bold' });
      }
      if (isOut && drag?.id !== id) {
        boxes.add('rect', { x: x - W / 2, y: y - H / 2, width: W, height: H, rx: 15, class: 'f dashed' });
        boxes.add('text', { x, y: y + 4.5, class: 'middle', style: 'fill-opacity:.75' }, 'out');
        continue;
      }
      const g = boxes.group({ transform: `translate(${round(x, 1)} ${round(y, 1)})${down ? ` rotate(${KINDS[id].x % 2 ? 8 : -8})` : ''}` }), c = down ? 'c' : row ? 'f' : 'd';
      g.add('rect', { x: -W / 2, y: -H / 2, width: W, height: H, rx: row ? 15 : 6, class: c, style: `fill:color-mix(in srgb, var(--c) ${down ? 24 : 15}%, var(--card));stroke-width:${down ? 2.5 : 1.5}` });
      g.add('text', { x: 0, y: 4.5, class: 'middle', style: `fill:var(--text);stroke:none;${name.length > 12 ? 'font-size:11px' : 'font-size:12.5px'}` }, name);
    }
  }
  stage.drawn(draw);
  stage.numbers(() => { const n = fallen().length; return `${out.size} taken out | ${n ? `[c:${n} without any food]` : 'nobody without food'} | ${IDS.length - out.size - n} of ${IDS.length} are left`; });
  for (const id of IDS) {
    const row = ROWS[KINDS[id].row];
    stage.handle({
      at: () => place(id), to: (x, y) => { if (!out.has(id)) drag = { id, x: limit(x, 44, 316), y: limit(y, 18, 290), far: Math.hypot(x - KINDS[id].x, y - row) }; },
      axes: [{ label: KINDS[id].name, min: 0, max: 1, step: 1, get: () => Number(out.has(id)), set: (v) => { drag = null; if (v > 0.5) out.add(id); else out.delete(id); }, say: (v) => (v > 0.5 ? 'taken out' : fallen().includes(id) ? 'without food' : 'in the pond') }],
    });
  }
  stage.parts.length = 0; // the film drags them by their places, below
  stage.buttons([['Put all back', () => { out.clear(); drag = null; }]]);
  const only = (...ids) => () => { out.clear(); drag = null; for (const id of ids) out.add(id); stage.update(); };
  const film = (fresh, ...ids) => async (f) => {
    if (fresh) await f.press('Put all back', 0.4);
    for (const id of ids) { const [x, y] = place(id); await f.move([x, y], [limit(x + 30, 44, 316), y + (KINDS[id].row < 4 ? 34 : -34)], 0.6, (a, b) => { stage.held = true; drag = { id, x: a, y: b }; }); stage.held = false; drag = null; out.add(id); stage.update(); await f.wait(0.7); }
  };
  const still = () => !drag;
  return {
    checks: { none: () => still() && out.size === 1 && !fallen().length, one: () => still() && out.size === 1 && fallen().length > 0, two: () => still() && out.size === 2 && fallen().includes('heron') },
    solve: { none: only('larva'), one: only('snail'), two: only('flea', 'louse') },
    film: { none: film(false, 'larva'), one: film(true, 'snail'), two: film(true, 'flea', 'louse') },
  };
});
