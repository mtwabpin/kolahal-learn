// What lets the current through? A battery and a lamp with two free ends of wire, which a finger puts on a spoon, a coated wire, a key and an eraser.
// The lamp lights up when metal leads all the way from one end to the other.
visual('primary-lamp-test', (stage) => {
  const W = 360, H = 326, SPOON = 150, WIRE = 216, LOW = 284;
  const bend = (x) => WIRE + 9 * Math.sin((x - 30) / 300 * TAU);
  const inside = (x, y, [l, t, r, b], more = 7) => x > l - more && x < r + more && y > t - more && y < b + more;
  // The first that is under a point counts. `piece` is one piece of metal.
  const THINGS = [
    { is: 'metal', piece: 'spoon', at: (x, y) => Math.hypot((x - 74) / 48, (y - SPOON) / 30) < 1 || inside(x, y, [110, SPOON - 6, 168, SPOON + 6]) },
    { is: 'wood', at: (x, y) => inside(x, y, [172, SPOON - 12, 328, SPOON + 12], 4) },
    { is: 'metal', piece: 'wire', at: (x, y) => (inside(x, y, [26, 0, 84, H], 4) || inside(x, y, [276, 0, 334, H], 4)) && Math.abs(y - bend(x)) < 16 },
    { is: 'plastic', at: (x, y) => x > 84 && x < 276 && Math.abs(y - bend(x)) < 17 },
    { is: 'metal', piece: 'key', at: (x, y) => Math.hypot(x - 54, y - LOW) < 32 || inside(x, y, [76, LOW - 5, 166, LOW + 14]) },
    { is: 'rubber', at: (x, y) => inside(x, y, [212, LOW - 20, 322, LOW + 20], 4) },
  ];
  const ends = [{ name: 'Left end', way: 1, x: 64, y: 92 }, { name: 'Right end', way: -1, x: 296, y: 92 }];
  const tip = (e) => [e.x + e.way * 19, e.y + 23], under = (e) => THINGS.find((t) => t.at(...tip(e)));
  const apart = () => { const [a, b] = ends.map(tip); return Math.hypot(a[0] - b[0], a[1] - b[1]); };
  /** The piece of metal that joins the two ends, 'tips' when they touch each other, or nothing. */
  const joined = () => { const [a, b] = ends.map(under); return a?.piece && a.piece === b?.piece ? a.piece : apart() < 10 ? 'tips' : null; };

  const svg = stage.svg(W, H, 'A battery and a lamp with two free ends of wire. Below lie a spoon with a wooden handle, a wire in plastic, a key and an eraser');
  // The things on the table.
  svg.add('path', { d: `M166 ${SPOON - 11}H316Q328 ${SPOON - 11} 328 ${SPOON}T316 ${SPOON + 11}H166Z`, class: 'b area bold' });
  const METAL = 'fill:color-mix(in srgb, var(--muted) 45%, var(--card));stroke:var(--text)';
  svg.add('path', { d: `M168 ${SPOON - 5}H112C102 ${SPOON - 24} 32 ${SPOON - 34} 32 ${SPOON}S102 ${SPOON + 24} 112 ${SPOON + 5}H168Z`, class: 'bold', style: METAL });
  const along = (from, to) => Array.from({ length: 31 }, (_, i) => { const x = from + (to - from) * i / 30; return `${round(x, 1)} ${round(bend(x), 1)}`; }).join('L');
  svg.add('path', { d: `M${along(26, 334)}`, style: 'stroke:var(--text);stroke-width:8' });
  svg.add('path', { d: `M${along(26, 334)}`, style: 'stroke:color-mix(in srgb, var(--muted) 45%, var(--card));stroke-width:5' });
  svg.add('path', { d: `M${along(92, 268)}`, class: 'c', style: 'stroke-width:22' });
  svg.add('path', { d: `M76 ${LOW - 5}A24 24 0 1 0 76 ${LOW + 5}H130V${LOW + 17}H140V${LOW + 5}H148V${LOW + 17}H160V${LOW + 5}H166V${LOW - 5}ZM46 ${LOW}a7 7 0 1 1 0 .1`, class: 'bold', style: `${METAL};fill-rule:evenodd` });
  svg.add('rect', { x: 212, y: LOW - 20, width: 110, height: 40, rx: 9, class: 'd area bold' });
  // The battery, the lamp, and the wires to the ends.
  const cords = ends.map(() => svg.add('path', { class: 'f', style: 'stroke-width:5' }));
  // Under the battery and the names, so that these can be read.
  const dots = svg.add('path', { class: 'a' });
  svg.add('text', { x: 250, y: SPOON + 5, class: 'middle strong' }, 'wood');
  svg.add('text', { x: 72, y: SPOON + 5, class: 'middle strong' }, 'metal');
  svg.add('text', { x: 180, y: WIRE + 5, class: 'middle on', style: 'font-size:15px' }, 'plastic');
  svg.add('text', { x: 112, y: LOW - 14, class: 'middle strong' }, 'metal');
  svg.add('text', { x: 267, y: LOW + 5, class: 'middle strong' }, 'rubber');
  svg.add('path', { d: 'M176 36H218', class: 'f', style: 'stroke-width:5' });
  svg.add('rect', { x: 94, y: 20, width: 74, height: 32, rx: 6, style: 'fill:var(--card);stroke:none' });
  svg.add('rect', { x: 94, y: 20, width: 74, height: 32, rx: 6, class: 'f area bold' });
  svg.add('rect', { x: 168, y: 29, width: 8, height: 14, rx: 2, class: 'f solid' });
  svg.add('text', { x: 106, y: 41, class: 'strong middle' }, '−');
  svg.add('text', { x: 156, y: 41, class: 'strong middle' }, '+');
  const rays = svg.add('path', { d: Array.from({ length: 12 }, (_, i) => { const a = (i + 0.5) / 12 * TAU, c = Math.cos(a), s = Math.sin(a); return `M${238 + 26 * c} ${36 + 26 * s}L${238 + 34 * c} ${36 + 34 * s}`; }).join(''), class: 'b bold' });
  svg.add('circle', { cx: 238, cy: 36, r: 20, style: 'fill:var(--card);stroke:none' });
  const lamp = svg.add('circle', { cx: 238, cy: 36, r: 20 }), thread = svg.add('path', { d: 'M218 36h10l5-8 5 16 5-16 5 16 3-8h7' });
  const tips = ends.map(() => svg.add('path', { class: 'heavy', style: 'stroke:var(--text)' }));
  const grips = ends.map(() => [svg.add('circle', { r: 20, class: 'e halo' }), svg.add('circle', { r: 12, class: 'e grip' })]);
  let moved = 0;

  const START = [[94, 36], [258, 36]];
  const pull = (e, i) => { const [sx, sy] = START[i], out = -e.way; return [[sx, sy], [sx + out * 60, sy], [e.x + out * 14, e.y - 46], [e.x, e.y]]; };
  const text = (list) => list.map((p) => p.join(' ')).join(' ');
  /** The way of the current: out of +, through the lamp, the right end, the thing, the left end and back. */
  function way() {
    const [l, r] = ends, [lp, rp] = ends.map(pull), [a, b] = ends.map(tip), by = joined() === 'wire' ? `L${along(b[0], a[0])}` : '';
    return `M94 36H228l5-8 5 16 5-16 5 16 3-8H258C${text(rp.slice(1))}L${b.join(' ')}${by}L${a.join(' ')}L${l.x} ${l.y}C${text([lp[2], lp[1], lp[0]])}`;
  }
  function draw() {
    const on = Boolean(joined());
    svg.show(rays, on);
    svg.set(lamp, { class: on ? 'b area bold' : 'f bold' });
    svg.set(thread, { class: on ? 'b bold' : 'f bold' });
    ends.forEach((e, i) => {
      const p = pull(e, i), [tx, ty] = tip(e);
      svg.set(cords[i], { d: `M${p[0].join(' ')}C${text(p.slice(1))}` });
      svg.set(tips[i], { d: `M${e.x} ${e.y}L${tx} ${ty}` });
      for (const g of grips[i]) svg.set(g, { cx: e.x, cy: e.y });
    });
    svg.show(dots, on);
    if (on) svg.set(dots, { d: way(), style: `stroke-width:7;stroke-dasharray:.1 17.9;stroke-dashoffset:${-moved}` });
  }
  const motion = stage.motion((s) => { moved = (moved + s * 45) % 18; draw(); }, { go: false, held: false });
  const look = () => { if (!joined()) motion.rest(); else if (!motion.on && !stage.calm) motion.go(); };
  const MOST = [[10, 300], [60, 350]], HIGH = [82, 282];
  /** The two held parts keep their distance, so that a finger always finds each of them. */
  const put = (i, x, y) => {
    const [l, r] = ends;
    ends[i].y = limit(y, ...HIGH);
    ends[i].x = i ? limit(x, Math.max(MOST[1][0], l.x + 44), MOST[1][1]) : limit(x, MOST[0][0], Math.min(MOST[0][1], r.x - 44));
    look();
  };
  stage.drawn(draw);
  stage.numbers(() => `Left: ${under(ends[0])?.is ?? 'nothing'} | Right: ${under(ends[1])?.is ?? 'nothing'} | The lamp ${joined() ? 'lights up' : 'is dark'}`);
  ends.forEach((e, i) => stage.handle({
    at: () => [e.x, e.y], to: (x, y) => put(i, x, y),
    axes: [
      { label: `${e.name}, left and right`, min: MOST[i][0], max: MOST[i][1], step: 5, get: () => e.x, set: (v) => put(i, v, e.y), say: () => under(e)?.is ?? 'nothing' },
      { label: `${e.name}, up and down`, min: HIGH[0], max: HIGH[1], step: 5, get: () => e.y, set: (v) => put(i, e.x, v), say: () => under(e)?.is ?? 'nothing' },
    ],
  }));
  const set = (a, b) => () => { put(1, 350, ends[1].y); put(0, ...a); put(1, ...b); stage.update(); };
  const both = (piece) => ends.every((e) => under(e)?.piece === piece);
  return {
    checks: {
      spoon: () => both('spoon'),
      other: () => { const [a, b] = ends.map(under); return Boolean(a && b) && (a.is === 'metal') !== (b.is === 'metal'); },
      wire: () => both('wire') && Math.abs(tip(ends[0])[0] - tip(ends[1])[0]) > 190,
    },
    solve: { spoon: set([40, 128], [166, 128]), other: set([40, 128], [270, 128]), wire: set([30, 198], [326, 184]) },
  };
});
