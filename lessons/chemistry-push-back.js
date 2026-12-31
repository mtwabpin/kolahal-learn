// Pushing an equilibrium: three columns for the gases of the ammonia synthesis. A finger pulls one up or down, or the space or
// the temperature is changed, and the reaction moves all three until the constant is right again.
visual('chemistry-push-back', (stage) => {
  // N₂ + 3 H₂ ⇌ 2 NH₃. K for concentrations in mol/L at two temperatures.
  const HEAT = [{ c: 400, K: 0.5 }, { c: 500, K: 0.06 }], FULL = 8, NAMES = ['N₂', 'H₂', 'NH₃'], COLORS = 'acb', PARTS = [-1, -3, 2];
  let much, before, mark, act, hot, half;
  function begin() { much = [1, 2, 2]; before = [1, 2, 2]; mark = null; act = null; hot = 0; half = 0; }
  begin();
  const K = () => HEAT[hot].K, Q = () => much[2] ** 2 / Math.max(much[0] * much[1] ** 3, 1e-6);
  /** How much further it goes, in mol/L of N₂ used up. Under 0 it goes back. */
  function rest() {
    let [low, high] = [-much[2] / 2, Math.min(much[0], much[1] / 3)];
    for (let i = 0; i < 50; i++) {
      const m = (low + high) / 2, [a, b, c] = much.map((v, k) => v + PARTS[k] * m);
      if (c * c > K() * a * b ** 3) high = m; else low = m;
    }
    return (low + high) / 2;
  }
  const still = () => Math.abs(rest()) < 0.004;
  const run = (d) => { much = much.map((v, k) => Math.max(v + PARTS[k] * d, 0)); };
  /** Before a change: remembers where the columns stood. */
  const note = (what) => { if (act !== what || still()) before = [...much]; act = what; };

  const W = 360, H = 306, BASE = 262, TALL = 226, XS = [36, 126, 246], WIDE = 66;
  const svg = stage.svg(W, H, 'Three columns for the concentrations of nitrogen, hydrogen and ammonia');
  const Y = (v) => BASE - Math.min(v, FULL + 0.3) / FULL * TALL;
  for (const v of [0, 2, 4, 6, 8]) { svg.add('line', { x1: 28, x2: 330, y1: Y(v), y2: Y(v), class: v ? 'grid' : 'axis' }); svg.add('text', { x: 22, y: Y(v) + 4, class: 'end' }, v); }
  svg.add('text', { x: 28, y: 18 }, 'mol/L');
  svg.add('text', { x: 112, y: BASE + 22, class: 'strong middle' }, '+');
  const cols = NAMES.map((name, i) => {
    const cx = XS[i] + WIDE / 2, color = COLORS[i];
    svg.add('text', { x: cx, y: BASE + 22, class: `${color} strong middle` }, `${['', '3 ', '2 '][i]}${name}`);
    return { cx, bar: svg.add('rect', { x: XS[i], width: WIDE, rx: 3, class: `${color} area` }), old: svg.add('line', { x1: XS[i] - 5, x2: XS[i] + WIDE + 5, class: 'dashed bold', style: 'stroke:var(--text)' }),
      halo: svg.add('circle', { cx, r: 15, class: `${color} halo` }), grip: svg.add('circle', { cx, r: 9, class: `${color} grip` }), words: svg.add('text', { x: cx, class: `${color} strong middle` }) };
  });
  const arrow = svg.arrow('e bold'), words = svg.add('text', { x: 219, y: 296, class: 'e middle' });
  let motion = null;
  function draw() {
    if (!stage.held && !still()) { if (stage.calm) run(rest()); else if (motion && !motion.on) motion.go(); }
    cols.forEach((c, i) => {
      const y = Y(much[i]);
      svg.set(c.bar, { y, height: BASE - y });
      svg.set(c.old, { y1: Y(before[i]), y2: Y(before[i]) });
      svg.show(c.old, act !== null);
      for (const e of [c.grip, c.halo]) svg.set(e, { cy: y });
      // Over its point, or where the dashed line leaves room for it.
      const old = act === null ? -99 : Y(before[i]), free = (v) => v > 14 && v < BASE - 4 && Math.abs(old - v + 5) > 10;
      svg.set(c.words, { y: [y - 20, y + 32, old - 7, y + 50].find(free) ?? y - 20 }, say(much[i], much[i] < 0.95 ? 2 : 1));
    });
    const d = rest();
    if (Math.abs(d) < 0.02) { arrow.to(203, BASE - 45, 235, BASE - 45); svg.set(arrow.line, { style: 'stroke-opacity:.35' }); svg.set(arrow.head, { style: 'fill-opacity:.35;stroke-opacity:.35' }); } else {
      if (d > 0) arrow.to(201, BASE - 45, 237, BASE - 45); else arrow.to(237, BASE - 45, 201, BASE - 45);
      for (const e of [arrow.line, arrow.head]) svg.set(e, { style: null });
    }
    svg.set(words, {}, Math.abs(d) < 0.02 ? 'equilibrium' : d > 0 ? 'ammonia forms' : 'ammonia falls apart');
  }
  motion = stage.motion((s) => {
    const d = rest();
    run(d * Math.min(1, s * 1.8));
    if (still()) { run(rest()); motion.rest(); }
    stage.update();
  }, { go: false });
  stage.drawn(draw);
  stage.numbers(() => `$Q$ ${Q() >= 100 ? '> 100' : is(Q(), 2)} | $K$ = ${K()} at ${HEAT[hot].c} °C`);
  NAMES.forEach((name, i) => {
    const pull = (v) => { note(i); much[i] = limit(v, 0.1, half ? 8 : 5); };
    stage.handle({
      at: () => [cols[i].cx, Y(much[i])], way: 'upright', to: (x, y) => { if (!cols[i].held) { note(i); cols[i].held = true; } much[i] = limit((BASE - y) / TALL * FULL, 0.1, half ? 8 : 5); },
      axes: [{ label: `Concentration of ${name}`, min: 0.1, max: 8, step: 0.1, get: () => much[i], set: pull, say: (v) => `${say(v, 1)} moles per liter` }],
    });
  });
  // A drag has ended when no finger is there any more.
  stage.again.push(() => { if (!stage.held) for (const c of cols) c.held = false; });
  const space = (i) => { if (i === half) return; note('space'); before = [...much]; half = i; much = much.map((v) => (i ? v * 2 : v / 2)); };
  const heat = (i) => { if (i === hot) return; note('heat'); before = [...much]; hot = i; };
  stage.choice({ label: 'Space', options: ['Whole space', 'Half the space'], get: () => half, set: space });
  stage.choice({ label: 'Temperature', options: ['400 °C', '500 °C'], get: () => hot, set: heat });
  stage.buttons([['Start again', begin]]);
  const done = (what) => act === what && !stage.held && still();
  const end = (change) => () => { change(); run(rest()); motion.rest(); stage.update(); };
  const pull = (i, v) => () => { begin(); note(i); much[i] = v; };
  return {
    checks: { add: () => done(0) && much[0] > before[0] + 0.5, take: () => done(2) && much[2] < before[2] - 0.2, squeeze: () => done('space') && half === 1, hot: () => done('heat') && hot === 1 },
    solve: { add: end(pull(0, 4)), take: end(pull(2, 0.3)), squeeze: end(() => { begin(); space(1); }), hot: end(() => { if (hot) begin(); heat(1); }) },
    film: {
      add: async (film) => { await film.set(0, 4); await film.wait(2.6); },
      take: async (film) => { await film.set(2, 0.4); await film.wait(2.6); },
      squeeze: async (film) => { await film.set(3, 1); await film.wait(2.6); },
      hot: async (film) => { await film.set(4, 1); await film.wait(2.6); },
    },
  };
});
