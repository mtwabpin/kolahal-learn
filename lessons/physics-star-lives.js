// What a star's color says, and how it ends: a star stands on a chart of heat and brightness, and the finger takes it along its life.
visual('physics-star-lives', (stage) => {
  // For each star the stations of its life, rounded from models: temperature of the surface in K, light in Suns, age, and what it is.
  // The age is in the unit of the star. 'fast' at the end of a name's list means the last station is an explosion.
  const STARS = [
    { name: '0.2 Suns', unit: 'billion years', start: 0, end: 'A white dwarf', way: [
      [3250, 0.0045, 0, 'A red dwarf'], [3500, 0.008, 300, 'A red dwarf'], [4500, 0.018, 700, 'Slowly hotter'], [6500, 0.02, 850, 'Its hydrogen runs out'], [9000, 0.004, 900, 'It goes out'], [8000, 0.0006, 1000, 'A white dwarf']] },
    { name: '1 Sun', unit: 'billion years', start: 1, end: 'A white dwarf', way: [
      [5600, 0.7, 0, 'A young star'], [5772, 1, 4.6, 'The Sun today'], [5800, 1.7, 9, 'Still burning hydrogen'], [5000, 2.5, 11, 'It swells'], [4400, 25, 11.8, 'It swells'], [3600, 500, 12.1, 'A red giant'], [3050, 2600, 12.2, 'A red giant'],
      [4300, 1300, 12.2, 'It burns helium'], [4700, 60, 12.2, 'It burns helium'], [3900, 500, 12.3, 'A red giant again'], [3000, 4000, 12.3, 'A red giant again'], [9000, 5200, 12.3, 'Its shell blows away'], [40000, 4500, 12.3, 'Its shell blows away'], [95000, 900, 12.3, 'The bare core'], [70000, 4, 12.3, 'A white dwarf'], [30000, 0.12, 12.3, 'A white dwarf'], [14000, 0.006, 12.6, 'A white dwarf'], [8000, 0.0006, 13.5, 'A white dwarf']] },
    { name: '20 Suns', unit: 'million years', start: 0, end: 'A neutron star is left', way: [
      [35000, 45000, 0, 'A hot blue star'], [31000, 80000, 6, 'A hot blue star'], [25000, 110000, 8, 'Its hydrogen runs out'], [10000, 130000, 8.1, 'It swells'], [4500, 125000, 8.2, 'A red supergiant'], [3600, 140000, 9, 'It explodes: a supernova']] },
  ];
  const EACH = 24; // steps from station to station
  let which = 1, step = EACH;
  const star = () => STARS[which], last = () => (star().way.length - 1) * EACH;
  /** A smooth line through b and c, with a before and d after them. */
  const smooth = (a, b, c, d, f) => b + f * ((c - a) / 2 + f * (a - 2.5 * b + 2 * c - d / 2 + f * (1.5 * (b - c) + (d - a) / 2)));
  /** Where the star [k] is after [s] steps: { t, l, age, words, r }, r in radii of the Sun. */
  function life(k, s) {
    const way = STARS[k].way, i = Math.min(Math.floor(s / EACH), way.length - 2), f = s / EACH - i, a = way[i], b = way[i + 1];
    const p = way[Math.max(i - 1, 0)], q = way[Math.min(i + 2, way.length - 1)], mix = (n) => Math.exp(smooth(...[p, a, b, q].map((o) => Math.log(o[n])), f)), t = mix(0), l = mix(1);
    return { t, l, age: a[2] + (b[2] - a[2]) * f, words: (f > 0.5 ? b : a)[3], r: Math.sqrt(l) * (5772 / t) ** 2 };
  }
  // The color of a glowing body, as an eye used to daylight sees it. In between it is mixed.
  const COLORS = [[2500, 255, 140, 50], [3500, 255, 180, 98], [4500, 255, 213, 160], [5800, 255, 240, 226], [7500, 225, 232, 255], [10000, 200, 215, 255], [20000, 170, 194, 255], [100000, 155, 180, 255]];
  function color(t) {
    const i = limit(COLORS.findIndex((c) => c[0] >= t), 1, COLORS.length - 1), a = COLORS[i - 1], b = COLORS[i], f = limit(Math.log(t / a[0]) / Math.log(b[0] / a[0]), 0, 1);
    return `rgb(${[1, 2, 3].map((n) => Math.round(a[n] + (b[n] - a[n]) * f)).join(' ')})`;
  }

  const W = 360, H = 300, LEFT = 40, RIGHT = 338, TOP = 34, BOTTOM = 236;
  const X = (t) => LEFT + Math.log(100000 / t) / Math.log(40) * (RIGHT - LEFT), Y = (l) => BOTTOM - (Math.log10(l) + 4) / 10 * (BOTTOM - TOP);
  const svg = stage.svg(W, H, 'A chart of stars: hot ones on the left and cool ones on the right, bright ones at the top and faint ones at the bottom');
  svg.add('rect', { width: W, height: H, rx: 14, style: 'fill:#0d1024;stroke:none' });
  const PALE = 'fill:#aab0cc;stroke:none', words = (x, y, t, c = 'middle', style = PALE) => svg.add('text', { x, y, class: c, style }, t);
  // The colors along the bottom.
  const defs = svg.add('linearGradient', { id: 'star-lives-colors' }), SVGS = 'http://www.w3.org/2000/svg';
  for (let k = 0; k <= 12; k++) { const s = document.createElementNS(SVGS, 'stop'), t = 100000 / 40 ** (k / 12); s.setAttribute('offset', k / 12); s.setAttribute('stop-color', color(t)); defs.append(s); }
  svg.add('rect', { x: LEFT, y: BOTTOM + 14, width: RIGHT - LEFT, height: 12, rx: 6, style: 'fill:url(#star-lives-colors);stroke:none' });
  for (const [t, n] of [[60000, '60 000 K'], [20000, '20 000'], [10000, '10 000'], [6000, '6000'], [3000, '3000']]) words(X(t), BOTTOM + 44, n);
  words(LEFT, BOTTOM + 60, 'hotter', ''); words(RIGHT, BOTTOM + 60, 'cooler', 'end');
  for (const l of [-2, 0, 2, 4]) svg.add('line', { x1: LEFT, x2: RIGHT, y1: Y(10 ** l), y2: Y(10 ** l), style: 'stroke:#fff;stroke-opacity:.1' });
  for (const [l, n] of [[1, '1'], [100, '100'], [10000, '10⁴'], [0.01, '0.01']]) words(LEFT - 6, Y(l) + 4, n, 'end');
  words(10, 20, 'light, in Suns', '');
  // Most stars are on this band, while they burn hydrogen.
  svg.add('path', { d: `M${X(45000)} ${Y(3e5)}C${X(20000)} ${Y(5000)} ${X(11000)} ${Y(8)} ${X(6000)} ${Y(1.1)}S${X(3400)} ${Y(0.02)} ${X(2900)} ${Y(0.0008)}`, style: 'stroke:#fff;stroke-opacity:.09;stroke-width:22' });
  const track = svg.add('path', { style: 'stroke:#fff;stroke-opacity:.45;stroke-width:1.5;stroke-dasharray:3 5' }), gone = svg.add('path', { style: 'stroke:#fff;stroke-opacity:.8;stroke-width:2' });
  const burst = svg.add('path', { style: 'stroke:#ffe9b0;stroke-width:3' }), shell = svg.add('circle', { style: 'stroke:#8fd6c8;stroke-width:4;stroke-opacity:.6' });
  const ball = svg.add('circle', { style: 'stroke:none' }), halo = svg.add('circle', { style: 'stroke:#fff;stroke-opacity:.6' });

  const place = (s) => { const { t, l } = life(which, s); return [X(t), Y(l)]; };
  const line = (a, b) => { let d = ''; for (let s = a; s <= b; s += 3) d += `${s > a ? 'L' : 'M'}${place(s).map((n) => n.toFixed(1)).join(' ')}`; return d; };
  function draw() {
    const now = life(which, step), [x, y] = place(step), over = which === 2 && step === last();
    // Not to scale: a star 100 times as wide is drawn 2.5 times as wide.
    const r = over ? 3 : 8 * now.r ** 0.2;
    svg.set(track, { d: line(0, last()) });
    svg.set(gone, { d: line(0, step) });
    svg.set(ball, { cx: x, cy: y, r, style: `fill:${over ? '#cfe0ff' : color(now.t)};stroke:none` });
    svg.set(halo, { cx: x, cy: y, r: Math.max(r + 5, 14) });
    svg.set(burst, { d: over ? Array.from({ length: 14 }, (_, i) => { const a = i / 14 * TAU, b = i % 2 ? 27 : 36; return `M${x + 18 * Math.cos(a)} ${y + 18 * Math.sin(a)}L${x + b * Math.cos(a)} ${y + b * Math.sin(a)}`; }).join('') : '' });
    const blown = which === 1 && now.words.startsWith('Its shell') || now.words === 'The bare core';
    svg.show(shell, blown);
    svg.set(shell, { cx: x, cy: y, r: 22 });
  }
  stage.drawn(draw);
  stage.numbers(() => {
    const now = life(which, step), over = which === 2 && step === last(), d = now.age < 20 ? 1 : 0;
    const wide = now.r >= 20 ? round(now.r / 10, 0) * 10 : round(now.r, now.r < 0.1 ? 2 : 1);
    return `**${step === last() && which !== 2 ? star().end : now.words}** | ${over ? star().end : `≈ ${say(round(now.t / (now.t >= 20000 ? 1000 : 10), 0) * (now.t >= 20000 ? 1000 : 10), 0)} K | ≈ ${say(wide)} × as wide as the Sun`} | after ≈ ${say(now.age, d)} ${star().unit}`;
  });
  stage.handle({
    at: () => place(step),
    // The nearest place on the way, but not too far from the one where it is: some parts of the way are close to others.
    to: (x, y) => {
      let best = step, least = Infinity;
      for (let s = Math.max(0, step - 5 * EACH); s <= Math.min(last(), step + 5 * EACH); s++) { const [px, py] = place(s), d = Math.hypot(px - x, py - y) + Math.abs(s - step) * 0.02; if (d < least - 1e-6) [best, least] = [s, d]; }
      step = best;
    },
    axes: [{ label: 'The life of the star, in steps', min: 0, max: 17 * EACH, step: 4, get: () => step, set: (v) => { step = limit(Math.round(v), 0, last()); }, say: () => life(which, step).words }],
  });
  stage.choice({ label: 'The mass of the star at its birth', options: STARS.map((s) => s.name), get: () => which, set: (i) => { if (i !== which) [which, step] = [i, STARS[i].start * EACH]; } });
  const end = (k) => () => which === k && step >= last() - 6, to = (k, s) => () => { which = k; step = s ?? last(); stage.update(); };
  return {
    checks: { coolest: () => which === 1 && life(1, step).t < 3150, dwarf: end(1), large: () => which === 2 && step === last(), small: end(0) },
    solve: { coolest: to(1, 6 * EACH), dwarf: to(1), large: to(2), small: to(0) },
  };
});
