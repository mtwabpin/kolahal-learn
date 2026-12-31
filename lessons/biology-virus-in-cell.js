// A virus and a cell: a finger brings the virus to the cell, then takes its thread of instructions to the two machines of the
// cell, one that copies threads and one that builds shells. A thread and a shell make a new virus, and at twelve the cell bursts.
visual('biology-virus-in-cell', (stage) => {
  const W = 360, H = 318, FULL = 12, START = [34, 74], DOOR = [98, 160], HOME = [140, 160], COPIER = [280, 66], BUILDER = [280, 252], AT_ONCE = 4;
  let inside = false, hand = [...START], copies = 0, shells = 0;

  // ---- What there is ----

  // One thread stays loose, so there is always one to go on with.
  const made = () => Math.min(copies, shells, FULL), burst = () => made() >= FULL;
  const near = ([x, y], [u, v], r) => Math.hypot(x - u, y - v) < r;

  // ---- Shapes ----

  const svg = stage.svg(W, H, 'A virus outside a cell, and two machines inside the cell');
  const mix = (part) => `fill:color-mix(in srgb, var(--c) ${part}%, var(--card))`;
  const hex = (r) => `M${Array.from({ length: 6 }, (_, i) => `${(r * Math.sin(i * TAU / 6)).toFixed(1)} ${(-r * Math.cos(i * TAU / 6)).toFixed(1)}`).join('L')}Z`;
  const WAVE = 'M-7 0q1.75 -6 3.5 0t3.5 0t3.5 0t3.5 0';
  const thread = (into, x, y, k = 1) => into.add('path', { d: WAVE, class: 'b', style: `stroke-width:${3 / k * Math.min(1, k)}`, transform: `translate(${x} ${y}) scale(${k})` });
  const shell = (into, x, y, r) => into.add('path', { d: hex(r), class: 'c', style: `${mix(24)};stroke-width:2`, transform: `translate(${x} ${y})` });
  function virus(into, x, y, r) {
    const g = into.group({ transform: `translate(${x} ${y})` });
    for (let i = 0; i < 6; i++) g.add('path', { d: `M0 ${-r}V${-r * 1.45}`, class: 'c', style: `stroke-width:${r / 6}`, transform: `rotate(${i * 60})` });
    shell(g, 0, 0, r);
    thread(g, 0, 0, r / 13);
  }

  const body = svg.add('path', { class: 'd' }), CELL = 'M100 160C92 60 140 8 226 8S354 50 352 160S310 310 222 310S96 260 100 160Z';
  const OPEN = 'M96 118C100 56 140 14 200 9M244 9C300 12 340 40 350 92M352 140C354 200 340 260 296 288M262 304C200 316 128 300 106 236';
  const things = svg.group();
  things.add('circle', { cx: 170, cy: 62, r: 30, class: 'f', style: mix(16) });
  const nucleus = things.add('text', { x: 170, y: 66, class: 'middle' }, 'nucleus');
  const station = ([x, y], name, below) => {
    const g = things.group({ transform: `translate(${x} ${y})` });
    const back = g.add('rect', { x: -38, y: -27, width: 76, height: 54, rx: 16, class: 'a' });
    return { g, back, name: g.add('text', { x: 0, y: below, class: 'a middle' }, name) };
  };
  const copier = station(COPIER, 'copies', 43), builder = station(BUILDER, 'builds', -34);
  thread(copier.g, -16, 0, 1.3);
  thread(copier.g, 16, -8, 1.3);
  thread(copier.g, 16, 8, 1.3);
  copier.g.add('path', { d: 'M-2 0h6', class: 'a bold' });
  thread(builder.g, -18, 0, 1.3);
  builder.g.add('path', { d: 'M-4 0h6', class: 'a bold' });
  shell(builder.g, 19, 0, 11);
  // The door: what a cell has on its outside for its own use, and the virus fits on.
  const door = things.add('path', { d: 'M86 148V156H98M86 172V164H98', class: 'd', style: 'stroke-width:4' });
  const pile = svg.group(), loose = svg.group();
  const halo = svg.add('circle', { r: 22, class: 'halo' });
  const words = [0, 1].map((i) => svg.add('text', { x: 8, y: 288 + i * 16 }));

  let handle;
  function draw() {
    // What was let go of: the virus at the door, or the thread at a machine.
    if (!stage.held) {
      // Anywhere else on the cell it doesn't fit, and goes back.
      if (!inside) { if (near(hand, DOOR, 34)) inside = true; hand = inside ? [...HOME] : hand[0] > 80 ? [...START] : hand; } else if (!burst()) {
        if (near(hand, COPIER, 50)) copies = Math.min(FULL, copies + AT_ONCE);
        else if (near(hand, BUILDER, 50)) shells = Math.min(FULL, shells + AT_ONCE);
        hand = [...HOME];
      }
    }
    const over = burst();
    svg.set(body, { d: over ? OPEN : CELL, style: over ? 'stroke-width:3' : `${mix(12)};stroke-width:3` });
    svg.set(things.root, { style: over ? 'opacity:.35' : null });
    for (const e of [door, nucleus, copier.name, builder.name]) svg.show(e, !over);
    for (const [s, p] of [[copier, COPIER], [builder, BUILDER]]) svg.set(s.back, { style: inside && !over && near(hand, p, 50) ? `${mix(50)};stroke-width:3` : mix(14) });
    pile.clear();
    for (let i = 0; i < made(); i++) {
      if (over) { const a = i / FULL * TAU + 0.35, r = i % 2 ? 1 : 0.72; virus(pile, 184 + 158 * r * Math.cos(a), 158 + 140 * r * Math.sin(a), 11); } else virus(pile, 186 + (i % 4) * 28, 128 + Math.floor(i / 4) * 33, 9);
    }
    // Threads that wait for a shell, and shells that wait for a thread.
    for (let i = made(); i < copies; i++) thread(pile, 134 + ((i - made()) % 4) * 22, 212 + Math.floor((i - made()) / 4) * 16, 1.1);
    for (let i = made(); i < shells; i++) shell(pile, 134 + ((i - made()) % 4) * 24, 218 + Math.floor((i - made()) / 4) * 25, 9);
    loose.clear();
    if (!inside) virus(loose, ...hand, 17);
    else if (!over) thread(loose, ...hand, 1.9);
    svg.show(halo, !over);
    svg.set(halo, { cx: hand[0], cy: hand[1], class: `${inside ? 'b' : 'c'} halo`, r: inside ? 19 : 28 });
    svg.set(words[0], {}, inside ? '' : 'outside');
    svg.set(words[1], {}, inside ? '' : 'the cell');
    handle?.show(!over);
  }
  stage.drawn(draw);
  stage.numbers(() => (!inside ? 'A [c:virus]: a [c:shell] with a [b:thread] in it' : `new [b:threads]: **${copies}** | [c:shells]: **${shells}** | new viruses: **${made()}**`));
  const PLACES = [HOME, COPIER, BUILDER];
  handle = stage.handle({
    at: () => hand, to: (x, y) => { hand = [limit(x, 20, 340), limit(y, 22, 296)]; },
    axes: [{ label: 'Where it goes', min: 0, max: 2, step: 1, get: () => 0, set: (i) => { if (i) hand = [...(inside ? PLACES[i] : DOOR)]; }, say: () => (inside ? '1 is the copier, 2 the builder' : '1 is the door of the cell') }],
  });
  const fresh = () => { [inside, hand, copies, shells] = [false, [...START], 0, 0]; };
  stage.buttons([['Start again', fresh]]);
  const go = (i, c, s) => () => { [inside, hand, copies, shells] = [i, [...HOME], c, s]; stage.update(); };
  return {
    checks: { enter: () => inside, first: () => made() >= 1, burst },
    solve: { enter: go(true, 0, 0), first: go(true, 4, 4), burst: go(true, 12, 12) },
    film: {
      enter: (film) => film.move(START, DOOR, 1.4),
      first: async (film) => { await film.move(HOME, COPIER, 1); await film.move(HOME, BUILDER, 1); },
      burst: async (film) => { for (const to of [COPIER, BUILDER, COPIER, BUILDER]) await film.move(HOME, to, 0.7); },
    },
  };
});
