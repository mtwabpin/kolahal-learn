// Five weights on a chain, and the same line turned over as an arch of straight bars. A finger makes each weight larger or smaller.
visual('engineering-arches-chain', (stage) => {
  // Seven points, 2 m apart, on a span of 12 m. The chain is always let out until it hangs 2.5 m deep. A weight is a number of stones of 10 kN.
  const LEFT = 12, BAY = 56, UNIT = 28, DEEP = 2.5, LEVEL = 102, FOOT = 300, STEP = 15, MOST = 6, weights = [1, 4, 2, 5, 1];
  const X = (k) => LEFT + k * BAY, all = () => weights.reduce((s, w) => s + w, 0);
  /** The moment of a plain beam under these weights, at the seven points, in kN m. A chain hangs in this shape, as it can't hold a moment itself. */
  function moments() {
    const first = weights.reduce((s, w, i) => s + w * 10 * (5 - i) / 6, 0);
    return Array.from({ length: 7 }, (_, k) => first * 2 * k - weights.reduce((s, w, i) => s + (i + 1 < k ? w * 10 * 2 * (k - i - 1) : 0), 0));
  }
  const shape = () => { const m = moments(), top = Math.max(...m); return m.map((v) => v / top); };
  const round5 = [0, 1, 2, 3, 2, 1, 0].map((k) => Math.sqrt(1 - ((3 - k) / 3) ** 2));

  const svg = stage.svg(360, 332, 'A chain with five weights, and above it an arch of straight bars with the same shape turned over');
  const half = UNIT * DEEP;
  svg.add('path', { d: `M${X(0)} ${LEVEL - 6}A${3 * BAY} ${half} 0 0 1 ${X(6)} ${LEVEL - 6}`, class: 'f dashed' });
  const arch = svg.add('path', { class: 'b', style: 'stroke-width:8;stroke-linejoin:round;stroke-linecap:round' }), pins = Array.from({ length: 5 }, () => svg.add('circle', { r: 4, class: 'b dot' }));
  for (const k of [0, 6]) svg.add('path', { d: `M${X(k) - 9} ${LEVEL + 10}H${X(k) + 9}L${X(k)} ${LEVEL - 6}Z`, class: 'f area' });
  const chain = svg.add('path', { class: 'a bold' }), knots = Array.from({ length: 5 }, () => svg.add('circle', { r: 4, class: 'a dot' }));
  const ropes = weights.map(() => svg.add('path', { class: 'a' })), boxes = weights.map(() => svg.add('rect', { width: 30, rx: 3, class: 'e area' }));
  const grips = weights.map(() => [svg.add('circle', { r: 14, class: 'e halo' }), svg.add('circle', { r: 8, class: 'e grip' })]);
  const says = weights.map((_, i) => svg.add('text', { x: X(i + 1), y: 327, class: 'middle' }));

  const top = (i) => FOOT - weights[i] * STEP;
  function draw() {
    const s = shape(), line = (way, from) => s.map((v, k) => `${k ? 'L' : 'M'}${X(k)} ${round(from + way * v * half, 1)}`).join('');
    svg.set(arch, { d: line(-1, LEVEL - 6) });
    svg.set(chain, { d: line(1, LEVEL + 10) });
    weights.forEach((w, i) => {
      const x = X(i + 1), y = LEVEL + 10 + s[i + 1] * half;
      svg.set(pins[i], { cx: x, cy: LEVEL - 6 - s[i + 1] * half });
      svg.set(knots[i], { cx: x, cy: y });
      svg.set(ropes[i], { d: `M${x} ${round(y, 1)}V${top(i)}` });
      svg.show(ropes[i], w > 0);
      svg.set(boxes[i], { x: x - 15, y: top(i), height: w * STEP });
      for (const g of grips[i]) svg.set(g, { cx: x, cy: top(i) });
      svg.set(says[i], {}, `${w * 10}`);
    });
  }
  stage.drawn(draw);
  stage.numbers(() => `Weights in kN | [a:Pull] and [b:push] to the side: ${is(Math.max(...moments()) / DEEP, 0)} kN`);
  weights.forEach((_, i) => {
    // One weight at least stays on the chain: without any it has no shape.
    const put = (v) => { weights[i] = limit(Math.round(v), all() - weights[i] ? 0 : 1, MOST); };
    stage.handle({
      at: () => [X(i + 1), top(i)], way: 'upright', to: (x, y) => put((FOOT - y) / STEP),
      axes: [{ label: `Weight ${i + 1}`, min: 0, max: MOST, step: 1, get: () => weights[i], set: put, say: (v) => `${v * 10} kN` }],
    });
  });
  const put = (...list) => () => { list.forEach((w, i) => { weights[i] = w; }); stage.update(); };
  return {
    checks: {
      middle: () => !stage.held && weights[2] > 0 && all() === weights[2],
      equal: () => !stage.held && weights.every((w) => w === weights[0]),
      round: () => !stage.held && shape().every((v, k) => Math.abs(v - round5[k]) < 0.021),
    },
    solve: { middle: put(0, 0, 2, 0, 0), equal: put(2, 2, 2, 2, 2), round: put(5, 1, 1, 1, 5) },
  };
});
