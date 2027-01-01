// A loudspeaker over a tube that stands in water. The water is pulled up and down, and at some depths the air in the tube answers loudly.
visual('physics-stand-tube', (stage) => {
  const TONES = [[425, 80], [850, 40]], MORE = 1, LOSS = 0.2, LOW = 5, DEEP = 95; // hertz and the wavelength in cm at 340 m/s. The air swings 1 cm beyond the open end
  let kind = 0, deep = 8;
  const seen = [null, null], found = [new Set(), new Set()];
  const long = () => TONES[kind][1], turn = (cm) => TAU * cm / long();
  /** How loud it is with [cm] of air, 1 at the most. */
  const loud = (cm) => Math.sinh(LOSS) / Math.hypot(Math.cos(turn(cm + MORE)) * Math.cosh(LOSS), Math.sin(turn(cm + MORE)) * Math.sinh(LOSS));
  const peaks = () => Array.from({ length: 8 }, (_, n) => long() * (2 * n + 1) / 4 - MORE).filter((v) => v >= LOW && v <= DEEP);
  const pairs = () => { const list = peaks().filter((p) => found[kind].has(p)); return list.slice(1).map((p, i) => [list[i], p]).filter(([a, b]) => Math.abs(b - a - long() / 2) < 0.1); };

  const MID = 130, WIDE = 27, TOP = 44, CM = 2.4, Y = (cm) => TOP + cm * CM, LOUD = 222, svg = stage.svg(360, 304, 'A tube with water in it and a loudspeaker over it. Beside it, how loud it is at each depth of the water');
  svg.add('path', { d: `M${MID - 8} 6h16v10l14 14h-44l14 -14z`, class: 'b area bold' });
  const tone = svg.add('text', { x: MID + 30, y: 22, class: 'b strong' });
  svg.add('text', { x: 352, y: 22, class: 'end' }, 'louder');
  svg.add('path', { d: 'M222 34H350M345 30l5 4l-5 4', class: 'f' });
  const water = svg.add('rect', { x: MID - WIDE, width: 2 * WIDE, class: 'a area plain', style: 'fill-opacity:.45' }), air = svg.add('path', { class: 'e area bold' });
  svg.add('path', { d: `M${MID - WIDE} ${TOP}V${Y(104)}H${MID + WIDE}V${TOP}`, class: 'f heavy' });
  const top = svg.add('line', { x1: MID - WIDE + 2, x2: MID + WIDE - 2, class: 'a heavy' });
  svg.add('line', { x1: LOUD, x2: LOUD, y1: TOP, y2: Y(100), class: 'axis' });
  const trace = svg.add('path', { class: 'd bold' }), here = svg.add('circle', { r: 5, class: 'd dot' });
  const depth = svg.add('path', { class: 'f' }), cm = svg.add('text', { x: 82, class: 'strong end' }), flags = Array.from({ length: 5 }, () => svg.add('text', { x: 352, class: 'd strong end' }));
  const gaps = Array.from({ length: 4 }, () => [svg.add('path', { class: 'c bold' }), svg.add('text', { x: 212, class: 'c strong end' })]);
  const grip = [svg.add('circle', { cx: MID, r: 14, class: 'a halo' }), svg.add('circle', { cx: MID, r: 8, class: 'a grip' })];
  const out = (cm) => LOUD + 4 + 78 * loud(cm);
  stage.drawn(() => {
    const y = Y(deep), range = (seen[kind] ??= [deep, deep]), list = peaks();
    [range[0], range[1]] = [Math.min(range[0], deep), Math.max(range[1], deep)];
    if (!stage.held && list.includes(deep)) found[kind].add(deep);
    svg.set(tone, {}, `${TONES[kind][0]} Hz`);
    svg.set(water, { y, height: Y(104) - y });
    svg.set(top, { y1: y, y2: y });
    for (const g of grip) svg.set(g, { cy: y });
    // How far the air swings at each depth: not at all on the water, and the farthest a quarter of a wave over it.
    const size = (v) => 2 + 20 * loud(deep) * Math.abs(Math.sin(turn(deep - v))), side = [];
    for (let k = 0; k <= 48; k++) side.push([size(deep * k / 48), Y(deep * k / 48)]);
    svg.set(air, { d: `${side.map(([w, h], k) => `${k ? 'L' : 'M'}${round(MID - w, 1)} ${round(h, 1)}`).join('')}${side.reverse().map(([w, h]) => `L${round(MID + w, 1)} ${round(h, 1)}`).join('')}Z` });
    let d = '';
    for (let v = range[0]; v <= range[1] + 1e-9; v += 0.5) d += `${d ? 'L' : 'M'}${round(out(v), 1)} ${round(Y(v), 1)}`;
    svg.set(trace, { d });
    svg.set(here, { cx: out(deep), cy: y });
    svg.set(depth, { d: `M94 ${TOP}V${y}M90 ${TOP}h8M90 ${y}h8` });
    svg.set(cm, { y: (TOP + y) / 2 + 5 }, `${say(deep)} cm`);
    flags.forEach((t, i) => { const on = found[kind].has(list[i]); svg.show(t, on); if (on) svg.set(t, { y: Y(list[i]) + 5 }, `${say(list[i])}`); });
    const two = pairs();
    gaps.forEach(([line, t], i) => {
      svg.show(line, Boolean(two[i]));
      svg.show(t, Boolean(two[i]));
      if (!two[i]) return;
      const [a, b] = two[i].map(Y);
      svg.set(line, { d: `M${LOUD - 4} ${a + 2}V${b - 2}M${LOUD - 8} ${a + 7}l4 -5l4 5M${LOUD - 8} ${b - 7}l4 5l4 -5` });
      svg.set(t, { y: (a + b) / 2 + 5 }, `${long() / 2}`);
    });
  });
  stage.numbers(() => `Air in the tube: **${say(deep)} cm** | ${peaks().includes(deep) ? '[d:loud]' : loud(deep) > 0.5 ? 'getting louder' : 'quiet'}${pairs().length ? ` | From loud to loud: [c:${long() / 2} cm]` : ''}`);
  const put = (v) => { v = Math.round(limit(v, LOW, DEEP)); deep = peaks().find((p) => Math.abs(p - v) <= 1.5) ?? v; };
  stage.handle({ at: () => [MID, Y(deep)], way: 'upright', to: (x, y) => put((y - TOP) / CM), axes: [{ label: 'Centimeters of air over the water', min: LOW, max: DEEP, step: 2, get: () => deep, set: put, say: (v) => `${say(v)} centimeters` }] });
  stage.choice({ label: 'The tone', options: TONES.map(([f]) => `${f} Hz`), get: () => kind, set: (i) => { kind = i; } });
  const go = (k, ...list) => () => { kind = k; for (const v of list) { deep = v; stage.update(); } };
  return {
    checks: { first: () => !stage.held && !kind && deep === 19, second: () => !stage.held && !kind && deep === 59 && found[0].has(19), higher: () => !stage.held && kind === 1 && pairs().length > 0 },
    solve: { first: go(0, 19), second: go(0, 19, 59), higher: go(1, 49, 69) },
    film: { higher: async (film) => { await film.set(1, 1); await film.set(0, 49); await film.wait(0.5); await film.set(0, 69); } },
  };
});
