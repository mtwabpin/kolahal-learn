// Two rows of numbers that look alike. In one each number comes from the one before by a rule, in the other by chance. Drawn as pairs, now and next, the rule shows its curve.
visual('math-chaos-chance-or-rule', (stage) => {
  const W = 360, H = 326, L = 30, R = 350, LAST = 40, LEFT = 108, SIDE = 156, FOOT = 300, TRACK = 112;
  // Row A: next = 4 · x · (1 − x), 41 numbers and the one after them. Row B: chance. Both have the same share of small, middle and large numbers in the long run: sin² of an evenly random angle.
  const rule = (x) => 4 * x * (1 - x), rows = [[0.12], []];
  for (let k = 0; k <= LAST; k++) rows[0].push(rule(rows[0][k]));
  let seed = 7;
  for (let k = 0; k <= LAST + 1; k++) { seed = (seed * 1664525 + 1013904223) >>> 0; rows[1].push(Math.sin(seed / 2 ** 32 * Math.PI / 2) ** 2); }
  let kind = 0, step = 3, far = [3, 3], guess = 0.3, guessed = false; // step: the number that is reached. far: how far each row was gone through

  const svg = stage.svg(W, H, 'A jagged row of numbers, and below a square with a dot for each pair of neighbors');
  const X = (k) => L + k / LAST * (R - L), Y = (v) => 92 - v * 78, U = (v) => LEFT + v * SIDE, V = (v) => FOOT - v * SIDE;
  svg.add('path', { d: `M${L} 14V92H${R}`, class: 'axis' });
  const line = svg.add('path', { class: 'f', style: 'stroke-width:1.5;stroke-linejoin:round' }), pair = svg.add('path', { class: 'e heavy' }), ends = ['a', 'b'].map((c) => svg.add('circle', { r: 6, class: `${c} dot` }));
  svg.add('path', { d: `M${L} ${TRACK}H${R}`, class: 'grid', style: 'stroke-width:4;stroke-linecap:round' });
  const halo = svg.add('circle', { cy: TRACK, r: 14, class: 'e halo' }), grip = svg.add('circle', { cy: TRACK, r: 8, class: 'e grip' });
  svg.add('rect', { x: LEFT, y: FOOT - SIDE, width: SIDE, height: SIDE, class: 'f area plain', style: 'fill-opacity:.1' });
  svg.add('path', { d: `M${LEFT} ${FOOT - SIDE}V${FOOT}H${LEFT + SIDE}`, class: 'axis' });
  svg.add('text', { x: LEFT + SIDE / 2, y: FOOT + 20, class: 'a strong middle' }, 'number now');
  svg.add('text', { x: LEFT - 10, y: FOOT - SIDE / 2 - 4, class: 'b strong end' }, 'number');
  svg.add('text', { x: LEFT - 10, y: FOOT - SIDE / 2 + 14, class: 'b strong end' }, 'after it');
  const dots = svg.add('path', { class: 'e', style: 'stroke-width:6.5;stroke-linecap:round' }), leads = [svg.add('path', { class: 'a dashed bold' }), svg.add('path', { class: 'b dashed bold' })], hot = svg.add('circle', { r: 6, class: 'e dot' });
  const last = () => kind === 0 && step === LAST;
  stage.drawn(() => {
    const row = rows[kind];
    svg.set(line, { d: row.slice(0, far[kind] + 1).map((v, k) => `${k ? 'L' : 'M'}${X(k).toFixed(1)} ${Y(v).toFixed(1)}`).join('') });
    // At the end of row A the pair isn't known yet: the last number is the one now, and the guess the one after it.
    const now = last() ? row[step] : row[step - 1], next = last() ? guess : row[step], k = last() ? step : step - 1;
    svg.set(pair, { d: last() ? '' : `M${X(k)} ${Y(now)}L${X(step)} ${Y(next)}` });
    svg.set(ends[0], { cx: X(k), cy: Y(now) });
    svg.show(ends[1], !last());
    svg.set(ends[1], { cx: X(step), cy: Y(next) });
    for (const e of [halo, grip]) svg.set(e, { cx: X(step) });
    svg.set(dots, { d: Array.from({ length: far[kind] }, (_, i) => `M${U(row[i]).toFixed(1)} ${V(row[i + 1]).toFixed(1)}h.01`).join('') });
    svg.set(leads[0], { d: `M${U(now)} ${FOOT}V${last() ? FOOT - SIDE : V(next)}` });
    svg.set(leads[1], { d: `M${LEFT} ${V(next)}H${last() ? LEFT + SIDE : U(now)}` });
    svg.set(hot, { cx: U(now), cy: V(next) });
  });
  stage.numbers(() => (last() ? `[a:now ≈ ${rows[0][LAST].toFixed(2)}] | [b:my guess: ${guess.toFixed(2)}]` : `pair ${step} of ${LAST} | [a:now ≈ ${rows[kind][step - 1].toFixed(2)}] | [b:after it ≈ ${rows[kind][step].toFixed(2)}]`));
  const set = (v) => { step = limit(Math.round(v), 1, LAST); far[kind] = Math.max(far[kind], step); };
  stage.handle({ at: () => [X(step), TRACK], to: (x) => set((x - L) / (R - L) * LAST), way: 'sideways', axes: [{ label: 'Place in the row', min: 1, max: LAST, step: 1, get: () => step, set }] });
  stage.choice({ label: 'The row', options: ['Row A', 'Row B'], get: () => kind, set: (v) => { if (v !== kind) { kind = v; step = far[kind]; } } });
  const own = stage.slider({ label: 'My guess for the number after it', color: 'b', min: 0, max: 1, step: 0.01, get: () => guess, set: (v) => { guess = v; guessed = true; }, say: (v) => v.toFixed(2) });
  stage.again.push(() => own.show(last()));
  own.show(false);
  const go = (k) => () => { kind = k; set(LAST); stage.update(); };
  return {
    checks: { arch: () => kind === 0 && far[0] >= LAST && !stage.held, cloud: () => kind === 1 && far[1] >= LAST && !stage.held, guess: () => last() && guessed && Math.abs(guess - rows[0][LAST + 1]) <= 0.06 && !stage.held },
    solve: { arch: go(0), cloud: go(1), guess: () => { kind = 0; set(LAST); guess = 0.74; guessed = true; stage.update(); } },
  };
});
