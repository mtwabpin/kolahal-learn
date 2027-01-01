// A water tower over a town. The finger lifts the tank; a line from its water says how high the water would rise in each house, and the taps show what is left.
visual('things-water-tower', (stage) => {
  const LEAST = 10, MOST = 60, LOSS = 12, FAR = 27; // meters: the tank's height, what the pipe takes on the way to the last house when everybody uses water; floors are 3 m
  let high = 20, busy = 0;
  const W = 360, H = 318, GROUND = 272, M = 3.6, TX = 58, END = 344, Y = (m) => GROUND - m * M;
  const HOUSES = [[116, 44, 2], [188, 46, 5], [268, 62, 9]]; // left edge, width, floors
  const LAST = HOUSES[2][0] + HOUSES[2][1] / 2;
  /** How high the water would rise in an open pipe at place x, in meters. */
  const rise = (x) => high - (busy ? LOSS * (x - TX) / (LAST - TX) : 0);
  const tap = (floor) => floor * 3 + 1, bar = (x, floor) => Math.max(0, (rise(x) - tap(floor)) / 10);
  const top = () => bar(LAST, 8), low = () => bar(LAST, 0);

  const svg = stage.svg(W, H, 'A water tower on the left, a pipe under the ground, and three houses of two, five and nine floors');
  svg.add('path', { d: `M4 ${GROUND}H356`, class: 'axis' });
  // The pipe, with a branch up into each house; the pump that fills the tank.
  svg.add('path', { d: `M${TX} ${GROUND}V296H${LAST}V${GROUND}`, class: 'a', style: 'stroke-width:8;stroke-opacity:.35' });
  for (const [x, w] of HOUSES.slice(0, 2)) svg.add('path', { d: `M${x + w / 2} 296V${GROUND}`, class: 'a', style: 'stroke-width:8;stroke-opacity:.35' });
  const feed = svg.add('path', { class: 'a', style: 'stroke-width:2.5' });
  svg.add('circle', { cx: 18, cy: 296, r: 11, class: 'f area' });
  svg.add('path', { d: 'M14 290L24 296L14 302Z', class: 'f solid' });
  svg.add('text', { x: 34, y: 314 }, 'pump');
  const legs = svg.add('path', { class: 'f' }), shaft = svg.add('path', { class: 'a', style: 'stroke-width:8;stroke-opacity:.35' });
  const tank = svg.group();
  tank.add('path', { d: 'M-29 -8V24Q0 38 29 24V-8', class: 'f bold' });
  tank.add('path', { d: 'M-27 0V23Q0 36 27 23V0Z', class: 'a area plain' });
  tank.add('path', { d: 'M-34 -8L0 -22L34 -8Z', class: 'f area' });
  // The houses: a window for each floor, filled as far as the water presses there.
  const rooms = [];
  for (const [x, w, floors] of HOUSES) {
    svg.add('path', { d: `M${x} ${GROUND}V${Y(floors * 3) - 2}H${x + w}V${GROUND}`, class: 'f bold' });
    for (let k = 0; k < floors; k++) {
      const y = Y(k * 3 + 3) + 1.6, h = 3 * M - 3;
      const fill = svg.add('rect', { x: x + 6, y, height: h, class: 'a solid plain' });
      svg.add('rect', { x: x + 6, y, width: w - 12, height: h, class: 'f', style: 'stroke-width:1' });
      rooms.push({ fill, k, wide: w - 12, x: x + w / 2 });
    }
  }
  const slope = svg.add('path', { class: 'a bold dashed' }), name = svg.add('text', { x: 262, class: 'a end' });
  const tall = svg.add('text', { x: 100, class: 'e strong' });
  const halo = svg.add('circle', { cx: TX, r: 15, class: 'e halo' }), grip = svg.add('circle', { cx: TX, r: 9, class: 'e grip' });
  function draw() {
    const y = Y(high);
    svg.set(tank.root, { transform: `translate(${TX} ${round(y, 1)})` });
    svg.set(legs, { d: `M${TX - 26} ${round(y + 26)}L${TX - 30} ${GROUND}M${TX + 26} ${round(y + 26)}L${TX + 30} ${GROUND}` });
    svg.set(shaft, { d: `M${TX} ${round(y + 32)}V${GROUND}` });
    svg.set(feed, { d: `M29 296H42V${round(y + 30)}` });
    const end = Y(rise(END));
    svg.set(slope, { d: `M${TX + 30} ${round(Y(rise(TX + 30)), 1)}L${END} ${round(end, 1)}` });
    svg.set(name, { y: round(Y(rise(140)) - 9, 1) }, 'so high it would rise');
    svg.set(tall, { x: TX + 36, y: round(Math.min(y + 24, 250)) }, `${say(high)} m`);
    for (const e of [halo, grip]) svg.set(e, { cy: round(y + 12, 1) });
    for (const r of rooms) { const p = bar(r.x, r.k); svg.set(r.fill, { width: round(r.wide * limit(p, 0, 1), 1) }); svg.show(r.fill, p > 0.01); }
  }
  stage.drawn(draw);
  const words = (p) => (p > 0 ? `**${say(p, 1)} bar**` : '**no water**');
  stage.numbers(() => `Tall house, 9th floor: ${words(top())} | ground floor: ${words(low())}`);
  const set = (v) => { high = limit(Math.round(v), LEAST, MOST); };
  stage.handle({ at: () => [TX, Y(high) + 12], way: 'upright', to: (_, y) => set((GROUND - y + 12) / M), axes: [{ label: 'Height of the water in the tower', min: LEAST, max: MOST, step: 1, get: () => high, set, say: (v) => `${say(v)} meters` }] });
  stage.choice({ label: 'The time of day', options: ['At night', 'In the morning'], get: () => busy, set: (i) => { busy = i; } });
  const go = (h, b) => () => { high = h; busy = b; stage.update(); };
  return {
    checks: { reach: () => !stage.held && !busy && top() > 0, shower: () => !stage.held && !busy && top() >= 1 - 1e-9, morning: () => !stage.held && busy === 1 && top() >= 1 - 1e-9 },
    solve: { reach: go(28, 0), shower: go(36, 0), morning: go(48, 1) },
  };
});
