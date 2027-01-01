// A station that collects messages behind a door. Time runs down. A finger sets how long the door stays shut, and what comes in meanwhile leaves at one moment, in another order. So a watcher can no longer tell which one is which.
visual('computers-hiding-crowd', (stage) => {
  // Seconds at which messages come in. The one of 19 s is yours.
  const KINDS = [[3, 7, 10, 16, 19, 22, 27, 31, 36, 41, 47, 52, 57], [8, 19, 37, 54]], MINE = 19, TOP = 42, U = 4.25, IN = 76, DOOR = 196, OUT = 236;
  let kind = 0, gap = 4;
  const Y = (s) => TOP + s * U, out = (s) => Math.ceil(s / gap) * gap, batch = (s) => KINDS[kind].filter((o) => out(o) === out(s)), crowd = () => batch(MINE).length, wait = () => out(MINE) - MINE;
  /** The order in which a batch leaves: by a made-up number of each message, as the real ones are put in an order that says nothing. */
  const mixed = (list) => [...list].sort((a, b) => (a * 7919 % 101) - (b * 7919 % 101));
  const svg = stage.svg(360, 322, 'Messages come in on the left one by one, and leave on the right in groups, each time the door opens');
  svg.add('text', { x: IN, y: 14, class: 'middle' }, 'come in');
  svg.add('text', { x: 290, y: 14, class: 'middle' }, 'leave');
  svg.add('text', { x: DOOR, y: 14, class: 'middle e', style: 'font-weight:600' }, 'door');
  for (const s of [0, 20, 40, 60]) svg.add('text', { x: 32, y: Y(s) + 4.5, class: 'end' }, `${s} s`);
  svg.add('line', { x1: IN, x2: IN, y1: Y(0), y2: Y(60), class: 'grid', style: 'stroke-width:2' });
  const shapes = svg.group(), over = svg.group();
  stage.drawn(() => {
    shapes.clear();
    over.clear();
    // The door: shut in the accent color, with a gap where it opens.
    let from = 0;
    for (let t = gap; t < 60 + gap; t += gap) {
      const end = Math.min(t, 60), a = Y(from) + 3, b = Y(end) - (t <= 60 ? 3 : 0);
      if (b > a) shapes.add('line', { x1: DOOR, x2: DOOR, y1: a, y2: b, class: 'e heavy' });
      from = end;
    }
    for (const t of new Set(KINDS[kind].map(out))) {
      const list = mixed(KINDS[kind].filter((s) => out(s) === t)), here = list.includes(MINE);
      if (t > 64) continue;
      list.forEach((s, i) => {
        const x = OUT + i * (list.length > 8 ? 9.5 : 15), y = Y(t);
        if (here) {
          // For the watcher each of them could be yours.
          shapes.add('path', { d: `M${IN + 7} ${Y(MINE)}L${DOOR} ${y}L${x - 5} ${y}`, class: `${list.length === 1 ? 'c' : 'b'} ${list.length === 1 ? 'bold' : ''}` });
        } else shapes.add('path', { d: `M${IN + 5} ${Y(s)}L${DOOR} ${y}`, class: 'f', style: 'stroke-opacity:.3' });
        over.add('circle', { cx: x, cy: y, r: list.length > 8 ? 4.5 : 6, class: here ? (list.length === 1 ? 'c solid plain' : 'b solid plain') : 'f solid plain', style: here ? null : 'fill-opacity:.6' });
      });
    }
    for (const s of KINDS[kind]) over.add('circle', { cx: IN, cy: Y(s), r: s === MINE ? 8 : 5, class: s === MINE ? 'a solid plain' : 'f solid plain' });
    over.add('text', { x: IN - 13, y: Y(MINE) + 5, class: 'a end strong' }, 'you');
    over.add('circle', { cx: DOOR, cy: Y(gap), r: 14, class: 'e halo' });
    over.add('circle', { cx: DOOR, cy: Y(gap), r: 8, class: 'e grip' });
  });
  stage.numbers(() => `door opens every [e:${gap} s] | you wait ${wait()} s | yours is ${crowd() === 1 ? '[c:known for sure]' : `[b:1 of ${crowd()}]`}`);
  stage.handle({ at: () => [DOOR, Y(gap)], way: 'upright', to: (x, y) => { gap = limit(Math.round((y - TOP) / U), 2, 60); },
    axes: [{ label: 'The door opens every so many seconds', min: 2, max: 60, step: 1, get: () => gap, set: (v) => { gap = Math.round(v); } }] });
  stage.choice({ label: 'How much comes in', options: ['Much comes in', 'Little comes in'], get: () => kind, set: (i) => { kind = i; } });
  const free = () => !stage.held, go = (k, g) => () => { kind = k; gap = g; stage.update(); };
  return {
    checks: { two: () => free() && kind === 0 && crowd() >= 2, four: () => free() && kind === 0 && crowd() >= 6 && wait() <= 10, quiet: () => free() && kind === 1 && crowd() === 4 },
    solve: { two: go(0, 12), four: go(0, 24), quiet: go(1, 57) },
  };
});
