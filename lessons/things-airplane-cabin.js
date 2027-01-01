// How high the airplane is, and how high the air in its cabin feels: two marks on one scale. What is between them pushes at the hull from inside.
visual('things-airplane-cabin', (stage) => {
  const W = 360, H = 316, LOW = 284, K = 21, C = [242, 128], R = 92, HOLD = 60, SEA = 101.3;
  let high = 2, cabin = 0;
  /** The pressure of the air at a height in kilometers, in kilopascals (the standard atmosphere). */
  const air = (h) => (h <= 11 ? SEA * (1 - 0.0065 * h * 1000 / 288.15) ** 5.2559 : 22.63 * Math.exp(-(h - 11) * 1000 / 6341.6));
  const load = () => air(cabin) - air(high), Y = (h) => LOW - h * K;

  const svg = stage.svg(W, H, 'A scale of heights with two marks, for the airplane and for its cabin, and the airplane cut across with people in it');
  svg.add('path', { d: `M0 ${LOW}L14 ${Y(1.6)}L28 ${Y(3.4)}L40 ${Y(5.1)}L50 ${Y(6.4)}L58 ${Y(8.8)}L66 ${Y(7)}L76 ${Y(5.6)}L88 ${Y(3)}L104 ${Y(1.2)}L122 ${LOW}Z`, class: 'f area plain' });
  svg.add('path', { d: `M46 ${Y(5.9)}L50 ${Y(6.4)}L58 ${Y(8.8)}L66 ${Y(7)}L72 ${Y(6.1)}L65 ${Y(6.5)}L59 ${Y(5.9)}L53 ${Y(6.5)}Z`, style: 'fill:var(--text);fill-opacity:.55;stroke:none' });
  svg.add('path', { d: `M0 ${LOW}H134`, class: 'f bold' });
  for (const h of [2, 4, 6, 8, 10, 12]) { svg.add('path', { d: `M118 ${Y(h)}h6`, class: 'f' }); svg.add('text', { x: 138, y: Y(h) + 5, class: 'middle' }, `${h}`); }
  svg.add('text', { x: 138, y: LOW + 5, class: 'middle' }, '0');
  svg.add('text', { x: 112, y: LOW + 22, class: 'middle' }, 'km high');
  const gap = svg.add('path', { class: 'c dashed' });
  const marks = [svg.group(), svg.group()];
  marks[0].add('path', { d: 'M-25 0C-23 -4 -14 -5 -5 -4L6 -4L20 -5L24 -13H28L25 1L14 4L-16 4Q-24 3 -25 0Z', class: 'a solid' });
  marks[0].add('path', { d: 'M-4 1L12 10H17L7 1Z', class: 'a solid' });
  marks[0].add('circle', { cx: 0, cy: 0, r: 16, class: 'a halo' });
  marks[1].add('path', { d: 'M-13 7V-3Q-13 -11 0 -11Q13 -11 13 -3V7Z', class: 'b solid' });
  marks[1].add('circle', { cx: 0, cy: 0, r: 16, class: 'b halo' });
  const names = [svg.add('text', { class: 'a middle' }, 'airplane'), svg.add('text', { class: 'b middle' }, 'cabin')];

  // The airplane cut across: hull, floor, seats, people.
  const hull = svg.add('circle', { cx: C[0], cy: C[1], r: R, class: 'b' }), skin = svg.add('circle', { cx: C[0], cy: C[1], r: R + 2.5, class: 'f', style: 'stroke-width:5' });
  svg.add('path', { d: `M${C[0] - 82} ${C[1] + 42}H${C[0] + 82}`, class: 'f bold' });
  svg.add('path', { d: `M${C[0] - 72} ${C[1] - 40}h28v-16M${C[0] + 72} ${C[1] - 40}h-28v-16`, class: 'f bold' });
  for (const [x, w] of [[-38, 26], [-8, 26], [22, 26]]) svg.add('rect', { x: C[0] + x - 3, y: C[1] + 52, width: w, height: 20, rx: 4, class: 'f area' });
  const people = [-56, -25, 25, 56].map((x, i) => {
    const g = svg.group({ transform: `translate(${C[0] + x} ${C[1]})` });
    g.add('path', { d: 'M-13 42V-2Q-13 -14 0 -14Q13 -14 13 -2V42Z', class: 'f area' });
    g.add('path', { d: 'M-10 40V20Q-10 8 0 8Q10 8 10 20V40Z', class: `${'edae'[i]} solid` });
    g.add('circle', { cx: 0, cy: -3, r: 9, style: 'fill:var(--text);stroke:none' });
    return g;
  });
  const faces = people.map((g) => g.add('path', { style: 'stroke:var(--card);stroke-width:1.6' }));
  const masks = people.map((g) => { const m = g.group(); m.add('path', { d: 'M0 2C2 -14 4 -24 2 -40', class: 'b' }); m.add('path', { d: 'M-5 -1h10l-2 8h-6Z', class: 'b solid' }); return m; });
  const bag = svg.add('path', { class: 'c solid' });
  const arrows = Array.from({ length: 12 }, () => svg.arrow('c bold'));
  // One breath: as many dots as there is air in it. Every fifth is oxygen.
  const B = [304, 258], dots = [];
  svg.add('circle', { cx: B[0], cy: B[1], r: 38, class: 'f' });
  for (let i = 0; i < 90; i++) { const r = 34 * Math.sqrt(((i * 0.7548777) % 1) * 0.96 + 0.02), a = i * 0.5698403 * TAU; dots.push(svg.add('circle', { cx: B[0] + r * Math.cos(a), cy: B[1] + r * Math.sin(a), r: i % 5 ? 2 : 3, class: i % 5 ? 'f solid' : 'd solid', style: 'stroke:none' })); }
  svg.add('text', { x: B[0] - 46, y: B[1] + 1, class: 'end' }, 'one breath');
  svg.add('text', { x: B[0] - 46, y: B[1] + 18, class: 'd end' }, 'oxygen');
  const says = svg.add('text', { x: 236, y: 16, class: 'strong middle' });

  function draw() {
    const d = load(), much = d > HOLD + 0.5, thin = cabin > 4.2, tired = cabin > 2.9;
    svg.set(marks[0].root, { transform: `translate(84 ${round(Y(high))})` });
    svg.set(marks[1].root, { transform: `translate(26 ${round(Y(cabin))})` });
    svg.set(gap, { d: high - cabin > 1.2 ? `M26 ${Y(cabin) - 18}V${Y(high)}H56` : '' });
    svg.set(names[0], { x: 84, y: Y(high) - 21 });
    svg.set(names[1], { x: 26, y: Y(cabin) + (cabin < 0.6 ? 31 : 29) });
    const full = air(cabin) / SEA;
    svg.set(hull, { style: `fill:var(--warn);stroke:none;fill-opacity:${round(0.05 + 0.25 * full)}` });
    svg.set(skin, { class: much ? 'c' : 'f', style: 'stroke-width:5' });
    arrows.forEach((a, i) => { const t = (i + 0.5) / 12 * TAU, l = d * 0.27; a.to(C[0] + (R - 4) * Math.cos(t), C[1] + (R - 4) * Math.sin(t), C[0] + (R + 1 + l) * Math.cos(t), C[1] + (R + 1 + l) * Math.sin(t), 9); a.show(d > 4); });
    faces.forEach((f) => svg.set(f, { d: thin ? 'M-5 -5h3M2 -5h3' : tired ? 'M-5 -5h3M2 -5h3M-2 2h4' : 'M-3.5 -5v.01M3.5 -5v.01M-3 1q3 2.5 6 0' }));
    masks.forEach((m) => svg.show(m, thin));
    // A bag of chips, closed on the ground: the thinner the air in the cabin, the more room its own air takes.
    const s = limit(Math.sqrt(1 / full), 1, 1.75), x = C[0] - 25, y = C[1] + 28, w = 7.5 * Math.sqrt(s), h = 9 * Math.sqrt(s), puff = (s - 1) * 7;
    svg.set(bag, { d: `M${x - w} ${y - h}Q${x} ${y - h - puff} ${x + w} ${y - h}Q${x + w + puff} ${y} ${x + w} ${y + h}Q${x} ${y + h + puff} ${x - w} ${y + h}Q${x - w - puff} ${y} ${x - w} ${y - h}Z`, style: 'stroke:var(--card)' });
    dots.forEach((e, i) => svg.show(e, i < 90 * full));
    svg.set(says, { class: `strong middle ${much ? 'c' : ''}` }, much ? 'Too much for the hull' : thin ? 'Too little oxygen' : tired ? 'Hard to breathe' : '');
  }
  stage.drawn(draw);
  stage.numbers(() => `Inside [b:${say(air(cabin), 0)} kPa] | outside [a:${say(air(high), 0)} kPa] | [c:push] ${say(load(), 0)} kPa, the hull holds ${HOLD}`);
  const fly = (v) => { high = limit(snap(v, 0.2), 0, 12); cabin = Math.min(cabin, high); }, let2 = (v) => { cabin = limit(snap(v, 0.2), 0, high); };
  stage.handle({
    at: () => [84, Y(high)], way: 'upright', to: (x, y) => fly((LOW - y) / K),
    axes: [{ label: 'Height of the airplane', min: 0, max: 12, step: 0.2, get: () => high, set: fly, say: (v) => `${say(v, 1)} kilometers` }],
  });
  stage.handle({
    at: () => [26, Y(cabin)], way: 'upright', to: (x, y) => let2((LOW - y) / K),
    axes: [{ label: 'Height that the air in the cabin is like', min: 0, max: 12, step: 0.2, get: () => cabin, set: let2, say: (v) => `${say(v, 1)} kilometers` }],
  });
  const put = (h, c) => () => { high = h; cabin = c; stage.update(); };
  return {
    checks: { sealed: () => high >= 10.8 && cabin < 0.5, both: () => high >= 10.8 && load() <= HOLD + 0.5 && cabin <= 2.5, open: () => high >= 10.8 && high - cabin < 0.5 },
    solve: { sealed: put(11, 0), both: put(11, 2), open: put(11, 11) },
  };
});
