// Why a rainbow stands at 42°: the finger takes one ray of sunlight over a drop, and each ray leaves a mark at the angle at which it comes out. The marks pile up.
// The path is calculated from Snell's law for red and for violet light. The colors of light are fixed ones here.
visual('earth-drop-rays', (stage) => {
  const LIGHT = [{ n: 1.3310, color: '#e5483f' }, { n: 1.3435, color: '#8a5bd0' }], DEG = 360 / TAU, MOST = 98; // rays are counted in hundredths of the drop's radius
  let ray = 30, twice = 0; // where the ray comes in: 0 is the middle, 98 almost the edge
  const marks = [new Set(), new Set()]; // the rays that were tried, for one reflection and for two
  /** The angle between the light that comes out and the way back to the Sun, in degrees. */
  const out = (k, n, two) => { const i = Math.asin(k / 100), r = Math.asin(k / 100 / n); return (two ? Math.PI - 6 * r + 2 * i : 4 * r - 2 * i) * DEG; };

  const W = 360, H = 326, CX = 262, CY = 78, R = 70, X0 = 24, BASE = 296, PX = 3.6, TALL = 7.5;
  const svg = stage.svg(W, H, 'A ray of sunlight in a round drop of water. Below, marks for the angles at which rays came out');
  const side = () => (twice ? -1 : 1), entry = () => CY - side() * ray / 100 * R;
  svg.add('circle', { cx: CX, cy: CY, r: R, class: 'a area' });
  svg.add('text', { x: W - 4, y: 18, class: 'a end' }, 'drop');
  const middle = svg.add('path', { class: 'f dashed' });
  const paths = LIGHT.map(({ color }) => svg.add('path', { style: `stroke:${color};stroke-width:2.5;stroke-linejoin:round` }));
  const white = svg.add('path', { class: 'b', style: 'stroke-width:4' });
  const grip = [svg.add('circle', { cx: X0, r: 14, class: 'b halo' }), svg.add('circle', { cx: X0, r: 8, class: 'b grip' })];
  const fromSun = svg.add('text', { x: 46 }, 'from the Sun');
  const toEye = svg.add('text', {}, 'to the eye');
  // The marks: a small block for each ray that came out at this angle.
  svg.add('path', { d: `M16 ${BASE}H${16 + 90 * PX}`, class: 'axis' });
  for (const v of [0, 20, 42, 50, 70, 90]) {
    svg.add('path', { d: `M${16 + v * PX} ${BASE}v5`, class: 'axis' });
    svg.add('text', { x: 16 + v * PX, y: BASE + 23, class: `middle${v === 42 || v === 50 ? ' strong' : ''}` }, `${v}°`);
  }
  const piles = LIGHT.map(({ color }) => svg.add('path', { style: `fill:${color};stroke:none` }));
  const now = svg.add('path', { class: 'b solid plain' });

  /** The way of a ray through the drop: the points where it meets the edge, and then on for a while. */
  function way(n) {
    const b = ray / 100, i = Math.asin(b), r = Math.asin(b / n), points = [];
    let a = Math.PI - i; // where it comes in, as an angle from the middle, up is plus
    for (let k = 0; k < (twice ? 4 : 3); k++) { points.push([CX + R * Math.cos(a), CY - side() * R * Math.sin(a)]); a -= Math.PI - 2 * r; }
    const [x, y] = points.at(-1), d = out(ray, n, twice) / DEG;
    // It comes out below the drop's middle on the left, for a person who stands there.
    const far = Math.min(260, (214 - y) / Math.max(Math.sin(d), 0.02));
    points.push([x - far * Math.cos(d), y + far * Math.sin(d)]);
    return points;
  }
  const ends = () => LIGHT.map(({ n }) => out(ray, n, twice));
  function draw() {
    const y = entry(), all = LIGHT.map(({ n }) => way(n)), [sx, sy] = all[0][0];
    svg.set(white, { d: `M${X0} ${y}H${sx}` });
    for (const e of grip) svg.set(e, { cy: y });
    svg.set(middle, { d: `M${CX - R} ${CY}H${CX + R}` });
    all.forEach((p, k) => svg.set(paths[k], { d: `M${p.map(([a, b]) => `${round(a, 1)} ${round(b, 1)}`).join('L')}` }));
    svg.show(toEye, ray >= 20 && !twice);
    const [ex, ey] = all[0].at(-1), steep = ends()[0] > 30;
    svg.set(toEye, { x: Math.max(ex, 4) + (steep ? 22 : 0), y: ey + (steep ? 3 : 17) });
    svg.set(fromSun, { y: y < 26 ? y + 18 : y - 9 });
    const angles = ends();
    piles.forEach((e, k) => {
      const high = {};
      let d = '';
      for (const two of [0, 1]) for (const m of marks[two]) {
        const a = Math.floor(out(m, LIGHT[k].n, two));
        if (a >= 90) continue;
        high[a] = (high[a] ?? 0) + 1;
        d += `M${round(16 + a * PX + k * 1.7, 1)} ${BASE - 1 - (high[a] - 1) * TALL}v${1 - TALL}h1.6v${TALL - 1}z`;
      }
      svg.set(e, { d });
    });
    const x = 16 + limit(angles[0], 0, 90) * PX;
    svg.show(now, angles[0] <= 90);
    svg.set(now, { d: `M${x} ${BASE + 1}l5 8h-10z` });
  }
  const tried = (from, to) => { for (let k = Math.min(from, to); k <= Math.max(from, to); k++) if (k > 0) marks[twice].add(k); };
  tried(ray, ray);
  stage.drawn(draw);
  stage.numbers(() => { const [r, v] = ends(); return r > 90 ? 'This ray goes out on the far side, away from the person' : `comes out at: [c:red] ${say(r, 1)}° | [e:violet] ${say(v, 1)}°`; });
  const put = (v) => { const to = Math.round(limit(v, 0, MOST)); tried(ray, to); ray = to; };
  stage.handle({
    at: () => [X0, entry()], way: 'upright', to: (x, y) => put((CY - y) * side() / R * 100),
    axes: [{ label: 'Where the ray meets the drop', min: 0, max: MOST, step: 1, get: () => ray, set: put, say: (v) => `${v}% of the way from the middle to the edge` }],
  });
  stage.choice({ label: 'How often the light is reflected in the drop', options: ['Reflected once', 'Twice'], get: () => twice, set: (i) => { twice = i; tried(ray, ray); } });
  const go = (t, ...to) => () => { twice = t; for (const k of to) put(k); stage.update(); };
  return {
    checks: { steepest: () => !twice && ends()[0] > 42.2 && !stage.held, all: () => marks[0].size >= 90 && !stage.held, second: () => !!twice && ends()[0] < 50.6 && marks[1].size >= 30 && !stage.held },
    solve: { steepest: go(0, 86), all: go(0, 0, MOST), second: go(1, 40, 95) },
    film: {
      all: async (film) => { await film.set(0, 0); await film.set(0, MOST); },
      second: async (film) => { await film.press('Twice'); await film.set(0, 40); await film.set(0, 95); },
    },
  };
});
