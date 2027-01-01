// A hot ball cut in half, in cooler air or water: the temperature from side to side, from the exact series for a sphere.
visual('engineering-walls-ball', (stage) => {
  const HOT = 80, COLD = 20; // °C
  const CASES = [['Iron, air', 80.2, 22.8e-6, 20], ['Iron, water', 80.2, 22.8e-6, 2000], ['Tomato', 0.59, 0.141e-6, 2000]]; // k, k/(ρc), h
  let kind = 0, r = 30, share = 20; // mm, and % of the heat given off
  const k = () => CASES[kind][1], alpha = () => CASES[kind][2], h = () => CASES[kind][3];
  const biot = () => h() * r / 3000 / k(); // with V/A = r/3
  // θ = Σ A sin(λx)/(λx) exp(−λ² Fo), where 1 − λ cot λ = h r / k. The roots lie one in each (nπ, nπ + π).
  let made = '', roots = [];
  function prepare() {
    if (made === `${kind} ${r}`) return;
    made = `${kind} ${r}`;
    const full = biot() * 3;
    roots = Array.from({ length: 120 }, (_, n) => {
      let a = n * Math.PI + 1e-9, b = (n + 1) * Math.PI - 1e-9;
      for (let i = 0; i < 50; i++) { const c = (a + b) / 2; if (1 - c / Math.tan(c) < full) a = c; else b = c; }
      const l = (a + b) / 2, s = Math.sin(l), c = Math.cos(l), A = 4 * (s - l * c) / (2 * l - Math.sin(2 * l));
      return [l, A, 3 * A * (s - l * c) / l ** 3];
    });
  }
  const mean = (fo) => roots.reduce((s, [l, , B]) => s + B * Math.exp(-l * l * fo), 0);
  const at = (x, fo) => (fo <= 0 ? 1 : roots.reduce((s, [l, A]) => s + A * (x < 1e-6 ? 1 : Math.sin(l * x) / (l * x)) * Math.exp(-l * l * fo), 0));
  /** The time, as α t / r², when this share of the heat is gone. */
  function when() {
    if (!share) return 0;
    let a = 0, b = 20 + 3 / biot();
    for (let i = 0; i < 50; i++) { const c = (a + b) / 2; if (mean(c) > 1 - share / 100) a = c; else b = c; }
    return (a + b) / 2;
  }
  const seconds = (fo) => fo * (r / 1000) ** 2 / alpha();
  const clock = (s) => (s < 100 ? `${say(s, s < 10 ? 1 : 0)} s` : s < 6000 ? `${say(s / 60, s < 600 ? 1 : 0)} min` : `${say(s / 3600, 1)} h`);

  const W = 360, H = 306, BASE = 142, LEFT = 34, MM = 3.3, CX = LEFT + 45 * MM;
  const svg = stage.svg(W, H, 'Half of a hot ball in a cooler fluid, colored by its temperature. Below, the temperature from one side of the ball to the other');
  svg.add('rect', { x: LEFT, y: 4, width: 90 * MM, height: BASE - 4, class: 'a area plain', style: 'fill-opacity:.1' });
  const glow = svg.add('radialGradient', { id: 'walls-ball-glow', gradientUnits: 'userSpaceOnUse', cx: CX, cy: BASE, r: 100 });
  const stops = Array.from({ length: 17 }, (_, i) => { const e = document.createElementNS('http://www.w3.org/2000/svg', 'stop'); e.setAttribute('offset', i / 16); glow.append(e); return e; });
  const ball = svg.add('path', { class: 'f bold', style: 'fill:url(#walls-ball-glow)' });
  const halo = svg.add('circle', { cy: BASE, r: 14, class: 'e halo' }), grip = svg.add('circle', { cy: BASE, r: 8, class: 'e grip' });
  const plot = stage.plot({ svg, x: [0, 90], y: [10, 90], box: [LEFT, 176, LEFT + 90 * MM, 286], xStep: 15, yStep: 20, xSay: (v) => say(Math.abs(v - 45)) });
  svg.add('text', { x: 4, y: 168 }, '°C');
  svg.add('text', { x: LEFT + 90 * MM, y: 168, class: 'end' }, 'mm from the middle');
  plot.inside.add('path', { d: `M${LEFT} ${plot.Y(COLD)}H${LEFT + 90 * MM}`, class: 'a', style: 'stroke-opacity:.7' });
  const rule = plot.curve(() => NaN, 'e bold dashed'), line = plot.curve(() => NaN, 'c bold'), edges = plot.inside.add('path', { class: 'f' });
  let middle = HOT, skin = HOT, time = 0;
  function draw() {
    prepare();
    const fo = when(), R = r * MM, deg = (q) => COLD + (HOT - COLD) * q, list = Array.from({ length: 33 }, (_, i) => limit(at(i / 32, fo), 0, 1));
    [middle, skin, time] = [deg(list[0]), deg(list[32]), seconds(fo)];
    svg.set(ball, { d: `M${CX - R} ${BASE}A${R} ${R} 0 0 1 ${CX + R} ${BASE}Z` });
    svg.set(glow, { r: R });
    stops.forEach((e, i) => { e.style.stopColor = `color-mix(in srgb, var(--bad) ${Math.round(list[i * 2] * 100)}%, var(--info))`; });
    for (const e of [halo, grip]) svg.set(e, { cx: CX + R });
    const look = (mm) => { const x = Math.min(Math.abs(mm - 45) / r, 1) * 32, i = Math.min(Math.floor(x), 31); return deg(list[i] + (list[i + 1] - list[i]) * (x - i)); };
    line.redo(look, 45 - r, 45 + r);
    const lumped = deg(Math.exp(-3 * 3 * biot() * fo)); // the whole ball at one temperature: exp(−h A t / (ρ c V))
    rule.redo(() => lumped, 45 - r, 45 + r);
    svg.set(edges, { d: [-1, 1].map((s) => `M${plot.X(45 + s * r)} ${plot.Y(HOT)}V${plot.bottom}`).join('') });
  }
  stage.drawn(draw);
  stage.numbers(() => `Bi ${is(biot(), biot() < 0.01 ? 4 : biot() < 1 ? 3 : 1)} | after ${clock(time)} | [c:middle] ${say(middle, 0)} °C, [c:surface] ${say(skin, 0)} °C`);
  const size = (v) => { r = limit(Math.round(v), 8, 40); };
  stage.handle({
    at: () => [CX + r * MM, BASE], way: 'sideways', to: (x) => size((x - CX) / MM),
    axes: [{ label: 'Radius of the ball', min: 8, max: 40, step: 1, get: () => r, set: size, say: (v) => `${say(v)} mm` }],
  });
  stage.choice({ label: 'The ball and what is around it', options: CASES.map((c) => c[0]), get: () => kind, set: (i) => { kind = i; } });
  let sliding = false;
  stage.controls.addEventListener('pointerdown', () => { sliding = true; });
  for (const e of ['pointerup', 'pointercancel']) stage.controls.addEventListener(e, () => { sliding = false; stage.update(); });
  stage.slider({ label: 'Heat given off so far', color: 'c', min: 0, max: 95, step: 5, get: () => share, set: (v) => { share = v; }, say: (v) => `${v}%` });
  const go = (i, v, s) => () => { kind = i; if (v) r = v; share = s ?? share; stage.update(); }, free = () => !stage.held && !sliding;
  return {
    checks: {
      whole: () => free() && kind === 0 && share === 50,
      outside: () => free() && kind === 2 && share === 50,
      small: () => free() && kind === 1 && biot() <= 0.1,
    },
    solve: { whole: go(0, 0, 50), outside: go(2, 0, 50), small: go(1, 11) },
  };
});
