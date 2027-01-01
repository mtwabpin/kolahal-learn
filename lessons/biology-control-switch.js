// The lac operon: a finger brings milk sugar and glucose into a bacterium or takes them out. Milk sugar pulls the repressor off the DNA,
// glucose keeps the activator away from it, and the two decide how often the genes are copied.
visual('biology-control-switch', (stage) => {
  const W = 360, H = 322, SKIN = 62, DNA = 190, OUT = 30, IN = 112, LX = 262, GX = 88;
  let milk = false, glucose = true, pulled = null, run = 0; // pulled: the sugar under a finger, { milk, x, y }

  // ---- The switch ----

  /** How often the genes are copied: 0 hardly ever, 1 now and then, 2 all the time. */
  const rate = () => (!milk ? 0 : glucose ? 1 : 2);

  // ---- The picture ----

  const svg = stage.svg(W, H, 'A piece of DNA in a bacterium with three genes, a repressor and an activator, and two sugars');
  const mix = (part) => `fill:color-mix(in srgb, var(--c) ${part}%, var(--card))`;
  svg.add('rect', { x: 2, y: SKIN, width: W - 4, height: H - SKIN - 2, rx: 26, class: 'f', style: `${mix(9)};stroke-width:4` });
  svg.add('text', { x: 168, y: 20, class: 'middle' }, 'outside');
  svg.add('text', { x: 168, y: SKIN + 24, class: 'middle' }, 'in the cell');
  // The DNA: a place for the activator, one for the enzyme that copies, one for the repressor, and the genes.
  svg.add('path', { d: `M10 ${DNA}H350`, style: 'stroke:var(--muted);stroke-width:5' });
  for (const [x, wide, c, name] of [[146, 34, 'c', ''], [188, 62, 'd', 'cuts'], [254, 54, 'd', 'door'], [312, 34, 'd', '']]) {
    svg.add('rect', { x, y: DNA - 11, width: wide, height: 22, rx: 4, class: c, style: mix(c === 'c' ? 20 : 30) });
    if (name) svg.add('text', { x: x + wide / 2, y: DNA + 5, class: 'middle', style: 'stroke:none;fill:var(--text)' }, name);
  }
  svg.add('text', { x: 346, y: DNA - 18, class: 'd end' }, 'genes for milk sugar');
  const made = svg.group(), copies = svg.group();
  const activator = svg.group(), starter = svg.group(), repressor = svg.group(), sugars = svg.group();
  activator.add('path', { d: 'M-17 -9Q0 -20 17 -9V7Q0 -2 -17 7Z', class: 'a', style: `${mix(50)};stroke-width:2` });
  const activatorName = svg.add('text', { class: 'a middle' }, 'activator');
  starter.add('ellipse', { rx: 29, ry: 17, class: 'e', style: `${mix(40)};stroke-width:2` });
  const copier = svg.add('text', { x: 106, y: DNA + 36, class: 'e middle' }, 'copier');
  repressor.add('path', { d: 'M-20 14V-6Q-20 -18 0 -18T20 -6V14H9V4H-9V14Z', class: 'c', style: `${mix(50)};stroke-width:2` });
  const repressorName = svg.add('text', { class: 'c middle' }, 'repressor');
  const runners = Array.from({ length: 4 }, () => { const g = svg.group(); g.add('ellipse', { rx: 15, ry: 10, class: 'e', style: `${mix(55)};stroke-width:2` }); return g; });
  const hexagon = (x, y, r) => `M${x + r} ${y}l${-r / 2} ${r * 0.87}h${-r}l${-r / 2} ${-r * 0.87}l${r / 2} ${-r * 0.87}h${r}Z`;
  const home = (isMilk) => (isMilk ? [LX, milk ? IN : OUT] : [GX, glucose ? IN : OUT]);

  function moving() {
    const n = [0, 1, 4][rate()];
    runners.forEach((g, k) => { svg.show(g, k < n); g.root.setAttribute('transform', `translate(${round(190 + ((run + k / 4) % 1) * 150, 1)} ${DNA - 1})`); });
  }
  stage.drawn(() => {
    // Let go below the skin of the cell it is inside, above it outside.
    if (pulled && !stage.held) { const inside = pulled.y > SKIN; if (pulled.milk) milk = inside; else glucose = inside; pulled = null; }
    sugars.clear();
    for (const isMilk of [false, true]) {
      const [x, y] = pulled?.milk === isMilk ? [pulled.x, pulled.y] : home(isMilk), c = 'b';
      sugars.add('circle', { cx: x, cy: y, r: 20, class: 'b halo', style: 'fill:var(--card);fill-opacity:.6' });
      if (isMilk) sugars.add('path', { d: `${hexagon(x - 8, y, 7.5)}${hexagon(x + 8, y, 7.5)}`, class: `${c} solid`, style: 'stroke:var(--card);stroke-width:1' });
      else sugars.add('path', { d: hexagon(x, y, 10), class: `${c} solid plain` });
      sugars.add('text', { x: isMilk ? x + 26 : x - 26, y: y + 5, class: isMilk ? 'b' : 'b end' }, isMilk ? 'milk sugar' : 'glucose');
    }
    // The repressor sits on its place, or hangs on the milk sugar.
    const [rx, ry] = milk ? [LX - 38, IN + 14] : [163, DNA - 12];
    repressor.root.setAttribute('transform', `translate(${rx} ${ry})${milk ? ' rotate(28)' : ''}`);
    svg.set(repressorName, milk ? { x: 176, y: IN + 6, class: 'c middle' } : { x: 163, y: DNA - 38, class: 'c middle' });
    const on = !glucose;
    activator.root.setAttribute('transform', on ? `translate(46 ${DNA - 10})` : `translate(34 ${IN + 38}) rotate(-20)`);
    svg.set(activatorName, on ? { x: 46, y: DNA - 34 } : { x: 84, y: IN + 45 });
    starter.root.setAttribute('transform', `translate(106 ${DNA - 3})`);
    moving();
    made.clear();
    copies.clear();
    const n = [0, 2, 14][rate()];
    for (let k = 0; k < [0, 1, 4][rate()]; k++) copies.add('path', { d: `M${196 + k * 9} ${DNA + 22 + k * 7}q9 -5 18 0t18 0t18 0t18 0t18 0t18 0`, class: 'd' });
    for (let k = 0; k < n; k++) made.add('path', { d: 'M4 0L12 -9A14 14 0 1 0 12 9Z', transform: `translate(${34 + (k % 7) * 46} ${262 + Math.floor(k / 7) * 34})`, class: 'd', style: mix(60) });
    if (!n) made.add('text', { x: 180, y: 276, class: 'middle' }, 'hardly any enzymes for milk sugar');
  });
  // The copiers run along the genes as long as these are copied.
  const motion = stage.motion((dt) => { if (!rate()) return motion.rest(); run = (run + dt * (rate() === 2 ? 0.45 : 0.25)) % 1; moving(); }, { go: false, held: false });
  const wake = () => { if (rate() && !stage.calm) motion.go(); };
  stage.again.push(wake);
  stage.numbers(() => `the genes are copied: **${['hardly ever', 'now and then', 'all the time'][rate()]}**`);
  for (const isMilk of [false, true]) stage.handle({
    at: () => (pulled?.milk === isMilk ? [pulled.x, pulled.y] : home(isMilk)),
    to: (x, y) => { pulled = { milk: isMilk, x: limit(x, home(isMilk)[0] - 20, home(isMilk)[0] + 20), y: limit(y, 22, 130) }; },
    axes: [{ label: `${isMilk ? 'Milk sugar' : 'Glucose'} in the cell: 1 is yes`, min: 0, max: 1, step: 1, get: () => Number(isMilk ? milk : glucose), set: (v) => { if (isMilk) milk = v > 0.5; else glucose = v > 0.5; } }],
  });
  const go = (m, g) => () => { [milk, glucose] = [m, g]; stage.update(); };
  return {
    checks: { both: () => milk && glucose, milk: () => milk && !glucose, none: () => !milk && !glucose },
    solve: { both: go(true, true), milk: go(true, false), none: go(false, false) },
    film: {
      both: async (film) => { await film.move([LX, OUT], [LX, IN], 0.9); await film.wait(0.5); },
      milk: async (film) => { await film.move([GX, IN], [GX, OUT], 0.9); await film.wait(0.8); },
      none: async (film) => { await film.move([LX, IN], [LX, OUT], 0.9); await film.wait(0.3); },
    },
  };
});
