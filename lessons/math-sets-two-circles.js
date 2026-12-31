// Two sets as circles: numbers are dragged to where they belong. A choice then lights up a part of the plane, such as what is in
// both, and the numbers in it.
visual('math-sets-two-circles', (stage) => {
  const A = [134, 120], B = [226, 120], R = 88, W = 360, H = 306, ROOM = 48; // ROOM: how far two numbers keep apart
  const inA = (x, y) => Math.hypot(x - A[0], y - A[1]) < R, inB = (x, y) => Math.hypot(x - B[0], y - B[1]) < R;
  const PARTS = [
    { name: 'A ∪ B', has: (a, b) => a || b }, { name: 'A ∩ B', has: (a, b) => a && b },
    { name: 'A ∖ B', has: (a, b) => a && !b }, { name: 'not A', has: (a) => !a },
  ];
  const chips = [2, 3, 4, 6, 7, 9, 12].map((n, i) => ({ n, x: 28 + i * 50.6, y: 274, wasX: 0, wasY: 0 }));
  let part = 0;
  const right = (c) => inA(c.x, c.y) === (c.n % 2 === 0) && inB(c.x, c.y) === (c.n % 3 === 0);

  const svg = stage.svg(W, H, 'Two circles that overlap, A for even numbers and B for multiples of 3, and seven numbers to put into them');
  // The four pieces of the picture, so that any of them can be lit: only A, both, only B, and what is outside.
  const reach = Math.sqrt(R * R - 46 * 46), top = A[1] - reach, low = A[1] + reach, arc = (large, sweep, y) => `A${R} ${R} 0 ${large} ${sweep} 180 ${round(y)}`;
  const start = `M180 ${round(top)}`;
  const shapes = [
    [true, false, `${start}${arc(1, 0, low)}${arc(0, 1, top)}Z`], [true, true, `${start}${arc(0, 1, low)}${arc(0, 1, top)}Z`],
    [false, true, `${start}${arc(1, 1, low)}${arc(0, 0, top)}Z`], [false, false, `M12 4H348a8 8 0 0 1 8 8V290a8 8 0 0 1-8 8H12a8 8 0 0 1-8-8V12a8 8 0 0 1 8-8Z${start}${arc(1, 0, low)}${arc(1, 0, top)}Z`],
  ].map(([a, b, d]) => [a, b, svg.add('path', { d, class: 'e area plain', style: 'fill-rule:evenodd' })]);
  svg.add('rect', { x: 4, y: 4, width: W - 8, height: H - 12, rx: 8, class: 'f' });
  svg.add('circle', { cx: A[0], cy: A[1], r: R, class: 'a bold' });
  svg.add('circle', { cx: B[0], cy: B[1], r: R, class: 'b bold' });
  svg.add('text', { x: 14, y: 26, class: 'a strong' }, 'A: even');
  svg.add('text', { x: W - 14, y: 26, class: 'b strong end' }, 'B: multiples of 3');
  const drawn = chips.map(() => ({ ring: svg.add('circle', { r: 17 }), text: svg.add('text', { class: 'strong middle', style: 'stroke:none' }) }));

  /** The nearest place on the same side of both circles that has room for it: two numbers never lie on each other. */
  function settle(c) {
    const others = chips.filter((o) => o !== c), a = inA(c.x, c.y), b = inB(c.x, c.y);
    // A number is wholly in a circle or wholly out of it, so that there is no doubt.
    const clear = (x, y) => [A, B].every(([cx, cy]) => Math.abs(Math.hypot(x - cx, y - cy) - R) >= 18) && inA(x, y) === a && inB(x, y) === b;
    let best = null;
    for (let x = 24; x <= W - 24; x += 4) {
      for (let y = 24; y <= H - 28; y += 4) {
        const d = Math.hypot(x - c.x, y - c.y);
        if ((!best || d < best[0]) && clear(x, y) && !(y < 44 && (x < 90 || x > 220)) && others.every((o) => Math.hypot(o.x - x, o.y - y) >= ROOM)) best = [d, x, y];
      }
    }
    if (best) [, c.x, c.y] = best; else [c.x, c.y] = [c.wasX, c.wasY];
  }
  stage.drawn(() => {
    // A number that was moved is put down once the finger is gone.
    if (!stage.held) for (const c of chips) if (c.moved) { settle(c); c.moved = false; }
    const lit = PARTS[part].has;
    for (const [a, b, shape] of shapes) svg.show(shape, lit(a, b));
    chips.forEach((c, i) => {
      const on = lit(inA(c.x, c.y), inB(c.x, c.y)), { ring, text } = drawn[i];
      svg.set(ring, { cx: c.x, cy: c.y, class: on ? 'e solid' : 'f', style: on ? null : 'fill:var(--card)' });
      svg.set(text, { x: c.x, y: c.y + 5, style: `stroke:none;fill:var(--${on ? 'card' : 'text'})` }, c.n);
    });
  });
  stage.numbers(() => {
    const list = chips.filter((c) => PARTS[part].has(inA(c.x, c.y), inB(c.x, c.y))).map((c) => c.n), good = chips.filter(right).length;
    return `[e:${PARTS[part].name}] = {${list.join(', ')}} | ${good === chips.length ? 'every number is right' : `${good} of ${chips.length} are right`}`;
  });
  chips.forEach((c) => {
    const to = (x, y) => {
      if (!c.moved) [c.wasX, c.wasY] = [c.x, c.y];
      [c.x, c.y, c.moved] = [limit(x, 22, W - 22), limit(y, 22, H - 26), true];
    };
    stage.handle({
      at: () => [c.x, c.y], to,
      axes: [{ label: `${c.n}, sideways`, min: 22, max: W - 22, step: 20, get: () => c.x, set: (v) => to(v, c.y) }, { label: `${c.n}, up and down`, min: 22, max: H - 26, step: 20, get: () => H - 4 - c.y, set: (v) => to(c.x, H - 4 - v) }],
    });
  });
  stage.choice({ label: 'What is lit', options: PARTS.map((p) => p.name), get: () => part, set: (i) => { part = i; } });
  const PLACES = { 2: [82, 92], 4: [82, 148], 3: [278, 92], 9: [278, 148], 6: [180, 96], 12: [180, 144], 7: [180, 250] };
  const sort = (i) => () => { for (const c of chips) { [c.x, c.y] = PLACES[c.n]; c.moved = false; } part = i; stage.update(); };
  const sorted = () => !stage.held && chips.every(right);
  return {
    checks: { sorted, both: () => sorted() && part === 1, never: () => sorted() && part === 3 },
    solve: { sorted: sort(0), both: sort(1), never: sort(3) },
  };
});
