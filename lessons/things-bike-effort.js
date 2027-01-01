// A rider from the front, as the air meets them. The finger pulls the head down, and three forces that hold the bicycle back stand beside it as a column.
visual('things-bike-effort', (stage) => {
  const MASS = 85, G = 9.81, ROLL = 0.006, RHO = 1.2, WIDE = 0.6, NARROW = 0.32, SLOPES = [0, 3, 6]; // kg, ..., kg/m³, and the area that counts for the air, upright and bent down, m²
  let bend = 0, kmh = 10, hill = 0;
  const v = () => kmh / 3.6, area = () => WIDE + (NARROW - WIDE) * bend, tilt = () => Math.atan(SLOPES[hill] / 100);
  const air = () => RHO / 2 * area() * v() ** 2, tires = () => MASS * G * ROLL * Math.cos(tilt()), climb = () => MASS * G * Math.sin(tilt());
  const all = () => air() + tires() + climb(), power = () => all() * v();

  const W = 360, H = 322, X = 104, ROAD = 304, LEFT = 234, WIDTH = 46, UNIT = 2.55; // the column: units for a newton
  const svg = stage.svg(W, H, 'A person on a bicycle from the front. Beside it a column of the three forces that hold them back');
  svg.add('path', { d: `M8 ${ROAD}H200M${LEFT - 14} ${ROAD}H${LEFT + WIDTH + 6}`, class: 'axis' });
  const wind = svg.group(), lines = Array.from({ length: 12 }, () => wind.add('path', { class: 'a', style: 'stroke-width:1.5' }));
  const shade = svg.add('path', { class: 'a area', style: 'stroke-width:13' }); // what the air meets
  const limbs = ['legs', 'arms'].map(() => svg.add('path', { class: 'a', style: 'stroke-width:11' }));
  svg.add('ellipse', { cx: X, cy: ROAD - 50, rx: 5, ry: 49, class: 'f', style: 'fill:var(--card);stroke-width:4' });
  const bar = svg.add('path', { class: 'd', style: 'stroke-width:5' });
  const head = svg.add('ellipse', { cx: X, rx: 15, ry: 19, class: 'a dot' }), halo = svg.add('circle', { cx: X, r: 27, class: 'a halo' }), face = svg.add('path', { class: 'f', style: 'stroke:var(--card);stroke-width:2' });
  const parts = [['b', 'tires'], ['c', 'slope'], ['a', 'air']].map(([c, name]) => ({ c, name, box: svg.add('rect', { x: LEFT, width: WIDTH, class: `${c} area`, style: 'fill-opacity:.55' }), text: svg.add('text', { x: LEFT + WIDTH + 10, class: `${c} strong` }) }));
  const size = svg.add('text', { x: X, y: 20, class: 'middle a' }), title = svg.add('text', { x: LEFT - 14, y: 20 }, 'holds you back'), sum = svg.add('text', { x: LEFT + WIDTH / 2, class: 'strong middle' });
  const top = () => 66 + bend * 66;
  let time = 0;
  function draw() {
    const y = top(), neck = y + 22, sh = neck + 9 - bend * 4, hip = 176, wide = 31 - bend * 5, elbow = sh + 42 - bend * 16;
    svg.set(shade, { d: `M${X - wide + 4} ${sh}H${X + wide - 4}L${X + 15} ${hip}H${X - 15}Z` });
    svg.set(limbs[0], { d: `M${X - 13} ${hip + 2}L${X - 22} ${ROAD - 92}L${X - 17} ${ROAD - 30}M${X + 13} ${hip + 2}L${X + 23} ${ROAD - 112}L${X + 17} ${ROAD - 60}` });
    svg.set(limbs[1], { d: `M${X - wide} ${sh + 2}L${X - wide - 8 + bend * 8} ${elbow}L${X - 29} 158M${X + wide} ${sh + 2}L${X + wide + 8 - bend * 8} ${elbow}L${X + 29} 158`, style: 'stroke-width:9' });
    svg.set(bar, { d: `M${X - 36} 160Q${X} 148 ${X + 36} 160M${X} 154V${ROAD - 98}` });
    svg.set(head, { cy: y });
    svg.set(halo, { cy: y });
    svg.set(face, { d: `M${X - 6} ${y - 2}v.1M${X + 6} ${y - 2}v.1M${X - 5} ${y + 8}q5 3 10 0` });
    // Air that goes by, longer lines for more speed.
    lines.forEach((l, k) => { // none over the words on top
      const side = k % 2 ? 1 : -1, p = (time * (0.25 + v() / 9) + k * 0.37) % 1, a = -0.9 + (k >> 1) * 0.42, r = 62 + p * 30, long = 4 + v() * 1.7;
      const cx = X + side * Math.cos(a) * r * 0.78, cy = 118 + Math.sin(a) * r * 1.35;
      svg.set(l, { d: `M${round(cx, 1)} ${round(cy, 1)}l${round(side * Math.cos(a) * long, 1)} ${round(Math.sin(a) * long, 1)}`, 'stroke-opacity': cy + Math.sin(a) * long < 28 ? 0 : round(0.9 - p * 0.75, 2) });
    });
    let at = ROAD;
    const values = [tires(), climb(), air()];
    let last = ROAD + 20;
    parts.forEach((p, i) => {
      const h = values[i] * UNIT;
      svg.show(p.box, h > 0.2); svg.show(p.text, h > 0.2);
      svg.set(p.box, { y: round(at - h, 1), height: round(h, 1) });
      const mid = Math.min(at - h / 2 + 5, last - 18);
      if (h > 0.2) last = mid;
      svg.set(p.text, { y: round(mid, 1) }, `${p.name} ${say(values[i], 0)} N`);
      at -= h;
    });
    svg.set(sum, { y: round(at - 9, 1) }, `${say(all(), 0)} N`);
    svg.set(size, {}, `counts as ${say(area(), 2)} m²`);
  }
  stage.drawn(draw);
  stage.numbers(() => `[a:Air]: **${say(air() / all() * 100, 0)}%** of it | Your legs give **${say(power(), 0)} W**`);
  const setBend = (b) => { bend = limit(Math.round(b * 20) / 20, 0, 1); };
  stage.handle({ at: () => [X, top()], way: 'upright', to: (_, y) => setBend((y - 66) / 66), axes: [{ label: 'How far the rider bends down', min: 0, max: 1, step: 0.05, get: () => bend, set: setBend, say: (b) => `${say(b * 100, 0)}%` }] });
  stage.slider({ label: 'Speed', min: 5, max: 40, step: 1, get: () => kmh, set: (k) => { kmh = k; }, say: (k) => `${k} km/h` });
  stage.choice({ label: 'The road', options: ['Flat', '3% up', '6% up'], get: () => hill, set: (i) => { hill = i; } });
  stage.motion((s) => { time += s; draw(); }, { held: false });
  const go = (b, k, h) => () => { [bend, kmh, hill] = [b, k, h]; stage.update(); };
  return {
    checks: {
      half: () => { const more = (k) => RHO / 2 * area() * (k / 3.6) ** 2 > tires(); return !hill && more(kmh) && !more(kmh - 1); }, // the lowest speed for how the rider sits
      bend: () => !hill && kmh === 30 && power() <= 170,
      hill: () => hill === 2 && power() >= 180 && power() <= 210,
    },
    solve: { half: go(0, 14, 0), bend: go(1, 30, 0), hill: go(0, 12, 2) },
  };
});
