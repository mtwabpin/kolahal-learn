// A line through braking distances, and under it what is left over. The middle of the pattern below can be pulled: what it loses, the
// line above takes over as a bend. For each bend the rest of the curve is the best fit, so what is left over always adds up to 0.
visual('statistics-regression-left-over', (stage) => {
  const draws = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
  const random = draws(8), normal = () => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(TAU * random());
  // Invented drives: the brakes slow the car by 7 m/s each second, give or take. Speeds in km/h, distances in m.
  const SPEEDS = Array.from({ length: 34 }, (_, i) => 12 + i * 3.3), drives = SPEEDS.map((v) => [v, (v / 3.6) ** 2 / 14 + limit(normal(), -2, 2) * 1.5]);
  const U = (v) => (v - 66) / 55, n = drives.length, sum = (f) => drives.reduce((s, [v, d]) => s + f(U(v), d), 0);
  const mu = sum((u) => u) / n, uu = sum((u) => (u - mu) ** 2), total = sum((_, d) => (d - sum((_u, e) => e) / n) ** 2);
  /** The best line for what is left once the bend is taken away: [height, slope]. */
  function line(bend) {
    const m = sum((u, d) => d - bend * u * u) / n, slope = sum((u, d) => (u - mu) * (d - bend * u * u - m)) / uu;
    return [m - slope * mu, slope];
  }
  const curve = (bend) => { const [a, b] = line(bend); return (v) => a + b * U(v) + bend * U(v) ** 2; };
  const left = (bend) => drives.reduce((s, [v, d]) => s + (d - curve(bend)(v)) ** 2, 0);
  // Least squares for the bend: the sum is a parabola in it, so three values of it give its lowest place.
  const BEST = (() => { const [p, q, r] = [0, 1, 2].map(left); return 1 - (r - p) / (2 * (r - 2 * q + p)); })();
  const AWAY = line(0)[0] - line(1)[0]; // how far the middle of the curve goes down for a bend of 1
  let bend = 0;
  const missed = () => (v) => curve(BEST)(v) - curve(bend)(v), middle = () => missed()(66);

  const svg = stage.svg(360, 330, 'Above, braking distances at many speeds with a line through them. Below, how far each one is from the line');
  const over = stage.plot({ svg, x: [0, 130], y: [-10, 90], box: [34, 20, 350, 158], xStep: 20, yStep: 30, xSay: () => '' });
  const under = stage.plot({ svg, x: [0, 130], y: [-13, 15], box: [34, 184, 350, 304], xStep: 20, yStep: 5, xSay: () => '' });
  for (let v = 0; v <= 120; v += 20) svg.add('text', { x: over.X(v), y: 321, class: 'middle' }, v);
  svg.add('text', { x: 352, y: 176, class: 'end' }, 'speed in km/h: both pictures');
  svg.add('text', { x: 4, y: 12, class: 'd' }, 'braking distance in m');
  svg.add('text', { x: 4, y: 176, class: 'c' }, 'left over, in m');
  const sticks = over.inside.add('path', { class: 'c bold' }), model = over.curve(() => 0, 'd heavy', 10, 123);
  over.inside.add('path', { d: drives.map(([v, d]) => `M${round(over.X(v), 1)} ${round(over.Y(d), 1)}h0`).join(''), style: '--c:var(--text);stroke-width:6' });
  const below = under.inside.add('path', { class: 'c', style: 'stroke-width:2;stroke-opacity:.55' }), ends = under.inside.add('path', { class: 'c', style: 'stroke-width:7' });
  const pattern = under.curve(() => 0, 'b bold dashed', 10, 123);
  const halo = svg.add('circle', { cx: under.X(66), r: 14, class: 'b halo' }), grip = svg.add('circle', { cx: under.X(66), r: 8, class: 'b grip' });

  function draw() {
    const f = curve(bend);
    svg.set(sticks, { d: drives.map(([v, d]) => `M${round(over.X(v), 1)} ${round(over.Y(d), 1)}V${round(over.Y(f(v)), 1)}`).join('') });
    model.redo(f);
    svg.set(below, { d: drives.map(([v, d]) => `M${round(under.X(v), 1)} ${under.Y(0)}V${round(under.Y(d - f(v)), 1)}`).join('') });
    svg.set(ends, { d: drives.map(([v, d]) => `M${round(under.X(v), 1)} ${round(under.Y(d - f(v)), 1)}h0`).join('') });
    pattern.redo(missed());
    for (const e of [halo, grip]) svg.set(e, { cy: under.Y(middle()) });
  }
  stage.drawn(draw);
  stage.numbers(() => `$R^2$ ≈ ${say(1 - left(bend) / total, 3)} | [c:left over], typical size ≈ ${say(Math.sqrt(left(bend) / n), 1)} m`);
  const set = (v) => { bend = limit(Math.round(v), -6, 36); };
  stage.handle({ at: () => [under.X(66), under.Y(middle())], way: 'upright', to: (_x, y) => set(BEST + under.yAt(y) / AWAY),
    axes: [{ label: 'Bend of the line', min: -6, max: 36, step: 1, get: () => bend, set }] });
  const go = (v) => () => { bend = v; stage.update(); };
  return {
    checks: { flat: () => Math.abs(bend - BEST) <= 3, arch: () => bend >= 1.6 * BEST },
    solve: { flat: go(Math.round(BEST)), arch: go(30) },
  };
});
