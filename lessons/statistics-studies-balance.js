// An average with weights: four invented studies as blocks on a beam, each at its result and as high as its number of people. The beam is level
// when the support stands at the average in which each study counts by its people. The plain average of the four results stays at 5.
visual('statistics-studies-balance', (stage) => {
  const STUDIES = [['A', 1, 250, 'f'], ['B', 3, 150, 'f'], ['C', 6, 50, 'f'], ['D', 10, 50, 'b']]; // name, result, people in each of its two groups
  let people = 50, at = 5;
  const size = (i) => (i === 3 ? people : STUDIES[i][2]);
  const mean = () => STUDIES.reduce((s, [, v], i) => s + v * size(i), 0) / STUDIES.reduce((s, _, i) => s + size(i), 0);
  const level = () => Math.abs(mean() - at) <= 0.05 + 1e-9;
  /** How far the beam leans, in degrees. Near the balance it still shows, far from it it stops at 6. */
  const lean = () => (level() ? 0 : 6 * Math.tanh(1.1 * (mean() - at)));

  const H = 276, X = (v) => 24 + v * 29, BEAM = 154, TALL = 0.3, WIDE = 34, AXIS = 226, KNOB = 202;
  const svg = stage.svg(360, H, 'A beam with four blocks on a support. Below it a scale of results from 0 to 11');
  const ground = svg.add('path', { class: 'e area bold' });
  const beam = svg.group();
  beam.add('rect', { x: X(0) - 12, y: BEAM, width: X(11) - X(0) + 16, height: 6, rx: 3, class: 'f solid plain' });
  const blocks = STUDIES.map(([name, v, , c]) => [beam.add('rect', { x: X(v) - WIDE / 2, width: WIDE, rx: 3, class: `${c} area bold` }), beam.add('text', { x: X(v), class: 'middle strong' }, name), beam.add('text', c === 'b' ? { x: X(v) + WIDE / 2 + 4, class: 'b strong' } : { x: X(v), class: 'middle' })]);
  const halo = svg.add('circle', { r: 14, class: 'b halo' }), grip = svg.add('circle', { r: 8, class: 'b grip' });
  svg.add('path', { d: `M${X(0)} ${AXIS}H${X(11)}`, class: 'axis' });
  for (let v = 0; v <= 11; v++) { svg.add('path', { d: `M${X(v)} ${AXIS}v5`, class: 'axis' }); svg.add('text', { x: X(v), y: AXIS + 20, class: 'middle' }, v ? `+${v}` : '0'); }
  svg.add('path', { d: `M${X(5)} ${AXIS + 26}l6 11h-12Z`, class: 'f' });
  svg.add('text', { x: X(5) + 12, y: H - 11 }, 'plain average of the four');
  const shalo = svg.add('circle', { cy: KNOB, r: 14, class: 'e halo' }), sgrip = svg.add('circle', { cy: KNOB, r: 8, class: 'e grip' });

  /** Where the point on top of block D is on the screen, as the beam turns. */
  const top = () => { const a = lean() * Math.PI / 180, dx = X(10) - X(at), dy = -people * TALL - 20; return [X(at) + dx * Math.cos(a) - dy * Math.sin(a), BEAM + dx * Math.sin(a) + dy * Math.cos(a)]; };
  function draw() {
    svg.set(ground, { d: `M${round(X(at), 1)} ${BEAM + 7}l17 ${AXIS - BEAM - 7}h-34Z` });
    svg.set(beam.root, { transform: `rotate(${round(lean())} ${round(X(at), 2)} ${BEAM})` });
    blocks.forEach(([box, name, n], i) => {
      const h = size(i) * TALL;
      svg.set(box, { y: BEAM - h, height: h });
      // A name that has no room in its block stands left of it.
      svg.set(name, h > 24 ? { x: X(STUDIES[i][1]), y: BEAM - h / 2 + 5 } : { x: X(STUDIES[i][1]) - WIDE / 2 - 10, y: BEAM - 4 });
      svg.set(n, { y: i === 3 ? BEAM - 4 : BEAM - h - 7 }, size(i));
    });
    const [x, y] = top();
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
    for (const e of [shalo, sgrip]) svg.set(e, { cx: X(at) });
  }
  stage.drawn(draw);
  stage.numbers(() => `Support at [e:+${say(at, 1)}]: ${level() ? '**level**' : mean() > at ? 'tips to the right' : 'tips to the left'} | D: [b:${people} people]`);
  const move = (v) => { at = round(limit(Math.round(v * 10) / 10, 0.5, 10.5), 1); }, grow = (n) => { people = limit(Math.round(n / 50) * 50, 50, 300); };
  stage.handle({ at: () => [X(at), KNOB], way: 'sideways', to: (x) => move((x - 24) / 29), axes: [{ label: 'Place of the support', min: 0.5, max: 10.5, step: 0.1, get: () => at, set: move, say: (v) => `plus ${say(v, 1)}` }] });
  // The finger's way counts from the beam as it stands now, so the block follows it although the beam turns.
  stage.handle({ at: top, way: 'upright', to: (_x, y) => { const [, now] = top(); grow(people + (now - y) / TALL); }, axes: [{ label: 'People in study D', min: 50, max: 300, step: 50, get: () => people, set: grow, say: (v) => `${v} people` }] });
  const go = (n, v) => () => { [people, at] = [n, v]; stage.update(); };
  return {
    checks: { level: () => !stage.held && people === 50 && level(), plain: () => !stage.held && at === 5 && level() },
    solve: { level: go(50, 3), plain: go(250, 5) },
    film: { plain: async (film) => { await film.move([X(3), KNOB], [X(5), KNOB]); await film.wait(0.5); await film.set(1, 250); } },
  };
});
