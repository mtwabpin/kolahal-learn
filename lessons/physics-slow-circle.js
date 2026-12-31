// How much slower: a point on a quarter of a circle. To the right is the speed, upward how much time passes on the moving clock while one
// second passes here. Beside it a muon falls from 10 km up, and gets as far as its short life lets it.
visual('physics-slow-circle', (stage) => {
  // The mean life of a muon at rest is 2.197 microseconds: times the speed of light, 0.6586 km.
  const LIFE = 0.6586, UP = 10;
  let beta = 0.6, own = 0.8;
  const gamma = () => 1 / own, way = () => beta * gamma() * LIFE;
  /** From an angle over the ground line, in degrees. Even numbers for the speed, and near that of light for the height. */
  function set(degrees) {
    const a = limit(degrees, 1.5, 90) * Math.PI / 180;
    if (Math.cos(a) < 0.985) { beta = snap(Math.cos(a), 0.01); own = Math.sqrt(1 - beta ** 2); } else { own = Math.max(0.03, snap(Math.sin(a), 0.001)); beta = Math.sqrt(1 - own ** 2); }
    if (Math.abs(own - 0.5) < 0.008) { own = 0.5; beta = Math.sqrt(0.75); }
  }
  /** The stops for the keys, from rest up: each hundredth of c, and near c each hundredth of a second on the moving clock. */
  const STOPS = [...Array.from({ length: 99 }, (_, i) => Math.acos(i / 100)), ...Array.from({ length: 15 }, (_, i) => Math.asin(0.17 - i / 100))].map((a) => a * 180 / Math.PI);
  const stop = () => STOPS.reduce((best, a, i) => (Math.abs(a - angle()) < Math.abs(STOPS[best] - angle()) ? i : best), 0);
  const angle = () => Math.atan2(own, beta) * 180 / Math.PI;

  const W = 360, H = 292, X0 = 36, Y0 = 254, R = 206, SKY = 306, HIGH = 34, KM = (Y0 - HIGH) / UP;
  const svg = stage.svg(W, H, 'A quarter of a circle with a point on it. Beside it the sky, with a muon that comes down from a height of 10 km');
  svg.add('path', { d: `M${X0} ${Y0 - R}A${R} ${R} 0 0 1 ${X0 + R} ${Y0}`, class: 'f bold' });
  svg.add('path', { d: `M${X0} ${Y0 - R - 6}V${Y0}H${X0 + R + 6}`, class: 'axis' });
  for (const n of [0.5, 1]) {
    svg.add('path', { d: `M${X0 - 5} ${Y0 - n * R}h10M${X0 + n * R} ${Y0 - 5}v10`, class: 'axis' });
    svg.add('text', { x: X0 - 9, y: Y0 - n * R + 5, class: 'end' }, say(n));
    svg.add('text', { x: X0 + n * R, y: Y0 + 20, class: 'middle' }, n === 1 ? 'c' : '0.5 c');
  }
  svg.add('text', { x: 6, y: 18, class: 'b' }, 'seconds on the moving clock');
  svg.add('text', { x: X0 + R / 4, y: Y0 + 20, class: 'e middle' }, 'speed');
  const wedge = svg.add('path', { class: 'f area plain', style: 'fill-opacity:.12' }), across = svg.add('line', { class: 'b dashed' });
  const here = svg.add('line', { x1: X0, y1: Y0, class: 'a bold' }), base = svg.add('line', { x1: X0, y1: Y0, y2: Y0, class: 'e', style: 'stroke-width:5' }), tall = svg.add('line', { y1: Y0, class: 'b', style: 'stroke-width:5' });
  const grip = [svg.add('circle', { r: 8, class: 'e grip' }), svg.add('circle', { r: 14, class: 'e halo' })];
  const one = svg.add('text', { class: 'a middle' }), much = svg.add('text', { class: 'b strong' });
  // The sky.
  svg.add('rect', { x: SKY - 30, y: HIGH, width: 60, height: Y0 - HIGH, class: 'a area plain', style: 'fill-opacity:.12' });
  svg.add('line', { x1: SKY - 44, x2: SKY + 46, y1: Y0, y2: Y0, class: 'f heavy' });
  svg.add('text', { x: SKY, y: HIGH - 14, class: 'middle' }, '10 km up');
  svg.add('text', { x: SKY, y: Y0 + 20, class: 'middle' }, 'ground');
  const path = svg.add('line', { x1: SKY, x2: SKY, y1: HIGH, class: 'd', style: 'stroke-width:5' }), limitLine = svg.add('line', { x1: SKY - 30, x2: SKY + 30, class: 'c bold dashed' });
  const muon = svg.add('circle', { cx: SKY, r: 7, class: 'd dot' }), name = svg.add('text', { x: SKY, class: 'd strong middle' }, 'muon');

  function draw() {
    const x = X0 + beta * R, y = Y0 - own * R, down = Math.min(way(), UP), my = HIGH + down * KM;
    svg.set(wedge, { d: `M${X0} ${Y0}L${x} ${y}V${Y0}Z` });
    svg.set(across, { x1: X0, x2: x, y1: y, y2: y });
    svg.set(here, { x2: x, y2: y });
    svg.set(base, { x2: x });
    svg.set(tall, { x1: x, x2: x, y2: y });
    for (const e of grip) svg.set(e, { cx: x, cy: y });
    // "1 s here" beside the middle of the slanted line, "0.8 s" beside the upright one, on the side with room.
    const a = angle() * Math.PI / 180, low = own < 0.3, right = beta < 0.5;
    svg.set(one, { x: X0 + R * 0.52 * Math.cos(a) - 24 * Math.sin(a), y: Y0 - R * 0.52 * Math.sin(a) - 14 * Math.cos(a) }, '1 s here');
    svg.show(one, beta > 0.35);
    svg.set(much, { x: right ? x + 12 : low ? 236 : x - 9, y: low ? y - 34 : right ? Y0 - own * R / 2 : Y0 - 13, class: `b strong${right ? '' : ' end'}` }, `${say(own, own < 0.1 || own > 0.99 ? 3 : 2)} s there`);
    svg.set(path, { y2: my });
    svg.set(muon, { cy: my });
    svg.set(name, { y: my + (my > 200 ? -16 : 24) });
    svg.set(limitLine, { y1: HIGH + beta * LIFE * KM, y2: HIGH + beta * LIFE * KM });
  }
  stage.drawn(draw);
  stage.numbers(() => `[e:Speed] ${Math.abs(beta - snap(beta, 0.01)) > 1e-6 ? '≈ ' : ''}${say(beta, beta > 0.985 ? 4 : 2)} c | γ ${is(gamma(), gamma() < 1.1 ? 3 : 2)} | [d:Muon] gets ${way() >= UP ? '**to the ground**' : `${say(way(), 1)} km down`}`);
  stage.handle({
    at: () => [X0 + beta * R, Y0 - own * R], to: (x, y) => { set(Math.atan2(Math.max(0, Y0 - y), Math.max(0, x - X0)) * 180 / Math.PI); if (Math.abs(beta - 0.1) < 0.015) set(STOPS[10]); },
    axes: [{ label: 'The speed, from rest to nearly that of light', min: 0, max: STOPS.length - 1, step: 1, get: stop, set: (i) => set(STOPS[Math.round(i)]), say: () => `speed ${say(beta, 4)} c, ${say(own, 3)} seconds on the moving clock for each second here` }],
  });
  const go = (degrees) => () => { set(degrees); stage.update(); };
  return {
    checks: { ten: () => Math.abs(beta - 0.1) < 1e-6, half: () => own === 0.5, muon: () => way() >= UP },
    solve: { ten: go(STOPS[10]), half: go(30), muon: go(STOPS[110]) },
  };
});
