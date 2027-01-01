// From 20 V to 5 V, in two ways: a resistance that burns the rest, and a switch that lets the voltage through for a part of the time, with a coil that evens it out.
visual('engineering-supply-buck', (stage) => {
  const SOURCE = 20, LOAD = 2.5, COIL = 15, WINDOW = 8; // volts, ohms, µH, and µs across the picture
  const RATES = [250, 500]; // kHz
  let chop = 0, level = 12, duty = 0.6, rate = 0, now = 0.5; // now: in µs
  const period = () => 1000 / RATES[rate], out = () => (chop ? SOURCE * duty : level), amps = () => out() / LOAD;
  const ripple = () => (chop ? (SOURCE - out()) * duty * period() / COIL : 0), heat = () => (chop ? 0 : (SOURCE - level) * amps());
  const phase = (t) => (t / period()) % 1, closed = (t) => phase(t) < duty;
  const coilAt = (t) => { const p = phase(t); return amps() + ripple() * (p < duty ? p / duty - 0.5 : 0.5 - (p - duty) / (1 - duty)); };

  const W = 360, H = 318, svg = stage.svg(W, H, 'A source, a switch, a coil, a capacitor and a load. Below, the voltage behind the switch and the current over time');
  const [TOP, LOW] = [24, 106];
  const ways = [svg.add('path'), svg.add('path')];
  svg.add('path', { d: `M34 49V${TOP}H76M124 ${TOP}H164M224 ${TOP}H318V46M318 84V${LOW}H34V81M248 ${TOP}V60M248 68V${LOW}`, class: 'f bold' });
  svg.add('path', { d: 'M234 60H262M234 68H262', class: 'f heavy' });
  svg.add('circle', { cx: 34, cy: 65, r: 16, class: 'f bold', style: 'fill:var(--card)' });
  svg.add('path', { d: 'M29 59H39M34 54V64M29 73H39', class: 'f bold' });
  svg.add('text', { x: 56, y: 71 }, '20 V');
  svg.add('rect', { x: 309, y: 46, width: 18, height: 38, rx: 2, class: 'd bold', style: 'fill:var(--card)' });
  svg.add('text', { x: 303, y: 71, class: 'end d' }, 'load');
  const coil = svg.add('path', { d: `M164 ${TOP}a6 9 0 0 1 12 0a6 9 0 0 1 12 0a6 9 0 0 1 12 0a6 9 0 0 1 12 0a6 9 0 0 1 12 0`, class: 'f bold' });
  const straight = svg.add('path', { d: `M164 ${TOP}H224`, class: 'f bold' });
  const diode = svg.group();
  diode.add('path', { d: `M144 ${TOP}V54M144 70V${LOW}`, class: 'f bold' });
  diode.add('path', { d: 'M134 72H154L144 55ZM134 54H154', class: 'f bold', style: 'fill:var(--card)' });
  const lever = svg.add('path', { class: 'b heavy' }), ends = [76, 124].map((x) => svg.add('circle', { cx: x, cy: TOP, r: 4, class: 'b solid' }));
  const burner = svg.group();
  burner.add('rect', { x: 76, y: TOP - 10, width: 48, height: 20, rx: 2, class: 'c bold', style: 'fill:var(--card)' });
  burner.add('rect', { x: 76, y: TOP - 10, width: 48, height: 20, rx: 2, class: 'c area' });
  const glow = burner.add('text', { x: 100, y: 52, class: 'c strong middle' });

  const LEFT = 30, RIGHT = 346, FOOT = 224, X = (t) => LEFT + (RIGHT - LEFT) * t / WINDOW, Y = (v) => FOOT - v * 4, A = (i) => 312 - i * 9;
  svg.add('path', { d: `M${LEFT} ${Y(SOURCE)}V${FOOT}H${RIGHT}M${LEFT} ${A(6)}V${A(0)}H${RIGHT}`, class: 'axis' });
  for (const [t, y] of [['20 V', Y(20) + 4], ['0', FOOT + 4], ['6 A', A(6) + 6], ['0', A(0) + 4]]) svg.add('text', { x: LEFT - 4, y, class: 'end' }, t);
  const pulse = svg.add('path', { class: 'b area' }), used = svg.add('rect', { x: LEFT, width: RIGHT - LEFT, class: 'd area plain' }), lost = svg.add('rect', { x: LEFT, width: RIGHT - LEFT, class: 'c area plain' });
  const mean = svg.add('path', { class: 'd heavy' }), name = svg.add('text', { x: RIGHT - 2, class: 'd strong end' });
  const words = svg.add('text', { x: 84, class: 'c strong' });
  const current = svg.add('path', { class: 'e bold' }), named = svg.add('text', { x: RIGHT - 2, y: 246, class: 'e strong end' });
  const cursor = svg.add('path', { class: 'f' });
  const knob = [svg.add('circle', { r: 14, class: 'b halo' }), svg.add('circle', { r: 8, class: 'b grip' })];
  const grip = () => (chop ? [X(duty * period()), Y(10)] : [188, Y(level)]);

  function move() {
    const on = closed(now);
    svg.set(lever, { d: `M76 ${TOP}L${on ? '124 24' : '118 4'}` });
    // The way the current takes: from the source, or around through the diode.
    svg.set(ways[0], { d: chop && !on ? `M144 ${LOW}V${TOP}H318V${LOW}Z` : `M34 ${LOW}V${TOP}H318V${LOW}Z`, class: 'e', style: 'stroke-width:9;stroke-opacity:.3' });
    svg.set(cursor, { d: chop ? `M${round(X(now), 1)} ${Y(SOURCE)}V${A(0)}` : '' });
  }
  function draw() {
    const count = Math.round(WINDOW / period()), v = out();
    for (const e of [pulse, lever, diode, coil, ...ends]) svg.show(e, chop === 1);
    for (const e of [used, lost, burner, straight]) svg.show(e, !chop);
    let d = '', c = `M${X(0)} ${round(A(coilAt(0)), 1)}`;
    for (let k = 0; k < count; k++) {
      const from = k * period(), to = from + duty * period();
      d += `M${round(X(from), 1)} ${FOOT}V${Y(SOURCE)}H${round(X(to), 1)}V${FOOT}`;
      c += `L${round(X(to), 1)} ${round(A(amps() + ripple() / 2), 1)}L${round(X(from + period()), 1)} ${round(A(amps() - ripple() / 2), 1)}`;
    }
    svg.set(pulse, { d });
    svg.set(current, { d: chop ? c : `M${LEFT} ${A(amps())}H${RIGHT}` });
    svg.set(used, { y: Y(v), height: FOOT - Y(v) });
    svg.set(lost, { y: Y(SOURCE), height: Y(v) - Y(SOURCE) });
    svg.set(mean, { d: `M${LEFT} ${Y(v)}H${RIGHT}`, style: chop ? 'stroke-dasharray:7 7' : '' });
    svg.set(name, { y: Y(v) + (v > 10 ? 20 : -8) }, `${say(v, 1)} V`);
    svg.set(words, { y: (Y(SOURCE) + Y(v)) / 2 + 5 }, chop || v > 16 ? '' : 'becomes heat');
    svg.set(named, {}, chop ? `goes up and down by ${say(ripple(), 2)} A` : `${say(amps(), 1)} A`);
    svg.set(glow, {}, `${say(heat(), 0)} W`);
    const [x, y] = grip();
    for (const k of knob) svg.set(k, { cx: x, cy: y, class: `${chop ? 'b' : 'd'} ${k === knob[0] ? 'halo' : 'grip'}` });
    move();
  }
  stage.drawn(draw);
  stage.motion((s) => { if (chop) { now = (now + s * 1.6) % WINDOW; move(); } });
  stage.numbers(() => `[d:Load] ${say(out(), 1)} V, ${say(amps(), 1)} A: ${say(out() * amps(), 0)} W | ${chop ? `on for ${say(duty * 100, 0)}% of the time` : `[c:heat] ${say(heat(), 0)} W`}`);
  const volt = (v) => { level = limit(snap(v, 1), 2, 14); }, part = (v) => { duty = limit(snap(v, 0.05), 0.1, 0.7); };
  const up = stage.handle({ at: grip, to: (x, y) => volt((FOOT - y) / 4), way: 'upright', axes: [{ label: 'Voltage at the load', min: 2, max: 14, step: 1, get: () => level, set: volt, say: (v) => `${v} V` }] });
  const wide = stage.handle({ at: grip, to: (x) => part((x - LEFT) / (X(period()) - LEFT)), way: 'sideways', axes: [{ label: 'Part of the time that the switch is closed', min: 0.1, max: 0.7, step: 0.05, get: () => duty, set: part, say: (v) => `${say(v * 100, 0)}%` }] });
  stage.choice({ label: 'How the voltage is lowered', options: ['Burn the rest', 'Chop'], get: () => chop, set: (i) => { chop = i; which(); } });
  const rates = stage.choice({ label: 'How often the switch closes', options: RATES.map((r) => `${r} kHz`), get: () => rate, set: (i) => { rate = i; } });
  function which() { up.show(!chop); wide.show(chop === 1); rates.show(chop === 1); }
  which();
  const solve = (c, v, r) => () => { chop = c; if (c) [duty, rate] = [v, r]; else level = v; which(); stage.update(); };
  const five = () => !stage.held && Math.abs(out() - 5) < 0.01;
  return {
    checks: { burn: () => !chop && five(), chop: () => chop === 1 && five(), smooth: () => chop === 1 && rate === 1 && five() },
    solve: { burn: solve(0, 5), chop: solve(1, 0.25, 0), smooth: solve(1, 0.25, 1) },
  };
});
