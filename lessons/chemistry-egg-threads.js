// Why an egg sets: a dish of egg white over a flame, and a close look at the long molecules in it. Warm ones shake, hot ones
// come unfolded and catch on to each other. That can't be taken back.
visual('chemistry-egg-threads', (stage) => {
  const LENS = [126, 146], R = 116, DISH = 300, HIGH = 84, LOW = 224, COLD = 20, HOT = 90, N = 26;
  // Seven chains: one in the middle and six around it, each with the way it lies when it is open.
  const CHAINS = [30, 95, 150, 25, 88, 155, 40].map((turn, k) => {
    const a = k * Math.PI / 3, r = k ? 72 : 0, c = [LENS[0] + r * Math.cos(a), LENS[1] + r * Math.sin(a)], w = turn * Math.PI / 180;
    const ball = [], line = [];
    for (let n = 0; n < N; n++) {
      const t = n / (N - 1), u = t * TAU * 2.4 + k, along = (t - 0.5) * 200, side = 9 * Math.sin(t * 15 + k * 2);
      ball.push([c[0] + 25 * Math.sin(u) * Math.cos(u * 0.31 + k), c[1] + 25 * Math.cos(u * 1.13) * Math.cos(u * 0.43 + k * 0.7)]);
      line.push([c[0] + along * Math.cos(w) - side * Math.sin(w), c[1] + along * Math.sin(w) + side * Math.cos(w)]);
    }
    return { ball, line, k, opens: [70, 65, 75, 70, 80, 65, 75][k], color: 'adeadea'[k], open: 0 };
  });
  /** Where two open chains cross, they hold on to each other. */
  const LINKS = [];
  CHAINS.forEach((a, i) => CHAINS.slice(i + 1).forEach((b) => {
    let best = [99];
    for (const p of a.line) for (const q of b.line) { const d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < best[0]) best = [d, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; }
    if (best[0] < 9 && Math.hypot(best[1] - LENS[0], best[2] - LENS[1]) < R - 8) LINKS.push({ a, b, at: best.slice(1) });
  }));
  let warm = COLD, most = COLD, time = 0, quiet = 0;
  const Y = (t) => HIGH + (t - COLD) / (HOT - COLD) * (LOW - HIGH);
  const heat = (t) => { warm = limit(snap(t, 5), COLD, HOT); most = Math.max(most, warm); quiet = 0; if (!stage.calm) run.go(); };
  const goal = (c) => (most >= c.opens ? 1 : 0), share = () => CHAINS.reduce((s, c) => s + c.open, 0) / CHAINS.length;
  const fresh = () => { most = warm = COLD; for (const c of CHAINS) c.open = 0; };

  const svg = stage.svg(360, 308, 'A dish of egg white over a flame, and the long molecules in it as seen through a strong lens');
  const clip = svg.add('clipPath', { id: 'egg-lens' });
  clip.append(svg.add('circle', { cx: LENS[0], cy: LENS[1], r: R }));
  const cone = svg.add('path', { class: 'grid' });
  // Raw egg white is clear, and has a tint of blue here. Firm it is white in every theme: that is what the lesson is about.
  const clear = svg.add('circle', { cx: LENS[0], cy: LENS[1], r: R, class: 'a area plain' }), fill = svg.add('circle', { cx: LENS[0], cy: LENS[1], r: R, class: 'plain' });
  const inside = svg.group({ 'clip-path': 'url(#egg-lens)' });
  svg.add('circle', { cx: LENS[0], cy: LENS[1], r: R, class: 'heavy', style: 'stroke:var(--muted)' });
  // The flame, and the dish that a finger brings closer to it.
  svg.add('path', { d: `M${DISH} 302C${DISH - 32} 302 ${DISH - 24} 278 ${DISH - 8} 266Q${DISH} 260 ${DISH} 248Q${DISH + 22} 264 ${DISH + 23} 282Q${DISH + 22} 302 ${DISH} 302Z`, class: 'b area' });
  svg.add('path', { d: `M${DISH} 302C${DISH - 14} 302 ${DISH - 12} 288 ${DISH} 276Q${DISH + 14} 290 ${DISH} 302Z`, class: 'c solid plain' });
  const dish = svg.group(), pool = 'M-42 -6Q-36 12 -22 12H22Q36 12 42 -6Z', raw = dish.add('path', { d: pool, class: 'a area plain' }), egg = dish.add('path', { d: pool, class: 'plain' });
  dish.add('path', { d: 'M-46 -14Q-40 15 -24 15H24Q40 15 46 -14', class: 'heavy', style: 'stroke:var(--text)' });
  const degrees = dish.add('text', { y: -24, class: 'middle c strong' });
  dish.add('circle', { r: 9, class: 'c grip' });
  dish.add('circle', { r: 16, class: 'c halo' });
  const two = (a, b = a) => `${round((a[0] + b[0]) / 2, 1)} ${round((a[1] + b[1]) / 2, 1)}`;
  const smooth = (p) => `M${two(p[0])}${p.slice(1, -1).map((q, i) => `Q${two(q)} ${two(q, p[i + 2])}`).join('')}L${two(p.at(-1))}`;
  const threads = CHAINS.map((c) => inside.add('path', { class: c.color, style: 'stroke-width:3.2' }));
  const knots = LINKS.map((l) => inside.add('circle', { cx: l.at[0], cy: l.at[1], r: 5.5, class: 'c dot' }));
  function draw() {
    if (stage.calm) for (const c of CHAINS) c.open = Math.max(c.open, goal(c));
    const shakes = stage.calm ? 0 : (warm - COLD) / 70 * 2.6, s = share();
    CHAINS.forEach((c, i) => {
      const e = c.open * c.open * (3 - 2 * c.open), hold = 1 - 0.6 * c.open;
      svg.set(threads[i], { d: smooth(c.ball.map((p, n) => [0, 1].map((k) => p[k] + (c.line[n][k] - p[k]) * e + shakes * hold * Math.sin(time * (13 + k * 4) + n * 0.5 + c.k * 2 + k)))) });
    });
    LINKS.forEach((l, i) => svg.show(knots[i], l.a.open > 0.95 && l.b.open > 0.95));
    svg.set(clear, { style: `fill-opacity:${0.16 * (1 - s)}` });
    svg.set(raw, { style: `fill-opacity:${0.35 * (1 - s)}` });
    svg.set(fill, { style: `fill:color-mix(in srgb, white 70%, var(--muted));fill-opacity:${0.3 * s}` });
    svg.set(egg, { style: `fill:white;fill-opacity:${0.95 * s}` });
    const y = Y(warm);
    svg.set(dish.root, { transform: `translate(${DISH} ${round(y, 1)})` });
    svg.set(degrees, {}, `${warm} °C`);
    svg.set(cone, { d: `M${LENS[0] + 74} ${LENS[1] - 90}L${DISH - 30} ${y}L${LENS[0] + 74} ${LENS[1] + 90}` });
  }
  stage.drawn(draw);
  const run = stage.motion((s) => {
    time += s;
    quiet += s;
    let busy = false;
    for (const c of CHAINS) if (c.open < goal(c)) { c.open = Math.min(1, c.open + s * 0.9); busy = true; }
    if (busy) stage.update(); else draw();
    // It shakes for a while after it was touched, and then the phone may rest.
    if (!busy && quiet > 6) run.rest();
  }, { held: false });
  stage.handle({ at: () => [DISH, Y(warm)], way: 'upright', to: (x, y) => heat(COLD + (y - HIGH) / (LOW - HIGH) * (HOT - COLD)), axes: [{ label: 'The dish, closer to the flame', min: COLD, max: HOT, step: 5, get: () => warm, set: heat, say: (v) => `${v} degrees Celsius` }] });
  stage.numbers(() => { const s = share(); return s === 0 ? '**clear** and runny' : s > 0.99 ? '**white** and firm' : 'cloudy, getting thicker'; });
  stage.buttons([['Fresh egg white', fresh]]);
  const set = () => share() > 0.99, cook = () => { heat(85); for (const c of CHAINS) c.open = 1; };
  return {
    checks: { set, back: () => set() && warm === COLD, edge: () => most === 60 && warm === 60 && !stage.held },
    solve: { set: () => { cook(); stage.update(); }, back: () => { cook(); heat(20); stage.update(); }, edge: () => { fresh(); heat(60); stage.update(); } },
    film: {
      set: async (film) => { await film.set(0, 85); await film.wait(1.4); },
      back: async (film) => { await film.set(0, 20); await film.wait(0.8); },
      edge: async (film) => { await film.press('Fresh egg white', 0.4); await film.set(0, 60); await film.wait(1); },
    },
  };
});
