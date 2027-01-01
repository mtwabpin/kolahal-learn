// Somebody brakes. Two levers, one for each wheel; the weight moves to the front wheel as they slow down, and the road shows where they stand.
visual('things-bike-brakes', (stage) => {
  const MASS = 90, G = 9.81, GRIP = 0.8, LONG = 1.05, START = 20 / 3.6, MOST = [300, 700]; // kg, m/s², how well rubber holds on dry road, meters between the wheels, m/s, newtons for back and front
  const SEATS = [{ front: 0.6, high: 1.1 }, { front: 0.72, high: 0.98 }]; // where the middle of all the weight is: meters behind the front wheel, and above the road
  let pull = [0, 0], seat = 0;
  /** What the road presses on the wheels and how they brake. The turning of weight times height is held by a shift of load from the back wheel to the front. */
  function stop() {
    const { front, high } = SEATS[seat], [back, fore] = pull, weight = MASS * G;
    let F = back + fore, load = (weight * front - F * high) / LONG, skids = false;
    if (back > GRIP * Math.max(load, 0) + 1e-9) {
      // The back wheel slides, and gives only what rubber holds: load and brake depend on each other.
      load = (weight * front - fore * high) / (LONG + GRIP * high);
      skids = load > 0;
      F = fore + GRIP * Math.max(load, 0);
    }
    const lifts = load <= 1e-9;
    if (lifts) { load = 0; F = fore; }
    return { F, back: load, front: weight - load, skids, lifts, slow: F / MASS, way: F > 1 ? START ** 2 / 2 / (F / MASS) : Infinity, over: lifts ? fore - weight * front / high : 0 };
  }

  const W = 360, H = 330, ROAD = 232, S = 1.02, RX = 128, M = 30, X0 = 22, LINE = 290;
  const svg = stage.svg(W, H, 'Somebody on a bicycle with two brake levers, arrows at both wheels, and below the way until they stand');
  svg.add('path', { d: `M4 ${ROAD}H356`, class: 'axis' });
  const bike = svg.group();
  for (const x of [0, 100]) { bike.add('circle', { cx: x, r: 33, class: 'f', style: 'stroke-width:4' }); for (let k = 0; k < 8; k++) bike.add('path', { d: `M${x} 0l${round(31 * Math.cos(k * TAU / 8 + 0.2))} ${round(31 * Math.sin(k * TAU / 8 + 0.2))}`, class: 'f', style: 'stroke-width:1;stroke-opacity:.5' }); }
  bike.add('path', { d: 'M0 0L44 6L31 -50L0 0M44 6L86 -46L32 -44M100 0L84 -58', class: 'd', style: 'stroke-width:4' });
  bike.add('path', { d: 'M32 -48L29 -62M19 -64H38M84 -58L82 -68L96 -70', class: 'f', style: 'stroke-width:4.5' });
  const pads = [[-13, -26], [90, -32]].map(([x, y]) => bike.add('path', { d: `M${x - 6} ${y}l12 -4`, class: 'c', style: 'stroke-width:7' }));
  bike.add('path', { d: 'M44 6H62M44 6H26', class: 'f', style: 'stroke-width:3.5' });
  const body = bike.add('path', { class: 'f', style: 'stroke-width:12;stroke-opacity:.55' }), leg = bike.add('path', { class: 'f', style: 'stroke-width:8;stroke-opacity:.55' }), arm = bike.add('path', { class: 'f', style: 'stroke-width:6;stroke-opacity:.55' }), head = bike.add('circle', { r: 11, class: 'f dot' });
  const ring = bike.add('circle', { r: 7, class: 'b dot' }), ringName = bike.add('text', { class: 'b end' }, 'weight');
  const loads = [0, 1].map(() => svg.arrow('a heavy')), holds = [0, 1].map(() => svg.arrow('c heavy')), loadText = [0, 1].map((k) => svg.add('text', { x: k ? 352 : 8, class: `a strong ${k ? 'end' : ''}` }));
  // The levers, each with the bar it is pulled to.
  const levers = [[24, 'back brake'], [246, 'front brake']].map(([x, name], k) => {
    svg.add('path', { d: `M${x - 10} 82H${x + 92}`, class: 'f', style: 'stroke-width:11;stroke-opacity:.5' });
    svg.add('circle', { cx: k ? x - 4 : x + 86, cy: 66, r: 5, class: 'f solid' });
    svg.add('text', { x: k ? 352 : 8, y: 106, class: k ? 'end' : '' }, name);
    return { x: k ? x + 62 : x + 20, from: k ? x - 4 : x + 86, arm: svg.add('path', { class: 'c heavy' }), halo: svg.add('circle', { r: 15, class: 'c halo' }), grip: svg.add('circle', { r: 9, class: 'c grip' }) };
  });
  // The way from 20 km/h until they stand.
  svg.add('path', { d: `M${X0} ${LINE}H${X0 + 11 * M}`, class: 'axis' });
  for (let m = 0; m <= 10; m += 2) { svg.add('path', { d: `M${X0 + m * M} ${LINE - 4}v8`, class: 'axis' }); svg.add('text', { x: X0 + m * M, y: LINE + 20, class: 'middle' }, m ? `${m} m` : '0'); }
  const gone = svg.add('path', { class: 'd', style: 'stroke-width:7' }), stands = svg.add('circle', { cy: LINE, r: 7, class: 'd dot' }), words = svg.add('text', { y: LINE - 13, class: 'strong d' });
  const verdict = svg.add('text', { x: W / 2, y: 22, class: 'strong middle' });
  const leverY = (k) => 18 + pull[k] / MOST[k] * 54; // from above: the bar is nearer to the rider than the lever
  function draw() {
    const s = stop(), tilt = s.lifts ? Math.min(3 + s.over * 0.04, 7) : 0, y0 = ROAD - 35 * S;
    svg.set(bike.root, { transform: `translate(${RX} ${round(y0, 1)}) scale(${S}) rotate(${round(tilt, 1)} 100 33)` });
    const low = seat === 1, hip = low ? [12, -70] : [28, -72], sh = low ? [50, -98] : [60, -112], hd = low ? [64, -110] : [74, -127];
    svg.set(body, { d: `M${hip}L${sh}` });
    svg.set(arm, { d: low ? `M${sh}L94 -72` : `M${sh}L76 -86L94 -72` });
    svg.set(leg, { d: low ? `M${hip}L52 -46L60 4` : `M${hip}L64 -42L60 4` });
    svg.set(head, { cx: hd[0], cy: hd[1] });
    const c = SEATS[seat];
    svg.set(ring, { cx: round(100 - c.front / LONG * 100, 1), cy: round(35 - c.high / LONG * 100, 1) });
    svg.set(ringName, { x: round(100 - c.front / LONG * 100 - 26, 1), y: round(39 - c.high / LONG * 100, 1) });
    const fx = [RX, RX + 100 * S], brake = [s.F - pull[1], pull[1]];
    [s.back, s.front].forEach((n, k) => {
      const x = fx[k] + (k ? 48 : -48);
      loads[k].to(x, ROAD - 2, x, ROAD - 2 - n * 0.115, 12);
      loads[k].show(n > 8);
      svg.set(loadText[k], { y: ROAD - 30 }, n < 1 ? 'lifts off' : `${say(n, 0)} N`);
      holds[k].to(fx[k], ROAD + 9, fx[k] - brake[k] * 0.14 - (brake[k] > 1 ? 8 : 0), ROAD + 9, 11);
      holds[k].show(brake[k] > 1);
      svg.show(pads[k], pull[k] > 0);
    });
    levers.forEach((l, k) => {
      const y = leverY(k);
      svg.set(l.arm, { d: `M${l.from} 66Q${l.from + (l.x - l.from) * 0.4} ${round(y + 2)} ${l.x} ${round(y)}L${l.x + (k ? 20 : -20)} ${round(y)}` });
      for (const e of [l.halo, l.grip]) svg.set(e, { cx: l.x, cy: round(y, 1) });
    });
    const at = X0 + Math.min(s.way, 11) * M;
    svg.set(gone, { d: s.way < 99 && !s.lifts ? `M${X0} ${LINE}H${round(at, 1)}` : '' });
    svg.show(stands, s.way <= 11 && !s.lifts);
    svg.set(stands, { cx: round(at, 1) });
    svg.set(words, { x: limit(at, X0 + 40, W - 60), class: 'strong d middle' }, s.way === Infinity || s.lifts ? '' : s.way > 11 ? 'farther on' : `stands after ${say(s.way, 1)} m`);
    svg.set(verdict, { class: `strong middle ${s.lifts || s.skids ? 'c' : ''}` }, s.lifts ? 'over the front' : s.skids ? 'skids' : '');
  }
  stage.drawn(draw);
  stage.numbers(() => `From 20 km/h | [c:Brakes]: back ${say(stop().F - pull[1], 0)} N, front ${say(pull[1], 0)} N`);
  const set = (k) => (v) => { pull[k] = limit(snap(v, k ? 20 : 10), 0, MOST[k]); };
  [0, 1].forEach((k) => stage.handle({ at: () => [levers[k].x, leverY(k)], way: 'upright', to: (_, y) => set(k)((y - 18) / 54 * MOST[k]), axes: [{ label: k ? 'The lever of the front brake' : 'The lever of the back brake', min: 0, max: MOST[k], step: k ? 20 : 10, get: () => pull[k], set: set(k), say: (v) => `${say(v)} newtons at the wheel` }] }));
  stage.choice({ label: 'How the rider sits', options: ['Sits upright', 'Low, weight back'], get: () => seat, set: (i) => { seat = i; } });
  const go = (b, f, s) => () => { [pull, seat] = [[b, f], s]; stage.update(); };
  const fine = (s) => !stage.held && !s.lifts && !s.skids;
  return {
    checks: {
      back: () => pull[1] === 0 && seat === 0 && fine(stop()) && stop().way < 8,
      front: () => pull[0] === 0 && seat === 0 && fine(stop()) && stop().way < 3.5,
      low: () => seat === 1 && fine(stop()) && stop().way < 2.5,
    },
    solve: { back: go(210, 0, 0), front: go(0, 460, 0), low: go(0, 600, 1) },
  };
});
