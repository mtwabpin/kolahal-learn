// Two gears with a mark on each. The marks meet again after a number of teeth that both can be divided by.
visual('math-gears-meet', (stage) => {
  const Y = 104, X = 30, L = 300, STRIP = 246, PAIRS = [[8, 12], [6, 10], [6, 7]];
  let pair = 0, teeth = 0; // teeth that have passed the place where the gears touch
  const divisor = (a, b) => (b ? divisor(b, a % b) : a), meets = ([a, b]) => a * b / divisor(a, b);
  const most = () => meets(PAIRS[pair]) * 1.08; // a little over the place where they meet
  // It catches at whole teeth.
  const setTeeth = (v) => { const w = Math.round(v); teeth = limit(Math.abs(v - w) < 0.22 ? w : v, 0, most()); };

  const svg = stage.svg(360, 300, 'Two gears that turn together, each with a mark, and a line that counts the teeth');
  const gears = ['a', 'b'].map((c) => {
    const g = svg.group(), body = g.add('path', { class: `${c} area` });
    g.add('circle', { r: 5, class: `${c} solid` });
    return { g, body, mark: g.add('path', { class: `${c} solid` }) };
  });
  const names = ['a', 'b'].map((c) => svg.add('text', { y: 12, class: `${c} strong ${c === 'a' ? '' : 'end'}`, x: c === 'a' ? 8 : 352 }));
  svg.add('text', { x: X, y: STRIP + 48 }, 'Teeth that have passed');
  const strip = svg.group(), grip = svg.group();
  grip.add('circle', { r: 14, class: 'a halo' });
  grip.add('circle', { r: 8, class: 'a grip' });
  const half = [0, 0], middle = [0, 0]; // radius and place of each gear
  /** A gear's outline around 0, with a tooth at the angle 0, or a gap across from there. */
  function outline(n, r, tooth) {
    const deep = Math.min(9, r * 0.13), part = TAU / n, p = (k, a) => `${round(k * Math.cos(a), 1)} ${round(k * Math.sin(a), 1)}`;
    let d = '';
    for (let i = 0; i < n; i++) {
      const a = (tooth ? 0 : Math.PI + part / 2) + i * part;
      d += [[r - deep, -0.29], [r + deep, -0.15], [r + deep, 0.15], [r - deep, 0.29]].map(([k, off]) => `${d || off > -0.29 ? 'L' : 'M'}${p(k, a + off * part)}`).join('');
    }
    return `${d.replace(/^L/, 'M')}Z`;
  }
  let made = -1;
  function draw() {
    const [a, b] = PAIRS[pair], size = 268 / (a + b) / 2;
    if (made !== pair) {
      made = pair;
      [half[0], half[1]] = [a * size, b * size];
      middle[0] = 180 - half[1];
      middle[1] = 180 + half[0];
      [a, b].forEach((n, i) => {
        const r = half[i], to = i ? -1 : 1; // the marks point at each other
        svg.set(gears[i].body, { d: outline(n, r, !i) });
        svg.set(gears[i].mark, { d: `M${to * (r - 11)} 0l${-to * 15} -8v16Z` });
        svg.set(names[i], {}, `${n} teeth`);
      });
    }
    const turn = [teeth / a * 360, -teeth / b * 360];
    gears.forEach(({ g }, i) => svg.set(g.root, { transform: `translate(${round(middle[i])} ${Y}) rotate(${round(turn[i], 2)})` }));
    svg.set(grip.root, { transform: `translate(${place().map((v) => round(v, 1)).join(' ')})` });
    // Below: a mark for each full turn of either gear.
    strip.clear();
    const at = (t) => X + t / most() * L;
    strip.add('line', { x1: X, x2: X + L, y1: STRIP, y2: STRIP, class: 'axis' });
    strip.add('line', { x1: X, x2: at(teeth), y1: STRIP, y2: STRIP, class: 'e heavy' });
    [a, b].forEach((n, i) => {
      for (let t = n; t <= Math.floor(teeth + 1e-6); t += n) {
        strip.add('line', { x1: at(t), x2: at(t), y1: STRIP, y2: STRIP + (i ? 14 : -14), class: `${i ? 'b' : 'a'} heavy` });
        strip.add('text', { x: at(t), y: STRIP + (i ? 31 : -20), class: `${i ? 'b' : 'a'} strong middle` }, t);
      }
    });
    strip.add('circle', { cx: at(teeth), cy: STRIP, r: 5, class: 'e dot' });
  }
  const angle = () => teeth / PAIRS[pair][0] * TAU + Math.PI;
  // The point is across from the mark, so that neither covers the other.
  const place = () => [middle[0] + half[0] * 0.62 * Math.cos(angle()), Y + half[0] * 0.62 * Math.sin(angle())];
  stage.drawn(draw);
  stage.numbers(() => {
    const [a, b] = PAIRS[pair], whole = is(teeth, 0);
    return `teeth ${whole} | [a:turns ${is(teeth / a, 1)}] | [b:turns ${is(teeth / b, 1)}]`;
  });
  stage.handle({
    at: place,
    to: (x, y) => {
      // The nearest way round, so that turns add up.
      let by = Math.atan2(y - Y, x - middle[0]) - angle();
      by -= Math.round(by / TAU) * TAU;
      setTeeth(teeth + by / TAU * PAIRS[pair][0]);
    },
    axes: [{ label: 'Teeth that have passed', min: 0, max: 45, step: 1, get: () => teeth, set: setTeeth, say: (v) => say(v, 0) }],
  });
  stage.choice({ label: 'The two gears', options: PAIRS.map(([a, b]) => `${a} and ${b}`), get: () => pair, set: (i) => { if (i !== pair) { pair = i; teeth = 0; } } });
  const done = (i) => () => pair === i && Math.abs(teeth - meets(PAIRS[i])) < 0.3;
  const set = (i) => () => { pair = i; teeth = meets(PAIRS[i]); stage.update(); };
  return { checks: { first: done(0), second: done(1), third: done(2) }, solve: { first: set(0), second: set(1), third: set(2) } };
});
