// Which stone is harder? A finger draws over four stones with a fingernail, a steel nail and a quartz. Only the softer one of two gets a scratch.
visual('primary-stone-scratch', (stage) => {
  const W = 360, RIGHT = 314, H = 300, TOP = 96, UP = 88, LOW = 262, WIDE = 80;
  const mix = (name, part, on = 'var(--card)') => `color-mix(in srgb, var(--${name}) ${part}%, ${on})`;
  // The numbers are those of the scale of Mohs.
  const STONES = [
    { name: 'marble', hard: 3, fill: '#dcdbe2', spot: '#a9a8b8' }, { name: 'feldspar', hard: 6, fill: '#d9a48c', spot: '#b67a60' },
    { name: 'gypsum', hard: 2, fill: '#efe6cf', spot: '#d3c49d' }, { name: 'fluorite', hard: 4, fill: '#a99bd0', spot: '#8373b4' },
  ].map((s, i) => ({ ...s, x: 8 + i * 88, fill: mix('text', 6, s.fill), spot: mix('text', 6, s.spot) }));
  const TOOLS = [{ name: 'Fingernail', hard: 2.5, dust: 'none' }, { name: 'Steel nail', hard: 5, dust: '#5c6170' }, { name: 'Quartz', hard: 7, dust: '#ffffff' }];
  let tool = 0, tip = [50, UP];
  // Each line: on which stone, with which tool, and its points. far has how long each tool was drawn over each stone.
  let marks = [];
  const far = TOOLS.map(() => STONES.map(() => 0));
  const over = ([x, y]) => (y > TOP && y < LOW ? STONES.findIndex((s) => x > s.x && x < s.x + WIDE) : -1);
  const wins = (k, i) => TOOLS[k].hard > STONES[i].hard;
  const scratched = (i) => TOOLS.some((_, k) => wins(k, i) && far[k][i] > 24);

  function rub(x, y) {
    const to = [limit(x, 10, RIGHT), limit(y, UP, LOW - 4)], from = tip, n = Math.max(1, Math.ceil(Math.hypot(to[0] - from[0], to[1] - from[1]) / 6));
    for (let k = 1; k <= n; k++) {
      const p = [from[0] + (to[0] - from[0]) * k / n, from[1] + (to[1] - from[1]) * k / n], i = over(p), last = marks.at(-1);
      if (i < 0) { if (last) last.open = false; continue; }
      if (!last?.open || last.stone !== i || last.tool !== tool) { if (last) last.open = false; marks.push({ stone: i, tool, open: true, points: [p] }); continue; }
      const q = last.points.at(-1);
      far[tool][i] += Math.hypot(p[0] - q[0], p[1] - q[1]);
      last.points.push(p);
    }
    if (marks.length > 60) marks = marks.slice(-60);
    tip = to;
  }

  const svg = stage.svg(W, H, 'Four flat stones side by side: marble, feldspar, gypsum and fluorite, and something to scratch them with');
  const some = (i, q) => { const v = Math.sin(i * 127.1 + q * 311.7) * 43758.5453; return v - Math.floor(v); };
  const ids = STONES.map((s, i) => {
    const id = `stone${Stage.count = (Stage.count ?? 0) + 1}`, form = `M${s.x + 8} ${TOP + 3}L${s.x + 50} ${TOP - 2}L${s.x + 74} ${TOP + 5}L${s.x + WIDE} ${TOP + 70}L${s.x + 75} ${LOW - 4}L${s.x + 30} ${LOW + 2}L${s.x + 4} ${LOW - 5}L${s.x} ${TOP + 80}Z`;
    svg.add('clipPath', { id }).append(svg.add('path', { d: form }));
    svg.add('path', { d: form, style: `fill:${s.fill};stroke:${s.spot};stroke-width:2` });
    const g = svg.group({ 'clip-path': `url(#${id})` });
    for (let n = 0; n < 9; n++) {
      const x = s.x + some(n + i * 20, 1) * WIDE, y = TOP + some(n + i * 20, 2) * (LOW - TOP), a = some(n, 3) * 20 - 10;
      if (i === 0) g.add('path', { d: `M${x - 24} ${y}q14 ${a} 26 4t24 ${a}`, style: `stroke:${s.spot};stroke-width:1.2;stroke-opacity:.8` });
      else g.add('path', { d: `M${x} ${y}l${6 + a * 0.3} -7l8 5l-3 9l-9 2Z`, style: `fill:${s.spot};stroke:none;fill-opacity:.45` });
    }
    svg.add('text', { x: s.x + WIDE / 2, y: 286, class: 'middle strong' }, s.name);
    return id;
  });
  const lines = STONES.map((_, i) => svg.group({ 'clip-path': `url(#${ids[i]})` }));
  const hand = svg.group();
  const METAL = mix('text', 20, '#8b90a0'), SKIN = mix('warn', 35, '#e6bd9c');
  const shapes = [
    (g) => { // A finger from the back of the hand, with its nail at the tip.
      const t = g.group({ transform: 'rotate(45)' }), edge = mix('warn', 30, '#a87450');
      t.add('path', { d: 'M-15 -72V-20Q-15 -3 0 -3Q15 -3 15 -20V-72Z', style: `fill:${SKIN};stroke:${edge};stroke-width:1.5` });
      t.add('path', { d: 'M-9 -24Q-9 -28 0 -28Q9 -28 9 -24V-8Q9 1 0 1Q-9 1 -9 -8Z', style: `fill:${mix('warn', 10, '#fde9e4')};stroke:${edge};stroke-width:1.2` });
      for (const y of [-52, -47]) t.add('path', { d: `M-7 ${y}q7 3 14 0`, style: `stroke:${edge};stroke-width:1.2` }); },
    (g) => { g.add('path', { d: 'M0 0L4 -11L50 -57L57 -50L11 -4Z', style: `fill:${METAL};stroke:${mix('text', 40, '#454a58')};stroke-width:1.3` }); g.add('path', { d: 'M45 -66L66 -45', style: `stroke:${mix('text', 30, '#5b6070')};stroke-width:8` }); },
    (g) => { g.add('path', { d: 'M0 0L2 -24L40 -62L62 -40L24 -2Z', style: `fill:${mix('info', 22, '#f3f6fb')};stroke:${mix('text', 40, '#7c8496')};stroke-width:1.6` }); g.add('path', { d: 'M0 0L13 -13L51 -51M2 -24L13 -13L24 -2', style: `stroke:${mix('text', 40, '#7c8496')};stroke-width:1.2` }); },
  ];
  // The tools are drawn at 45 degrees and then held steeper, so that they stay in the drawing. TURNED is where the finger holds them.
  const GRIP = [28, -28], TURN = -25, TURNED = [13.4, -37.2];
  let held = -1;
  function draw() {
    for (const g of lines) g.clear();
    for (const m of marks) {
      if (m.points.length < 2) continue;
      const d = m.points.map((p, k) => `${k ? 'L' : 'M'}${round(p[0], 1)} ${round(p[1], 1)}`).join(''), s = STONES[m.stone], t = TOOLS[m.tool];
      if (wins(m.tool, m.stone)) {
        // A groove, the deeper the more the one is harder than the other, with the stone's own dust beside it.
        const w = 2.2 + 0.7 * (t.hard - s.hard);
        for (const [color, width] of [[mix('text', 4, '#ffffff'), w + 3.5], [`color-mix(in srgb, ${s.spot} 45%, #2b2540)`, w]]) lines[m.stone].add('path', { d, style: `stroke:${color};stroke-width:${width}` });
      } else if (t.dust !== 'none') lines[m.stone].add('path', { d, style: `stroke:${t.dust};stroke-width:2;stroke-opacity:.35;stroke-dasharray:1 5` });
    }
    if (held !== tool) { hand.clear(); shapes[tool](hand); hand.add('circle', { cx: GRIP[0], cy: GRIP[1], r: 14, class: 'b halo' }); hand.add('circle', { cx: GRIP[0], cy: GRIP[1], r: 8, class: 'b grip' }); held = tool; }
    svg.set(hand.root, { transform: `translate(${round(tip[0], 1)} ${round(tip[1], 1)}) rotate(${TURN})` });
  }
  stage.drawn(draw);
  stage.numbers(() => {
    const i = over(tip), n = STONES[i]?.name, t = TOOLS[tool].name.toLowerCase();
    return i < 0 ? `Draw over the stones with the ${t}` : wins(tool, i) ? `The ${t} scratches ${n}` : `The ${t} doesn't scratch ${n}`;
  });
  stage.handle({
    at: () => [tip[0] + TURNED[0], tip[1] + TURNED[1]], to: (x, y) => rub(x - TURNED[0], y - TURNED[1]),
    axes: [{ label: 'Left and right', min: 10, max: RIGHT, step: 4, get: () => tip[0], set: (v) => rub(v, tip[1]) }, { label: 'Up and down', min: UP, max: LOW - 4, step: 4, get: () => tip[1], set: (v) => rub(tip[0], v) }],
  });
  const pick = (k) => { if (k === tool) return; tool = k; if (marks.length) marks.at(-1).open = false; tip = [50, UP]; };
  stage.choice({ label: 'What you scratch with', options: TOOLS.map((t) => t.name), get: () => tool, set: pick });
  /** Draws over some of the stones. */
  const across = (k, list) => { pick(k); for (const i of list) { const x = STONES[i].x; tip = [x + 16, TOP + 40 + k * 32]; rub(x + 40, TOP + 62 + k * 32); rub(x + 58, TOP + 44 + k * 32); if (marks.length) marks.at(-1).open = false; } stage.update(); };
  const show = (k, list) => async (film) => {
    await film.wait(0.2);
    if (tool !== k) await film.set(1, k);
    const y = TOP + 42 + k * 32;
    for (const [n, i] of list.entries()) { if (n === 0) await film.set(0, STONES[i].x + 14, y); await film.set(0, Math.min(STONES[i].x + 56, RIGHT), y + (n % 2 ? -8 : 12)); }
  };
  return {
    checks: { nail: () => far[0][2] > 24, steel: () => far[1].every((v) => v > 24), quartz: () => far[2][1] > 24 && scratched(1) },
    solve: { nail: () => across(0, [2]), steel: () => across(1, [0, 1, 2, 3]), quartz: () => across(2, [1]) },
    film: { nail: show(0, [2]), steel: show(1, [0, 1, 2, 3]), quartz: show(2, [1]) },
  };
});
