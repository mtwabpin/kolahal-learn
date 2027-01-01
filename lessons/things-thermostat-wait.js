// A thermostat with a strip of two metals and a magnet, and the temperature of the room it is in. The strip bends with the temperature; the magnet
// catches it a little early and lets it go a little late, so the heater isn't switched on and off all the time.
visual('things-thermostat-wait', (stage) => {
  const SET = 20, LOW = 17, HIGH = 23, OUT = 2, TAU_ = 6, WARM = 72; // °C; hours in which the room would cool; where it would end with the heater on
  let temp = 21.2, band = 1, on = false, trace = [], time = 0, runs = 0, starts = 0, last = null, turnedOn = false, turnedOff = false;
  const MIN = 120; // the plot: two hours
  function look() {
    if (!on && temp <= SET - band / 2 + 1e-9) { on = true; starts++; turnedOn = true; }
    else if (on && temp >= SET + band / 2 - 1e-9) { on = false; if (turnedOn) turnedOff = true; }
  }
  /** [minutes] in the room: it loses heat to the outside, and the heater gives some. */
  function pass(minutes) {
    for (let left = minutes; left > 1e-9; left -= 0.1) {
      const dt = Math.min(0.1, left) / 60;
      temp += ((on ? WARM : OUT) - temp) / TAU_ * dt;
      time += dt * 60;
      look();
      trace.push([time, temp, on]);
    }
  }
  const W = 360, H = 326, svg = stage.svg(W, H, 'A thermostat with a bending strip and a magnet, a thermometer, and the temperature of the room over two hours');
  // The thermometer, which a finger pulls.
  const TX = 32, tY = (v) => 148 - (v - LOW) / (HIGH - LOW) * 128;
  svg.add('path', { d: `M${TX - 7} 14A7 7 0 0 1 ${TX + 7} 14V152A13 13 0 1 1 ${TX - 7} 152Z`, class: 'f bold' });
  svg.add('circle', { cx: TX, cy: 163, r: 8, class: 'c solid' });
  const mercury = svg.add('path', { class: 'c', style: 'stroke-width:7;stroke-linecap:butt' });
  for (const v of [18, 20, 22]) { svg.add('path', { d: `M${TX + 8} ${tY(v)}h6`, class: 'f' }); svg.add('text', { x: TX + 18, y: tY(v) + 5 }, `${v} °C`); }
  const halo = svg.add('circle', { cx: TX, r: 14, class: 'c halo' }), grip = svg.add('circle', { cx: TX, r: 8, class: 'c grip' });
  // The strip: fixed below, two metals side by side. The one on the right grows more when it is warm, and so the strip bends to the left.
  const SX = 168, SY = 166, LONG = 118, MAG = 190;
  svg.add('path', { d: `M${SX - 22} ${SY}h44v9h-44z`, class: 'f solid' });
  const brass = svg.add('path', { class: 'b', style: 'stroke-width:5;stroke-linecap:butt' }), steel = svg.add('path', { class: 'a', style: 'stroke-width:5;stroke-linecap:butt' });
  const pad = svg.add('circle', { r: 5, class: 'd solid' });
  svg.add('path', { d: `M${MAG + 6} ${SY - LONG - 2}h9v14h-9z`, class: 'd solid' });
  svg.add('path', { d: `M${MAG + 16} ${SY - LONG - 18}h28v46h-28v-14h14v-18h-14z`, class: 'e area bold' });
  svg.add('text', { x: MAG + 16, y: SY - LONG - 26, class: 'e' }, 'magnet');
  // The heater and its wires.
  const wires = svg.add('path', { d: `M${MAG + 11} ${SY - LONG + 12}V84H256M${SX} ${SY + 9}V178H244V150H256`, class: 'd bold' });
  const heater = Array.from({ length: 5 }, (_, k) => svg.add('rect', { x: 258 + k * 17, y: 78, width: 13, height: 80, rx: 5, class: 'f area' }));
  const waves = svg.add('path', { d: [0, 1, 2].map((k) => `M${272 + k * 27} 70q-7 -8 0 -16t0 -16`).join(''), class: 'c bold' }), words = svg.add('text', { x: 342, y: 26, class: 'strong end' });
  // The room over two hours.
  const X = (m) => 40 + m / MIN * 306, Y = (v) => 304 - (v - LOW) / (HIGH - LOW) * 108;
  const zone = svg.add('rect', { x: 40, width: 306, class: 'd area plain', style: 'fill-opacity:.18' });
  for (const v of [18, 20, 22]) { svg.add('path', { d: `M40 ${Y(v)}H346`, class: 'grid' }); svg.add('text', { x: 33, y: Y(v) + 5, class: 'end' }, String(v)); }
  svg.add('path', { d: 'M40 196V304H346', class: 'axis' });
  svg.add('text', { x: 346, y: 321, class: 'end' }, '2 hours');
  const heats = svg.add('path', { class: 'c', style: 'stroke-width:6;stroke-linecap:butt' }), curve = svg.add('path', { class: 'c bold' });

  function draw() {
    svg.set(mercury, { d: `M${TX} 160V${round(tY(temp), 1)}` });
    for (const e of [halo, grip]) svg.set(e, { cy: tY(temp) });
    // Where the tip would be if there were no magnet: it reaches the contact at the lower switching point only nearly.
    const free = (temp - (SET - band / 2)) * 11 + 5, off = on ? 0 : Math.max(free, 5), tip = MAG - off, by = tip - SX;
    const bent = (dx) => `M${SX + dx} ${SY}Q${SX + dx} ${SY - LONG * 0.5} ${round(SX + dx + by, 1)} ${SY - LONG}`;
    svg.set(brass, { d: bent(2.5) });
    svg.set(steel, { d: bent(-2.5) });
    svg.set(pad, { cx: tip + 3, cy: SY - LONG + 5 });
    svg.set(wires, { class: on ? 'd bold' : 'f' });
    for (const h of heater) svg.set(h, { class: on ? 'c area' : 'f area' });
    svg.show(waves, on);
    svg.set(words, { class: on ? 'c strong end' : 'f strong end' }, on ? 'heater on' : 'heater off');
    svg.set(zone, { y: Y(SET + band / 2), height: Y(SET - band / 2) - Y(SET + band / 2) });
    const every = Math.max(1, Math.round(trace.length / 240));
    svg.set(curve, { d: trace.length > 1 ? `M${trace.filter((_, i) => i % every === 0).map(([m, v]) => `${round(X(m), 1)} ${round(Y(limit(v, LOW, HIGH)), 1)}`).join('L')}` : '' });
    let d = '', from = null;
    for (const [m, , o] of trace) { if (o && from === null) from = m; if (!o && from !== null) { d += `M${round(X(from), 1)} 300H${round(X(m), 1)}`; from = null; } }
    if (from !== null) d += `M${round(X(from), 1)} 300H${round(X(trace.at(-1)[0]), 1)}`;
    svg.set(heats, { d });
  }
  const run = stage.motion((s) => {
    pass(Math.min(s * 15, MIN - time));
    if (time >= MIN - 1e-6) { run.rest(); done(); }
    stage.update();
  }, { go: false });
  function done() { const v = trace.slice(Math.floor(trace.length / 4)).map((t) => t[1]); runs++; last = { starts, swing: Math.max(...v) - Math.min(...v), band }; }
  function begin() {
    trace = []; time = 0; starts = 0; last = null;
    temp = limit(temp, SET - band / 2, SET + band / 2);
    if (stage.calm) { pass(MIN); done(); } else run.go();
  }
  stage.drawn(draw);
  stage.numbers(() => (last ? `In 2 hours the heater started **${last.starts}** times | The room: ±${say(last.band / 2, 2)} °C` : `Room: **${say(temp, 1)} °C** | on below ${say(SET - band / 2, 2)} °C | off above ${say(SET + band / 2, 2)} °C`));
  const hold = (v) => { run.rest(); trace = []; time = 0; last = null; const to = limit(v, LOW, HIGH); while (Math.abs(to - temp) > 1e-9) { temp += limit(to - temp, -0.05, 0.05); look(); } };
  stage.handle({
    at: () => [TX, tY(temp)], way: 'upright', to: (x, y) => hold(LOW + (148 - y) / 128 * (HIGH - LOW)),
    axes: [{ label: 'The temperature of the room', min: LOW, max: HIGH, step: 0.1, get: () => temp, set: hold, say: (v) => `${say(v, 1)} °C, heater ${on ? 'on' : 'off'}` }],
  });
  stage.slider({ label: 'From on to off', color: 'd', min: 0.1, max: 3, step: 0.1, get: () => band, set: (v) => { band = v; run.rest(); trace = []; time = 0; last = null; look(); }, say: (v) => `${say(v, 1)} °C` });
  stage.buttons([['Let 2 hours pass', begin]]);
  const two = (b) => { band = b; begin(); if (!last) { run.rest(); pass(MIN - time); done(); } stage.update(); };
  return {
    checks: { on: () => turnedOn && on && !runs, off: () => turnedOff && !on && !runs, often: () => !!last && last.starts >= 30, calm: () => !!last && last.starts <= 6 && last.swing <= 1.65 },
    solve: { on() { hold(19); stage.update(); }, off() { hold(19); hold(21); stage.update(); }, often: () => two(0.1), calm: () => two(1.2) },
    film: { often: async (f) => { await f.set(1, 0.1); await f.press('Let 2 hours pass', 8.4); }, calm: async (f) => { await f.set(1, 1.2); await f.press('Let 2 hours pass', 8.4); } },
  };
});
