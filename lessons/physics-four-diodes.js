// From alternating to direct current: four places for diodes between a source that keeps changing its direction and a lamp. A tap puts a
// diode in or turns it. Below is the voltage on the lamp, and a capacitor that fills its valleys.
visual('physics-four-diodes', (stage) => {
  const PEAK = 10, DROP = 0.7, OHMS = 86, PERIOD = 20; // V, V, Ω, ms: 50 waves in a second
  // The places: 1 and 2 lead from the source up to the top wire, 3 and 4 from the bottom wire back to it. Of each: 0 empty, 1 as the
  // current goes in a full bridge, -1 the other way.
  const has = [0, 0, 0, 1];
  let micro = 0, now = 5;

  // ---- The numbers ----
  const source = (t) => PEAK * Math.sin(t / PERIOD * TAU);
  /** v from 0 up, with plus on the left, or on the right when turned. */
  function pass(v, turned) {
    const [a, b, c, d] = turned ? [1, 0, 3, 2] : [0, 1, 2, 3], over = Math.max(0, v - 2 * DROP);
    // From plus up through a and on through b, or down through c and on through d, without the lamp: a short circuit.
    if (has[a] === 1 && has[b] === -1) return { v: 0, way: [a, b], short: v > 2 * DROP };
    if (has[c] === -1 && has[d] === 1) return { v: 0, way: [c, d], short: v > 2 * DROP };
    if (has[a] === 1 && has[d] === 1) return { v: over, way: [a, d] };
    if (has[c] === -1 && has[b] === -1) return { v: -over, way: [c, b] };
    return { v: 0, way: [] };
  }
  const raw = (t) => { const v = source(t); return pass(Math.abs(v), v < 0); };
  const STEPS = 160; // for two waves
  /** The voltage on the lamp for two waves, with the capacitor, which was filled by those before. */
  function lamp() {
    const all = Array.from({ length: STEPS + 1 }, (_, i) => raw(i / STEPS * 2 * PERIOD).v), sign = Math.sign(all.find((v) => v) ?? 0);
    const mixed = all.some((v) => v > 0) && all.some((v) => v < 0), k = micro ? Math.exp(-2 * PERIOD / STEPS / (OHMS * micro / 1000)) : 0;
    if (!micro || mixed) return all;
    let hold = 0, out = [];
    for (let round = 0; round < 6; round++) out = all.map((v) => { hold = Math.max(Math.abs(v), hold * k); return sign * hold; });
    return out;
  }
  const short = () => [5, 15].some((t) => raw(t).short);
  const both = () => { const a = raw(5).v, b = raw(15).v; return !short() && a && a === b; };
  const half = () => !short() && !raw(5).v !== !raw(15).v;
  const lowest = () => Math.min(...lamp().map(Math.abs));

  const W = 360, H = 326;
  const svg = stage.svg(W, H, 'Four places for diodes between a source of alternating voltage and a lamp, and below the voltage on the lamp');
  const L = [92, 82], R = [212, 82], T = [152, 22], D = [152, 142], LAMP = [312, 82];
  const PLACES = [[L, T], [R, T], [D, L], [D, R]]; // each from where the current comes in a full bridge to where it goes
  const wires = svg.add('path', { d: `M${L}L${T}L${R}L${D}Z`.replaceAll(',', ' '), class: 'f' });
  svg.add('path', { d: `M${T[0]} ${T[1]}V10H${LAMP[0]}V${LAMP[1]}M${LAMP[0]} ${LAMP[1]}V154H${D[0]}V${D[1]}M${L[0]} ${L[1]}H30V${L[1] - 20}M30 ${L[1] + 20}V168H236V${R[1]}H${R[0]}`, class: 'f' });
  const hot = svg.add('path', { class: 'c heavy', style: 'stroke-opacity:.55' });
  svg.add('circle', { cx: 30, cy: L[1], r: 20, class: 'f bold', style: 'fill:var(--card)' });
  svg.add('path', { d: `M18 ${L[1]}q6 -14 12 0t12 0`, class: 'a bold' });
  const ends = [svg.add('text', { x: 30, y: L[1] - 26, class: 'middle strong', style: 'stroke-width:6px' }), svg.add('text', { x: 30, y: L[1] + 38, class: 'middle strong', style: 'stroke-width:6px' })];
  const glow = svg.add('circle', { cx: LAMP[0], cy: LAMP[1], r: 30, class: 'b solid plain' });
  svg.add('circle', { cx: LAMP[0], cy: LAMP[1], r: 17, style: 'fill:var(--card);stroke:none' });
  const bulb = svg.add('circle', { cx: LAMP[0], cy: LAMP[1], r: 17, class: 'b bold' });
  svg.add('path', { d: `M${LAMP[0] - 12} ${LAMP[1] - 12}l24 24m0 -24l-24 24`, class: 'f' });
  // The capacitor, beside the lamp.
  const cap = svg.group();
  cap.add('path', { d: 'M256 10V76M256 88V154', class: 'f' });
  const plates = cap.add('path', { class: 'd heavy' });
  const parts = PLACES.map(([a, b], i) => {
    const [x, y] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], turn = Math.atan2(b[1] - a[1], b[0] - a[0]) / TAU * 360;
    svg.add('circle', { cx: x, cy: y, r: 17, style: 'fill:var(--card);stroke:none' });
    const g = svg.group({ transform: `translate(${x} ${y}) rotate(${turn})` }), empty = svg.add('circle', { cx: x, cy: y, r: 16, class: 'e dashed' });
    const line = g.add('path', { d: 'M-18 0H18', class: 'f' }), body = g.add('path', { d: 'M-8 -10V10L9 0Z', class: 'e solid' }), bar = g.add('path', { d: 'M10 -11V11', class: 'e bold' });
    svg.add('text', { x: x + (i % 2 ? 26 : -26), y: y + (i < 2 ? -10 : 20), class: 'middle' }, String(i + 1));
    return { x, y, turn, g, empty, all: [line, body, bar] };
  });
  // ---- The voltage on the lamp ----
  const plot = stage.plot({ svg, x: [0, 40], y: [-10, 10], box: [38, 186, 346, 310], xStep: 10, yStep: 10, xSay: (v) => (v === 40 ? '40 ms' : say(v)), ySay: (v) => (v === 10 ? '10 V' : say(v)) });
  plot.curve(source, 'a dashed', 0, 40);
  const curve = plot.points([[0, 0]], 'b heavy'), line = svg.add('path', { class: 'e' }), dot = svg.add('circle', { r: 5, class: 'e dot' });

  const mid = (i) => [parts[i].x, parts[i].y];
  function draw() {
    const v = source(now), it = raw(now), all = lamp(), here = all[Math.round(now / 40 * STEPS)] ?? 0, bright = Math.min(1, Math.abs(here) / 8.6);
    has.forEach((h, i) => {
      const p = parts[i];
      svg.show(p.empty, !h);
      svg.show(p.g, !!h);
      svg.set(p.g.root, { transform: `translate(${p.x} ${p.y}) rotate(${p.turn + (h < 0 ? 180 : 0)})` });
    });
    svg.set(ends[0], { class: `middle strong ${v > 0 ? 'c' : 'a'}` }, Math.abs(v) < 0.3 ? '' : v > 0 ? '+' : '−');
    svg.set(ends[1], { class: `middle strong ${v < 0 ? 'c' : 'a'}` }, Math.abs(v) < 0.3 ? '' : v < 0 ? '+' : '−');
    // The way of the current right now. With a capacitor it flows only where the source is above what is stored.
    let d = '';
    const flows = it.way.length && Math.abs(v) > 2 * DROP && Math.abs(it.v) >= Math.abs(here) - 0.05;
    if (it.short || flows) {
      const from = v > 0 ? L : R, to = v > 0 ? R : L, top = it.way[0] < 2 ? T : D, end = it.short ? null : top === T ? D : T, p = (a) => a.join(' ');
      const out = 'M30 62V82H92', back = 'M30 102V168H236V82H212';
      d = `${out}${back}M${p(from)}L${p(top)}${end ? (top === T ? `V10H312V154H152L${p(D)}` : `V154H312V10H152L${p(T)}`) : ''}L${p(to)}`;
    }
    // In between the capacitor feeds the lamp.
    else if (micro && !short() && it.v * here >= 0 && Math.abs(here) > Math.abs(it.v) + 0.05) d = 'M256 76V10H312V154H256V88';
    svg.set(hot, { d });
    svg.set(glow, { style: `fill:#ffc93c;fill-opacity:${0.45 * bright}` });
    svg.set(bulb, { class: bright > 0.02 ? 'b area bold' : 'f bold', style: bright > 0.02 ? `fill:#ffc93c;fill-opacity:${0.1 + 0.9 * bright}` : null });
    svg.show(cap, micro > 0);
    const w = 8 + micro / 2000 * 7;
    svg.set(plates, { d: `M${256 - w} 76H${256 + w}M${256 - w} 88H${256 + w}` });
    curve.redo(all.map((u, i) => [i / STEPS * 40, u]));
    svg.set(line, { d: `M${plot.X(now)} ${plot.top}V${plot.bottom}` });
    svg.set(dot, { cx: plot.X(now), cy: plot.Y(here) });
  }
  svg.root.insertBefore(wires, svg.root.firstChild);
  stage.drawn(draw);
  stage.numbers(() => {
    if (short()) return '[c:**Short circuit**]: the current goes around the lamp';
    const all = lamp().map(Math.abs), low = Math.min(...all), high = Math.max(...all);
    return high ? `[b:On the lamp:] from ${low ? `≈ ${say(low, 1)}` : '0'} to ${say(high, 1)} V` : 'No current through the lamp';
  });
  /** A new diode points to the right at every place. That is the way it has to be at 1 and 4, and the wrong one at 2 and 3. */
  function turn(i) { const first = i === 0 || i === 3 ? 1 : -1; has[i] = has[i] === 0 ? first : has[i] === first ? -first : 0; }
  stage.tap((x, y) => {
    let best = -1, least = 30;
    parts.forEach((p, i) => { const d = Math.hypot(p.x - x, p.y - y); if (d < least) [best, least] = [i, d]; });
    if (best >= 0) { turn(best); stage.update(); }
  });
  stage.slider({ label: 'Capacitor', color: 'd', min: 0, max: 2000, step: 100, get: () => micro, set: (v) => { micro = v; }, say: (v) => (v ? `${say(v, 0)} µF` : 'none') });
  // The same as the taps, for a keyboard and for whoever finds the places too small.
  stage.buttons([1, 2, 3, 4].map((n, i) => [`No. ${n}`, () => turn(i)]));
  stage.motion((s) => { now = (now + s * 7) % 40; draw(); });
  const set = (list, c) => () => { list.forEach((h, i) => { has[i] = h; }); micro = c; stage.update(); };
  const tapTo = (goal, rest = 1) => async (film) => {
    for (let i = 0; i < 4; i++) for (let n = 0; n < 2 && has[i] !== goal[i]; n++) { await film.tap(...mid(i)); await film.wait(0.15); }
    await film.wait(rest);
  };
  return {
    checks: { half: () => half() && !micro, both: () => both() && !micro, smooth: () => both() && lowest() >= 7.5 },
    solve: { half: set([1, 0, 0, 1], 0), both: set([1, 1, 1, 1], 0), smooth: set([1, 1, 1, 1], 1500) },
    film: { half: tapTo([1, 0, 0, 1]), both: tapTo([1, 1, 1, 1]), smooth: async (film) => { await tapTo([1, 1, 1, 1], 0.4)(film); await film.set(0, 1500); await film.wait(0.6); } },
  };
});
