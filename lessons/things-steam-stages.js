// The same steam through one wheel or through many. A finger pulls the shaft longer and puts more wheels on it, and carries 1 kg of steam along the turbine.
// All lengths are to scale: the wheels have the size that they need to turn 50 times a second at the best speed, half that of the steam.
visual('things-steam-stages', (stage) => {
  // The steam from 100 bar and 500 °C down to 30 °C, in 24 steps with equal energy: pressure in bar and cubic meters for 1 kg (IAPWS-IF97, without losses).
  const BAR = [100, 83.62, 69.42, 57.18, 46.68, 37.75, 30.21, 23.89, 18.64, 14.34, 10.84, 8.056, 5.915, 4.291, 3.072, 2.169, 1.509, 1.034, 0.6959, 0.4602, 0.2985, 0.1897, 0.1179, 0.0717, 0.0425];
  const ROOM = [0.0328, 0.0377, 0.0436, 0.0508, 0.0594, 0.0701, 0.0833, 0.0999, 0.1211, 0.1483, 0.184, 0.2357, 0.309, 0.4096, 0.5496, 0.7468, 1.0289, 1.439, 2.0449, 2.9563, 4.3534, 6.5383, 10.0288, 15.7327, 25.281];
  const DROP = 1381, TURNS = 50, LIMIT = 400, MOST = 16; // kJ for 1 kg, turns in a second, and the speed in m/s that the wheels of this model stand
  let wheels = 1, at = 0; // and how many of them the steam has passed
  const jet = (n = wheels) => Math.sqrt(2 * DROP * 1000 / n), rim = (n = wheels) => jet(n) / 2, size = (n = wheels) => rim(n) / (Math.PI * TURNS);
  const look = (list, share) => { const f = share * 24, k = Math.min(Math.floor(f), 23), u = f - k; return Math.exp(Math.log(list[k]) * (1 - u) + Math.log(list[k + 1]) * u); };
  const bar = () => look(BAR, at / wheels), room = (k = at) => look(ROOM, k / wheels);
  /** The length of the blades in wheel k, in meters: all the steam has to get through. 15 kg in a second, and never drawn longer than 0.35 of the wheel. */
  const blade = (k) => limit(15 * room(k) / (jet() * 0.34) / (Math.PI * size()), 0.07, 0.35 * size());

  const W = 360, H = 326, M = 29, AXIS = 92, X0 = 44, EACH = 15, FLOOR = 318, LINE = 196;
  const svg = stage.svg(W, H, 'A turbine cut open with its wheels on a shaft, a person beside it, and a cube with the room that 1 kg of steam takes up');
  const end = () => X0 + wheels * EACH + 12, X = (k) => X0 + (k + 0.5) * EACH;
  const steam = svg.add('path', { class: 'a area plain' }), casing = svg.add('path', { class: 'f bold' }), shaft = svg.add('path', { class: 'f', style: 'stroke-width:9' });
  const rotor = svg.group();
  const inlet = svg.arrow('a heavy');
  const grip = [svg.add('circle', { cy: AXIS, r: 14, class: 'e halo' }), svg.add('circle', { cy: AXIS, r: 8, class: 'e grip' })];
  const note = svg.add('text', { x: 354, y: 14, class: 'strong end' }), second = svg.add('text', { x: 354, y: 34, class: 'end' });
  // Where the kilogram is, and how much room it takes.
  const track = svg.add('path', { class: 'axis' }), here = svg.add('path', { class: 'a dashed' }), pull = [svg.add('circle', { cy: LINE, r: 14, class: 'a halo' }), svg.add('circle', { cy: LINE, r: 8, class: 'a grip' })];
  svg.add('path', { d: `M4 ${FLOOR}H356`, class: 'f bold' });
  const body = (x, tall) => { const u = tall * M / 8, y = FLOOR - 1; svg.add('circle', { cx: x, cy: y - 7.45 * u, r: 0.62 * u, class: 'f solid plain' }); svg.add('path', { d: `M${x} ${y - 6.4 * u}V${y - 3.7 * u}M${x - 0.5 * u} ${y}V${y - 3.7 * u}M${x + 0.5 * u} ${y}V${y - 3.7 * u}`, class: 'f', style: `stroke-width:${1.1 * u}` }); svg.add('path', { d: `M${x - 1.2 * u} ${y - 3.8 * u}V${y - 6.1 * u}H${x + 1.2 * u}V${y - 3.8 * u}`, class: 'f', style: `stroke-width:${0.6 * u};stroke-linejoin:round` }); };
  body(26, 1.7);
  svg.add('text', { x: 26, y: 262, class: 'middle' }, '1.7 m');
  const cube = svg.add('rect', { class: 'a area bold', rx: 2 }), words = [0, 1, 2].map((k) => svg.add('text', { x: 64, y: 260 + k * 21, class: k === 0 ? 'a strong' : '' }));

  function draw() {
    const d = size() * M / 2, n = wheels, red = rim() > LIMIT;
    rotor.clear();
    const tops = [];
    for (let k = 0; k < n; k++) {
      const x = X(k), l = blade(k + 1) * M;
      tops.push(d + l / 2);
      rotor.add('rect', { x: x - 4, y: AXIS - d + l / 2, width: 8, height: 2 * d - l, rx: 1, class: `${red ? 'c' : 'e'} solid plain` });
      for (const s of [-1, 1]) {
        rotor.add('rect', { x: x - 3, y: AXIS + s * d - l / 2, width: 6, height: l, class: 'b solid plain' });
        rotor.add('rect', { x: x - 9, y: AXIS + s * d - l / 2, width: 3, height: l, class: 'f solid plain' });
      }
    }
    const edge = tops.map((t, k) => [X(k), t + 4]), all = [[X0 - 4, edge[0][1]], ...edge, [end() - 8, edge.at(-1)[1] + 2]];
    svg.set(casing, { d: [-1, 1].map((s) => `M${all.map(([x, y]) => `${x} ${round(AXIS + s * y, 1)}`).join('L')}`).join('') });
    const low = tops.map((t, k) => t - blade(k + 1) * M), inner = [[X0 - 4, low[0]], ...low.map((v, k) => [X(k), v]), [end() - 8, low.at(-1)]];
    svg.set(steam, { d: [-1, 1].map((s) => `M${all.map(([x, y]) => `${x} ${round(AXIS + s * y, 1)}`).join('L')}L${[...inner].reverse().map(([x, y]) => `${x} ${round(AXIS + s * y, 1)}`).join('L')}Z`).join('') });
    svg.set(shaft, { d: `M${X0 - 14} ${AXIS}H${end() + 4}` });
    inlet.to(6, AXIS - edge[0][1] + 4, X0 - 6, AXIS - edge[0][1] + 4);
    for (const e of grip) svg.set(e, { cx: end() + 8 });
    svg.set(note, { class: red ? 'c strong end' : 'd strong end' }, `wheels run at ${Math.round(rim())} m/s`);
    svg.set(second, {}, red ? 'too fast for the wheels' : 'the wheels hold');
    const a = X0 + at * EACH;
    svg.set(track, { d: `M${X0} ${LINE}H${X0 + n * EACH}` });
    svg.set(here, { d: `M${a} ${AXIS + d + 12}V${LINE - 10}` });
    for (const e of pull) svg.set(e, { cx: a });
    const side = Math.cbrt(room()), u = side * M;
    svg.set(cube, { x: 340 - u, y: FLOOR - 1 - u, width: u, height: u });
    svg.set(words[0], {}, '1 kg of steam');
    svg.set(words[1], {}, `${say(bar(), bar() < 1 ? 2 : bar() < 10 ? 1 : 0)} bar`);
    svg.set(words[2], {}, `cube of ${say(side, 1)} m`);
  }
  const add = (v) => { const n = limit(Math.round(v), 1, MOST); if (n !== wheels) at = 0; wheels = n; }, carry = (v) => { at = limit(Math.round(v), 0, wheels); };
  stage.drawn(draw);
  stage.numbers(() => `[e:Wheels] ${wheels} | [a:Steam] ${Math.round(jet())} m/s | each ${say(size(), 2)} m across`);
  stage.handle({ at: () => [end() + 8, AXIS], way: 'sideways', to: (x) => add((x - 20 - X0) / EACH), axes: [{ label: 'How many wheels', min: 1, max: MOST, step: 1, get: () => wheels, set: add }] });
  stage.handle({ at: () => [X0 + at * EACH, LINE], way: 'sideways', to: (x) => carry((x - X0) / EACH), axes: [{ label: 'How many wheels the steam has passed', min: 0, max: MOST, step: 1, get: () => at, set: carry }] });
  const go = (n, k) => () => { add(n); carry(k ?? at); stage.update(); };
  return {
    checks: { hold: () => !stage.held && rim() <= LIMIT, small: () => !stage.held && size() < 1.7, last: () => !stage.held && wheels >= 9 && at === wheels },
    solve: { hold: go(5), small: go(12), last: go(12, 12) },
  };
});
