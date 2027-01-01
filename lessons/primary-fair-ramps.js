// A fair test: two toy cars roll down two ramps. Lane A stays as it is, and in lane B a finger changes the height of the ramp and the floor.
// Whoever changes both can't tell which of them did it, and the two can even hide each other.
visual('primary-fair-ramps', (stage) => {
  // CM: units for a centimeter, along and up. EDGE and FOOT: where a ramp begins and ends. GROUND: the floor of the two lanes.
  const CM = 1.2, EDGE = 50, FOOT = 104, GROUND = [98, 222], A = { high: 20, rough: 0 }, B = { high: 20, rough: 0 }, FLOORS = ['smooth floor', 'rough floor'];
  // t: seconds since the cars were let go. At rest they stand where they stopped.
  let t = Infinity, last = '20 0';

  // ---- The rolling ----

  /** How far a car rolls on the floor, in cm: what the height gives, the floor takes, a little on each centimeter. */
  const far = ({ high, rough }) => high * (rough ? 2.5 : 5);
  /** Where the car is after s seconds, from the edge of the ramp, in units: { ramp, floor }. Evenly faster, then evenly slower. */
  function way(lane, s) {
    const up = lane.high * CM, long = Math.hypot(FOOT - EDGE, up), fast = Math.sqrt(2 * 500 * up), down = 2 * long / fast, d = far(lane) * CM, stop = 2 * d / fast;
    if (s < down) return { ramp: long * (s / down) ** 2, long, floor: 0 };
    const p = Math.min((s - down) / stop, 1);
    return { ramp: long, long, floor: d * (2 * p - p * p), rests: p === 1 };
  }

  // ---- The drawing ----

  const svg = stage.svg(360, 252, 'Two toy cars on two ramps, one above the other. Ramp B can be changed');
  for (let cm = 0; cm <= 200; cm += 50) {
    const x = FOOT + cm * CM;
    for (const g of GROUND) svg.add('line', { x1: x, x2: x, y1: g, y2: g - 44, class: 'grid' });
    svg.add('text', { x: cm === 200 ? 358 : x, y: 246, class: cm === 200 ? 'end' : 'middle' }, cm === 200 ? '200 cm' : cm);
  }
  const mark = svg.add('path', { class: 'a dashed bold' }); // from where A stops down to lane B, past the words
  const lanes = [A, B].map((lane, i) => {
    const color = 'ab'[i], g = GROUND[i], all = svg.group();
    const ramp = all.add('path', { class: 'f area' }), floor = all.add('path', { class: 'f bold' });
    const title = all.add('text', { x: FOOT + 4, y: g - 68, class: `strong ${color}` }), tells = all.add('text', { y: g - 27, class: `strong middle ${color}` });
    const car = all.group();
    car.add('path', { d: 'M-15 -5v-6q0 -3 3 -3h4l4 -6h7q2 0 3 2l3 5l4 1q2 1 2 3v4Z', class: `${color} solid`, style: 'stroke-width:1' });
    for (const x of [-8, 8]) car.add('circle', { cx: x, cy: -4.5, r: 4.5, style: 'fill:var(--text);stroke:var(--card);stroke-width:1.5' });
    return { lane, i, g, ramp, floor, title, tells, car };
  });
  // The rough floor has tufts.
  const tufts = (g) => `M${FOOT} ${g + 1}${Array.from({ length: 40 }, () => 'l3 -5l3 5').join('')}`;
  const halo = svg.add('circle', { cx: 14, r: 14, class: 'b halo' }), grip = svg.add('circle', { cx: 14, r: 8, class: 'b grip' });
  function draw() {
    const now = `${B.high} ${B.rough}`;
    // Let go: both cars roll, whatever was changed.
    if (stage.held) { t = 0; last = ''; } else if (now !== last) { last = now; t = stage.calm ? Infinity : 0; moving.go(); }
    for (const { lane, i, g, ramp, floor, title, tells, car } of lanes) {
      const up = lane.high * CM, { ramp: r, long, floor: f, rests } = way(lane, t), p = r / long;
      svg.set(ramp, { d: `M4 ${g}V${g - up}H${EDGE}L${FOOT} ${g}Z` });
      svg.set(floor, { d: lane.rough ? tufts(g) : `M4 ${g}H344` });
      svg.set(title, {}, `${'AB'[i]}: ${lane.high} cm high, ${FLOORS[lane.rough]}`);
      const x = EDGE + (FOOT - EDGE) * p + f, turn = p < 1 && r > 0 ? Math.atan2(up, FOOT - EDGE) * 360 / TAU : 0;
      svg.set(car.root, { transform: `translate(${round(x, 1)} ${round(g - up * (1 - p), 1)}) rotate(${round(turn, 1)})` });
      svg.set(tells, { x: limit(x, 130, 328) }, `${far(lane)} cm`);
      svg.show(tells, rests);
      if (!i) { svg.set(mark, { d: `M${x} ${g + 6}V${g + 42}M${x} ${g + 62}V${g + 82}M${x} ${g + 102}V${GROUND[1]}` }); svg.show(mark, rests); }
    }
    for (const e of [halo, grip]) svg.set(e, { cy: GROUND[1] - B.high * CM });
  }
  const done = () => way(A, t).rests && way(B, t).rests;
  const moving = stage.motion((s) => {
    if (t === Infinity) return moving.rest();
    t += s;
    if (done()) { t = Infinity; moving.rest(); stage.update(); } else draw();
  }, { go: false });
  stage.drawn(draw);
  stage.handle({
    at: () => [14, GROUND[1] - B.high * CM], way: 'upright', to: (x, y) => { B.high = limit(snap((GROUND[1] - y) / CM, 10), 10, 40); },
    axes: [{ label: 'Height of ramp B', min: 10, max: 40, step: 10, get: () => B.high, set: (v) => { B.high = v; }, say: (v) => `${v} cm` }],
  });
  stage.numbers(() => {
    const other = [B.high !== A.high && 'the height', B.rough !== A.rough && 'the floor'].filter(Boolean);
    return other.length === 2 ? 'Different in B: **2 things**' : `Different in B: **${other[0] ?? 'nothing'}**`;
  });
  stage.choice({ label: 'Floor of lane B', options: ['Smooth floor', 'Rough floor'], get: () => B.rough, set: (v) => { B.rough = v; } });
  const rests = () => !stage.held && done(), go = (high, rough) => () => { Object.assign(B, { high, rough }); last = `${high} ${rough}`; t = Infinity; stage.update(); };
  return {
    checks: {
      height: () => rests() && B.high > A.high && !B.rough,
      floor: () => rests() && B.high === A.high && !!B.rough,
      hidden: () => rests() && B.high !== A.high && !!B.rough && far(B) === far(A),
    },
    solve: { height: go(30, 0), floor: go(20, 1), hidden: go(40, 1) },
    // A short film leaves the second task out: then the third one does its part first.
    film: {
      height: async (film) => { await film.set(0, 30); await film.wait(2.8); },
      floor: async (film) => { await film.set(0, 20); await film.set(1, 1); await film.wait(2.4); },
      hidden: async (film) => { if (!B.rough) await film.set(1, 1); await film.set(0, 40); await film.wait(2.6); },
    },
  };
});
