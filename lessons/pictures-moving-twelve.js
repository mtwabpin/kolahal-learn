// A creature jumps to a stone and back, in one second. Only a few pictures of that second are shown, each until the next one comes. A finger pulls the time.
visual('pictures-moving-twelve', (stage) => {
  const W = 360, H = 292, RATES = [2, 3, 4, 6, 8, 12, 24], STONES = [80, 280], GROUND = 168, HOP = 78, L = 24, R = 336, BAR = 236;
  let rate = 2, t = 0.1, ran = 0;
  const n = () => RATES[rate], which = (s) => Math.min(Math.floor(s * n() + 1e-6), n() - 1);
  /** Where its feet are at the time s: over in the first half of the second, back in the other. */
  const spot = (s) => { const u = (s % 0.5) * 2; return [s < 0.5 ? STONES[0] + 200 * u : STONES[1] - 200 * u, GROUND - 4 * HOP * u * (1 - u)]; };

  const svg = stage.svg(W, H, 'A creature that jumps between two stones, and below it the pictures of one second in a row');
  svg.add('rect', { x: 2, y: 2, width: W - 4, height: 196, rx: 12, class: 'a plain', style: 'fill:var(--c);fill-opacity:.1' });
  for (const x of STONES) svg.add('path', { d: `M${x - 42} 198Q${x - 44} ${GROUND + 2} ${x - 20} ${GROUND}H${x + 22}Q${x + 46} ${GROUND + 4} ${x + 42} 198Z`, class: 'f area' });
  const me = svg.group();
  const legs = me.add('path', { class: 'e heavy', style: 'fill:none;stroke-linecap:round' });
  const body = me.group();
  body.add('path', { d: 'M-3 -60Q-10 -74 -18 -74M3 -60Q5 -76 13 -79', class: 'e bold', style: 'fill:none;stroke-linecap:round' });
  body.add('ellipse', { cx: 0, cy: -36, rx: 25, ry: 26, class: 'e solid plain' });
  body.add('circle', { cx: 12, cy: -44, r: 7, style: 'fill:var(--card);stroke:none' });
  body.add('circle', { cx: 14.5, cy: -44, r: 3, style: 'fill:var(--text);stroke:none' });
  const cells = svg.group(), hand = svg.add('line', { y1: 206, y2: 272, class: 'bold', style: 'stroke:var(--text)' });
  const grip = [svg.add('circle', { cy: 272, r: 14, class: 'e halo', style: 'fill:none' }), svg.add('circle', { cy: 272, r: 8, class: 'e grip' })];
  const X = (s) => L + s * (R - L);

  const run = stage.motion((s) => { t = (t + s) % 1; ran += s; stage.update(); }, { go: false });
  let drawn = '';
  function draw() {
    const k = which(t), s = k / n(), [x, y] = spot(s), up = y < GROUND - 1;
    svg.set(me.root, { transform: `translate(${round(x, 1)} ${round(y, 1)})` });
    svg.set(body.root, { transform: s < 0.5 ? '' : 'scale(-1 1)' });
    svg.set(legs, { d: up ? 'M-9 -14L-15 -3M9 -14L5 -2' : 'M-9 -14V-1H-3M9 -14V-1H15' });
    svg.set(hand, { x1: X(t), x2: X(t) });
    for (const e of grip) svg.set(e, { cx: X(t) });
    const key = `${rate} ${k}`;
    if (key === drawn) return;
    drawn = key;
    cells.clear();
    for (let i = 0; i < n(); i++) {
      const wide = (R - L) / n(), [a, b] = spot(i / n());
      cells.add('rect', { x: X(i / n()) + 1, y: 208, width: wide - 2, height: 46, rx: 3, class: i === k ? 'e area bold' : 'f' });
      // What is in the picture, small: a dot where the creature is.
      cells.add('circle', { cx: X(i / n()) + wide * (0.5 + (a - 180) / 200 * (wide > 16 ? 0.5 : 0)), cy: 246 - (GROUND - b) * 0.36, r: wide > 16 ? 4.5 : 3, class: 'e solid plain' });
    }
  }
  stage.drawn(draw);
  const setT = (v) => { run.rest(); t = limit(round(v, 3), 0, 0.999); };
  stage.handle({ at: () => [X(t), 272], way: 'sideways', to: (x) => setT((x - L) / (R - L)), axes: [{ label: 'The time in this second', min: 0, max: 0.999, step: 0.001, get: () => t, set: setT, say: (v) => `picture ${which(v) + 1} of ${n()}` }] });
  stage.slider({ label: 'Pictures in a second', color: 'e', min: 0, max: RATES.length - 1, get: () => rate, set: (v) => { if (v !== rate) ran = 0; rate = v; }, say: (v) => String(RATES[v]) });
  stage.buttons([[() => (run.on ? 'Stop' : 'Play'), () => { if (run.on) run.rest(); else run.go(); }]]);
  const go = (r, s, played = 0) => () => { run.rest(); [rate, t, ran] = [r, s, played]; stage.update(); };
  return {
    checks: { four: () => !stage.held && n() === 4 && !run.on && [1, 3].includes(which(t)), twelve: () => n() === 12 && ran >= 1, top: () => !stage.held && !run.on && n() === 12 && [3, 9].includes(which(t)) },
    solve: { four: go(2, 0.37), twelve: go(5, 0.1, 1), top: go(5, 0.29) },
    film: { twelve: async (f) => { await f.set(1, 5); await f.press('Play', 2.4); }, top: async (f) => { if (run.on) await f.press('Stop', 0.3); await f.set(0, 0.29); await f.wait(0.5); } },
    test: { spot, which },
  };
});
