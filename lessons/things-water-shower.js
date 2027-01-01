// A house with one pipe for cold and one for hot water. Both push into the mixer of the shower. A tap in the kitchen takes a part of the hot water's push away.
visual('things-water-shower', (stage) => {
  // Pressure in bar, flow in liters a minute; each pipe takes R times the square of its flow.
  const P = 3, COLD = 15, HOT = 60, R = { cold: 0.006, hot: 0.006, slide: 0.004, head: 0.012, tap: 0.02 }, GOAL = 38;
  let share = 0.52, kitchen = 0, kind = 0;
  const find = (f, a, b) => { for (let i = 0; i < 40; i++) { const c = (a + b) / 2; if (f(c) > 0) b = c; else a = c; } return (a + b) / 2; };
  /** What flows when the slider leaves [m] of its way to hot water and the rest to cold, and the kitchen tap is open by [k]. */
  function house(m, k) {
    const into = (ph, ps) => m * Math.sqrt(Math.max(ph - ps, 0) / R.slide);
    const hotAt = (ps) => find((ph) => into(ph, ps) + k * Math.sqrt(ph / R.tap) - Math.sqrt((P - ph) / R.hot), 0, P);
    const coldIn = (ps) => (m > 0.999 ? 0 : Math.sqrt((P - ps) / (R.cold + R.slide / (1 - m) ** 2)));
    const ps = find((p) => Math.sqrt(p / R.head) - into(hotAt(p), p) - coldIn(p), 0, P), ph = hotAt(ps), hot = into(ph, ps), cold = coldIn(ps);
    return { hot, cold, ph, pc: P - R.cold * cold * cold, warm: (hot * HOT + cold * COLD) / (hot + cold) };
  }
  let now;
  function settle() {
    // The valve with a thermostat moves its slider until the water is as warm as it was set.
    if (kind) share = round(find((m) => house(m, kitchen).warm - GOAL, 0, 1), 3);
    now = house(share, kitchen);
  }
  settle();

  const W = 360, H = 322, FLOOR = 190, MX = 292, MY = 112;
  const svg = stage.svg(W, H, 'A house cut open: a shower with its mixer, a kitchen tap, and in the cellar the heater with the pipes for cold and hot water');
  svg.add('path', { d: `M4 ${FLOOR}H356M4 314H356`, class: 'axis' });
  svg.add('path', { d: `M128 8V${FLOOR}`, class: 'f', style: 'stroke-width:5;stroke-opacity:.35' });
  const pipe = (d, c) => svg.add('path', { d, class: c, style: 'stroke-width:8;stroke-opacity:.45' });
  // Cold: from the street into the heater and straight to the mixer. Hot: from the heater to the kitchen and the mixer.
  pipe(`M4 300H344V${MY}H326`, 'a'); pipe('M166 300V288', 'a');
  pipe(`M166 226V208H240V${MY}H258`, 'c'); pipe('M166 208H112V86H92', 'c');
  svg.add('text', { x: 8, y: 288, class: 'a' }, 'cold, from the street');
  svg.add('text', { x: 246, y: 226, class: 'c' }, 'hot');
  svg.add('rect', { x: 142, y: 226, width: 48, height: 62, rx: 8, class: 'c area' });
  svg.add('path', { d: 'M166 276Q152 264 166 244Q180 264 166 276Z', class: 'c solid' });
  svg.add('text', { x: 198, y: 262 }, 'heater');
  // The kitchen: tap, its lever, a sink.
  svg.add('path', { d: 'M92 86H60Q48 86 48 98', class: 'f', style: 'stroke-width:9' });
  svg.add('path', { d: `M14 142H98M24 142Q24 168 40 168H68Q84 168 84 142`, class: 'f heavy' });
  svg.add('text', { x: 10, y: 22 }, 'kitchen');
  const tapWater = svg.add('path', { class: 'c solid plain' }), lever = svg.add('path', { class: 'c heavy' }), haloK = svg.add('circle', { r: 14, class: 'c halo' }), gripK = svg.add('circle', { r: 9, class: 'c grip' });
  // The mixer, cut open: a slider that covers one opening as it frees the other.
  const inside = svg.add('rect', { x: MX - 32, y: MY - 15, width: 64, height: 30, class: 'area plain' });
  svg.add('path', { d: `M${MX - 34} ${MY - 7}V${MY - 17}H${MX - 6}V22H182V34M${MX + 34} ${MY - 7}V${MY - 17}H${MX + 6}V12H172V34M${MX - 34} ${MY + 7}V${MY + 17}H${MX + 34}V${MY + 7}`, class: 'f heavy' });
  svg.add('path', { d: 'M152 42Q177 26 202 42Z', class: 'f solid' });
  const doors = [0, 1].map(() => svg.add('path', { class: 'e', style: 'stroke-width:6' })), slide = svg.add('path', { class: 'e heavy' });
  const halo = svg.add('circle', { r: 15, class: 'e halo' }), grip = svg.add('circle', { r: 9, class: 'e grip' });
  const push = [svg.arrow('c heavy'), svg.arrow('a heavy')], bars = ['c', 'a'].map((c, k) => svg.add('text', { x: k ? 352 : 214, y: 84, class: `${c} ${k ? 'end' : ''}` }));
  // Somebody under it.
  const rain = svg.group(), drops = Array.from({ length: 7 }, (_, k) => rain.add('path', { d: `M${155 + k * 7.3} 46L${143 + k * 11.3} ${FLOOR - 4}`, style: 'stroke-width:2.5;stroke-dasharray:9 7' }));
  svg.add('circle', { cx: 177, cy: 84, r: 12, class: 'f dot' });
  svg.add('path', { d: `M177 98V142M177 142L167 ${FLOOR - 3}M177 142L187 ${FLOOR - 3}M177 108L160 128M177 108L194 128`, class: 'f', style: 'stroke-width:7' });
  const warm = svg.add('text', { x: 212, y: 50, class: 'strong', style: 'font-size:20px' }), feels = svg.add('text', { x: 212, y: 67 });
  let time = 0;
  const handAt = () => [MX + (0.5 - share) * 52, MY + 46], tapAt = () => [84 - kitchen * 30, 62 - Math.sin(kitchen * Math.PI / 2) * 22 + kitchen * 14];
  function draw() {
    const t = now.warm, c = t > 41 ? 'c' : t < 35 ? 'a' : 'd';
    for (const d of drops) svg.set(d, { class: c, 'stroke-dashoffset': -round(time * 60 % 16, 1) });
    svg.set(inside, { class: `${c} area plain` });
    svg.set(warm, { class: `strong ${c}` }, `${say(t, 0)} °C`);
    svg.set(feels, { class: c }, t > 41 ? 'too hot' : t < 35 ? 'cold' : 'right');
    // Each opening is 14 high: the slider's ends cover the part that isn't free.
    svg.set(doors[0], { d: share < 0.99 ? `M${MX - 31} ${MY - 9}v${round(18 * (1 - share), 1)}` : '' });
    svg.set(doors[1], { d: share > 0.01 ? `M${MX + 31} ${MY - 9}v${round(18 * share, 1)}` : '' });
    const [x, y] = handAt();
    svg.set(slide, { d: `M${MX} ${MY + 14}L${round(x)} ${y}` });
    for (const e of [halo, grip]) { svg.set(e, { cx: round(x, 1), cy: y }); }
    svg.show(halo, !kind);
    push[0].to(MX - 34 - now.ph * 15, MY, MX - 34 + 8, MY, 12);
    push[1].to(MX + 34 + now.pc * 15, MY, MX + 34 - 8, MY, 12);
    svg.set(bars[0], {}, `${say(now.ph, 1)} bar`);
    svg.set(bars[1], {}, `${say(now.pc, 1)} bar`);
    const [kx, ky] = tapAt();
    svg.set(lever, { d: `M84 82L${round(kx)} ${round(ky)}` });
    for (const e of [haloK, gripK]) svg.set(e, { cx: round(kx, 1), cy: round(ky, 1) });
    svg.show(tapWater, kitchen > 0.02);
    const w = 1 + kitchen * 4;
    svg.set(tapWater, { d: `M${48 - w} 102H${48 + w}V164H${48 - w}Z` });
  }
  const setShare = (v) => { if (!kind) share = limit(snap(v, 0.02), 0, 1); settle(); }, setKitchen = (v) => { kitchen = limit(snap(v, 0.05), 0, 1); settle(); };
  stage.drawn(draw);
  stage.numbers(() => `In a minute: [c:${say(now.hot, 1)} L hot], [a:${say(now.cold, 1)} L cold]`);
  stage.handle({ at: handAt, way: 'sideways', to: (x) => setShare(0.5 - (x - MX) / 52), axes: [{ label: 'The lever of the shower, toward hot', min: 0, max: 1, step: 0.02, get: () => share, set: setShare, say: (v) => `${say(v * 100, 0)}% hot` }] });
  stage.handle({ at: tapAt, way: 'sideways', to: (x) => setKitchen((84 - x) / 30), axes: [{ label: 'The hot tap in the kitchen', min: 0, max: 1, step: 0.05, get: () => kitchen, set: setKitchen, say: (v) => `${say(v * 100, 0)}% open` }] });
  stage.choice({ label: 'The mixer', options: ['Plain mixer', 'With a thermostat'], get: () => kind, set: (i) => { kind = i; settle(); } });
  stage.motion((s) => { time += s; draw(); }, { held: false });
  let fixed = false, tried = false; // the shower was right with the tap open; the thermostat was there before the tap was opened
  const right = () => now.warm >= 37 && now.warm <= 39.5;
  const go = (k, m, open) => () => { kind = k; kitchen = open; if (!k) share = m; settle(); stage.update(); };
  return {
    checks: {
      cold: () => !kind && kitchen === 1 && now.warm < 35,
      again: () => { if (!kind && kitchen === 1 && right()) fixed = true; return fixed && !kind && kitchen === 0 && now.warm > 42; },
      steady: () => { if (kind && kitchen === 0) tried = true; return tried && kind === 1 && kitchen === 1; },
    },
    solve: { cold: go(0, 0.52, 1), again: () => { go(0, 0.72, 1)(); go(0, 0.72, 0)(); }, steady: () => { go(1, 0, 0)(); go(1, 0, 1)(); } },
    film: {
      cold: async (m) => { await m.set(1, 1); await m.wait(1); },
      again: async (m) => { await m.set(0, 0.72); await m.wait(0.6); await m.set(1, 0); await m.wait(1.2); },
      steady: async (m) => { await m.set(2, 1); await m.set(1, 1); await m.wait(1); },
    },
  };
});
