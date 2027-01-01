// A pump above or below the water it draws from. At the right, what the air's push is used for: lift, friction, and the rest that keeps the water from boiling.
visual('engineering-pipes-boil', (stage) => {
  const AIR = 101.325, G = 9.81, FRICTION = 0.5, NEED = 3; // kPa; meters lost in the suction pipe; meters this pump needs above boiling
  let high = 2, warm = 20;
  /** Buck's formula for the vapor pressure of water in kPa, and the density of water in kg/m³, for °C. */
  const vapor = (t) => 0.61121 * Math.exp((18.678 - t / 234.5) * (t / (257.14 + t)));
  const dense = (t) => 1000 * (1 - (t + 288.9414) / (508929.2 * (t + 68.12963)) * (t - 3.9863) ** 2);
  const meters = (kpa) => kpa * 1000 / (dense(warm) * G);
  /** What is left at the inlet of the pump above the pressure at which the water boils, in meters. */
  const left = () => meters(AIR) - high - FRICTION - meters(vapor(warm));
  const state = () => (left() <= 0 ? 'torn' : left() < NEED ? 'bubbles' : 'fine');

  const W = 360, H = 322, M = 15.6, SURFACE = 212, Y = (m) => SURFACE - m * M, PX = 158, BASE = 300, BX = 262;
  const svg = stage.svg(W, H, 'A pump beside a tank draws water through a pipe. A column at the right shows what the pressure of the air is used for, in meters of water');
  svg.add('path', { d: `M10 ${SURFACE}H92V${BASE}H10Z`, class: 'a area plain' });
  svg.add('path', { d: `M10 ${SURFACE - 22}V${BASE}H92V292M92 276V${SURFACE - 22}`, class: 'f heavy' });
  svg.add('text', { x: 51, y: SURFACE - 42, class: 'middle' }, 'air pushes');
  for (const x of [30, 51, 72]) svg.arrow('e').to(x, SURFACE - 34, x, SURFACE - 4, 8);
  const hollow = svg.add('path', { class: 'f', style: 'stroke-width:13;stroke-opacity:.25;stroke-linecap:butt' }), pipe = svg.add('path', { class: 'a', style: 'stroke-width:9;stroke-opacity:.5;stroke-linecap:butt' });
  svg.add('path', { d: `M96 ${SURFACE}H216`, class: 'a dashed' });
  const out = svg.add('path', { class: 'f', style: 'stroke-width:11;stroke-opacity:.35;stroke-linecap:butt' });
  const house = svg.add('circle', { cx: PX, r: 21, class: 'b bold', style: 'fill:var(--card)' }), blades = svg.add('path', { class: 'b heavy' }), bubbles = Array.from({ length: 14 }, () => svg.add('circle', { class: 'c bold' }));
  const halo = svg.add('circle', { r: 27, class: 'b halo' }), grip = svg.add('circle', { r: 8, class: 'b grip' });
  // The column: from below the boiling, what is left, friction and lift.
  svg.add('text', { x: 356, y: 16, class: 'end' }, 'meters of water');
  const parts = [['c', 'boils at'], ['d', 'left over'], ['f', 'friction'], ['b', 'lift']].map(([c, t]) => ({ box: svg.add('rect', { x: BX - 18, width: 36, class: `${c} area bold` }), name: svg.add('text', { x: BX + 24, class: c }, t), value: svg.add('text', { x: BX, class: 'middle strong' }) }));
  const mark = svg.add('path', { class: 'd heavy' }), asks = svg.add('text', { x: BX - 27, class: 'd end' }, 'needs 3');
  // What the push of the air is worth: the column ends here as long as the pump stands above the water and something is left.
  const push = svg.add('path', { class: 'e bold dashed' }), pushes = svg.add('text', { x: 356, class: 'e end' }, 'air\'s push');
  let turn = 0, rise = 0.3;
  function draw() {
    const y = Y(high), s = state(), v = meters(vapor(warm)), l = left(), air = meters(AIR), bottom = 284;
    const path = (to) => `M92 ${bottom}H${PX}V${to}`;
    svg.set(hollow, { d: path(y) });
    // With nothing left the column of water tears: it stands as high as the air can push it, and above it is vapor.
    svg.set(pipe, { d: path(s === 'torn' ? Y(air - v) : y) });
    svg.set(out, { d: `M${PX + 14} ${y - 14}H214` });
    svg.set(house, { cy: y });
    svg.set(blades, { d: [0, 1, 2, 3, 4].map((n) => { const g = n * TAU / 5 + turn, c = (r, u) => `${round(PX + r * Math.cos(u), 1)} ${round(y + r * Math.sin(u), 1)}`; return `M${c(10, g)}L${c(17, g - 0.5)}`; }).join('') });
    for (const e of [halo, grip]) svg.set(e, { cx: PX, cy: y });
    const many = s === 'fine' ? 0 : s === 'torn' ? 14 : Math.round(4 + (NEED - l) / NEED * 10);
    bubbles.forEach((b, k) => { svg.show(b, k < many && (s === 'torn' || k % 3 > 0)); const q = (k * 0.618 + rise) % 1, a = k * 2.4; if (k < many) svg.set(b, { cx: k % 3 ? PX + 15 * Math.cos(a + turn) : PX + (k % 2 ? 2 : -2), cy: k % 3 ? y + 15 * Math.sin(a + turn) : y + 46 - q * 22, r: 2 + (k % 3) * 0.8 }); });
    // Each part from the top of the one before. A pump under the water has a lift below zero: that is pressure it gets on top.
    const edges = [[0, v], [v, v + Math.max(l, 0)]];
    const from = edges[1][1];
    edges.push([from, from + FRICTION]);
    edges.push([from + FRICTION, from + FRICTION + Math.max(high, 0)]);
    parts.forEach((p, i) => {
      const [a, b] = edges[i], ya = BASE - a * M, yb = BASE - b * M, h = ya - yb, tall = h > 17;
      svg.show(p.box, h > 0.5);
      svg.set(p.box, { y: yb, height: Math.max(h, 0) });
      svg.show(p.value, tall);
      svg.set(p.value, { y: (ya + yb) / 2 + 5 }, say([v, l, FRICTION, high][i], 1));
      svg.show(p.name, i === 2 ? true : h > 1);
    });
    // Names beside the parts, kept apart from each other.
    let last = BASE + 16;
    parts.forEach((p, i) => { if (p.name.style.display === 'none') return; const [a, b] = edges[i], want = BASE - (a + b) / 2 * M + 5; last = Math.min(want, last - 15); svg.set(p.name, { y: last }); });
    svg.set(push, { d: `M${BX - 24} ${BASE - air * M}H${BX + 92}` });
    svg.show(pushes, high >= 0);
    const over = BASE - air * M - 6;
    svg.set(pushes, { y: Math.abs(last - over) < 15 ? last - 15 : over });
    svg.set(mark, { d: `M${BX - 23} ${BASE - v * M}V${BASE - (v + NEED) * M}` });
    svg.set(asks, { y: BASE - (v + NEED / 2) * M + 4 });
  }
  stage.motion((s) => { turn += s * 5; rise = (rise + s * 0.7) % 1; draw(); }, { held: false });
  stage.drawn(draw);
  const words = { fine: '[d:runs without bubbles]', bubbles: '[c:bubbles in the wheel]', torn: '[c:no water arrives]' };
  stage.numbers(() => `Pump ${say(Math.abs(high), 1)} m ${high < 0 ? 'below' : 'above'} the water | left over ${say(Math.max(left(), 0), 1)} m | ${words[state()]}`);
  const lift = (m) => { high = limit(snap(m, 0.1), -3, 11); };
  stage.handle({ at: () => [PX, Y(high)], way: 'upright', to: (x, y) => lift((SURFACE - y) / M), axes: [{ label: 'Height of the pump above the water', min: -3, max: 11, step: 0.1, get: () => high, set: lift, say: (m) => `${say(m)} meters` }] });
  let sliding = false;
  stage.controls.addEventListener('pointerdown', () => { sliding = true; });
  for (const e of ['pointerup', 'pointercancel']) stage.controls.addEventListener(e, () => { sliding = false; stage.update(); });
  stage.slider({ label: 'Temperature of the water', letter: 't', color: 'c', min: 10, max: 95, step: 5, get: () => warm, set: (t) => { warm = t; }, say: (t) => `${t} °C` });
  const go = (h, t) => () => { high = h; warm = t; stage.update(); }, free = () => !stage.held && !sliding;
  return {
    checks: { bubbles: () => free() && warm === 20 && state() === 'bubbles', torn: () => free() && warm === 20 && state() === 'torn', hot: () => free() && warm === 90 && state() === 'fine' },
    solve: { bubbles: go(7.5, 20), torn: go(10.5, 20), hot: go(-1, 90) },
  };
});
