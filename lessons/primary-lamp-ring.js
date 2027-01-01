// A way round for the current: a battery, a lamp and two wires with a free end each. An end holds on to the metal around the foot of the lamp, or to its tip.
// The lamp lights up only when one wire is at each. With both at the same metal the current goes round without the lamp, and the battery gets hot: no task asks for that, since it isn't to be tried.
visual('primary-lamp-ring', (stage) => {
  const W = 360, H = 312, X = 180, Y = 74, R = 42, NEAR = 24;
  // Where the held part of the left wire is when its tip touches: the metal around the foot, or the tip of the lamp. The right wire is its mirror image.
  const SIDE = [127, 142], TIP = [150, 179], REACH = [25, -12];
  const wires = [{ name: 'Left wire', way: -1, end: [92, 270], x: 62, y: 186 }, { name: 'Right wire', way: 1, end: [276, 270], x: 298, y: 186 }];
  const mirror = (w, [x, y]) => [w.way < 0 ? x : W - x, y];
  /** What a wire touches: 'side', 'tip' or nothing. */
  const touches = (w) => [['side', SIDE], ['tip', TIP]].map(([name, p]) => [name, Math.hypot(w.x - mirror(w, p)[0], w.y - p[1])]).filter(([, d]) => d < NEAR).sort((a, b) => a[1] - b[1])[0]?.[0] ?? null;
  const held = (w) => { const t = touches(w); return t ? mirror(w, t === 'side' ? SIDE : TIP) : [w.x, w.y]; };
  const state = () => {
    const [l, r] = wires.map(touches);
    return l && r ? (l === r ? 'past' : 'lit') : l || r ? 'one' : 'none';
  };

  const svg = stage.svg(W, H, 'A battery, a lamp above it, and a wire from each end of the battery. The other ends of the wires are free');
  const rays = svg.add('path', { d: Array.from({ length: 12 }, (_, i) => { const a = (i + 0.5) / 12 * TAU, c = Math.cos(a), s = Math.sin(a); return s > 0.9 ? '' : `M${X + 51 * c} ${Y + 51 * s}L${X + 63 * c} ${Y + 63 * s}`; }).join(''), class: 'b heavy' });
  const glass = svg.add('circle', { cx: X, cy: Y, r: R });
  const thread = svg.add('path', { d: 'M168 112V74l6-9 6 9 6-9 6 9V112', class: 'f bold' });
  svg.add('rect', { x: 152, y: 110, width: 56, height: 44, rx: 5, style: 'fill:var(--card)' });
  svg.add('rect', { x: 152, y: 110, width: 56, height: 44, rx: 5, class: 'f area bold' });
  svg.add('path', { d: 'M153 126l54-6M153 138l54-6M153 149l54-6', class: 'f' });
  svg.add('path', { d: 'M168 158H192L187 170H173Z', class: 'f solid' });
  // The battery.
  const body = svg.add('rect', { x: 92, y: 246, width: 174, height: 48, rx: 8 });
  svg.add('rect', { x: 266, y: 260, width: 10, height: 20, rx: 2, class: 'f solid' });
  svg.add('text', { x: 108, y: 268, class: 'strong middle', style: 'font-size:22px' }, '−');
  svg.add('text', { x: 250, y: 268, class: 'strong middle', style: 'font-size:22px' }, '+');
  const words = svg.add('text', { x: 179, y: 268, class: 'strong middle' });
  const cords = wires.map(() => svg.add('path', { class: 'f', style: 'stroke-width:6' }));
  const tips = wires.map(() => svg.add('path', { class: 'f heavy', style: 'stroke:var(--text)' }));
  const dots = svg.add('path', { class: 'a' });
  const grips = wires.map(() => [svg.add('circle', { r: 20, class: 'e halo' }), svg.add('circle', { r: 12, class: 'e grip' })]);
  let moved = 0;

  const cord = (w) => { const [x, y] = held(w), [ex, ey] = w.end; return [[ex, ey], [ex + w.way * 66, ey], [x + w.way * 64, y + 44], [x, y]]; };
  const curve = (p) => `${p[1].join(' ')} ${p[2].join(' ')} ${p[3].join(' ')}`;
  const tip = (w) => { const [x, y] = held(w); return [x - w.way * REACH[0], y + REACH[1]]; };
  /** The way of the current, from the battery's + around to its −, and through the battery. */
  function way() {
    const [l, r] = wires, [lc, rc] = [cord(l), cord(r)], lamp = state() !== 'lit' ? ''
      : touches(r) === 'tip' ? 'L180 158L192 112V74l-6-9-6 9-6-9-6 9V112' : 'L192 112V74l-6-9-6 9-6-9-6 9V112L180 158';
    return `M${r.end.join(' ')}C${curve(rc)}L${tip(r).join(' ')}${lamp}L${tip(l).join(' ')}L${lc[3].join(' ')}C${[lc[2], lc[1], lc[0]].map((p) => p.join(' ')).join(' ')}L102 283H256L${r.end.join(' ')}`;
  }
  function draw() {
    const now = state(), round = now === 'lit' || now === 'past';
    svg.show(rays, now === 'lit');
    svg.set(glass, { class: now === 'lit' ? 'b area bold' : 'f bold' });
    svg.set(thread, { class: now === 'lit' ? 'b heavy' : 'f bold' });
    svg.set(body, { class: now === 'past' ? 'c area bold' : 'f area bold' });
    svg.set(words, { class: `${now === 'past' ? 'c ' : ''}strong middle` }, now === 'past' ? 'gets hot' : 'battery');
    wires.forEach((w, i) => {
      const [x, y] = held(w), [tx, ty] = tip(w);
      svg.set(cords[i], { d: `M${w.end.join(' ')}C${curve(cord(w))}` });
      svg.set(tips[i], { d: `M${x} ${y}L${tx} ${ty}` });
      for (const g of grips[i]) svg.set(g, { cx: x, cy: y });
    });
    svg.show(dots, round);
    if (round) svg.set(dots, { d: way(), style: `stroke-width:8;stroke-dasharray:.1 19.9;stroke-dashoffset:${-moved}` });
  }
  const motion = stage.motion((s) => { moved = (moved + s * 50) % 20; draw(); }, { go: false, held: false });
  const look = () => { const round = ['lit', 'past'].includes(state()); if (!round) motion.rest(); else if (!motion.on && !stage.calm) motion.go(); };
  // The ends stay left and right of the lamp, so that they never lie on each other.
  const pull = (w, x, y) => { [w.x, w.y] = [w.way < 0 ? limit(x, 24, 152) : limit(x, 208, 336), limit(y, 40, 224)]; look(); };
  stage.drawn(draw);
  stage.numbers(() => ({ none: 'The path is open | The lamp is dark', one: 'One wire touches | The lamp is dark', lit: 'The path is closed | The lamp lights up', past: 'The battery gets hot | The lamp is dark' })[state()]);
  for (const w of wires) {
    stage.handle({
      at: () => held(w), to: (x, y) => pull(w, x, y),
      axes: [
        { label: `${w.name}, left and right`, min: w.way < 0 ? 24 : 208, max: w.way < 0 ? 152 : 336, step: 4, get: () => w.x, set: (v) => pull(w, v, w.y), say: () => touches(w) ?? 'free' },
        { label: `${w.name}, up and down`, min: 40, max: 224, step: 4, get: () => w.y, set: (v) => pull(w, w.x, v), say: () => touches(w) ?? 'free' },
      ],
    });
  }
  const put = (...to) => () => { to.forEach((p, i) => { if (p) pull(wires[i], ...mirror(wires[i], p)); }); stage.update(); };
  // Where the left wire was when the lamp lit up first: to swap them is the other way round.
  let first = 'side';
  return {
    checks: {
      touch: () => state() === 'one',
      light: () => { const on = state() === 'lit'; if (on) first = touches(wires[0]); return on; },
      swap: () => state() === 'lit' && touches(wires[0]) !== first,
    },
    solve: { touch: put(SIDE), light: put(SIDE, TIP), swap: () => (first === 'side' ? put(TIP, SIDE) : put(SIDE, TIP))() },
    // One wire goes away first, so that the two never meet at the same metal.
    film: { swap: async (film) => { await film.set(0, 70, 190); await film.set(1, ...mirror(wires[1], SIDE)); await film.set(0, ...TIP); await film.wait(0.8); } },
  };
});
