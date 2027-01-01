// A vernier caliper, enlarged: ten parts of the slide are as long as nine millimeters of the scale. So at each tenth of a millimeter
// another line of the slide meets a line of the scale, and that line counts the tenths.
visual('physics-sure-vernier', (stage) => {
  const U = 20.5, LEFT = 22, EDGE = 96, LAST = 6.9, THINGS = [0, 2.4, 3.7]; // units for a millimeter; how thick the coin and the nail are
  let open = 2, thing = 0; // how far the jaws are open, in mm, and what is between them

  // ---- The numbers ----
  const tenths = () => Math.round(open * 10) % 10, whole = () => Math.floor(Math.round(open * 10) / 10);
  const put = (v) => { open = limit(snap(v, 0.1), THINGS[thing], LAST); };
  const X = (mm) => LEFT + mm * U;

  const svg = stage.svg(360, 236, 'A vernier caliper, enlarged. The slide has a scale of its own under the scale of millimeters');
  // The beam with the scale of millimeters, and the jaw that stays.
  svg.add('path', { d: `M0 30H360V${EDGE}H${LEFT}V222H8Q0 222 0 214Z`, class: 'f area', style: 'fill-opacity:.18' });
  for (let i = 0; i <= 16; i++) {
    svg.add('line', { x1: X(i), x2: X(i), y1: EDGE, y2: EDGE - (i % 5 ? 20 : 27), style: 'stroke:var(--text);stroke-width:1.6' });
    if (i < 16) svg.add('text', { x: X(i), y: EDGE - 33, class: 'middle' }, i);
  }
  svg.add('text', { x: 352, y: 46, class: 'end' }, 'millimeters');
  const coin = svg.add('rect', { x: LEFT, y: 158, width: THINGS[1] * U, height: 62, rx: 4, class: 'b area' }), nail = svg.add('circle', { cx: X(THINGS[2] / 2), cy: 190, r: THINGS[2] * U / 2, class: 'b area' });
  // The slide, drawn with its 0 at x = 0.
  const slide = svg.group();
  slide.add('path', { d: `M0 ${EDGE}H${9 * U + 12}V150H40V214Q40 222 32 222H0Z`, class: 'a area' });
  const lines = Array.from({ length: 11 }, (_, i) => {
    slide.add('line', { x1: i * 0.9 * U, x2: i * 0.9 * U, y1: EDGE, y2: EDGE + (i % 5 ? 18 : 25), class: 'a', style: 'stroke-width:1.6' });
    return slide.add('text', { x: i * 0.9 * U + (i ? 0 : 6), y: EDGE + 42, class: 'a middle' }, i % 5 ? '' : i);
  });
  const meets = svg.add('line', { y1: EDGE - 28, y2: EDGE + 26, class: 'c heavy' }), number = svg.add('text', { y: EDGE + 42, class: 'c strong middle' });
  const halo = svg.add('circle', { cy: 190, r: 14, class: 'a halo' }), grip = svg.add('circle', { cy: 190, r: 8, class: 'a grip' });

  function draw() {
    const k = tenths(), at = X(open + k * 0.9);
    svg.set(slide.root, { transform: `translate(${round(X(open))} 0)` });
    lines.forEach((t, i) => svg.show(t, i !== k));
    svg.set(meets, { x1: at, x2: at });
    svg.set(number, { x: at + (k ? 0 : 6) }, k);
    svg.show(coin, thing === 1);
    svg.show(nail, thing === 2);
    for (const e of [halo, grip]) svg.set(e, { cx: X(open) + 20 });
  }
  stage.drawn(draw);
  stage.numbers(() => `${whole()} mm and [c:${tenths()}] tenths: **${open.toFixed(1)} mm**`);
  stage.handle({ at: () => [X(open) + 20, 190], to: (x) => put((x - 20 - LEFT) / U), way: 'sideways', axes: [{ label: 'How far the jaws are open', min: 0, max: LAST, step: 0.1, get: () => open, set: put, say: (v) => `${v.toFixed(1)} mm` }] });
  // A finger moves the slide by a tenth only with luck: real calipers have a small wheel for that.
  stage.stepper({ label: 'Small wheel', color: 'a', min: 0, max: LAST, step: 0.1, get: () => open, set: put, say: (v) => `${v.toFixed(1)} mm` });
  stage.choice({ label: 'Between the jaws', options: ['Empty', 'Coin', 'Nail'], get: () => thing, set: (v) => { if (v !== thing) { thing = v; put(Math.max(open, v ? THINGS[v] + 1.5 : 0)); } } });
  const is10 = (v) => Math.round(open * 10) === v && !stage.held, go = (t, v) => () => { thing = t; put(v); stage.update(); };
  return {
    checks: { five: () => is10(50), more: () => is10(53), coin: () => thing === 1 && is10(24) },
    solve: { five: go(0, 5), more: go(0, 5.3), coin: go(1, 2.4) },
  };
});
