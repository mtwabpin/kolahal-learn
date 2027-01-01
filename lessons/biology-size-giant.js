// An animal that a finger pulls larger, and a cut through its leg that another makes thicker. Its weight grows with the volume, and a leg holds as much as its cross-section allows:
// in the same shape the load on each bit of bone grows, until the legs break.
visual('biology-size-giant', (stage) => {
  const BREAKS = 3; // in a hard run, bones carry a third of what would break them: between a half and a quarter was measured
  let size = 1, thick = 1; // how many times as tall, and how many times as thick the legs are as in the same shape
  const load = () => size / thick ** 2, broken = () => load() >= BREAKS - 1e-6; // size³ of weight on size² · thick² of bone

  const W = 360, H = 262, GROUND = 246, LEFT = 8, CUT = [298, 88], ROUND = 9, BAR = [248, 346, 206], UNDER = 15; // UNDER: the point is below the cut, so that the cut can be seen
  const svg = stage.svg(W, H, 'A four-legged animal, a cut through its leg, and how much each bit of the leg carries');
  svg.add('path', { d: `M4 ${GROUND}H238`, class: 'axis' });
  const fur = 'fill:color-mix(in srgb, var(--warn) 45%, var(--card));stroke:var(--text);stroke-linejoin:round';
  const legs = [0, 1, 2, 3].map((i) => svg.add('path', { style: i % 2 ? fur : fur.replace('45%', '25%') })), cracks = svg.add('path', { class: 'c heavy' });
  const body = svg.group();
  // Its feet are at y = 0, its back at −50 and the top of its head at −70.
  body.add('path', { d: 'M3 -44C10 -51 24 -50 34 -49C42 -49 47 -51 50 -56L55 -66C56 -70 60 -71 63 -69L73 -62C75 -60 74 -57 71 -57L63 -57C61 -50 59 -42 55 -36C52 -29 46 -27 38 -27L14 -27C5 -27 0 -35 3 -44Z', style: `${fur};stroke-width:.9` });
  body.add('path', { d: 'M56 -68L54 -76L60 -70M4 -43L-1 -36', style: 'fill:none;stroke:var(--text);stroke-width:1.4;stroke-linecap:round' });
  body.add('circle', { cx: 63, cy: -64, r: 1.3, style: 'fill:var(--text);stroke:none' });
  const start = svg.add('circle', { cx: CUT[0], cy: CUT[1], class: 'f dashed' }), bone = svg.add('circle', { cx: CUT[0], cy: CUT[1] });
  svg.add('text', { x: CUT[0], y: 20, class: 'middle' }, 'cut through a leg');
  svg.add('text', { x: CUT[0], y: BAR[2] - 14, class: 'middle' }, 'load on the bone');
  const at = (v) => BAR[0] + Math.min(v, 4) / 4 * (BAR[1] - BAR[0]);
  svg.add('rect', { x: BAR[0], y: BAR[2], width: BAR[1] - BAR[0], height: 14, rx: 3, class: 'f' });
  const fill = svg.add('rect', { x: BAR[0], y: BAR[2], height: 14, rx: 3 });
  svg.add('path', { d: `M${at(BREAKS)} ${BAR[2] - 5}v24`, class: 'c heavy', style: 'stroke-linecap:butt' });
  svg.add('text', { x: at(BREAKS), y: BAR[2] + 34, class: 'c strong middle' }, 'breaks');
  svg.add('path', { d: `M${at(1)} ${BAR[2] - 3}v20`, class: 'f' });
  svg.add('text', { x: at(1), y: BAR[2] + 34, class: 'middle' }, 'start');
  const grips = ['a', 'e'].map((c) => [svg.add('circle', { r: 14, class: `${c} halo` }), svg.add('circle', { r: 8, class: `${c} grip` })]);

  const top = () => [LEFT + 16 * size + 4, GROUND - 50 * size - 16], rim = () => [CUT[0], CUT[1] + ROUND * size * thick + UNDER];
  function draw() {
    svg.set(body.root, { transform: `translate(${LEFT} ${GROUND}) scale(${size})` });
    const half = 2.6 * size * thick, high = 31 * size, d = broken() ? 7 : 0;
    let marks = '';
    legs.forEach((leg, i) => {
      const x = LEFT + [17, 11, 48, 42][i] * size, y = GROUND - high, m = GROUND - high * 0.42;
      svg.set(leg, { d: `M${x - half} ${y}L${x - half + d} ${m}L${x - half} ${GROUND}H${x + half}L${x + half + d} ${m}L${x + half} ${y}Z`, 'stroke-width': 1 });
      if (broken()) marks += `M${x - half + d - 4} ${m + 3}l${(2 * half + 8) / 3} -6l${(2 * half + 8) / 3} 6l${(2 * half + 8) / 3} -6`;
    });
    svg.set(cracks, { d: marks });
    const c = broken() ? 'c' : load() > 1.05 ? 'b' : 'd';
    svg.set(start, { r: ROUND * size });
    svg.show(start, Math.abs(thick - 1) > 0.02);
    svg.set(bone, { r: ROUND * size * thick, class: `${c} area bold` });
    svg.set(fill, { width: at(load()) - BAR[0], class: `${c} solid plain` });
    [top(), rim()].forEach(([x, y], i) => grips[i].forEach((g) => svg.set(g, { cx: x, cy: y })));
  }
  stage.drawn(draw);
  const times = (v) => `**× ${say(v, 1)}**`;
  stage.numbers(() => `[a:Height] ${times(size)} | weight ${times(size ** 3)} | [e:legs] ${times(size * thick)} as thick | load on each bit of bone ${times(load())}`);
  const grow = (v) => { size = limit(snap(v, 0.1), 1, 3); }, widen = (v) => { thick = limit(snap(v, 0.02), 1, 1.8); };
  stage.handle({ at: top, way: 'upright', to: (x, y) => grow((GROUND - 16 - y) / 50), axes: [{ label: 'How many times as tall the animal is', min: 1, max: 3, step: 0.1, get: () => size, set: grow, say: (v) => `${say(v, 1)} times` }] });
  stage.handle({ at: rim, way: 'upright', to: (x, y) => widen((y - UNDER - CUT[1]) / ROUND / size), axes: [{ label: 'How much thicker than in the same shape the legs are', min: 1, max: 1.8, step: 0.02, get: () => thick, set: widen, say: (v) => `${say(v)} times` }] });
  const go = (s, t) => () => { size = s; thick = t; stage.update(); };
  return {
    checks: { twice: () => !stage.held && Math.abs(size - 2) < 0.05 && thick < 1.01, breaks: () => !stage.held && broken(), mend: () => !stage.held && size > 2.95 && load() <= 1.01 },
    solve: { twice: go(2, 1), breaks: go(3, 1), mend: go(3, 1.74) },
  };
});
