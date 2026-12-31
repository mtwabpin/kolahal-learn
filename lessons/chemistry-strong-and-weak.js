// Strong and weak acids: 100 molecules of each in a glass. A finger fills the glass up with water, and more or fewer
// molecules come apart. A second view adds strong acid to water and to a buffer.
visual('chemistry-strong-and-weak', (stage) => {
  // Acetic acid at 25 °C, in mol/L. The volumes are drawn by their number of zeros.
  const KA = 1.75e-5, PKA = -Math.log10(KA), WEAKEST = -4, W = 360, H = 300, BOTTOM = 270, LEFTS = [14, 194], WIDTH = 152;
  let view = 0, drops = 0;
  const power = [-1, -1]; // the concentrations, as powers of ten
  /** How many of 100 molecules are apart at a concentration c. */
  const apart = (i, c) => (i ? (-KA + Math.sqrt(KA * KA + 4 * KA * c)) / 2 / c * 100 : 100);
  const ph = (i) => {
    // The buffer: 50 whole and 50 apart. Each drop turns one of these into a whole one. In water each stays, 0.001 mol/L.
    if (view) return i ? PKA + Math.log10((50 - drops) / (50 + drops)) : drops ? 3 - Math.log10(drops) : 7;
    const c = 10 ** power[i];
    return -Math.log10(c * apart(i, c) / 100);
  };
  const high = (i) => (view ? 160 : 90 + 30 * -power[i]);
  const amount = (i) => { const c = 10 ** power[i]; return Number(c.toPrecision(power[i] % 1 ? 2 : 1)); };

  const svg = stage.svg(W, H, 'Two glasses with the molecules of two acids, some whole and some apart');
  const picture = svg.group();
  function molecule(x, y, state, fresh) {
    if (state !== 'lone') picture.add('circle', { cx: x, cy: y, r: 3.4, class: `${state === 'whole' ? 'd solid' : 'd'}${state === 'whole' ? ' plain' : ''}` });
    if (state !== 'rest') picture.add('circle', { cx: x + (state === 'whole' ? 4 : state === 'lone' ? 0 : 7.2), cy: y - (state === 'whole' ? 2 : 0), r: state === 'whole' ? 2 : 3, class: 'c solid plain' });
    if (fresh) picture.add('circle', { cx: x + 1, cy: y - 1, r: 6.5, class: 'e' });
  }
  function draw() {
    picture.clear();
    const names = view ? ['pure water', 'buffer'] : ['hydrochloric acid', 'acetic acid'];
    LEFTS.forEach((left, i) => {
      const h = high(i), middle = left + WIDTH / 2;
      picture.add('text', { x: middle, y: 13, class: 'middle' }, names[i]);
      picture.add('text', { x: middle, y: 33, class: 'e strong middle' }, `pH ${say(ph(i), 1)}`);
      picture.add('rect', { x: left, y: BOTTOM - h, width: WIDTH, height: h, class: 'a area plain', style: 'fill-opacity:.13' });
      picture.add('path', { d: `M${left} ${BOTTOM - 216}V${BOTTOM - 6}Q${left} ${BOTTOM} ${left + 6} ${BOTTOM}H${left + WIDTH - 6}Q${left + WIDTH} ${BOTTOM} ${left + WIDTH} ${BOTTOM - 6}V${BOTTOM - 216}`, class: 'f bold' });
      const split = view ? (i ? 50 - drops : 0) : Math.round(apart(i, 10 ** power[i]));
      for (let k = 0; k < 100; k++) {
        // Which ones are apart: mixed up, the same way each time.
        const n = (k * 37 + 18) % 100, x = left + 9 + (k % 10) * 14.4, y = BOTTOM - 9 - Math.floor(k / 10) * (h - 22) / 9;
        if (view && !i) { if (n < drops) molecule(x, y, 'lone'); } else if (view) molecule(x, y, n < split ? 'rest' : 'whole', n >= split && n < 50); else molecule(x, y, n < split ? 'apart' : 'whole');
      }
      if (view) return;
      picture.add('text', { x: middle, y: H - 9, class: 'middle' }, `${amount(i)} mol/L`);
      picture.add('circle', { cx: middle, cy: BOTTOM - h, r: 14, class: 'e halo' });
      picture.add('circle', { cx: middle, cy: BOTTOM - h, r: 8, class: 'e grip' });
    });
  }
  stage.drawn(draw);
  stage.numbers(() => {
    if (view) return `H₃O⁺ left in the water: **${drops}** | in the buffer: **almost none**`;
    const n = apart(1, 10 ** power[1]);
    return `Apart, of 100: hydrochloric acid **100** | acetic acid **${is(n, 1).replace('= ', '')}**`;
  });
  const handles = [0, 1].map((i) => stage.handle({
    at: () => [LEFTS[i] + WIDTH / 2, BOTTOM - high(i)], way: 'upright', to: (x, y) => { power[i] = limit(snap((90 - BOTTOM + y) / 30, 0.1), WEAKEST, 0); },
    axes: [{ label: `Concentration of the ${i ? 'acetic' : 'hydrochloric'} acid, as a power of ten`, min: WEAKEST, max: 0, step: 0.1, get: () => power[i], set: (v) => { power[i] = snap(v, 0.1); }, say: () => `${amount(i)} mol/L` }],
  }));
  stage.choice({ label: 'What is in the glasses', options: ['Two acids', 'Water and a buffer'], get: () => view, set: (v) => { view = v; drops = 0; } });
  const more = stage.stepper({ label: 'Drops of strong acid', color: 'c', min: 0, max: 20, get: () => drops, set: (v) => { drops = v; } });
  const shown = () => { handles.forEach((h) => h.show(!view)); more.show(view === 1); };
  stage.again.push(shown);
  shown();
  const put = (v, a, b, n = 0) => () => { [view, power[0], power[1], drops] = [v, a ?? power[0], b ?? power[1], n]; stage.update(); };
  return {
    checks: {
      thin: () => !view && apart(1, 10 ** power[1]) >= 10,
      same: () => !view && round(ph(0), 1) === round(ph(1), 1),
      buffer: () => view === 1 && drops >= 10,
    },
    solve: { thin: put(0, null, -3), same: put(0, -2.9, -1), buffer: put(1, null, null, 10) },
  };
});
