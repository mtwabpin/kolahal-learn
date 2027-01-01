// Sugar syrup in a pan. How much water is left at each boiling temperature is the table that cooks use (Exploratorium): 80% sugar at 110 °C, 99% at 149 °C.
// A drop of it cools in water, and a finger presses on it.
visual('things-foam-sugar', (stage) => {
  // °C, percent of sugar, how far a drop gives way under the finger (1: all the way), how far it sinks by itself
  const TABLE = [[110, 80, 1, 0.8], [113, 84, 0.95, 0.35], [116, 85.5, 0.85, 0.25], [120, 87, 0.62, 0.06], [126, 92, 0.4, 0], [135, 94.5, 0.25, 0], [143, 97, 0.16, 0], [150, 99, 0.1, 0], [160, 99.6, 0.1, 0], [190, 100, 0.1, 0]];
  const LOW = 110, HIGH = 185, HEAP = 100;
  let hot = LOW, press = 0, cracked = false, most = 0;
  const row = (c) => { let i = 0; while (i < TABLE.length - 2 && hot > TABLE[i + 1][0]) i++; const [a, b] = [TABLE[i], TABLE[i + 1]]; return a[c] + (b[c] - a[c]) * limit((hot - a[0]) / (b[0] - a[0]), 0, 1); };
  const water = () => HEAP * (100 / row(1) - 1), brown = () => limit((hot - 160) / 18, 0, 1), brittle = () => hot >= 146;
  const name = () => (hot < 113 ? 'a thread' : hot < 117.5 ? 'a soft ball' : hot < 121 ? 'a firm ball' : hot < 130 ? 'a hard ball' : hot < 146 ? 'bends, then cracks' : hot < 163 ? 'hard as glass' : hot <= 177 ? 'caramel' : 'burnt and bitter');
  function heat(v) { const to = limit(Math.round(v), LOW, HIGH); if (to > hot) { hot = to; press = 0; cracked = false; most = 0; } } // water that has boiled away doesn't come back
  const squeeze = (v) => { press = limit(v, 0, 1); most = Math.max(most, press); if (brittle() && press > 0.55) cracked = true; };
  const fresh = () => { hot = LOW; press = 0; cracked = false; most = 0; };
  const W = 360, H = 306, svg = stage.svg(W, H, 'A pan with boiling sugar syrup, a thermometer, and a cooled drop of it under a finger');
  // The pan: sugar, and the water that is left.
  const L = 72, R = 196, FOOT = 236, UNIT = 0.92;
  const sweet = svg.add('rect', { x: L + 2, width: R - L - 4, class: 'b solid plain' }), wet = svg.add('rect', { x: L + 2, width: R - L - 4, class: 'a area plain', style: 'fill-opacity:.55' });
  const foam = Array.from({ length: 16 }, (_, i) => svg.add('circle', { cx: L + 12 + (i * 37) % (R - L - 24), style: 'fill:var(--card);stroke:var(--muted)' }));
  svg.add('path', { d: `M${L} 96V${FOOT - 8}Q${L} ${FOOT + 2} ${L + 10} ${FOOT + 2}H${R - 10}Q${R} ${FOOT + 2} ${R} ${FOOT - 8}V96`, class: 'f heavy' });
  svg.add('path', { d: [0, 1, 2, 3].map((i) => `M${L + 22 + i * 26} 262q-9 -8 0 -18q9 10 0 18`).join(''), class: 'c area bold' });
  const steam = Array.from({ length: 9 }, () => svg.add('path', { class: 'a bold' })), wName = svg.add('text', { x: (L + R) / 2, class: 'a middle strong' }), sName = svg.add('text', { x: (L + R) / 2, y: 204, class: 'middle strong on' }, '100 g sugar');
  // The thermometer.
  const TX = 28, tY = (v) => 236 - (v - 105) / 85 * 200;
  svg.add('path', { d: `M${TX - 7} 24A7 7 0 0 1 ${TX + 7} 24V244A13 13 0 1 1 ${TX - 7} 244Z`, class: 'f bold' }); svg.add('circle', { cx: TX, cy: 255, r: 8, class: 'c solid' });
  const red = svg.add('path', { class: 'c', style: 'stroke-width:7;stroke-linecap:butt' });
  for (const v of [120, 140, 160, 180]) { svg.add('path', { d: `M${TX + 8} ${tY(v)}h5`, class: 'f' }); svg.add('text', { x: TX + 16, y: tY(v) + 5 }, `${v}`); }
  svg.add('text', { x: 10, y: 294 }, '°C');
  const halo = svg.add('circle', { cx: TX, r: 15, class: 'c halo' }), grip = svg.add('circle', { cx: TX, r: 9, class: 'c grip' });
  // The drop on a plate, after cold water, and what presses on it.
  const DX = 284, PLATE = 236, S = 24; svg.add('path', { d: `M222 ${PLATE}H346M238 ${PLATE + 8}H330`, class: 'f heavy' });
  svg.add('text', { x: DX, y: 264, class: 'middle' }, 'a drop, cooled');
  const thread = svg.add('path', { class: 'b heavy' }), drop = svg.add('path', { class: 'b solid bold' }), shards = svg.group(), pieces = [[-30, -6, 11, 20], [-12, -9, 13, -14], [8, -8, 12, 30], [27, -6, 10, -25], [-2, -24, 9, 10]].map(([x, y, r, a]) => shards.add('path', { d: `M${DX + x - r} ${PLATE + y + r * 0.5}L${DX + x - r * 0.2} ${PLATE + y - r * 0.8}L${DX + x + r} ${PLATE + y - r * 0.1}L${DX + x + r * 0.5} ${PLATE + y + r * 0.6}Z`, class: 'b solid', style: 'stroke:var(--card)', transform: `rotate(${a * 0.3} ${DX + x} ${PLATE + y})` }));
  const plate = svg.add('rect', { x: DX - 34, width: 68, height: 10, rx: 5, class: 'd solid plain' }), stem = svg.add('path', { class: 'd heavy' }), halo2 = svg.add('circle', { cx: DX, r: 15, class: 'd halo' }), grip2 = svg.add('circle', { cx: DX, r: 9, class: 'd grip' });
  const word = svg.add('text', { x: DX, y: 292, class: 'middle strong' }), HIGHEST = 120, TRAVEL = 62;
  const downTo = () => { // where the lower side of the press is
    const own = 2 * S * (1 - row(3) * 0.8), gives = row(2), floor = cracked ? 20 : own * (1 - gives * 0.8), free = PLATE - own - HIGHEST - 10;
    return Math.min(HIGHEST + 10 + press * (free + own * 0.85), PLATE - floor);
  };
  function draw() {
    const w = water(), b = brown(), tone = (e, more = '') => svg.set(e, { style: `fill:color-mix(in srgb, var(--warn) ${round(100 - b * 55)}%, ${hot > 177 ? 'var(--text)' : 'var(--bad)'});${more}` });
    svg.set(red, { d: `M${TX} 252V${round(tY(hot), 1)}` });
    for (const e of [halo, grip]) svg.set(e, { cy: tY(hot) });
    const s = 62 * UNIT, h = w * 1.6; // the heap of sugar, and the water on top of it, as if they lay apart
    svg.set(sweet, { y: FOOT - s, height: s }); tone(sweet, 'stroke:none;fill-opacity:.8');
    svg.set(wet, { y: FOOT - s - h, height: h });
    foam.forEach((e, i) => svg.set(e, { cy: FOOT - s - h - 1 + (i % 3) * 3, r: 3 + (i % 4) }));
    steam.forEach((e, i) => { svg.show(e, i < 1 + w / 3); svg.set(e, { d: `M${L + 14 + i * 12} ${78 - (i % 3) * 12}q-5 -7 0 -13t0 -13` }); });
    svg.show(wName, true); svg.set(wName, { y: 120 }, w < 1 ? 'hardly any water' : `${say(w, 0)} g water`);
    // The drop: a puddle, a ball that gives way, or glass.
    const own = 2 * S * (1 - row(3) * 0.8), under = Math.min(own, PLATE - downTo()), tall = Math.max(7, most > 0 && !brittle() ? Math.min(under, own * (1 - limit(most - 0.3, 0, 0.7) / 0.7 * row(2) * 0.8)) : own), wide = Math.sqrt(S ** 3 * 2 / tall) * (tall < 2 * S ? 1 : 1);
    const ww = Math.min(58, wide), k = Math.min(tall / 2, ww);
    svg.show(drop, !cracked); svg.show(shards, cracked); svg.show(thread, hot < 113 && !cracked);
    svg.set(drop, { d: `M${round(DX - ww + k, 1)} ${PLATE - 2}A${round(k, 1)} ${round(tall / 2, 1)} 0 0 1 ${round(DX - ww + k, 1)} ${round(PLATE - 2 - tall, 1)}H${round(DX + ww - k, 1)}A${round(k, 1)} ${round(tall / 2, 1)} 0 0 1 ${round(DX + ww - k, 1)} ${PLATE - 2}Z` });
    svg.set(thread, { d: `M${DX - 10} ${PLATE - 10}Q${DX - 40} ${PLATE - 40} ${DX - 46} ${PLATE - 3}M${DX + 8} ${PLATE - 10}Q${DX + 34} ${PLATE - 34} ${DX + 48} ${PLATE - 3}` });
    tone(drop, `stroke:none;fill-opacity:${brittle() ? 0.75 : 0.9}`); for (const p of pieces) tone(p, 'stroke:var(--card)');
    const y = downTo();
    svg.set(plate, { y: y - 10 }); svg.set(stem, { d: `M${DX} ${round(y - 10)}V${round(y - 42)}` });
    gripY = y - 50; for (const e of [halo2, grip2]) svg.set(e, { cy: gripY });
    svg.set(word, {}, cracked ? 'it shatters' : name());
  }
  let gripY = 80;
  stage.drawn(draw);
  stage.numbers(() => `[c:${hot} °C] | Sugar: **${say(row(1), 0)}%** | Water left: [a:${say(water(), water() < 10 ? 1 : 0)} g]`);
  stage.handle({ at: () => [TX, tY(hot)], way: 'upright', to: (x, y) => heat(105 + (236 - y) / 200 * 85), axes: [{ label: 'Boil the syrup hotter', min: LOW, max: HIGH, step: 1, get: () => hot, set: heat, say: (v) => `${v} °C, a cooled drop is ${name()}` }] });
  stage.handle({ at: () => [DX, gripY], way: 'upright', to: (x, y) => squeeze((y - HIGHEST + 40) / (PLATE - HIGHEST - 20)), axes: [{ label: 'Press on the cooled drop', min: 0, max: 1, step: 0.05, get: () => press, set: squeeze, say: () => (cracked ? 'it shatters' : name()) }] });
  stage.buttons([['Fresh syrup', fresh]]);
  const to = (v) => { if (hot > v) fresh(); heat(v); };
  return {
    checks: { soft: () => !stage.held && hot >= 113 && hot <= 117 && most > 0.8, glass: () => !stage.held && cracked && hot < 160, caramel: () => !stage.held && hot >= 168 && hot <= 177 },
    solve: { soft() { to(115); squeeze(1); stage.update(); }, glass() { to(151); squeeze(1); stage.update(); }, caramel() { to(172); stage.update(); } },
    film: { soft: async (f) => { await f.set(0, 115); await f.set(1, 1); await f.wait(0.4); }, glass: async (f) => { await f.set(1, 0); await f.set(0, 151); await f.set(1, 1); await f.wait(0.4); }, caramel: async (f) => { await f.set(1, 0); await f.set(0, 172); } },
  };
});
