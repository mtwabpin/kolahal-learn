// Hess's law with measuring sticks: both the elements and the compound can be burned to the same ashes. A finger moves the level of the
// compound until its stick ends on them, and then the step that nobody can measure is known.
visual('chemistry-gas-hess-sticks', (stage) => {
  // In kJ: what burning the elements gives, and what burning the compound gives. The level of the compound is the difference.
  const CASES = [
    { name: 'CO', from: 'C + O₂', mid: 'CO + ½ O₂', ground: 'CO₂', all: 394, stick: 283, low: -250, high: 60 },
    { name: 'CH₄', from: 'C + 2 H₂ + 2 O₂', mid: 'CH₄ + 2 O₂', ground: 'CO₂ + 2 H₂O', all: 966, stick: 890, low: -300, high: 160 },
    { name: 'C₂H₂', from: '2 C + H₂ + 2½ O₂', mid: 'C₂H₂ + 2½ O₂', ground: '2 CO₂ + H₂O', all: 1074, stick: 1300, low: -160, high: 420 },
  ];
  let kind = 0, level = 0;
  const now = () => CASES[kind], right = () => now().stick - now().all, scale = () => 238 / (now().high - now().low + now().stick);
  const TOP = 32, Y = (v) => TOP + (now().high - v) * scale();
  const lift = (v) => { level = Math.abs(v - right()) * scale() < 3.5 ? right() : Math.round(limit(v, now().low, now().high)); };
  const hit = () => level === right();

  const svg = stage.svg(360, 306, 'Levels of energy: the elements, a compound made of them, and below both what is left when they are burned');
  const ground = svg.add('path', { class: 'heavy' }), groundName = svg.add('text', { x: 14, class: 'strong' });
  const start = svg.add('path', { class: 'heavy' }), startName = svg.add('text', { x: 14, class: 'strong' }), zero = svg.add('path', { class: 'dashed' });
  const direct = svg.arrow('a heavy'), stick = svg.arrow('b heavy'), step = svg.arrow('c heavy');
  const directName = svg.add('text', { x: 52, class: 'a strong' }), stickName = svg.add('text', { x: 262, class: 'b strong' }), stepName = svg.add('text', { class: 'c strong end', x: 168 });
  const middle = svg.add('path', { class: 'c heavy' }), middleName = svg.add('text', { x: 204, class: 'strong' });
  const halo = svg.add('circle', { cx: 330, r: 14, class: 'c halo' }), grip = svg.add('circle', { cx: 330, r: 8, class: 'c grip' });
  function draw() {
    const { from, mid, ground: ashes, all, stick: long } = now(), y0 = Y(0), y1 = Y(level), g = Y(-all), end = Y(level - long);
    svg.set(ground, { d: `M14 ${g}H346` });
    svg.set(groundName, { y: g + 20 }, ashes);
    svg.set(start, { d: `M14 ${y0}H134` });
    svg.set(zero, { d: `M134 ${y0}H346` });
    svg.set(startName, { y: y0 - 9 }, from);
    svg.set(middle, { d: `M200 ${y1}H346` });
    // Under its line where the dashed one would run through the words.
    const under = y1 > y0 && y1 - y0 < 30;
    svg.set(middleName, under ? { x: 258, y: y1 + 28 } : { x: 204, y: y1 - 9 }, mid);
    for (const e of [halo, grip]) svg.set(e, { cy: y1 });
    direct.to(40, y0 + 3, 40, g - 2);
    stick.to(250, y1 + 3, 250, end);
    step.to(182, y0, 182, y1);
    svg.set(directName, { y: (y0 + g) / 2 + 5 }, `−${all}`);
    svg.set(stickName, { y: (y1 + Math.min(end, g)) / 2 + 12 }, `−${long}`);
    svg.set(stepName, { y: y0 + 24 }, hit() ? `${level > 0 ? '+' : '−'}${Math.abs(level)}` : '?');
  }
  stage.drawn(draw);
  stage.numbers(() => {
    const off = level - right();
    return `[c:${now().name}] at ${level > 0 ? '+' : ''}${say(level)} kJ | ${hit() ? '**the arrow fits**' : `the arrow ends ${Math.abs(off)} kJ too ${off > 0 ? 'high' : 'low'}`}`;
  });
  stage.handle({
    at: () => [330, Y(level)], way: 'upright', to: (x, y) => lift(now().high - (y - TOP) / scale()),
    axes: [{ label: 'The level of the compound', min: -300, max: 420, step: 1, get: () => level, set: lift, say: (v) => `${round(v, 0)} kilojoules` }],
  });
  stage.choice({ label: 'The compound', options: CASES.map((c) => c.name), get: () => kind, set: (v) => { kind = v; level = 0; } });
  const at = (k) => () => kind === k && hit(), set = (k) => () => { kind = k; level = right(); stage.update(); };
  return { checks: { monoxide: at(0), methane: at(1), ethyne: at(2) }, solve: { monoxide: set(0), methane: set(1), ethyne: set(2) } };
});
