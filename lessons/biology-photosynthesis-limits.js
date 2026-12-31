// Photosynthesis: a water plant under a lamp gives off bubbles of oxygen. A finger moves the lamp, and sets carbon dioxide
// and temperature. Each of the three allows so many bubbles, and the one that allows the fewest decides.
visual('biology-photosynthesis-limits', (stage) => {
  const W = 360, H = 290, UP = 32, MOST = 60, NEAR = 10, FAR = 50;
  let away = 45, co2 = 0.04, warm = 15;

  // ---- How many bubbles a minute each of them allows ----

  const WARM = [[5, 8], [15, 32], [25, 54], [30, 60], [35, 56], [40, 30], [42, 8], [45, 2]];
  const byLight = (d) => Math.min(MOST, MOST * (20 / d) ** 2);
  const byGas = (c) => Math.min(MOST, c <= 0.04 ? c * 600 : 24 + (c - 0.04) * 300);
  function byWarmth(t) {
    const i = Math.max(1, WARM.findIndex(([a]) => a >= t)), [a, b] = [WARM[i - 1], WARM[i]];
    return a[1] + (b[1] - a[1]) * (t - a[0]) / (b[0] - a[0]);
  }
  const allows = () => [byLight(away), byGas(co2), byWarmth(warm)];
  const rate = () => Math.min(...allows());
  const NAMES = ['light', 'CO₂', 'warmth'];
  /** The one that holds the plant back. */
  const least = () => { const all = allows(); return all.indexOf(Math.min(...all)); };

  // ---- The picture ----

  const svg = stage.svg(W, H, 'A water plant in a glass beside a lamp, and how many bubbles light, carbon dioxide and warmth allow').group({ transform: `translate(0 ${-UP})` });
  const mix = (part) => `fill:color-mix(in srgb, var(--c) ${part}%, var(--card))`;
  const beam = svg.add('path', { class: 'b plain solid' });
  svg.add('path', { d: 'M14 40V206Q14 224 32 224H152Q170 224 170 206V40', class: 'f', style: 'stroke-width:3' });
  svg.add('path', { d: 'M16 58H168V206Q168 222 152 222H32Q16 222 16 206Z', class: 'a plain', style: `${mix(16)};fill-opacity:.8` });
  svg.add('path', { d: 'M16 58H168', class: 'a' });
  svg.add('path', { d: 'M8 225H352', class: 'axis' });
  const gas = svg.add('path', { class: 'f', style: 'stroke-width:5' });
  // The plant: three stems with leaves.
  for (const [x, top, lean] of [[66, 122, -10], [92, 98, 3], [118, 128, 12]]) {
    const at = (t) => [x + lean * t * t, 221 - (221 - top) * t];
    svg.add('path', { d: `M${x} 221Q${x} ${(221 + top) / 2} ${x + lean} ${top}`, class: 'd bold' });
    for (let k = 1; k <= 8; k++) {
      const [a, b] = at(k / 8), l = 15 - k * 0.7;
      svg.add('path', { d: `M${a} ${b}q${l * 0.5} -9 ${l} -5q-${l * 0.4} 7 -${l} 5q-${l * 0.5} -9 -${l} -5q${l * 0.4} 7 ${l} 5`, class: 'd', style: mix(62) });
    }
  }
  const bubbles = svg.group();
  // A thermometer in the water.
  svg.add('rect', { x: 146, y: 76, width: 10, height: 118, rx: 5, class: 'f', style: 'fill:var(--card)' });
  svg.add('circle', { cx: 151, cy: 198, r: 8, class: 'c solid' });
  const mercury = svg.add('path', { class: 'c', style: 'stroke-width:4.5' });
  const lamp = svg.group();
  lamp.add('path', { d: 'M0 14V70M-16 72H16', class: 'f', style: 'stroke-width:4' });
  lamp.add('path', { d: 'M-12 -17Q18 -17 18 0T-12 17Z', class: 'f', style: mix(30) });
  lamp.add('circle', { cx: -9, cy: 0, r: 9, class: 'b', style: mix(80) });
  const halo = svg.add('circle', { cy: 150, r: 14, class: 'e halo' }), grip = svg.add('circle', { cy: 150, r: 8, class: 'e grip' });
  const far = svg.add('text', { y: 124, class: 'middle' });

  const X = 66, WIDE = 280;
  svg.add('text', { x: 8, y: 246 }, 'Bubbles a minute that each one allows');
  const rows = NAMES.map((n, i) => {
    const y = 254 + i * 23;
    svg.add('text', { x: 58, y: y + 13, class: `${'bfc'[i]} end` }, n);
    svg.add('rect', { x: X, y, width: WIDE, height: 17, rx: 5, class: 'grid' });
    return svg.add('rect', { x: X, y, height: 17, rx: 5, class: 'bfc'[i] });
  });
  const limitLine = svg.add('path', { style: 'stroke:var(--text);stroke-width:2.5' });
  let shift = 0;
  const xLamp = () => 214 + (away - NEAR) / (FAR - NEAR) * 122;

  function draw() {
    const x = xLamp(), all = allows(), low = least(), r = rate();
    svg.set(lamp.root, { transform: `translate(${x} 150)` });
    for (const e of [halo, grip]) svg.set(e, { cx: x + 3 });
    svg.set(far, { x: x + 4 }, `${say(away, 0)} cm`);
    svg.set(beam, { d: `M${x - 10} 142L170 62V220L${x - 10} 158Z`, 'fill-opacity': 0.1 + 0.4 * all[0] / MOST });
    svg.set(mercury, { d: `M151 196V${188 - (warm - 5) / 40 * 102}` });
    let d = '';
    for (let i = 0; i < Math.round(co2 * 200); i++) d += `M${(24 + (0.3 + i * 0.7549) % 1 * 116).toFixed(1)} ${(70 + (0.4 + i * 0.5698) % 1 * 146).toFixed(1)}h.01`;
    svg.set(gas, { d });
    bubbles.clear();
    // As many bubbles on their way up as fit the rate, from the tips of the stems.
    const count = Math.round(r / 3);
    for (let i = 0; i < count; i++) {
      const stem = i % 3, tip = [[56, 118], [95, 94], [130, 124]][stem], t = (i / count + shift) % 1, y = tip[1] + (60 - tip[1]) * t;
      bubbles.add('circle', { cx: tip[0] + 5 * Math.sin(t * 9 + i), cy: y, r: 3 + 1.6 * t, class: 'a', style: 'stroke-width:1.8;fill:var(--card)' });
    }
    rows.forEach((row, i) => svg.set(row, { width: Math.max(4, all[i] / MOST * WIDE), style: `${mix(i === low ? 75 : 28)};stroke-width:${i === low ? 2.5 : 1.2}` }));
    const at = X + r / MOST * WIDE;
    svg.set(limitLine, { d: `M${at} 250V321` });
  }
  stage.drawn(draw);
  stage.numbers(() => `Oxygen: **${say(Math.round(rate()), 0)}** bubbles a minute | held back by: **${rate() > MOST - 0.5 ? 'nothing here' : NAMES[least()]}**`);
  stage.motion((s) => { shift = (shift + s * 0.35) % 1; draw(); }, { held: false });
  const put = (v) => { away = limit(v, NEAR, FAR); };
  stage.handle({
    at: () => [xLamp() + 3, 150 - UP], to: (x) => put(NEAR + (x - 217) / 122 * (FAR - NEAR)), way: 'sideways',
    axes: [{ label: 'Distance of the lamp', min: NEAR, max: FAR, step: 1, get: () => away, set: put, say: (v) => `${say(v, 0)} cm` }],
  });
  stage.slider({ label: 'CO₂', color: 'f', min: 0, max: 0.2, step: 0.01, get: () => co2, set: (v) => { co2 = v; }, say: (v) => `${say(v, 2)}%` });
  stage.slider({ label: 'Temperature', color: 'c', min: 5, max: 45, step: 1, get: () => warm, set: (v) => { warm = v; }, say: (v) => `${say(v, 0)} °C` });
  const go = (a, c, t) => () => { [away, co2, warm] = [a, c, t]; stage.update(); };
  return {
    checks: {
      light: () => byLight(away) > rate() + 2 && least() === 1,
      gas: () => byGas(co2) > rate() + 2 && least() === 2 && warm < 30,
      most: () => rate() >= 56,
      hot: () => warm >= 42 && byGas(co2) > 40 && byLight(away) > 40,
    },
    solve: { light: go(22, 0.04, 15), gas: go(22, 0.14, 15), most: go(18, 0.18, 30), hot: go(18, 0.18, 44) },
  };
});
