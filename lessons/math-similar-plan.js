// A sheet of paper with the plan of a room. A finger pulls the corner of the room. The scale says what a centimeter on the paper means, and a bed and a door of true size follow it.
visual('math-similar-plan', (stage) => {
  const CM = 27, LEFT = 18, TOP = 14, WIDE = 12, TALL = 9, SCALES = [50, 100, 200];
  let scale = 0, w = 6, h = 4; // centimeters on the paper
  const real = (cm) => cm * SCALES[scale] / 100; // meters in the room
  const set = (x, y) => { w = limit(Math.round(x * 2) / 2, 4, WIDE); h = limit(Math.round(y * 2) / 2, 3, TALL - 1); };
  const svg = stage.svg(360, 282, 'A sheet of squared paper with the plan of a room, a bed and a door in it');
  svg.add('rect', { x: LEFT, y: TOP, width: WIDE * CM, height: TALL * CM, class: 'grid', style: 'fill:var(--tile)' });
  for (let i = 1; i < WIDE; i++) svg.add('line', { x1: LEFT + i * CM, x2: LEFT + i * CM, y1: TOP, y2: TOP + TALL * CM, class: 'grid' });
  for (let i = 1; i < TALL; i++) svg.add('line', { y1: TOP + i * CM, y2: TOP + i * CM, x1: LEFT, x2: LEFT + WIDE * CM, class: 'grid' });
  const room = svg.add('rect', { x: LEFT, y: TOP, class: 'a area', style: 'stroke-width:5' });
  const bed = svg.add('rect', { class: 'b area bold' }), pillow = svg.add('rect', { class: 'b' });
  const gap = svg.add('line', { style: 'stroke:var(--card);stroke-width:7;stroke-linecap:butt' }), door = svg.add('path', { class: 'd bold' });
  const wide = svg.add('text', { class: 'a strong middle' }), high = svg.add('text', { class: 'a strong' });
  const mark = svg.add('path', { d: `M${LEFT} ${TOP + TALL * CM + 8}h${CM}m-${CM} -4v8m${CM} -8v8`, class: 'f bold' });
  svg.set(mark);
  const means = svg.add('text', { x: LEFT + CM + 8, y: TOP + TALL * CM + 15 });
  const grip = svg.group(); grip.add('circle', { r: 14, class: 'a halo' }); grip.add('circle', { r: 8, class: 'a grip' });
  stage.drawn(() => {
    const u = CM * 100 / SCALES[scale], R = LEFT + w * CM, B = TOP + h * CM; // u: units for a meter of the room
    svg.set(room, { width: w * CM, height: h * CM });
    // The bed is 2 m by 1 m and the door 0.8 m wide, whatever the scale.
    svg.set(bed, { x: LEFT + 5, y: TOP + 5, width: 2 * u - 5, height: u - 5, rx: 2 });
    svg.set(pillow, { x: LEFT + 5 + 0.1 * u, y: TOP + 5 + 0.12 * u, width: 0.35 * u, height: Math.max(2, 0.76 * u - 5), rx: 2 });
    const from = LEFT + 0.3 * u, l = 0.8 * u;
    svg.set(gap, { x1: from, x2: from + l, y1: B, y2: B });
    svg.set(door, { d: `M${from} ${B}v${-l}A${l} ${l} 0 0 1 ${from + l} ${B}` });
    const low = B + 20 < TOP + TALL * CM + 2, side = R + 50 < 352;
    svg.set(wide, { x: LEFT + w * CM * 0.62, y: low ? B + 20 : B - 12 }, `${say(w)} cm`);
    svg.set(high, { x: side ? R + 9 : R - 52, y: TOP + h * CM * 0.45 }, `${say(h)} cm`);
    svg.set(means, null, `1 cm on the paper is ${SCALES[scale] >= 100 ? `${SCALES[scale] / 100} m` : '50 cm'} in the room`);
    svg.set(grip.root, { transform: `translate(${R} ${B})` });
  });
  stage.numbers(() => `The [a:room] is **${say(real(w))} m** by **${say(real(h))} m**`);
  stage.handle({ at: () => [LEFT + w * CM, TOP + h * CM], to: (x, y) => set((x - LEFT) / CM, (y - TOP) / CM), axes: [
    { label: 'The width on the paper, in centimeters', min: 4, max: WIDE, step: 0.5, get: () => w, set: (v) => set(v, h) },
    { label: 'The height on the paper, in centimeters', min: 3, max: TALL - 1, step: 0.5, get: () => h, set: (v) => set(w, v) }] });
  stage.choice({ label: 'Scale', options: ['1 : 50', '1 : 100', '1 : 200'], get: () => scale, set: (v) => { scale = v; } });
  const go = (...to) => () => { [scale, w, h] = to; stage.update(); }, is = (...to) => () => !stage.held && [scale, w, h].every((v, i) => v === to[i]);
  return { checks: { room: is(0, 8, 6), half: is(1, 4, 3), hall: is(2, 8, 6) }, solve: { room: go(0, 8, 6), half: go(1, 4, 3), hall: go(2, 8, 6) } };
});
