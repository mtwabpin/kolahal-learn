// A signal along a nerve cell: a finger presses on the skin over its end. A light press only lifts the voltage there. From a
// certain voltage on, a signal starts and runs along, always equally high. A harder press gives more of them.
visual('biology-nerve-signal', (stage) => {
  const W = 360, H = 326, L = 46, R = 284, LONG = R - L, FROM = 0.6, REST = -70, STARTS = -55, SPEED = 95;
  let press = 0, signals = [], wait = 0;

  // ---- The voltage ----

  /** The way from one signal to the next: shorter for a harder press. */
  const between = () => 215 - 135 * (press - FROM) / (1 - FROM);
  const perSecond = () => (press < FROM ? 0 : 10 + 30 * (press - FROM) / (1 - FROM));
  const atStart = () => REST + (STARTS - REST) * Math.min(1, press / FROM);
  /** The voltage of the membrane in mV, at a distance from the start. */
  function voltage(x) {
    let v = REST + (atStart() - REST) * Math.exp(-x / 20);
    for (const s of signals) { const d = x - s; v += 100 * Math.exp(-((d / 14) ** 2)) - 11 * Math.exp(-(((d + 30) / 13) ** 2)); }
    return Math.min(v, 30);
  }

  // ---- The picture ----

  const svg = stage.svg(W, H, 'A nerve cell under the skin, the next cell behind a gap, and the voltage along the nerve cell');
  const mix = (part) => `fill:color-mix(in srgb, var(--c) ${part}%, var(--card))`;
  const TOP = 126, LOW = 154;
  const skin = svg.add('path', { class: 'e', style: mix(22) });
  svg.add('text', { x: 118, y: 80 }, 'skin');
  svg.add('path', { d: `M46 ${TOP}Q34 116 30 104M54 ${TOP}Q56 114 58 107M66 ${TOP}Q80 116 86 104`, class: 'f', style: 'stroke-width:4' });
  // The nerve cell: a tube with an end like a button, and the next cell after the gap.
  svg.add('path', { d: `M50 ${TOP}H278Q286 ${TOP} 288 118Q304 112 304 140Q304 168 288 162Q286 ${LOW} 278 ${LOW}H50Q38 ${LOW} 38 140Q38 ${TOP} 50 ${TOP}Z`, class: 'f', style: `${mix(10)};stroke-width:2.5` });
  const glow = Array.from({ length: 40 }, (_, i) => svg.add('rect', { x: L + i * LONG / 40, y: TOP + 2, width: LONG / 40 + 0.4, height: LOW - TOP - 4, class: 'b plain solid' }));
  const next = svg.add('path', { d: 'M356 112Q326 112 322 122V158Q326 168 356 168', class: 'f', style: mix(10) });
  svg.add('text', { x: 354, y: 104, class: 'end' }, 'next cell');
  const signs = Array.from({ length: 13 }, (_, i) => ({ x: L + 12 + i * 17.8, up: svg.add('path', { style: 'stroke-width:2' }), down: svg.add('path', { style: 'stroke-width:2' }) }));
  const packs = svg.group(), loose = svg.add('path', { class: 'd', style: 'stroke-width:5' });
  for (const [x, y] of [[292, 128], [291, 140], [292, 152]]) packs.add('circle', { cx: x, cy: y, r: 4.6, class: 'd', style: mix(50) });

  // Below it the voltage at each place of the nerve cell, right under that place.
  const Y = (v) => 304 - (v + 85) / 125 * 114;
  svg.add('path', { d: `M${L} 186V308H${R}`, class: 'axis' });
  for (const [v, words, c] of [[30, '+30', 'grid'], [STARTS, '−55', 'c dashed'], [REST, '−70', 'grid']]) {
    svg.add('path', { d: `M${L} ${Y(v)}H${R}`, class: c });
    svg.add('text', { x: L - 6, y: Y(v) + 4, class: v === STARTS ? 'c end' : 'end' }, words);
  }
  svg.add('text', { x: L - 6, y: Y(-12), class: 'end' }, 'mV');
  svg.add('text', { x: R + 6, y: Y(STARTS) + 1, class: 'c' }, 'threshold');
  const curve = svg.add('path', { class: 'b', style: 'stroke-width:3' });
  svg.add('text', { x: R, y: 322, class: 'end' }, 'along the nerve cell');
  const pin = svg.add('path', { class: 'a', style: `${mix(45)};stroke-width:2` }), nail = svg.add('path', { class: 'a', style: `${mix(12)};stroke-width:1.2` }), halo = svg.add('circle', { cx: 58, r: 14, class: 'a halo' }), grip = svg.add('circle', { cx: 58, r: 8, class: 'a grip' });
  const SIGN = { plus: (x, y) => `M${x - 3.5} ${y}h7M${x} ${y - 3.5}v7`, minus: (x, y) => `M${x - 3.5} ${y}h7` };

  function draw() {
    const y = 18 + press * 50, foot = y + 38, dent = Math.max(foot, 62);
    svg.set(pin, { d: `M47 ${y}V${foot - 9}Q47 ${foot} 58 ${foot}Q69 ${foot} 69 ${foot - 9}V${y}Q69 ${y - 12} 58 ${y - 12}Q47 ${y - 12} 47 ${y}Z` });
    svg.set(nail, { d: `M52.5 ${foot - 14}h11v5q0 5 -5.5 5t-5.5 -5Z` });
    svg.set(halo, { cy: y });
    svg.set(grip, { cy: y });
    svg.set(skin, { d: `M8 62H26C42 62 40 ${dent} 58 ${dent}S74 62 90 62H112V${Math.max(98, dent + 8) - 6}Q58 ${dent + 14 > 98 ? dent + 14 : 98} 8 92Z` });
    glow.forEach((g, i) => svg.set(g, { 'fill-opacity': limit((voltage((i + 0.5) * LONG / 40) - REST) / 100, 0, 1) * 0.75 }));
    for (const { x, up, down } of signs) {
      // At rest the inside is negative. While a signal is there it is the other way round.
      const turned = voltage(x - L) > 0;
      svg.set(up, { d: SIGN[turned ? 'minus' : 'plus'](x, TOP - 9), class: turned ? 'a' : 'c' });
      svg.set(down, { d: SIGN[turned ? 'plus' : 'minus'](x, 140), class: turned ? 'c' : 'a' });
    }
    svg.set(curve, { d: Array.from({ length: 121 }, (_, i) => { const x = i / 120 * LONG; return `${i ? 'L' : 'M'}${(L + x).toFixed(1)} ${Y(voltage(x)).toFixed(1)}`; }).join('') });
    // Where a signal arrives, a messenger crosses the gap.
    let d = '', felt = 0;
    for (const s of signals) {
      const t = (s - LONG) / 60;
      if (t < 0 || t > 1) continue;
      for (const [k, h] of [-14, -7, 0, 7, 14].entries()) d += `M${(306 + 14 * limit(t * 1.7 - (k % 2) * 0.25, 0, 1)).toFixed(1)} ${140 + h}h.01`;
      if (t > 0.45) felt = Math.max(felt, 1 - t);
    }
    svg.set(loose, { d });
    svg.set(next, { style: felt ? `fill:color-mix(in srgb, var(--warn) ${Math.round(20 + felt * 60)}%, var(--card))` : mix(10) });
  }
  function set(p) {
    press = limit(p, 0, 1);
    if (stage.calm) { signals = []; if (press >= FROM) for (let x = 0.42 * between(); x < LONG + 60; x += between()) signals.push(x); } else motion.go();
  }
  stage.drawn(draw);
  stage.numbers(() => `Under the finger: **${press < FROM ? `${say(Math.round(atStart()), 0)} mV` : 'signals start'}** | signals: **${press < FROM ? 'none' : `${say(Math.round(perSecond()), 0)} per second`}**`);
  const motion = stage.motion((s) => {
    const before = signals.length;
    signals = signals.map((x) => x + SPEED * s).filter((x) => x < LONG + 62);
    wait -= SPEED * s;
    if (press >= FROM && wait <= 0) { signals.push(0); wait = between(); }
    if (press < FROM && !signals.length) motion.rest();
    if (before !== signals.length) stage.update(); else draw();
  }, { go: false, held: false });
  stage.handle({
    at: () => [58, 18 + press * 50], to: (x, y) => set((y - 18) / 50), way: 'upright',
    axes: [{ label: 'How hard the finger presses', min: 0, max: 1, step: 0.05, get: () => press, set, say: (v) => `${say(v * 100, 0)}%` }],
  });
  const steady = (p) => () => {
    set(p);
    signals = [];
    if (press >= FROM) for (let x = 0.42 * between(); x < LONG + 60; x += between()) signals.push(x);
    stage.update();
  };
  return {
    checks: { weak: () => !stage.held && press > 0.28 && press < FROM, signal: () => press >= FROM && signals.length > 0, strong: () => press > 0.95 && signals.length > 1 },
    solve: { weak: steady(0.42), signal: steady(0.66), strong: steady(1) },
  };
});
