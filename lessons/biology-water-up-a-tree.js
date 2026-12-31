// Water in a tree: a finger pulls water out of a leaf, and the whole thread of water below it moves up, down to the roots.
// With air in the tube the thread is broken. Beside it is the other kind of tube, in which sugar goes down.
visual('biology-water-up-a-tree', (stage) => {
  const W = 360, H = 328, FROM = 214, TO = 342, STEP = 17;
  // How far the lower and the upper part of the thread have moved, where the finger is, and how far the sugar has gone.
  let low = 0, high = 0, hand = FROM, broken = 0, sugar = 0;

  const svg = stage.svg(W, H, 'A tree cut open: one tube with water from the roots to a leaf, and one with sugar');
  const mix = (part) => `fill:color-mix(in srgb, var(--c) ${part}%, var(--card))`;
  svg.add('rect', { x: 4, y: 244, width: 352, height: 80, rx: 12, class: 'b plain', style: mix(16) });
  svg.add('path', { d: 'M4 244H352', class: 'axis' });
  // Crown, trunk and roots.
  for (const [x, y, r] of [[40, 66, 30], [66, 38, 32], [122, 28, 26], [164, 62, 26], [100, 62, 40]]) svg.add('circle', { cx: x, cy: y, r, class: 'd plain', style: mix(26) });
  svg.add('path', { d: 'M68 60C76 120 72 190 62 236C52 256 30 262 14 280C40 276 60 274 74 268C76 284 64 300 58 316C80 306 92 296 98 276C106 296 124 308 146 314C138 300 130 290 130 274C150 280 176 282 196 280C176 268 158 258 152 236C142 190 146 120 158 60Z', class: 'f', style: mix(20) });
  // The leaf that is pulled at.
  svg.add('path', { d: 'M150 58C176 10 226 14 236 40C222 70 180 78 150 58Z', class: 'd', style: `${mix(40)};stroke-width:2` });
  const WATER = 'M20 300C44 282 74 286 88 262C96 246 96 230 96 206V84Q96 48 130 48H214', SUGAR = 'M164 62Q132 66 132 92V214C132 244 134 254 150 266C160 272 172 275 186 276';
  const tube = (d, c) => { svg.add('path', { d, class: c, style: 'stroke-width:17;stroke-linecap:butt' }); return svg.add('path', { d, style: `stroke:color-mix(in srgb, var(--info) 10%, var(--card));stroke-width:13.5;stroke-linecap:butt` }); };
  const water = tube(WATER, 'a'), sweet = tube(SUGAR, 'b'), LONG = water.getTotalLength(), DOWN = sweet.getTotalLength();
  // The place of the break, and the drop to follow, which starts in the soil.
  const BREAK = LONG - 236, RING = Math.round(10 / STEP) * STEP + 4;
  const thread = svg.add('path', { class: 'a', style: 'stroke-width:3' }), drops = svg.group(), bubble = svg.add('rect', { rx: 6, width: 12.5, class: 'c', style: 'fill:var(--card);stroke-width:2' });
  const sugars = svg.group();
  svg.add('text', { x: 206, y: 112, class: 'a strong' }, 'water tubes');
  svg.add('text', { x: 206, y: 129 }, 'called xylem');
  svg.add('path', { d: 'M200 108H106', class: 'a', style: 'stroke-dasharray:2 4' });
  svg.add('text', { x: 206, y: 171, class: 'b strong' }, 'sugar tubes');
  svg.add('text', { x: 206, y: 188 }, 'called phloem');
  svg.add('path', { d: 'M200 167H142', class: 'b', style: 'stroke-dasharray:2 4' });
  svg.add('text', { x: 344, y: 262, class: 'end' }, 'soil with water');
  svg.add('text', { x: 344, y: 74, class: 'end' }, 'dry air');
  for (const [x, y] of [[26, 312], [214, 300], [240, 290], [268, 304], [296, 288], [322, 306], [10, 288], [180, 304]]) svg.add('circle', { cx: x, cy: y, r: 4, class: 'a', style: mix(40) });
  const marks = ['a', 'b'].map((c) => [svg.add('circle', { r: 14, class: `${c} halo` }), svg.add('circle', { r: 8, class: `${c} grip` })]);

  /** Where something is that far along the water's way. Past the leaf it goes on in the air. */
  function place(s) {
    if (s > LONG) return [FROM + s - LONG, 48];
    const p = water.getPointAtLength(Math.max(0, s));
    return [p.x, p.y];
  }
  /** Drops of a part of the thread, from one end to the other, moved by so much. */
  function row(from, to, moved) {
    const all = [];
    for (let s = from + ((moved % STEP) + STEP) % STEP; s <= to; s += STEP) all.push(s);
    return all;
  }
  const reach = () => LONG + hand - FROM;
  const ringAt = () => RING + low;

  function draw() {
    const top = reach(), all = broken ? [...row(0, BREAK - 8, low), ...row(BREAK + 8 + Math.min(high, 120), top, high)] : row(0, top, low);
    drops.clear();
    let d = '', before = null;
    for (const s of [...all.filter((v) => v < top - 6), top]) {
      const [x, y] = place(s), joined = before !== null && !(broken && before < BREAK && s > BREAK);
      d += `${joined ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`;
      before = s;
      if (s < top) drops.add('circle', { cx: x, cy: y, r: 4.6, class: 'a solid', style: 'stroke-width:1' });
    }
    svg.set(thread, { d });
    const [rx, ry] = place(Math.min(ringAt(), LONG));
    if (ringAt() <= top) drops.add('circle', { cx: rx, cy: ry, r: 8.5, style: 'stroke:var(--text);stroke-width:2.5' });
    svg.show(bubble, broken === 1);
    // Air where the thread is broken. It stretches when the upper part is pulled away.
    if (broken) { const a = place(BREAK - 4)[1], b = place(BREAK + 4 + Math.min(high, 120))[1]; svg.set(bubble, { x: 89.7, y: b, height: Math.max(12, a - b) }); }
    sugars.clear();
    const at = sweet.getPointAtLength(sugar * DOWN);
    for (let s = 14; s < DOWN - 4; s += 28) { const p = sweet.getPointAtLength(s); if (Math.hypot(p.x - at.x, p.y - at.y) > 13) sugars.add('path', { d: `M${p.x + 5} ${p.y}l-2.5 4.3h-5l-2.5 -4.3l2.5 -4.3h5Z`, class: 'b solid', style: 'stroke-width:1' }); }
    for (const e of marks[0]) svg.set(e, { cx: hand, cy: 48 });
    for (const e of marks[1]) svg.set(e, { cx: at.x, cy: at.y });
  }
  function pull(x) {
    const to = limit(x, FROM, TO), by = to - hand;
    hand = to;
    // Back in the leaf the finger takes hold of the next water. Nothing is pushed down again.
    if (by <= 0) return;
    if (broken) high += by; else low += by;
  }
  stage.drawn(draw);
  stage.numbers(() => (broken ? 'Air in the tube: **the thread is broken**' : `[a:Water] at the root moved up by: **${say(low / 25, 1)} m**`));
  stage.handle({
    at: () => [hand, 48], to: pull, way: 'sideways',
    axes: [{ label: 'Water pulled out of the leaf', min: FROM, max: TO, step: 8, get: () => hand, set: pull, say: (v) => `${say((v - FROM) / (TO - FROM) * 100, 0)}%` }],
  });
  // The place of the sugar follows the finger along its tube.
  function lead(x, y) {
    for (let n = 0; n < 60; n++) {
      const far = (s) => { const p = sweet.getPointAtLength(limit(s, 0, 1) * DOWN); return Math.hypot(p.x - x, p.y - y); };
      const next = [sugar - 0.02, sugar, sugar + 0.02].map((s) => limit(s, 0, 1)).sort((a, b) => far(a) - far(b))[0];
      if (next === sugar) return;
      sugar = next;
    }
  }
  stage.handle({
    at: () => { const p = sweet.getPointAtLength(sugar * DOWN); return [p.x, p.y]; }, to: lead,
    axes: [{ label: 'Sugar, on its way from the leaf', min: 0, max: 1, step: 0.05, get: () => sugar, set: (v) => { sugar = v; }, say: (v) => `${say(v * 100, 0)}% of the way` }],
  });
  const change = (i) => { broken = i; [low, high, hand] = [0, 0, FROM]; };
  stage.choice({ label: 'The thread of water', options: ['Whole thread', 'Air in the tube'], get: () => broken, set: change });
  const draws = (i, times) => () => { change(i); for (let k = 0; k < times; k++) { pull(TO); if (k < times - 1) pull(FROM); } stage.update(); };
  return {
    checks: { pull: () => !broken && low > 100, leaf: () => !broken && ringAt() >= LONG - 60, air: () => broken === 1 && high > 90, sugar: () => sugar > 0.93 },
    solve: { pull: draws(0, 1), leaf: draws(0, 3), air: draws(1, 1), sugar: () => { sugar = 1; stage.update(); } },
    // The task before has pulled once.
    film: { leaf: async (film) => { for (const to of [FROM, TO, FROM, TO]) await film.move([hand, 48], [to, 48], to === TO ? 0.8 : 0.4); } },
  };
});
