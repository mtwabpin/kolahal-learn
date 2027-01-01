// A sealed jar with pond water: light comes in and heat goes out, and the 60 atoms of phosphorus stay. A finger pulls a blind over the light, and a
// switch takes the bacteria away. The numbers are a small model with chosen rates; the 60 dots are counted from it and are always 60.
visual('biology-ecosystem-jar', (stage) => {
  const ALL = 60, PLACES = ['W', 'A', 'Z', 'D'];
  const BEGIN = { W: 3, A: 22, Z: 16, D: 19 };
  let now, shade, bacteria, weeks, starved; // starved: the algae went, as nothing unlocked the dead
  function again() { now = { ...BEGIN }; shade = 0; bacteria = true; weeks = 0; starved = false; }
  again();
  /** One step of h weeks. A few resting algae are always left, so they can come back. */
  function step(h) {
    const { W, A, Z, D } = now, few = 0.02, grow = 0.9 * (1 - shade) * (A + few) * W / (W + 6), eat = 0.03 * A * Z / (1 + A / 12), dieA = 0.12 * A, dieZ = 0.14 * Z, rot = bacteria ? 0.25 * D : 0;
    now = { W: W + h * (rot + 0.4 * eat - grow), A: A + h * (grow - eat - dieA), Z: Z + h * (0.6 * eat - dieZ), D: D + h * (dieA + dieZ - rot) };
  }
  function pass(w) { for (let i = 0; i < w * 20; i++) step(0.05); weeks += w; if (!bacteria && now.A < 1.5) starved = true; }
  /** Whole dots for each place, 60 together: the largest remainders get what is left. */
  function dots() {
    const n = PLACES.map((p) => Math.floor(now[p])), rest = PLACES.map((p, i) => [now[p] - n[i], i]).sort((a, b) => b[0] - a[0]);
    for (let k = 0, left = ALL - n.reduce((a, b) => a + b, 0); k < left; k++) n[rest[k % 4][1]]++;
    return n;
  }

  const svg = stage.svg(360, 312, 'A closed jar with water, algae, snails and mud. Light comes in from the left, heat goes out on the right, and sixty dots stay inside');
  const mix = (part) => `fill:color-mix(in srgb, var(--c) ${part}%, var(--card))`;
  const X1 = 104, X2 = 282, LID = 30, FLOOR = 304;
  svg.add('path', { d: `M${X1} 62Q${X1} 44 ${X1 + 18} 40H${X2 - 18}Q${X2} 44 ${X2} 62V${FLOOR - 14}Q${X2} ${FLOOR} ${X2 - 14} ${FLOOR}H${X1 + 14}Q${X1} ${FLOOR} ${X1} ${FLOOR - 14}Z`, class: 'a', style: `${mix(9)};stroke-width:3;stroke:var(--muted)` });
  svg.add('rect', { x: X1 + 14, y: LID - 4, width: X2 - X1 - 28, height: 15, rx: 4, class: 'f solid' });
  // Four places with their dots.
  const AREA = [[58, 'free in the water', 'a'], [118, 'in algae', 'd'], [178, 'in snails', 'e'], [238, 'in what is dead', 'b']];
  const names = AREA.map(([y, name, c], i) => { svg.add('rect', { x: X1 + 9, y: y - 9, width: X2 - X1 - 18, height: 56, rx: 10, class: c, style: `${mix(i === 3 ? 20 : 12)};stroke:none` }); return svg.add('text', { x: X1 + 17, y: y + 7, class: c, style: 'font-weight:600' }, name); });
  const counts = AREA.map(([y, , c]) => svg.add('text', { x: X2 - 17, y: y + 7, class: `${c} end`, style: 'font-weight:600' }));
  const atoms = Array.from({ length: ALL }, () => svg.add('circle', { r: 3.4, class: 'c solid', style: 'stroke:none' }));
  // The lamp, the blind before it, and the heat.
  const rays = svg.group(), heat = svg.group();
  svg.add('circle', { cx: 24, cy: 122, r: 16, class: 'b solid' });
  for (let a = 0; a < 8; a++) svg.add('path', { d: `M${24 + 20 * Math.cos(a * TAU / 8)} ${122 + 20 * Math.sin(a * TAU / 8)}L${24 + 25 * Math.cos(a * TAU / 8)} ${122 + 25 * Math.sin(a * TAU / 8)}`, class: 'b bold' });
  const light = svg.add('text', { x: 4, y: 182, class: 'b', style: 'font-weight:600' }, 'light in');
  svg.add('text', { x: 356, y: 182, class: 'c end', style: 'font-weight:600' }, 'heat out');
  const BTOP = 44, LONG = 130, blind = svg.add('rect', { x: 58, y: BTOP - 8, width: 14, rx: 3, class: 'f', style: `${mix(70)};stroke:var(--muted)` });
  const grip = svg.group();
  grip.add('circle', { r: 14, class: 'f halo' });
  grip.add('circle', { r: 8, class: 'grip' });
  const at = () => [65, BTOP + 8 + shade * (LONG - 8)];
  function draw() {
    const n = dots();
    let k = 0;
    AREA.forEach(([y], i) => {
      svg.set(counts[i], {}, n[i]);
      for (let j = 0; j < n[i]; j++, k++) svg.set(atoms[k], { cx: X1 + 20 + (j % 20) * 7.3, cy: y + 18 + Math.floor(j / 20) * 9.5 });
    });
    rays.clear();
    heat.clear();
    for (let i = 0; i < 5; i++) if (i / 5 >= shade - 0.01) rays.add('path', { d: `M52 ${74 + i * 24}H${X1 - 6}`, class: 'b heavy', style: 'stroke-opacity:.75' });
    // As much heat goes out as food is used up by all that live in it.
    const warm = limit((0.12 * now.A + 0.14 * now.Z + (bacteria ? 0.25 * now.D : 0)) / 9.6, 0, 1);
    for (let i = 0; i < 4; i++) { const y = 88 + i * 24; heat.add('path', { d: `M${X2 + 8} ${y}q6 -8 12 0t12 0t12 0`, class: 'c', style: `stroke-width:${round(6 * warm, 1)};stroke-opacity:${warm < 0.03 ? 0 : 0.8}` }); }
    svg.set(light, {}, shade > 0.97 ? 'no light' : 'light in');
    svg.set(blind, { height: 8 + shade * LONG + 8 });
    svg.set(grip.root, { transform: `translate(${at().join(' ')})` });
  }
  stage.drawn(draw);
  stage.numbers(() => `Week **${Math.round(weeks)}** | [c:${ALL} atoms in the jar] | ${bacteria ? 'with bacteria' : 'without bacteria'}`);
  stage.handle({
    at, way: 'upright', to: (x, y) => { shade = limit((y - BTOP - 8) / (LONG - 8), 0, 1); if (shade > 0.94) shade = 1; if (shade < 0.06) shade = 0; },
    axes: [{ label: 'The blind before the light', min: 0, max: 100, step: 10, get: () => shade * 100, set: (v) => { shade = v / 100; }, say: (v) => `${Math.round(v)}% closed` }],
  });
  stage.buttons([['10 weeks pass', () => pass(10)], [() => (bacteria ? 'Without bacteria' : 'With bacteria'), () => { bacteria = !bacteria; }]]);
  stage.buttons([['A fresh jar', again]]);
  const films = { dark: async (f) => { await f.set(0, 100); for (let i = 0; i < 4; i++) await f.press('10 weeks pass', 0.3); },
    dead: async (f) => { await f.press('A fresh jar', 0.3); await f.press('Without bacteria', 0.4); for (let i = 0; i < 3; i++) await f.press('10 weeks pass', 0.3); },
// A film may leave out the task before: then the bacteria go first.
    back: async (f) => { if (!starved) { await f.press('A fresh jar', 0.2); await f.press('Without bacteria', 0.3); for (let i = 0; i < 3; i++) await f.press('10 weeks pass', 0.2); } await f.press('With bacteria', 0.5); for (let i = 0; i < 3; i++) await f.press('10 weeks pass', 0.4); } };
  const n = (i) => dots()[i];
  return {
    checks: { dark: () => !stage.held && shade === 1 && bacteria && n(1) === 0 && n(0) >= 55, dead: () => !bacteria && shade === 0 && n(1) <= 1 && n(3) >= 50, back: () => starved && bacteria && shade === 0 && n(1) >= 15 },
    solve: {
      dark: () => { again(); shade = 1; pass(40); stage.update(); },
      dead: () => { again(); bacteria = false; pass(30); stage.update(); },
      back: () => { again(); bacteria = false; pass(30); bacteria = true; pass(30); stage.update(); },
    },
    film: films,
  };
});
