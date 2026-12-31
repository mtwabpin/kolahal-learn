// Resonance: pushes on a swing. First by hand, each at a moment you choose, with a bar for how far it got each time it turned. Then by a machine with a
// steady beat, with a bar for each beat that was tried: at one of them the swing gets far higher than at all others.
visual('physics-swing-push', (stage) => {
  const W = 360, H = 302, PX = 180, PY = 12, LONG = 142, SWING = 3, BEST = 60 / SWING, KEPT = 0.88, MOST = 60, FAST = 1.4;
  const w = TAU / SWING, fade = -Math.log(KEPT) / SWING, HAND = 8, MACHINE = 5, SLOWEST = 8, FASTEST = 32, BASE = 280, UNIT = 1.4;
  let machine = 0, rate = 17, wait = 0, flash = 0, pushed = 0;
  // at is the angle in degrees. go is the speed, counted as the angle it would get to from the lowest place.
  let at = -18, go = 0, past = [[21.8, 0], [20.5, 0], [19.2, 0], [18, 0]], tried = new Set([17]);
  /** What becomes of an angle and a speed in s seconds without a push. */
  const free = (x, v, s) => { const k = Math.exp(-fade * s), c = Math.cos(w * s), n = Math.sin(w * s); return [k * (x * c + v * n), k * (v * c - x * n)]; };
  /** Angle and speed after a push of the machine, once every push finds the swing as the one before did. */
  function steady(beat) {
    const s = 60 / beat, k = Math.exp(-fade * s), c = k * Math.cos(w * s), n = k * Math.sin(w * s), all = (1 - c) ** 2 + n ** 2;
    // Solves (x, v) = free(x, v, s) + (0, push).
    return [MACHINE * n / all, MACHINE * (1 - c) / all];
  }
  /** How far the swing gets in the end with a beat, in degrees. */
  function reach(beat) {
    const [x, v] = steady(beat), s = 60 / beat;
    let most = 0;
    for (let i = 0; i <= 200; i++) most = Math.max(most, Math.abs(free(x, v, s * i / 200)[0]));
    return most;
  }
  function push(by) {
    const before = Math.hypot(at, go);
    go += by;
    const now = Math.hypot(at, go);
    if (now > MOST) [at, go] = [at * MOST / now, go * MOST / now]; // higher than this the ropes would go slack
    pushed = now > before ? 1 : -1;
    flash = 0.35;
  }
  function pass(s) {
    for (let rest = s; rest > 1e-9; rest -= 0.01) {
      const d = Math.min(rest, 0.01), before = go;
      [at, go] = free(at, go, d);
      if (before * go < 0) { past.push([Math.abs(at), pushed]); pushed = 0; if (past.length > 14) past.shift(); }
      if (machine && (wait -= d) <= 0) { wait += 60 / rate; push(MACHINE); }
    }
  }

  const svg = stage.svg(W, H, 'A child on a swing, and below it bars that show how far it swings');
  const spot = (deg, r = LONG) => [PX + r * Math.sin(deg * Math.PI / 180), PY + r * Math.cos(deg * Math.PI / 180)];
  svg.add('path', { d: `M${spot(-MOST).join(' ')}A${LONG} ${LONG} 0 0 0 ${spot(MOST).join(' ')}`, class: 'f dashed' });
  for (const deg of [-60, -40, -20, 20, 40, 60]) {
    svg.add('path', { d: `M${spot(deg, LONG - 4).join(' ')}L${spot(deg, LONG + 4).join(' ')}`, class: 'f bold' });
    const [x, y] = spot(deg, LONG + 20);
    svg.add('text', { x, y: y + 4, class: 'middle' }, `${Math.abs(deg)}°`);
  }
  svg.add('path', { d: `M${PX - 40} ${PY}H${PX + 40}`, class: 'f heavy' });
  const goal = svg.add('path', { class: 'd heavy', style: 'stroke-opacity:.45' });
  const swing = svg.group();
  swing.add('path', { d: `M0 0V${LONG}`, class: 'f bold' });
  swing.add('path', { d: `M-14 ${LONG}H12M-2 ${LONG - 4}V${LONG - 28}M-2 ${LONG - 3}H13V${LONG + 12}M-2 ${LONG - 24}L1 ${LONG - 40}`, class: 'e heavy' });
  swing.add('circle', { cx: -3, cy: LONG - 38, r: 8, class: 'e solid plain' });
  const hand = svg.arrow('b heavy');
  const title = svg.add('text', { x: 12, y: 203 });
  svg.add('line', { x1: 12, x2: W - 12, y1: BASE, y2: BASE, class: 'axis' });
  const bars = svg.group();

  function draw() {
    svg.set(swing.root, { transform: `translate(${PX} ${PY}) rotate(${round(-at)})` });
    const [x, y] = spot(at, LONG - 16);
    if (flash > 0) hand.to(x - 64, y, x - 18, y); else hand.show(false);
    bars.clear();
    svg.show(goal, machine);
    if (machine) {
      const r = reach(rate);
      svg.set(goal, { d: `M${spot(-r).join(' ')}A${LONG} ${LONG} 0 0 0 ${spot(r).join(' ')}` });
      svg.set(title, {}, 'How far it swings, for each beat you tried');
      const X = (beat) => 30 + (beat - SLOWEST) / (FASTEST - SLOWEST) * 300;
      for (const beat of tried) bars.add('rect', { x: X(beat) - 5, y: BASE - reach(beat) * UNIT, width: 10, height: reach(beat) * UNIT, rx: 2, class: `d ${beat === rate ? 'solid' : 'area'}` });
      for (const beat of [10, 15, 20, 25, 30]) bars.add('text', { x: X(beat), y: BASE + 17, class: 'middle' }, beat === 30 ? '30 a min' : beat);
    } else {
      svg.set(title, {}, 'How far it got, to one side and the other');
      past.forEach(([deg, p], i) => {
        const left = 16 + i * 24;
        bars.add('rect', { x: left, y: BASE - deg * UNIT, width: 16, height: deg * UNIT, rx: 2, class: `${p > 0 ? 'd' : p < 0 ? 'c' : 'f'} area` });
        if (p) bars.add('text', { x: left + 8, y: BASE + 17, class: `${p > 0 ? 'd' : 'c'} strong middle` }, p > 0 ? '+' : '−');
      });
    }
  }
  stage.motion((s) => { flash -= s; pass(s * FAST); stage.update(); });
  stage.drawn(draw);
  stage.numbers(() => (machine ? `[b:Pushes] ${rate} a minute | it gets to ≈ ${say(reach(rate), 0)}°` : `It swings out ≈ ${say(Math.hypot(at, go), 0)}°, 20 times a minute`));
  /** Where nothing moves the swing is shown as it is in the end, at its farthest. */
  const settle = () => { if (stage.calm && machine) [at, go, flash] = [-reach(rate), 0, 0]; };
  const mode = (m) => { [machine, wait] = [m, 0.5]; settle(); };
  const beat = (n) => { rate = n; tried.add(n); wait = Math.min(wait, 60 / n); settle(); };
  stage.choice({ label: 'Who pushes', options: ['You push', 'A machine pushes'], get: () => machine, set: (m) => { mode(m); show(); } });
  const mine = [stage.buttons([['Push to the right', () => push(HAND)]])];
  // Without animations time goes on by a button.
  if (stage.calm) mine.push(stage.buttons([['¼ swing later', () => { flash = 0; pass(SWING / 4); }], ['1 swing later', () => { flash = 0; pass(SWING); }]]));
  const its = stage.stepper({ label: 'Pushes a minute', color: 'b', min: SLOWEST, max: FASTEST, get: () => rate, set: beat });
  function show() { for (const m of mine) m.show(!machine); its.show(machine === 1); }
  show();
  const set = (m, x, n) => () => { mode(m); if (m) for (const k of [19, 21, n]) beat(k); else [at, go, past] = [-x, 0, [...past, [x, x > 20 ? 1 : -1]].slice(-14)]; show(); stage.update(); };
  /** For the film: taps when the swing moves about as fast as it gets (near is the part of it), to the right (1) or to the left (-1), until done(). A tap comes 0.65 s after it is asked for. */
  const taps = (way, done, near) => async (film) => {
    for (let n = 0; n < 12 && !done(); n++) {
      let t = 0;
      for (; t < 3; t += 0.02) { const [x, v] = free(at, go, (t + 0.65) * FAST); if (v * way > near * Math.hypot(x, v)) break; }
      if (t) await film.wait(t);
      await film.press('Push to the right', 0);
    }
  };
  const checks = {
    high: () => !machine && Math.hypot(at, go) >= 30,
    // Not by waiting: at least one of the last swings was braked by a push.
    stop: () => !machine && Math.hypot(at, go) < 8 && (pushed < 0 || past.some((p) => p[1] < 0)),
    beat: () => machine === 1 && rate === BEST && tried.has(BEST - 1) && tried.has(BEST + 1),
  };
  return {
    checks,
    solve: { high: set(0, 37, 0), stop: set(0, 5, 0), beat: set(1, 0, BEST) },
    film: {
      high: taps(1, checks.high, 0.8), stop: taps(-1, checks.stop, 0.95),
      beat: async (film) => { beat(BEST - 1); await film.set(0, 1); await film.set(2, BEST + 1); await film.set(2, BEST); },
    },
  };
});
