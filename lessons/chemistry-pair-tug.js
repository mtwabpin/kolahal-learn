// Which bond comes out of two atoms: two points on the scale of electronegativity choose them, and the shared pair of
// electrons moves to the one that pulls harder, or goes over to it. Bars show what it takes to pull an electron off each.
visual('chemistry-pair-tug', (stage) => {
  // Electronegativity after Pauling, first ionization energy in kJ/mol, and whether it is a metal.
  const ELEMENTS = [
    ['Na', 'Sodium', 0.93, 496, true], ['Mg', 'Magnesium', 1.31, 738, true], ['Al', 'Aluminium', 1.61, 578, true], ['H', 'Hydrogen', 2.2, 1312], ['C', 'Carbon', 2.55, 1086],
    ['Cl', 'Chlorine', 3.16, 1251], ['O', 'Oxygen', 3.44, 1314], ['F', 'Fluorine', 3.98, 1681],
  ];
  const EVEN = 0.4, OVER = 1.8;
  const chosen = [3, 5], of = (k) => ELEMENTS[chosen[k]];
  const difference = () => Math.abs(of(1)[2] - of(0)[2]), metals = () => Boolean(of(0)[4] && of(1)[4]);
  const kind = () => (metals() ? 'two metals: the next lesson' : difference() > OVER ? 'ionic bond' : difference() < EVEN ? 'shared about evenly' : 'polar covalent bond');
  const X = (v) => 24 + (v - 0.8) * 94, LINE = 176, HAND = [148, 204], MID = 180, Y = 74;
  const nearest = (x) => ELEMENTS.reduce((best, e, k) => (Math.abs(X(e[2]) - x) < Math.abs(X(ELEMENTS[best][2]) - x) ? k : best), 0);

  const svg = stage.svg(360, 306, 'Two atoms with a pair of electrons between them, a scale to choose the atoms on, and bars of their ionization energy');
  const clouds = ['a', 'b'].map((c) => svg.add('circle', { cy: Y, class: `${c} area` }));
  const symbols = [0, 1].map(() => svg.add('text', { y: Y + 6, class: 'strong middle', style: 'stroke:none;font-size:18px' })), signs = ['a', 'b'].map((c) => svg.add('text', { y: 13, class: `${c} strong middle` }));
  const pair = [-9, 9].map((by) => svg.add('circle', { cy: Y + by, r: 6.5, class: 'e dot' }));
  svg.add('line', { x1: 12, x2: 348, y1: LINE, y2: LINE, class: 'axis' });
  for (const [symbol, , v] of ELEMENTS) svg.add('text', { x: X(v), y: LINE + 5, class: 'middle', style: 'fill:var(--text);stroke-width:8px' }, symbol);
  svg.add('text', { x: 180, y: 233, class: 'middle' }, 'electronegativity');
  const hands = ['a', 'b'].map((c, k) => ({
    stem: svg.add('line', { y1: HAND[k], y2: LINE + (k ? 10 : -10), class: `${c} bold` }), halo: svg.add('circle', { cy: HAND[k], r: 14, class: `${c} halo` }),
    grip: svg.add('circle', { cy: HAND[k], r: 8, class: `${c} grip` }), value: svg.add('text', { y: HAND[k] + 5, class: c }),
  }));
  const bars = ['a', 'b'].map((c, k) => ({
    name: svg.add('text', { x: 12, y: 257 + k * 20, class: c }), bar: svg.add('rect', { x: 38, y: 246 + k * 20, height: 13, rx: 4, class: `${c} area` }), value: svg.add('text', { y: 257 + k * 20, class: c }),
  }));
  svg.add('text', { x: 12, y: 300 }, 'kJ/mol to take one electron off');

  function draw() {
    // How far the pair is over to the right: from -1 to 1.
    const s = limit((of(1)[2] - of(0)[2]) / OVER, -1, 1), ionic = difference() > OVER && !metals(), radii = [43 - 11 * s, 43 + 11 * s];
    const apart = radii[0] + radii[1] + (ionic ? 8 : -30), at = [MID - apart / 2, MID + apart / 2];
    clouds.forEach((e, k) => svg.set(e, { cx: at[k], r: radii[k] }));
    symbols.forEach((e, k) => svg.set(e, { x: at[k] + (k ? 8 : -8) }, of(k)[0]));
    const strong = s > 0 ? 1 : 0, signed = !metals() && difference() >= EVEN;
    signs.forEach((e, k) => svg.set(e, { x: at[k] }, !signed ? '' : `${ionic ? '' : 'δ'}${k === strong ? '−' : '+'}`));
    const between = at[0] + radii[0] - 15 + s * 9, over = strong ? at[1] - radii[1] + 13 : at[0] + radii[0] - 13;
    for (const e of pair) svg.set(e, { cx: ionic ? over : between });
    hands.forEach(({ stem, halo, grip, value }, k) => {
      const x = X(of(k)[2]), left = x > 290;
      svg.set(stem, { x1: x, x2: x });
      svg.set(halo, { cx: x });
      svg.set(grip, { cx: x });
      svg.set(value, { x: x + (left ? -20 : 20), class: `${k ? 'b' : 'a'}${left ? ' end' : ''}` }, of(k)[2].toFixed(2));
    });
    bars.forEach(({ name, bar, value }, k) => {
      const long = of(k)[3] * 0.155;
      svg.set(name, {}, of(k)[0]);
      svg.set(bar, { width: long });
      svg.set(value, { x: 38 + long + 7 }, of(k)[3]);
    });
  }
  stage.drawn(draw);
  [0, 1].forEach((k) => stage.handle({
    at: () => [X(of(k)[2]), HAND[k]], way: 'sideways', to: (x) => { chosen[k] = nearest(x); },
    axes: [{ label: k ? 'The second atom' : 'The first atom', min: 0, max: ELEMENTS.length - 1, step: 1, get: () => chosen[k], set: (v) => { chosen[k] = v; }, say: (v) => ELEMENTS[v][1] }],
  }));
  stage.numbers(() => `difference ${is(difference())} | **${kind()}**`);
  const go = (a, b) => () => { [chosen[0], chosen[1]] = [a, b]; stage.update(); };
  return {
    checks: { even: () => chosen[0] === chosen[1] && !metals(), almost: () => chosen[0] !== chosen[1] && !metals() && difference() < EVEN, over: () => difference() > 3 },
    solve: { even: go(5, 5), almost: go(4, 3), over: go(0, 7) },
  };
});
