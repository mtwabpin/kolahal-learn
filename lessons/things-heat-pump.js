// A heat pump: a liquid that boils outside, where its pressure is low, and becomes liquid again inside, where it is high. Two fingers set the pressures, and
// heat flows only from warm to cold on each side. The pressures are those of propane, which many heat pumps use.
visual('things-heat-pump', (stage) => {
  const bar = (t) => Math.exp(9.66115 - 2148.159 / (t + 265)); // the pressure at which propane boils at t °C, fitted to tables within 0.2%
  const ROOM = 21, LOW = -30, HIGH = 60, OUTSIDE = 0.5, INSIDE = 0.25, GOOD = 0.5; // kW of heat for a degree at each coil, and the part of the best possible that a real one reaches
  let out = 2, cold = 10, hot = 14;
  const ratio = () => Math.min(8, GOOD * (hot + 273.15) / Math.max(hot - cold, 0.01)); // heat for each bit of electricity
  function flow() {
    if (hot - cold < 3 || cold >= out || hot <= ROOM) return { warm: 0, power: 0, taken: 0 };
    const warm = Math.min(INSIDE * (hot - ROOM), OUTSIDE * (out - cold) / (1 - 1 / ratio())), power = warm / ratio();
    return { warm, power, taken: warm - power };
  }
  const W = 360, H = 326, svg = stage.svg(W, H, 'A heat pump: outside on the left a coil where the liquid boils, inside on the right a coil where the gas becomes liquid again');
  const T = (v) => 262 - (v - LOW) / (HIGH - LOW) * 204, LX = 30, RX = 330;
  svg.add('path', { d: 'M180 92V244', class: 'f', style: 'stroke-width:14;stroke-opacity:.35;stroke-linecap:butt' });
  svg.add('rect', { x: 0, width: 171, y: 44, height: 236, rx: 12, class: 'a area plain', style: 'fill-opacity:.1' });
  svg.add('rect', { x: 189, width: 171, y: 44, height: 236, rx: 12, class: 'c area plain', style: 'fill-opacity:.1' });
  svg.add('text', { x: 8, y: 34, class: 'strong' }, 'outside');
  svg.add('text', { x: 352, y: 34, class: 'strong end' }, 'in the house');
  // The ring of pipe: up through the coil on the left, over the compressor, down on the right, and back through the valve.
  const coil = (x, s) => `C${x} 250 ${x + s * 22} 246 ${x + s * 22} 232S${x - s * 22} 222 ${x - s * 22} 208S${x + s * 22} 198 ${x + s * 22} 184S${x - s * 22} 174 ${x - s * 22} 160S${x + s * 22} 150 ${x + s * 22} 136S${x - s * 22} 126 ${x - s * 22} 112S${x} 98 ${x} 88`;
  const LEFT = `M180 292H132Q122 292 122 282V266${coil(122, 1)}V74Q122 64 132 64H180`, RIGHT = `M180 292H228Q238 292 238 282V266${coil(238, -1)}V74Q238 64 228 64H180`;
  const left = svg.add('path', { d: LEFT, class: 'a', style: 'stroke-width:9;stroke-opacity:.45' }), right = svg.add('path', { d: RIGHT, class: 'c', style: 'stroke-width:9;stroke-opacity:.45' });
  const LONG = left.getTotalLength(), onLeft = (p) => left.getPointAtLength(p * LONG), onRight = (p) => right.getPointAtLength((1 - p) * LONG);
  const PATH = Array.from({ length: 121 }, (_, k) => { const q = onLeft(k / 120); return [q.x, q.y]; }).concat(Array.from({ length: 121 }, (_, k) => { const q = onRight(k / 120); return [q.x, q.y]; }));
  const COUNT = 30, bits = Array.from({ length: COUNT }, () => svg.add('circle', {}));
  let shift = 0.3;
  svg.add('circle', { cx: 180, cy: 64, r: 21, style: 'fill:var(--card)', class: 'e bold' });
  const blades = svg.add('path', { class: 'e bold' });
  svg.add('text', { x: 180, y: 36, class: 'e middle' }, 'compressor');
  svg.add('path', { d: 'M166 281L180 292L166 303ZM194 281L180 292L194 303Z', class: 'e area bold', style: 'fill:var(--card);fill-opacity:1' });
  svg.add('text', { x: 180, y: 321, class: 'e middle' }, 'valve');
  // Heat: into the coil outside, out of the coil in the house.
  const heats = [150, 196].map((y) => [y, svg.arrow('b heavy'), svg.arrow('b heavy')]);
  // Thermometers: where the air is, and where the liquid boils at this pressure.
  const scale = [[LX, 'a'], [RX, 'c']].map(([x, c]) => {
    svg.add('path', { d: `M${x} ${T(HIGH) - 4}V${T(LOW) + 4}`, class: 'f', style: 'stroke-width:3' });
    const air = svg.add('path', { class: 'f solid' }), word = svg.add('text', { class: x < 180 ? '' : 'end' });
    return { x, air, word, halo: svg.add('circle', { cx: x, r: 14, class: `${c} halo` }), grip: svg.add('circle', { cx: x, r: 8, class: `${c} grip` }), says: svg.add('text', { class: `${c} strong${x < 180 ? '' : ' end'}` }) };
  });

  function draw() {
    const f = flow(), side = [[scale[0], out, cold, 1], [scale[1], ROOM, hot, -1]];
    for (const [s, air, boil, way] of side) {
      const y = T(air), b = T(boil), near = Math.abs(y - b) < 17, push = near ? (b >= y ? 17 - (b - y) : -17 - (b - y)) : 0;
      svg.set(s.air, { d: `M${s.x + way * 3} ${round(y, 1)}l${way * 11} -6v12Z` });
      svg.set(s.word, { x: s.x + way * 18, y: limit(y + 5 - push * 0.5, T(HIGH), T(LOW) + 12) }, `${say(air)}°`);
      for (const e of [s.halo, s.grip]) svg.set(e, { cy: b });
      svg.set(s.says, { x: s.x + way * 18, y: limit(b + 5 + push * 0.5, T(HIGH), T(LOW) + 14) }, `${say(boil)}°`);
    }
    for (const [y, a, b] of heats) {
      svg.set(a.line, { style: `stroke-width:${round(2 + f.taken * 1.1, 1)}` });
      svg.set(b.line, { style: `stroke-width:${round(2 + f.warm * 1.1, 1)}` });
      a.show(f.taken > 0); b.show(f.warm > 0);
      if (f.taken > 0) a.to(78, y + 11, 98, y + 11, 10 + f.taken);
      if (f.warm > 0) b.to(262, y + 11, 283, y + 11, 10 + f.warm);
    }
    // Small dots are liquid, rings are gas. What flows through the coil changes only where heat goes in or out.
    bits.forEach((e, k) => {
      const p = (k / COUNT + shift) % 1, [x, y] = PATH[Math.min(240, Math.floor(p * 241))], share = f.warm > 0 ? (p < 0.5 ? limit((p - 0.07) / 0.3, 0, 1) : limit(1 - (p - 0.6) / 0.3, 0, 1)) : p > 0.25 && p < 0.75 ? 1 : 0;
      const gas = share > ((k * 7) % 10) / 10 + 0.02, c = p < 0.5 ? 'a' : 'c';
      svg.set(e, { cx: x, cy: y, r: gas ? 4.6 : 3.4, class: gas ? `${c} bold` : `${c} solid` });
    });
    svg.set(blades, { d: [0, 1, 2].map((k) => { const a = shift * 40 + k * 2.094; return `M180 64L${round(180 + 13 * Math.cos(a), 1)} ${round(64 + 13 * Math.sin(a), 1)}`; }).join('') });
  }
  const run = stage.motion((s) => { const f = flow(); if (!f.warm) return run.rest(); shift = (shift + s * (0.03 + f.warm * 0.012)) % 1; draw(); }, { go: false, held: false });
  stage.drawn(draw);
  const wake = () => { if (flow().warm && !stage.calm && !run.on) run.go(); };
  stage.numbers(() => { const f = flow(); wake(); return `Boils at **${say(bar(cold), 1)} bar**, liquid again at **${say(bar(hot), 1)} bar** | Electricity **${say(f.power, 1)} kW** | Heat for the house **${say(f.warm, 1)} kW**`; });
  const side = (x, label, min, max, get, set) => stage.handle({
    at: () => [x, T(get())], way: 'upright', to: (_, y) => set(limit(Math.round(LOW + (262 - y) / 204 * (HIGH - LOW)), min, max)),
    axes: [{ label, min, max, step: 1, get, set, say: (v) => `${say(v)} °C, ${say(bar(v), 1)} bar` }],
  });
  side(LX, 'Where it boils outside', LOW, 13, () => cold, (v) => { cold = v; });
  side(RX, 'Where it becomes liquid in the house', 14, HIGH, () => hot, (v) => { hot = v; });
  stage.slider({ label: 'Air outside', color: 'a', min: -15, max: 12, get: () => out, set: (v) => { out = v; }, say: (v) => `${say(v)} °C` });
  const set = (o, c, h) => () => { out = o; cold = c; hot = h; stage.update(); };
  return {
    checks: { boil: () => cold <= out - 5 && out >= 0, warm: () => flow().warm >= 1, five: () => out === 2 && flow().warm >= 4.95 && flow().power <= 1.65, frost: () => out <= -10 && flow().warm >= 4.95 },
    solve: { boil: set(2, -6, 14), warm: set(2, -6, 32), five: set(2, -6, 42), frost: set(-10, -18, 42) },
    film: { frost: async (f) => { await f.set(2, -10); await f.wait(0.6); await f.set(0, -18); if (hot !== 42) await f.set(1, 42); } },
  };
});
