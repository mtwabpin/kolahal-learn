// A meadow with three poppies and three cornflowers. A finger flies the bee. Pollen sticks to it in each flower, and rubs off in the next:
// a flower makes seeds only from the pollen of another flower of its own kind.
visual('primary-plant-pollen', (stage) => {
  const fill = (color, part) => `fill:color-mix(in srgb, var(--${color}) ${part}%, var(--card))`;
  const NAMES = ['poppy', 'cornflower'], HOME = [180, 272], REACH = 30;
  const FLOWERS = [[46, 92, 0], [128, 54, 1], [214, 96, 0], [310, 60, 1], [92, 186, 1], [282, 182, 0]].map(([x, y, kind]) => ({ x, y, kind }));
  let bee, carries, seeds, been, last, face, flap = 0;
  const reset = () => { bee = [...HOME]; carries = [new Set(), new Set()]; seeds = FLOWERS.map(() => false); been = FLOWERS.map(() => false); last = ''; face = 1; };
  reset();

  function visit(i) {
    const { kind } = FLOWERS[i], own = carries[kind], fits = [...own].some((n) => n !== i), other = carries[1 - kind].size > 0;
    if (fits && !seeds[i]) { seeds[i] = true; last = `From another ${NAMES[kind]}: **seeds can grow**`; }
    else if (!fits && other && !been[i]) last = `From a ${NAMES[1 - kind]}: **no seeds yet**`;
    else if (!been[i]) last = `**${kind ? 'Cornflower' : 'Poppy'} pollen** sticks to the bee`;
    own.add(i);
    been[i] = true;
  }

  // ---- The picture ----

  const svg = stage.svg(360, 312, 'Three red poppies and three blue cornflowers, and a bee');
  svg.add('path', { d: 'M0 288Q90 276 180 286T360 284V312H0Z', class: 'd plain', style: fill('good', 40) });
  for (const f of FLOWERS) {
    f.stem = svg.add('path', { d: `M${f.x} ${f.y}C${f.x + 6} ${f.y + 60} ${f.x - 6} ${f.y + 120} ${f.x} 290`, class: 'd', style: 'stroke-width:4' });
    svg.root.prepend(f.stem);
  }
  for (const f of FLOWERS) {
    const g = svg.group({ transform: `translate(${f.x} ${f.y})` });
    f.pod = g.group();
    f.pod.add('path', { d: 'M-12 24Q-15 50 0 54Q15 50 12 24Z', class: 'd', style: fill('good', 55) });
    for (const [x, y] of [[-5, 34], [5, 34], [0, 43]]) f.pod.add('circle', { cx: x, cy: y, r: 3, style: 'fill:var(--text);stroke:none' });
    if (f.kind === 0) {
      for (const [a, b] of [[0, 46], [90, 46], [180, 46], [270, 46]]) g.add('path', { d: 'M0 0C-26 -6 -26 -32 0 -31C26 -32 26 -6 0 0Z', class: 'c', style: fill('bad', b), transform: `rotate(${a})` });
      g.add('circle', { r: 8, style: 'fill:var(--text);stroke:none' });
    } else {
      for (let k = 0; k < 9; k++) g.add('path', { d: 'M0 -4L-9 -30L-3 -26L0 -33L3 -26L9 -30Z', class: 'a', style: fill('info', 50), transform: `rotate(${k * 40})` });
      g.add('circle', { r: 8, class: 'a solid plain' });
    }
  }
  const insect = svg.group();
  const wings = [[-4, -24], [9, 18]].map(([x, r]) => insect.add('ellipse', { cx: x, cy: -16, rx: 9, ry: 15, class: 'f', style: fill('muted', 16), transform: `rotate(${r})` }));
  insect.add('ellipse', { cx: 0, cy: 0, rx: 22, ry: 13, class: 'b', style: fill('warn', 65) });
  for (const x of [-7, 3, 13]) insect.add('path', { d: `M${x} ${-11 + Math.abs(x) * 0.2}V${11 - Math.abs(x) * 0.2}`, style: 'stroke:var(--text);stroke-width:4.5;stroke-linecap:butt' });
  insect.add('circle', { cx: -21, cy: -2, r: 8, style: 'fill:var(--text);stroke:none' });
  const dust = [0, 1].map((k) => [0, 1, 2].map((n) => insect.add('circle', { cx: (k ? 5 : -13) + n * 6, cy: 14 + (n % 2) * 3, r: 4.4, class: `${k ? 'a' : 'c'} dot`, style: 'stroke-width:1' })));
  const halo = svg.add('circle', { r: 30, class: 'e halo' });

  function draw() {
    FLOWERS.forEach((f, i) => svg.show(f.pod, seeds[i]));
    svg.set(insect.root, { transform: `translate(${bee[0]} ${bee[1]}) scale(${face} 1)` });
    wings.forEach((w, i) => svg.set(w, { ry: 15 - 4 * Math.abs(Math.sin(flap + i)) }));
    dust.forEach((row, k) => row.forEach((d) => svg.show(d, carries[k].size > 0)));
    svg.set(halo, { cx: bee[0], cy: bee[1] });
  }
  function fly(x, y) {
    const next = [limit(x, 28, 332), limit(y, 28, 284)];
    if (Math.abs(next[0] - bee[0]) > 1) face = next[0] < bee[0] ? 1 : -1;
    // What lies on the way counts too, however quick the finger is.
    const way = Math.hypot(next[0] - bee[0], next[1] - bee[1]), steps = Math.max(1, Math.ceil(way / 8)), from = bee;
    for (let s = 1; s <= steps; s++) {
      const p = [0, 1].map((k) => from[k] + (next[k] - from[k]) * s / steps), i = FLOWERS.findIndex((f) => Math.hypot(f.x - p[0], f.y - p[1]) < REACH);
      if (i >= 0) { if (at !== i) visit(i); at = i; } else at = -1;
    }
    bee = next;
  }
  let at = -1;
  stage.drawn(draw);
  stage.numbers(() => `${last || 'The bee has no pollen yet'} | Flowers with seeds: **${seeds.filter(Boolean).length}** of 6`);
  stage.handle({
    at: () => bee, to: fly,
    axes: [
      { label: 'The bee, across', min: 28, max: 332, step: 8, get: () => bee[0], set: (v) => fly(v, bee[1]), say: (v) => say(v, 0) },
      { label: 'The bee, down', min: 28, max: 284, step: 8, get: () => bee[1], set: (v) => fly(bee[0], v), say: (v) => say(v, 0) },
    ],
  });
  stage.buttons([['Start again', () => { reset(); at = -1; }]]);
  stage.motion((s) => { flap += s * 30; draw(); });
  const tour = (list) => () => { for (const i of list) { fly(FLOWERS[i].x, FLOWERS[i].y); fly(180, 250); } stage.update(); };
  const trip = (list) => async (film) => { for (const i of list) await film.set(0, FLOWERS[i].x, FLOWERS[i].y); };
  return {
    checks: { first: () => carries[0].size > 0, second: () => [0, 2, 5].some((i) => seeds[i]), all: () => seeds.every(Boolean) },
    solve: { first: tour([5]), second: tour([5, 2]), all: tour([5, 2, 0, 5, 3, 1, 4, 3]) },
    film: { first: trip([5]), second: trip([2]), all: trip([0, 1, 4, 5, 3, 1]) },
  };
});
