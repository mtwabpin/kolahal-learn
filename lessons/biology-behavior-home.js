// The way home of a desert ant. A finger leads it from the nest over the sand on any way it likes. All the time the sum of its steps says where the nest is (the
// arrow). Then it runs by that arrow alone: also when it was carried aside, and with longer or shorter legs, as in the experiments in the Sahara.
visual('biology-behavior-home', (stage) => {
  const W = 360, H = 292, M = 15, NEST = [176, 158], FOOD = [296, 68]; // 15 units are a meter, and the food lies 10 m from the nest
  const FREE = 0, CARRIED = 1, STILTS = 2, STUMPS = 3, LEGS = [1, 1, 1.5, 0.6], ASIDE = 75;
  let trail = [NEST, [150, 138], [122, 146], [104, 118]], how = FREE, state = 'out', run = 0;

  // ---- The way ----

  const length = (list) => list.reduce((s, p, i) => s + (i ? Math.hypot(p[0] - list[i - 1][0], p[1] - list[i - 1][1]) : 0), 0) / M;
  const end = () => trail[trail.length - 1];
  /** All the steps added up: what leads from here to the nest, as the ant has it. */
  const sum = () => trail.reduce((s, p, i) => (i ? [s[0] - p[0] + trail[i - 1][0], s[1] - p[1] + trail[i - 1][1]] : s), [0, 0]);
  const away = () => Math.hypot(...sum()) / M;
  const fed = () => Math.hypot(end()[0] - FOOD[0], end()[1] - FOOD[1]) < 1;
  const start = () => (how === CARRIED ? [end()[0], end()[1] + (end()[1] + ASIDE > H - 20 ? -ASIDE : ASIDE)] : end());
  const goal = () => { const [x, y] = start(), [a, b] = sum(); return [x + a * LEGS[how], y + b * LEGS[how]]; };
  const miss = () => Math.hypot(goal()[0] - NEST[0], goal()[1] - NEST[1]) / M;
  const ant = () => { if (state === 'out') return start(); const [x, y] = start(), [u, v] = goal(); return [x + (u - x) * run, y + (v - y) * run]; };

  // ---- The drawing ----

  const svg = stage.svg(W, H, 'Sand from above, with a nest, a crumb of food, an ant and the way it went');
  svg.add('rect', { x: 2, y: 2, width: W - 4, height: H - 4, rx: 14, class: 'b plain', style: 'fill:var(--c);fill-opacity:.13' });
  let ripples = '';
  for (let k = 0; k < 9; k++) ripples += `M${14 + (k * 97) % 250} ${22 + k * 30}q18 -7 36 0t36 0`;
  svg.add('path', { d: ripples, class: 'b', style: 'stroke-opacity:.25' });
  svg.add('path', { d: `M20 274h${5 * M}M20 269v10M${20 + 5 * M} 269v10`, class: 'f bold' });
  svg.add('text', { x: 20 + 5 * M + 8, y: 279 }, '5 m');
  svg.add('circle', { cx: NEST[0], cy: NEST[1], r: 12, class: 'b area' });
  svg.add('circle', { cx: NEST[0], cy: NEST[1], r: 5, style: 'fill:#2a1c10;stroke:none' });
  svg.add('text', { x: NEST[0] - 17, y: NEST[1] + 18, class: 'end strong', style: 'fill:var(--text)' }, 'nest');
  const food = svg.group();
  food.add('path', { d: `M${FOOD[0] - 6} ${FOOD[1] + 3}l4 -8l8 1l3 7l-8 4Z`, style: 'fill:#d9a05b;stroke:#5a3d14' });
  food.add('text', { x: FOOD[0], y: FOOD[1] - 22, class: 'middle strong', style: 'fill:var(--text)' }, 'food');
  const way = svg.add('path', { class: 'f bold', style: 'stroke:var(--text);stroke-opacity:.5;stroke-dasharray:1 5' }), carried = svg.arrow('c'), home = svg.arrow('a bold'), ran = svg.add('path', { class: 'd heavy' }), search = svg.add('path', { class: 'd' });
  const halo = svg.add('circle', { r: 17, class: 'e halo' }), body = svg.group();
  const legs = body.add('path', { style: 'stroke:var(--text);stroke-width:1.4;fill:none' });
  for (const [x, rx, ry] of [[-8, 6, 4.4], [0, 3.4, 2.6], [7, 4.2, 3.4]]) body.add('ellipse', { cx: x, cy: 0, rx, ry, style: 'fill:var(--text);stroke:none' });
  body.add('path', { d: 'M10 -2.500q4 -4 6 -6M10 2.500q4 4 6 6', style: 'stroke:var(--text);stroke-width:1.3;fill:none' });

  function draw() {
    const [x, y] = ant(), [sx, sy] = start(), [gx, gy] = goal(), s = sum(), out = state === 'out', d = trail.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('');
    svg.set(way, { d });
    if (how === CARRIED) carried.to(...end(), sx, sy); else carried.show(false);
    if (out && away() > 1) { const l = Math.hypot(...s), k = Math.min(17, l / 3) / l; home.to(sx + s[0] * k, sy + s[1] * k, sx + s[0], sy + s[1]); } else home.show(false);
    svg.show(ran, !out);
    svg.set(ran, { d: `M${sx} ${sy}L${x} ${y}` });
    svg.show(search, state === 'home' && miss() > 0.5);
    svg.set(search, { d: `M${gx} ${gy}c12 -14 24 2 10 11s-32 4 -26 -12s34 -16 38 4s-20 26 -38 18` });
    const before = trail[Math.max(0, trail.length - 4)], to = out && away() > 1 && !stage.held && fed() ? s : out ? [end()[0] - before[0], end()[1] - before[1]] : s;
    svg.set(body.root, { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(Math.atan2(to[1], to[0]) * 360 / TAU).toFixed(1)})` });
    // Six legs with a bend, as long as the kind of leg says.
    const l = 3 + 4 * LEGS[how] ** 1.5;
    svg.set(legs, { d: [-1, 1].map((k) => [-3, 0, 3].map((x, i) => `M${x} ${2 * k}q${(i - 1) * 3} ${l * k} ${(i - 1) * 6 - 1} ${(l + 3) * k}`).join('')).join('') });
    svg.set(halo, { cx: x, cy: y });
    svg.show(halo, out && how === FREE);
    hold?.show(out && how === FREE);
    svg.show(food, !fed());
  }
  let hold = null;
  stage.drawn(draw);
  stage.numbers(() => `Way out: **${length(trail).toFixed(1)} m** | ${state === 'out' ? `added up: nest **${away().toFixed(1)} m** away` : state === 'run' ? 'it runs by the arrow' : miss() < 0.5 ? '**at the nest**' : `it stops **${miss().toFixed(1)} m** from the nest and searches`}`);
  /** The finger leads the ant. It can't jump: a long pull is a long way. Near the food it goes to it, and takes it. */
  function lead(x, y) {
    if (state !== 'out') return;
    let p = [limit(x, 16, W - 16), limit(y, 16, H - 34)];
    if (Math.hypot(p[0] - FOOD[0], p[1] - FOOD[1]) < 13) p = [...FOOD];
    const e = end();
    if (Math.hypot(p[0] - e[0], p[1] - e[1]) >= (p[0] === FOOD[0] && p[1] === FOOD[1] ? 0.5 : 5)) trail.push(p);
    if (trail.length > 900) trail = trail.filter((_, i) => i === 0 || i === trail.length - 1 || i % 2);
  }
  hold = stage.handle({ at: end, to: lead, axes: [{ label: 'Ant, from left to right', min: 16, max: W - 16, step: 1, get: () => Math.round(end()[0]), set: (v) => lead(v, end()[1]), say: (v) => `${round((v - NEST[0]) / M, 1)} m east of the nest` }, { label: 'Ant, from top to bottom', min: 16, max: H - 34, step: 1, get: () => Math.round(end()[1]), set: (v) => lead(end()[0], v), say: (v) => `${round((v - NEST[1]) / M, 1)} m south of the nest` }] });
  const motion = stage.motion((s) => {
    if (state !== 'run') { motion.rest(); return; }
    run = Math.min(1, run + s / 1.5);
    if (run >= 1) { state = 'home'; motion.rest(); stage.update(); } else draw();
  }, { go: false });
  const back = () => { [state, run] = ['out', 0]; };
  const go = () => { if (state !== 'out' || away() < 1) return; run = 0; if (stage.calm) [state, run] = ['home', 1]; else { state = 'run'; motion.go(); } };
  const anew = () => { back(); how = FREE; trail = [[...NEST]]; };
  stage.choice({ label: 'Before it runs home', options: ['As it is', 'Carried', 'Stilts', 'Stumps'], get: () => how, set: (i) => { how = i; back(); } });
  stage.buttons([['Run home', go], ['Start at the nest', anew]]);
  const PATH = [[120, 130], [90, 190], [60, 110], [110, 50], [190, 70], [230, 30], FOOD], done = (h) => () => !stage.held && state === 'home' && how === h && away() >= 5;
  /** Leads it along a way with many steps, as a finger does. */
  const walk = () => { anew(); for (const p of PATH) { const e = end(), n = Math.ceil(Math.hypot(p[0] - e[0], p[1] - e[1]) / 8); for (let k = 1; k <= n; k++) lead(e[0] + (p[0] - e[0]) * k / n, e[1] + (p[1] - e[1]) * k / n); } };
  const ready = () => { if (!fed()) walk(); };
  const at = (h) => () => { if (h === FREE) walk(); else ready(); how = h; [state, run] = ['home', 1]; motion.rest(); stage.update(); };
  const show = (words) => async (film) => { await film.press(words, 0.7); await film.press('Run home', 1.9); };
  return {
    checks: { found: () => done(FREE)() && fed() && length(trail) >= 16, aside: () => done(CARRIED)() && fed(), stilts: () => done(STILTS)() && fed() },
    solve: { found: at(FREE), aside: at(CARRIED), stilts: at(STILTS) },
    film: {
      found: async (film) => { await film.press('Start at the nest', 0.3); let from = NEST; for (const p of [[84, 206], [96, 60], FOOD]) { await film.move(from, p, 1); from = p; } await film.press('Run home', 1.9); },
      aside: show('Carried'), stilts: show('Stilts'),
    },
  };
});
