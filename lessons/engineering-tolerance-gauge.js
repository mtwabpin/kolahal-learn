// Six shafts and a gauge with two gaps, one below the other. A good shaft goes through the first and stops at the second.
visual('engineering-tolerance-gauge', (stage) => {
  // Sizes in thousandths of a mm above 19.910 mm, one unit of the drawing each: so 90 is 20.000 mm, and differences are drawn about 220 times as large as the shafts.
  const GO = 90, STOP = 70, SIZES = [79, 96, 63, 87, 66, 74], CX = 112, TOP = 96, STEP = 146, LOW = 196, START = 46, END = 246;
  let now = 0, y = START, tested = SIZES.map(() => false);
  /** How deep the shaft d gets: it rests on the corners of a gap that is too narrow. */
  const rest = (d) => { const on = (gap, edge) => edge - Math.sqrt((d / 2) ** 2 - (gap / 2) ** 2); return d > GO ? on(GO, TOP) : d > STOP ? on(STOP, STEP) : END; };
  const verdict = (d) => (d > GO ? 'too thick' : d > STOP ? 'good' : 'too thin');
  const mm = (d) => (19.91 + d / 1000).toFixed(3);

  const svg = stage.svg(360, 300, 'A gauge with a wide gap above and a narrow gap below, a round shaft over it, and a list of six shafts');
  svg.add('path', { d: `M${CX - GO / 2} ${TOP}V${STEP}H${CX - STOP / 2}V${LOW}H10V${TOP}Z M${CX + GO / 2} ${TOP}V${STEP}H${CX + STOP / 2}V${LOW}H214V${TOP}Z`, class: 'f', style: 'fill:var(--c);fill-opacity:.35' });
  svg.add('text', { x: 16, y: TOP + 29, class: 'strong' }, 'go'); svg.add('text', { x: 16, y: STEP + 29, class: 'strong' }, 'no-go');
  const pin = svg.add('circle', { cx: CX, class: 'a bold', style: 'fill:var(--c);fill-opacity:.45' }), halo = svg.add('circle', { cx: CX, r: 14, class: 'e halo' }), grip = svg.add('circle', { cx: CX, r: 8, class: 'e grip' });
  const rows = SIZES.map((_, i) => {
    const t = 30 + i * 46;
    return { box: svg.add('rect', { x: 232, y: t - 20, width: 120, height: 42, rx: 10, class: 'e' }), name: svg.add('text', { x: 244, y: t + 6, class: 'strong' }, i + 1), what: svg.add('text', { x: 264, y: t - 2 }), size: svg.add('text', { x: 264, y: t + 15 }) };
  });
  const COLOR = { good: 'd', 'too thick': 'c', 'too thin': 'b' };
  function draw() {
    svg.set(pin, { cy: y, r: SIZES[now] / 2 });
    for (const e of [halo, grip]) svg.set(e, { cy: y });
    rows.forEach((r, i) => {
      const v = verdict(SIZES[i]);
      svg.set(r.box, { class: i === now ? 'e bold' : 'f plain', style: i === now ? 'fill:none' : 'fill:none' });
      svg.set(r.what, { class: tested[i] ? `${COLOR[v]} strong` : '' }, tested[i] ? v : 'not tested');
      svg.set(r.size, {}, tested[i] ? `${mm(SIZES[i])} mm` : '');
    });
  }
  stage.drawn(draw);
  stage.numbers(() => 'Gaps: go 20.000 mm | no-go 19.980 mm');
  const drop = (v) => { y = limit(v, START, rest(SIZES[now])); if (y >= rest(SIZES[now]) - 1) tested[now] = true; };
  stage.handle({ at: () => [CX, y], way: 'upright', to: (x, v) => drop(v), axes: [{ label: 'The shaft, down into the gauge', min: START, max: END, step: 2, get: () => y, set: drop, say: () => (tested[now] ? verdict(SIZES[now]) : 'not tested') }] });
  const pick = (i) => { now = i; y = START; };
  stage.buttons([['Next shaft', () => { const order = SIZES.map((_, k) => (now + 1 + k) % SIZES.length); pick(order.find((i) => !tested[i]) ?? (now + 1) % SIZES.length); }]]);
  stage.tap((x, v) => { const i = Math.round((v - 30) / 46); if (x > 228 && i >= 0 && i < 6) { pick(i); stage.update(); } });
  const done = (...list) => list.every((i) => tested[i]);
  const all = (...list) => () => { for (const i of list) tested[i] = true; now = list.at(-1); y = rest(SIZES[now]); stage.update(); };
  const test = (from, to) => async (f) => { for (let i = from; i <= to; i++) { if (i) await f.press('Next shaft', 0.2); await f.set(0, rest(SIZES[i])); await f.wait(0.2); } };
  return {
    checks: { first: () => !stage.held && done(0), bad: () => !stage.held && tested.some((t, i) => t && SIZES[i] > GO) && tested.some((t, i) => t && SIZES[i] < STOP), six: () => !stage.held && tested.every(Boolean) },
    solve: { first: all(0), bad: all(0, 1, 2), six: all(0, 1, 2, 3, 4, 5) },
    film: { first: test(0, 0), bad: test(1, 2), six: test(3, 5) },
  };
});
