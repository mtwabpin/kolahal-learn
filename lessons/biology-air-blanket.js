// The greenhouse effect: a finger makes the layer of gases thicker that take up heat radiation. Then less gets out to space than comes
// in from the sun, and the ground warms up until both are the same again. The widths of the arrows are watts per square meter.
visual('biology-air-blanket', (stage) => {
  const W = 360, H = 316, SUN = 240, SIGMA = 5.670374e-8, ZERO = 273.15, GROUND = 258, LOW = 196, MOST = 0.95;
  // The part of the ground's heat radiation that the gases take up, and the temperature of the ground in °C.
  let part = 0.6, warm = null, wasWarm = false;

  // ---- Radiation ----

  /** What a black surface of this temperature gives off, in W/m². */
  const gives = (t) => SIGMA * (t + ZERO) ** 4;
  /** The gases send half of what they take up to space and half back down. So this much leaves for space. */
  const out = () => gives(warm) * (1 - part / 2);
  /** The ground's temperature when as much leaves as comes in. */
  const settled = () => (SUN / SIGMA / (1 - part / 2)) ** 0.25 - ZERO;
  warm = settled();
  const even = () => Math.abs(out() - SUN) < 0.6;

  // ---- The drawing ----

  const svg = stage.svg(W, H, 'The ground, a layer of gases above it and space, with arrows for sunlight and heat radiation');
  const mix = (share) => `fill:color-mix(in srgb, var(--c) ${share}%, var(--card))`;
  const layer = svg.add('rect', { x: 0, width: W, rx: 10, class: 'a plain' });
  const gas = svg.group();
  svg.add('rect', { x: 0, y: GROUND, width: W, height: H - GROUND, class: 'd plain', style: mix(26) });
  svg.add('path', { d: `M0 ${GROUND}H360`, class: 'd', style: 'stroke-width:2' });
  const ice = svg.add('path', { d: `M0 ${GROUND + 1}H360V${GROUND + 9}Q340 ${GROUND + 15} 320 ${GROUND + 9}T280 ${GROUND + 9}T240 ${GROUND + 9}T200 ${GROUND + 9}T160 ${GROUND + 9}T120 ${GROUND + 9}T80 ${GROUND + 9}T40 ${GROUND + 9}T0 ${GROUND + 9}Z`, class: 'a', style: mix(16) });
  svg.add('text', { x: 6, y: 14 }, 'space');
  const beams = svg.group(), values = svg.group();
  const inWords = svg.add('text', { x: 46, y: 292, class: 'b middle' }, 'sunlight');
  const upWords = svg.add('text', { x: 148, y: 292, class: 'c middle' }, 'heat radiation');
  const deg = svg.add('text', { x: 350, y: 298, class: 'strong end', style: 'fill:var(--text);font-size:20px' });
  const ring = svg.add('circle', { cx: 330, r: 14, class: 'a halo' }), grip = svg.add('circle', { cx: 330, r: 8, class: 'a grip' });
  const top = () => LOW - 14 - 96 * part / MOST;
  /** Places for the gas from a fixed row of numbers, so that it always looks the same. */
  let seed = 7;
  const next = () => (seed = seed * 16807 % 2147483647) / 2147483647, spots = Array.from({ length: 70 }, () => [8 + 300 * next(), next()]);
  /** A wide arrow, 0.12 units for each watt. */
  function beam(x, from, to, watts, c) {
    if (watts < 4) return;
    const w = watts * 0.06, s = Math.sign(to - from), head = Math.min(14, Math.abs(to - from) * 0.6), wide = w + 7;
    beams.add('path', { d: `M${x - w} ${from}V${to - s * head}H${x - wide}L${x} ${to}L${x + wide} ${to - s * head}H${x + w}V${from}Z`, class: `${c} area` });
  }
  function draw() {
    const y = top(), ground = gives(warm), taken = ground * part, mid = (y + LOW) / 2;
    svg.set(layer, { y, height: LOW - y, style: mix(8 + 22 * part) });
    gas.clear();
    gas.add('path', { d: spots.slice(0, Math.round(70 * part / MOST)).map(([x, v]) => `M${x.toFixed(1)} ${(y + 6 + v * (LOW - y - 12)).toFixed(1)}h.01`).join(''), class: 'a', style: 'stroke-width:4.5' });
    beams.clear();
    values.clear();
    const value = (x, at, v, c) => { if (v >= 4) values.add('text', { x, y: at, class: `${c} strong middle` }, say(v, 0)); };
    beam(46, 26, GROUND - 2, SUN, 'b');
    value(46, 60, SUN, 'b');
    beam(148, GROUND - 2, LOW - 4, ground, 'c');
    value(148, 236, ground, 'c');
    // What the gases let through goes on, and the rest is sent on by them, half up and half down.
    beam(120, y - 4, 26, ground - taken, 'c');
    value(120, 60, ground - taken, 'c');
    beam(200, y + 8, 26, taken / 2, 'a');
    value(200, 60, taken / 2, 'a');
    beam(258, LOW - 8, GROUND - 2, taken / 2, 'a');
    value(258, 228, taken / 2, 'a');
    if (part > 0.02) beams.add('path', { d: `M148 ${LOW - 6}L120 ${y - 2}M148 ${LOW - 6}L200 ${mid}M200 ${mid}V${y + 8}M200 ${mid}L258 ${LOW - 8}`, class: 'c', style: 'stroke-dasharray:2 5;stroke-width:2.5' });
    svg.show(ice, warm < 0);
    svg.set(deg, {}, `${say(warm, 0)} °C`);
    for (const e of [ring, grip]) svg.set(e, { cy: y });
  }
  stage.drawn(draw);
  stage.numbers(() => `Comes in: [b:240] | goes out: **${say(out(), 0)}** | ${even() ? 'the ground stays as it is' : out() < SUN ? '[c:the ground warms up]' : '[a:the ground cools down]'}`);
  const run = stage.motion((s) => {
    const to = settled();
    warm += (to - warm) * Math.min(1, s * 1.7);
    if (Math.abs(to - warm) < 0.03) { warm = to; run.rest(); }
    stage.update();
  }, { go: false });
  function change(v) {
    part = limit(v, 0, MOST);
    if (stage.calm) warm = settled(); else run.go();
  }
  stage.handle({
    at: () => [330, top()], to: (x, y) => change(Math.round((LOW - 14 - y) / 96 * MOST * 100) / 100), way: 'upright',
    axes: [{ label: 'Greenhouse gases', min: 0, max: MOST, step: 0.01, get: () => part, set: change, say: (v) => `take up ${say(v * 100, 0)}% of the heat radiation` }],
  });
  const go = (v) => () => { change(v); warm = settled(); stage.update(); };
  return {
    checks: { none: () => part < 0.005 && even(), today: () => Math.abs(warm - 15) < 1.45 && even(), more: () => warm >= 18 && even() },
    solve: { none: go(0), today: go(0.77), more: go(0.85) },
    film: {
      none: async (f) => { await f.set(0, 0); await f.wait(3.5); }, today: async (f) => { await f.set(0, 0.77); await f.wait(4); }, more: async (f) => { await f.set(0, 0.86); await f.wait(3.5); },
    },
  };
});
