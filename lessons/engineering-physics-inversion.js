// 40 atoms on two levels, and a beam that goes through them. By hand any number can be lifted, and the beam grows once more are above. Lifted by light, never more than half are.
visual('engineering-physics-inversion', (stage) => {
  const N = 40, IN = 20, W = 360, H = 282, LEFT = 52, STEP = 14, TOP = 62, LOW = 132, MID = 220;
  // byHand: how many a finger has lifted. pump: how often a second the light lifts an atom, for each time it falls by itself.
  let way = 0, byHand = 8, pump = 1;

  /** The part that is above when light lifts and pushes down equally often, and atoms fall by themselves too. */
  const lifted = (w) => w / (1 + 2 * w);
  const part = () => (way ? lifted(pump) : byHand / N);
  /** How strong the beam is behind the atoms, for each 1 before: twice as strong with 30 above and 10 below. */
  const gain = (up) => Math.exp(2 * Math.LN2 * (2 * up - 1));

  const svg = stage.svg(W, H, 'Atoms on a lower and an upper level, and under them a beam of light that goes through the atoms');
  for (const [y, name, c] of [[TOP, 'above', 'c'], [LOW, 'below', 'a']]) {
    svg.add('line', { x1: LEFT - 8, x2: W - 22, y1: y, y2: y, class: `${c} bold` });
    svg.add('text', { x: 0, y: y - 8, class: `${c} strong` }, name);
  }
  const dots = Array.from({ length: N }, () => svg.add('circle', { r: 5.5 }));
  svg.add('rect', { x: 110, y: MID - 42, width: 140, height: 84, rx: 10, class: 'f area', style: 'fill-opacity:.12' });
  const beam = svg.add('path', { class: 'b solid plain', style: 'fill-opacity:.75' });
  svg.add('text', { x: 4, y: MID - 24, class: 'b strong' }, '100%');
  const after = svg.add('text', { x: W - 4, y: 0, class: 'b strong end' });
  const grip = svg.add('circle', { r: 9, class: 'c grip' }), halo = svg.add('circle', { r: 15, class: 'c halo' });
  const at = () => [LEFT + 12 + Math.ceil(byHand / 2) * STEP, TOP - 15];
  let handle;
  function draw() {
    const n = Math.floor(part() * N + 1e-6), g = gain(part()), a = IN / 2, b = a * g;
    dots.forEach((e, i) => {
      const above = i < n, k = above ? i : i - n;
      svg.set(e, { cx: LEFT + 6 + Math.floor(k / 2) * STEP, cy: (above ? TOP : LOW) - 9 - (k % 2) * 13, class: `${above ? 'c' : 'a'} dot` });
    });
    const way2 = Array.from({ length: 9 }, (_, i) => [110 + 140 * i / 8, a * Math.exp(Math.log(g) * i / 8)]);
    svg.set(beam, { d: `M0 ${MID - a}${way2.map(([x, h]) => `L${x} ${round(MID - h, 1)}`).join('')}H${W - 14}L${W} ${MID}L${W - 14} ${round(MID + b, 1)}${way2.reverse().map(([x, h]) => `L${x} ${round(MID + h, 1)}`).join('')}H0Z` });
    svg.set(after, { y: MID - b - 12 }, `${Math.abs(g * 100 - Math.round(g * 100)) < 1e-6 ? '' : '≈ '}${Math.round(g * 100)}%`);
    const [x, y] = at();
    for (const e of [grip, halo]) { svg.set(e, { cx: x, cy: y }); svg.show(e, !way); }
    handle?.show(!way);
    slider?.show(!!way);
  }
  let slider;
  stage.numbers(() => `[c:above] ${say(part() * 100, 1)}% | [a:below] ${say(100 - part() * 100, 1)}% | the beam ${Math.abs(part() - 0.5) < 1e-6 ? '**stays as it is**' : part() > 0.5 ? '**gets stronger**' : '**gets weaker**'}`);
  handle = stage.handle({
    at, to: (x) => { byHand = limit(Math.round((x - LEFT - 12) / STEP) * 2, 0, N); }, way: 'sideways',
    axes: [{ label: 'Atoms above', min: 0, max: N, step: 2, get: () => byHand, set: (v) => { byHand = v; }, say: (v) => `${v} of ${N}` }],
  });
  stage.choice({ label: 'What lifts the atoms', options: ['Lift by hand', 'Lift with light'], get: () => way, set: (i) => { way = i; } });
  slider = stage.slider({ label: 'Strength of the light that lifts', color: 'b', min: 0, max: 50, step: 1, get: () => pump, set: (v) => { pump = v; } });
  stage.drawn(draw);
  const solve = (w, h, s) => () => { [way, byHand, pump] = [w, h, s]; stage.update(); };
  return {
    checks: { clear: () => !way && byHand === N / 2, double: () => !way && byHand === 30, light: () => way === 1 && pump >= 50 },
    solve: { clear: solve(0, 20, 1), double: solve(0, 30, 1), light: solve(1, 30, 50) },
  };
});
