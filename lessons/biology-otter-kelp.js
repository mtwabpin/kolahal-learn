// A kind that holds the others up: five sea otters that a finger takes out of a bay and puts back. Without them the
// sea urchins eat the kelp, and the fish have no place to hide.
visual('biology-otter-kelp', (stage) => {
  // For 0 to 5 otters: urchins on each square meter, and how much of the ground has kelp, in percent. A model.
  const URCHINS = [40, 30, 18, 8, 4, 2], KELP = [0, 0, 10, 60, 90, 100];
  const AWAY = 30, SURFACE = 100, FLOOR = 292, X = (i) => 40 + 70 * i;
  const y = [0, 1, 2, 3, 4].map(() => SURFACE);
  let held = -1;
  const inBay = (i) => y[i] > (AWAY + SURFACE) / 2, count = () => y.filter((_, i) => inBay(i)).length;
  const shown = { urchins: URCHINS[5], kelp: KELP[5] };

  const svg = stage.svg(360, 318, 'A bay with sea otters, sea urchins, kelp and fish');
  svg.add('rect', { x: 2, y: 2, width: 356, height: 56, rx: 18, class: 'f dashed' });
  const note = svg.add('text', { x: 180, y: 34, class: 'middle' }, 'Out of the bay');
  svg.add('path', { d: `M0 ${SURFACE + 6}${Array.from({ length: 9 }, (_, i) => `q10 ${i % 2 ? 5 : -5} 20 0t20 0`).join('')}V${FLOOR}H0Z`, class: 'a area plain', style: 'fill-opacity:.14' });
  svg.add('path', { d: `M0 ${FLOOR}C60 ${FLOOR - 5} 120 ${FLOOR + 4} 180 ${FLOOR}S300 ${FLOOR - 4} 360 ${FLOOR}V318H0Z`, class: 'b area plain' });
  // Kelp: stalks of up to 170, and what isn't grown yet is cut off.
  const clip = svg.add('clipPath', { id: 'kelp-height' }), cut = svg.add('rect', { x: 0, width: 360 });
  clip.append(cut);
  const kelp = Array.from({ length: 10 }, (_, k) => {
    const x = 18 + 36 * k, g = svg.group();
    let d = `M${x} ${FLOOR}`, leaves = '';
    for (let i = 0; i < 9; i++) {
      const s = i % 2 ? 1 : -1, py = FLOOR - 19 * i;
      d += `q${s * 5} -9.5 0 -19`;
      if (i) leaves += `M${x} ${py}q${s * 9} -3 ${s * 13} -13q${-s * 10} 0 ${-s * 13} 13Z`;
    }
    g.add('path', { d, class: 'd bold' });
    g.add('path', { d: leaves, class: 'd area' });
    return { g, x };
  });
  const fish = [[62, 190], [132, 232], [176, 158], [236, 214], [292, 176], [320, 246], [88, 252], [206, 258]].map(([x, fy], i) => {
    const s = i % 2 ? 1 : -1;
    return svg.add('path', { d: `M${x + s * 11} ${fy}C${x + s * 4} ${fy - 8} ${x - s * 4} ${fy - 6} ${x - s * 8} ${fy}L${x - s * 15} ${fy - 6}V${fy + 6}L${x - s * 8} ${fy}C${x - s * 4} ${fy + 6} ${x + s * 4} ${fy + 8} ${x + s * 11} ${fy}Z`, class: 'b', style: 'fill:color-mix(in srgb, var(--c) 60%, var(--card))' });
  });
  // Urchins: one for each two on a square meter, in an order that spreads them.
  const urchins = Array.from({ length: 20 }, (_, i) => {
    const place = i * 7 % 20, x = 12 + 17.7 * place, cy = FLOOR + 2 + 6 * (place * 2 % 3);
    let d = '';
    for (let a = 0; a < 12; a++) d += `M${round(x + 4 * Math.cos(a * TAU / 12), 1)} ${round(cy + 4 * Math.sin(a * TAU / 12), 1)}L${round(x + 9.5 * Math.cos(a * TAU / 12), 1)} ${round(cy + 9.5 * Math.sin(a * TAU / 12), 1)}`;
    const g = svg.group();
    g.add('path', { d, class: 'c' });
    g.add('circle', { cx: x, cy, r: 5, class: 'c solid' });
    return g;
  });
  const otters = y.map(() => { // on its back, as otters rest
    const g = svg.group(), fur = 'fill:color-mix(in srgb, var(--muted) 45%, var(--card));stroke:var(--text)';
    const pale = 'fill:color-mix(in srgb, var(--muted) 20%, var(--card));stroke:var(--text)';
    g.add('path', { d: 'M-16 6C-24 9 -30 6 -33 3C-28 1 -24 0 -18 0Z', style: fur }); // the tail
    g.add('path', { d: 'M-16 -3C-20 -10 -23 -13 -19 -14C-15 -14 -12 -9 -11 -5M-9 -4C-12 -11 -14 -15 -10 -15C-6 -14 -5 -9 -4 -5', style: fur }); // the hind feet
    g.add('path', { d: 'M-22 2C-18 -8 4 -8 14 -6V7C2 12 -18 11 -22 2Z', style: fur });
    g.add('path', { d: 'M12 -12a3 3 0 1 1 5 -3M23 -15a3 3 0 1 1 5 3', style: fur });
    g.add('ellipse', { cx: 20, cy: -5, rx: 10, ry: 9, style: pale });
    g.add('path', { d: 'M16 -8v.1M24 -8v.1', style: 'stroke:var(--text);stroke-width:3' });
    g.add('path', { d: 'M18 -4h4l-2 2.5ZM14 -2l-5 1M14 0l-4 3M26 -2l5 1M26 0l4 3', style: 'stroke:var(--text);stroke-width:1;fill:var(--text)' });
    g.add('path', { d: 'M1 -6C1 -11 7 -11 7 -6', style: fur }); // the paws
    return g;
  });

  function scene() {
    const high = 30 + 1.42 * shown.kelp;
    svg.set(cut, { y: FLOOR - high, height: high + 4 });
    kelp.forEach(({ g }, k) => { g.root.setAttribute('clip-path', 'url(#kelp-height)'); svg.show(g, shown.kelp > (k * 3 % 10) * 10 + 4); });
    fish.forEach((f, i) => svg.show(f, shown.kelp > 20 + 9 * i));
    urchins.forEach((u, i) => svg.show(u, shown.urchins / 2 > i + 0.4));
  }
  // The urchins change first, and the kelp follows.
  const time = stage.motion((s) => {
    const n = count(), near = (v, to, by) => (Math.abs(to - v) <= by ? to : v + Math.sign(to - v) * by);
    shown.urchins = near(shown.urchins, URCHINS[n], 26 * s);
    if (Math.abs(shown.urchins - URCHINS[n]) < 6) shown.kelp = near(shown.kelp, KELP[n], 60 * s);
    scene();
    if (shown.urchins === URCHINS[n] && shown.kelp === KELP[n]) time.rest();
  }, { go: false, held: false });
  function draw() {
    if (!stage.held && held >= 0) { y[held] = inBay(held) ? SURFACE : AWAY; held = -1; }
    otters.forEach((g, i) => svg.set(g.root, { transform: `translate(${X(i)} ${y[i]})` }));
    svg.show(note, count() === 5);
    if (stage.calm) { shown.urchins = URCHINS[count()]; shown.kelp = KELP[count()]; } else time.go();
    scene();
  }
  stage.drawn(draw);
  stage.numbers(() => { const n = count(); return `**${n}** ${n === 1 ? 'otter' : 'otters'} | [c:${URCHINS[n]} urchins] per m² | [d:kelp] on ${KELP[n]}%`; });
  y.forEach((_, i) => stage.handle({
    way: 'upright', at: () => [X(i), y[i]], to: (x, to) => { y[i] = limit(to, AWAY, SURFACE); held = i; },
    axes: [{ label: `Otter ${i + 1}`, min: 0, max: 1, step: 1, get: () => Number(inBay(i)), set: (v) => { y[i] = v >= 0.5 ? SURFACE : AWAY; }, say: (v) => (v ? 'in the bay' : 'out of the bay') }],
  }));
  const keep = (n) => () => { y.forEach((_, i) => { y[i] = i < n ? SURFACE : AWAY; }); stage.update(); };
  const settled = () => held < 0;
  return {
    checks: { bare: () => settled() && count() === 0, half: () => settled() && count() === 3, full: () => settled() && count() === 5 },
    solve: { bare: keep(0), half: keep(3), full: keep(5) },
  };
});
