// Where a puddle goes: a finger pulls the sun across the sky, and the puddle gets smaller inside its chalk line while its water goes into the air.
// Swept wider, the same water is thin, and dries sooner.
visual('primary-water-puddle', (stage) => {
  // The level of a puddle sinks evenly, whatever its size: 1 mm an hour in the sun, half of it under clouds.
  const MORNING = 6, EVENING = 18, RATE = [1, 0.5], MID = 176, LINE = 234, WIDE = 74, DOTS = 46;
  let hour = MORNING, gray = 0, deep = 8, drift = 0; // deep: the deepest place in the morning, in mm. Twice as wide is a quarter as deep: the same water
  const wide = () => WIDE * Math.sqrt(8 / deep), left = () => Math.max(0, deep - RATE[gray] * (hour - MORNING)), part = () => left() / deep;
  /** A number from 0 to 1 that looks like chance, and is the same each time. */
  const any = (i) => { const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };
  const sunAt = (h) => { const p = (h - MORNING) / 12; return [30 + 300 * p, 116 - 84 * Math.sin(p * Math.PI)]; };

  const svg = stage.svg(360, 300, 'A puddle on the ground with a chalk line around it, and the sun over it');
  svg.add('path', { d: Array.from({ length: 25 }, (_, i) => `${i ? 'L' : 'M'}${sunAt(MORNING + i / 2).map((v) => round(v, 1)).join(' ')}`).join(''), class: 'b dashed' });
  for (const [x, text, c] of [[6, 'morning', ''], [354, 'evening', 'end']]) svg.add('text', { x, y: 165, class: c }, text);
  const sun = svg.group(), cloud = svg.group();
  sun.add('path', { d: Array.from({ length: 10 }, (_, i) => { const a = i / 10 * TAU; return `M${round(22 * Math.cos(a), 1)} ${round(22 * Math.sin(a), 1)}l${round(7 * Math.cos(a), 1)} ${round(7 * Math.sin(a), 1)}`; }).join(''), class: 'b bold' });
  sun.add('circle', { r: 15, class: 'b grip' });
  for (const [x, y, r] of [[-20, 6, 13], [-4, -3, 17], [15, 4, 14]]) cloud.add('circle', { cx: x, cy: y + 10, r, style: 'fill:color-mix(in srgb, var(--muted) 55%, var(--card));stroke:none' });
  svg.add('path', { d: 'M30 172H330L358 296H2Z', class: 'f area plain', style: 'fill-opacity:.16' });
  const water = svg.add('ellipse', { cx: MID, cy: LINE, class: 'a solid plain', style: 'fill-opacity:.75' }), shine = svg.add('path', { style: 'stroke:var(--card);stroke-width:3;stroke-opacity:.6' });
  const chalk = svg.add('ellipse', { cx: MID, cy: LINE, style: 'stroke:var(--text);stroke-width:2.5;stroke-dasharray:7 5' });
  const air = svg.group(), dots = Array.from({ length: DOTS }, () => air.add('circle', { r: 2.6, class: 'a solid plain' }));
  const halo = svg.add('circle', { cy: LINE, r: 14, class: 'e halo' }), grip = svg.add('circle', { cy: LINE, r: 8, class: 'e grip' });
  const arrows = svg.add('path', { class: 'e bold' });
  function draw() {
    const w = wide(), now = part(), [x, y] = sunAt(hour);
    svg.set(sun.root, { transform: `translate(${round(x, 1)} ${round(y, 1)})` });
    svg.set(cloud.root, { transform: `translate(${round(x, 1)} ${round(y, 1)})` });
    svg.show(cloud, gray);
    for (const [e, k] of [[chalk, 1], [water, now]]) svg.set(e, { rx: w * k, ry: w * k * 0.34 });
    svg.show(shine, now > 0.35);
    svg.set(shine, { d: `M${round(MID - w * now * 0.6, 1)} ${round(LINE - w * now * 0.08, 1)}q${round(w * now * 0.12, 1)} ${round(-w * now * 0.11, 1)} ${round(w * now * 0.35, 1)} ${round(-w * now * 0.12, 1)}` });
    // The water that is gone is in the air: as many dots as its part of all.
    const gone = Math.round((1 - now ** 3) * DOTS);
    dots.forEach((e, i) => {
      svg.show(e, i < gone);
      const up = (any(i) + drift * (0.05 + i % 5 * 0.006)) % 1;
      svg.set(e, { cx: MID + (any(i + 99) * 2 - 1) * (w * 0.7 + up * 70), cy: LINE - 22 - up * 150, style: `fill-opacity:${round(Math.min(1, up * 8, (1 - up) * 5) * 0.9, 2)}` });
    });
    const g = MID + w;
    for (const e of [halo, grip]) svg.set(e, { cx: g });
    svg.set(arrows, { d: `M${g - 19} ${LINE - 4}l-4 4l4 4M${g + 19} ${LINE - 4}l4 4l-4 4` });
  }
  stage.drawn(draw);
  stage.motion((s) => { if (part() < 1) { drift += s; draw(); } });
  const sweep = (d) => { if (d !== deep) { deep = d; hour = MORNING; } };
  stage.handle({
    at: () => sunAt(hour), way: 'sideways', to: (x) => { hour = limit(Math.round(MORNING + (x - 30) / 25), MORNING, EVENING); },
    axes: [{ label: 'Time', min: MORNING, max: EVENING, step: 1, get: () => hour, set: (v) => { hour = v; }, say: (v) => `${v} o'clock` }],
  });
  stage.handle({
    at: () => [MID + wide(), LINE], way: 'sideways', to: (x) => { sweep(limit(Math.round(8 / (Math.max(x - MID, 1) / WIDE) ** 2), 2, 8)); },
    axes: [{ label: 'Water at the deepest place', min: 2, max: 8, step: 1, get: () => deep, set: sweep, say: (v) => `${v} mm` }],
  });
  const clockTime = (h) => (h === 12 ? 'noon' : h < 12 ? `${h} in the morning` : `${h - 12} in the ${h < 17 ? 'afternoon' : 'evening'}`);
  stage.numbers(() => `${clockTime(hour)} | ${left() ? `[a:water]: **${say(left())} mm** deep` : '**dry**'}`);
  stage.choice({ label: 'Sky', options: ['Sunny', 'Cloudy'], get: () => gray, set: (v) => { if (v !== gray) { gray = v; hour = MORNING; } } });
  const go = (g, d, h) => () => { [gray, deep, hour] = [g, d, h]; stage.update(); };
  return {
    checks: { dry: () => !gray && left() === 0, gray: () => !!gray && hour === EVENING && left() > 0, swept: () => !!gray && left() === 0 },
    solve: { dry: go(0, 8, 15), gray: go(1, 8, EVENING), swept: go(1, 4, EVENING) },
    film: {
      gray: async (film) => { await film.set(2, 1); await film.set(0, EVENING); await film.wait(0.6); },
      swept: async (film) => { await film.set(1, 4); await film.set(0, EVENING); await film.wait(0.6); },
    },
  };
});
