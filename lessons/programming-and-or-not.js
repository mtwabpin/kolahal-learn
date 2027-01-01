// And, or, not: twelve days as points, by how warm and how wet they were. A finger moves the two limits, and the condition says which days pass.
visual('programming-and-or-not', (stage) => {
  const W = 360, H = 292;
  const DAYS = [[3, 1.5], [7, 6.5], [9, 3.5], [12, 8.5], [13, 0.5], [18, 5.5], [17, 2.5], [22, 7.5], [23, 0.5], [27, 4.5], [28, 1.5], [33, 3.5]];
  let temp = 20, rain = 3, mode = 0;
  const TESTS = [(a, b) => a && b, (a, b) => a || b, (a, b) => a && !b, (a, b) => !(a || b)], WORDS = ['warm and dry', 'warm or dry', 'warm and not dry', 'not (warm or dry)'];
  const warm = (t) => t >= temp, dry = (r) => r < rain, passes = ([t, r]) => TESTS[mode](warm(t), dry(r));
  const count = () => DAYS.filter(passes).length;

  const svg = stage.svg(W, H, 'Twelve days by temperature and rain, and two lines that divide them');
  const axes = stage.plot({ svg, x: [0, 35], y: [0, 10], box: [32, 24, 312, 262], xStep: 5, yStep: 2, grid: false });
  const { X, Y, left, top, right, bottom } = axes;
  svg.add('text', { x: right, y: 290, class: 'end' }, 'temperature, °C');
  svg.add('text', { x: 2, y: 13 }, 'rain, mm');
  const areas = [0, 1, 2, 3].map(() => axes.inside.add('rect', { class: 'd plain', style: 'fill:var(--c);fill-opacity:.24' }));
  const upright = svg.add('path', { class: 'b', style: 'stroke-width:3' }), across = svg.add('path', { class: 'a', style: 'stroke-width:3' });
  const arrow = svg.arrow('b bold'), down = svg.arrow('a bold');
  const warmName = svg.add('text', { y: 14, class: 'b strong' }, 'warm'), dryName = svg.add('text', { x: right + 6, class: 'a strong' }, 'dry');
  const days = svg.group(), halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  stage.drawn(() => {
    const x = X(temp), y = Y(rain);
    // The four parts of the field: cold or warm, wet or dry.
    [[false, false], [true, false], [false, true], [true, true]].forEach(([w, d], i) => {
      svg.set(areas[i], { x: w ? x : left, y: d ? y : top, width: w ? right - x : x - left, height: d ? bottom - y : y - top });
      svg.show(areas[i], TESTS[mode](w, d));
    });
    svg.set(upright, { d: `M${x} ${top - 2}V${bottom}` });
    svg.set(across, { d: `M${left} ${y}H${right}` });
    svg.set(warmName, { x: x + 22 });
    arrow.to(x, 9, x + 17, 9, 8);
    svg.set(dryName, { y: y + 31 });
    down.to(right + 17, y, right + 17, y + 17, 8);
    days.clear();
    DAYS.forEach((day, i) => {
      const yes = passes(day), cx = X(day[0]), cy = Y(day[1]);
      days.add('circle', { cx, cy, r: 10.5, class: yes ? 'd solid' : 'f', style: yes ? null : 'fill:var(--card)' });
      days.add('text', { x: cx, y: cy + 4.5, class: `middle ${yes ? 'on' : ''}`, style: yes ? null : 'stroke:none' }, i + 1);
    });
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
  });
  stage.numbers(() => `\`warm = temp >= ${temp}\` | \`dry = rain < ${rain}\` | **${count()}** of 12 days pass`);
  const setTemp = (v) => { temp = limit(snap(v, 5), 5, 30); }, setRain = (v) => { rain = limit(Math.round(v), 1, 9); };
  stage.handle({
    at: () => [X(temp), Y(rain)], to: (x, y) => { setTemp(axes.xAt(x)); setRain(axes.yAt(y)); },
    axes: [{ label: 'Warm from, in degrees', min: 5, max: 30, step: 5, get: () => temp, set: setTemp }, { label: 'Dry below, in millimeters of rain', min: 1, max: 9, step: 1, get: () => rain, set: setRain }],
  });
  stage.choice({ label: 'The condition', options: WORDS.map((w) => `\`${w}\``), get: () => mode, set: (i) => { mode = i; } });
  // In the mono font on the button itself, without the tile of a piece of code. Two in a row.
  for (const b of stage.controls.lastElementChild.children) { b.style.cssText = 'flex:1 1 40%;padding:0 4px;font-size:14px'; for (const c of b.querySelectorAll('code')) c.style.cssText = 'background:none;padding:0'; }
  const go = (m, t, r) => () => { mode = m; if (t) [temp, rain] = [t, r]; stage.update(); };
  return {
    checks: { four: () => mode === 0 && count() === 4, or: () => mode === 1, neither: () => mode === 3, wet: () => mode === 2 },
    solve: { four: go(0, 15, 4), or: go(1), neither: go(3), wet: go(2) },
  };
});
