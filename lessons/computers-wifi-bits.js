// A phone is pulled away from the router. Each step of the wave is one of several points, and with distance the points that arrive turn into clouds.
visual('computers-wifi-bits', (stage) => {
  const NEAREST = 2, FARTHEST = 20, FEW = 0.05;
  let d = 3, bits = 2; // meters; bits in each step
  const side = (b = bits) => 2 ** (b / 2);
  // A model: 39 dB more signal than noise at 2 m, and 30 dB less for ten times the distance, as in a house with some walls.
  const snr = (m = d) => 10 ** ((39 - 30 * Math.log10(m / 2)) / 10);
  // The points stand in a square with a mean power of 1. half: half the way from one to the next. noise: how far one is thrown, in each direction.
  const half = (b = bits) => Math.sqrt(1.5 / (side(b) ** 2 - 1)), noise = (m = d) => Math.sqrt(0.5 / snr(m));
  /** The part under the bell curve beyond x (Abramowitz and Stegun 7.1.26). */
  function tail(x) { const z = x / Math.SQRT2, t = 1 / (1 + 0.3275911 * z); return 0.5 * t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429)))) * Math.exp(-z * z); }
  /** The part of the steps that are read as another point. */
  const wrong = (b = bits, m = d) => { const q = 2 * (1 - 1 / side(b)) * tail(half(b) / noise(m)); return 1 - (1 - q) ** 2; };
  const most = (m = d) => [8, 6, 4, 2].find((b) => wrong(b, m) < FEW) ?? 2;
  // 150 steps, the same each time: which point was meant, and where the noise throws it.
  let seed = 99;
  const lot = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const sent = Array.from({ length: 150 }, () => { const r = Math.sqrt(-2 * Math.log(lot())), a = TAU * lot(); return { i: lot(), j: lot(), x: r * Math.cos(a), y: r * Math.sin(a) }; });

  const W = 360, H = 318, HALL = 34, X = (m) => 46 + (m - NEAREST) / (FARTHEST - NEAREST) * 290, CX = 128, CY = 196, UNIT = 84;
  const svg = stage.svg(W, H, 'A phone at some distance from a router, and a square of points with what arrives at the phone');
  svg.add('path', { d: `M30 ${HALL}H346`, class: 'grid' });
  svg.add('rect', { x: 3, y: HALL - 3, width: 28, height: 12, rx: 4, class: 'd area bold' }); svg.add('path', { d: `M9 ${HALL - 3}V${HALL - 16}M25 ${HALL - 3}V${HALL - 16}`, class: 'd bold' });
  const waves = svg.group(), phone = svg.group(), name = svg.add('text', { y: HALL + 34, class: 'middle e strong' });
  phone.add('circle', { cx: 0, cy: 0, r: 22, class: 'e halo' }); phone.add('rect', { x: -8, y: -14, width: 16, height: 28, rx: 4, class: 'e bold', style: 'fill:var(--card)' }); phone.add('path', { d: 'M-3 9h6', class: 'e' });
  const cut = svg.add('clipPath', { id: 'wifi-bits-square' });
  cut.append(svg.add('rect', { x: CX - 116, y: CY - 116, width: 232, height: 232, rx: 8 }));
  svg.add('rect', { x: CX - 116, y: CY - 116, width: 232, height: 232, rx: 8, class: 'f' });
  const grid = svg.add('path', { class: 'grid' }), cloud = svg.group({ 'clip-path': 'url(#wifi-bits-square)' }), aims = svg.add('path', { class: 'a bold' });
  // To the right: the first step as a wave, as it is meant.
  const ray = svg.add('path', { class: 'e bold' }), mark = svg.add('circle', { r: 7, class: 'e bold' });
  svg.add('text', { x: 308, y: 102, class: 'middle' }, 'one step:');
  const wave = svg.add('path', { class: 'e bold' }), word = svg.add('text', { x: 308, y: 200, class: 'middle e strong', style: 'font-family:var(--mono)' });
  svg.add('path', { d: 'M268 146H348', class: 'grid' });
  const note = [0, 1].map((k) => svg.add('text', { x: 308, y: 232 + k * 18, class: 'middle' }));
  const code = (v, n) => (v ^ (v >> 1)).toString(2).padStart(n, '0'); // neighbors differ in one bit (Gray code)
  function draw() {
    const n = side(), h = half(), s = noise(), at = (k) => (2 * k - n + 1) * h;
    svg.set(phone.root, { transform: `translate(${X(d)} ${HALL})` });
    svg.set(name, { x: limit(X(d), 30, 332) }, `${say(d)} m`);
    waves.clear();
    for (let k = 1, x = 46 + 10; x < X(d) - 26; k++, x += 17) waves.add('path', { d: `M${x} ${HALL - 9}Q${x + 6} ${HALL} ${x} ${HALL + 9}`, class: 'd bold', style: `stroke-opacity:${round(Math.max(0.18, 1 - k * 0.055), 2)}` });
    let lines = '', crosses = '';
    const edge = 116 / UNIT, arm = n > 8 ? 1.6 : n > 4 ? 3 : 5;
    for (let k = 1; k < n; k++) { const p = UNIT * (2 * k - n) * h; lines += `M${round(CX + p, 1)} ${CY - 116}V${CY + 116}M${CX - 116} ${round(CY + p, 1)}H${CX + 116}`; }
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) crosses += `M${round(CX + UNIT * at(i) - arm, 1)} ${round(CY - UNIT * at(j), 1)}h${2 * arm}m${-arm} ${-arm}v${2 * arm}`;
    svg.set(grid, { d: lines }); svg.set(aims, { d: crosses, style: n > 8 ? 'stroke-width:1.2' : '' });
    cloud.clear();
    for (const p of sent) {
      const i = Math.floor(p.i * n), j = Math.floor(p.j * n), x = at(i) + s * p.x, y = at(j) + s * p.y;
      const read = (v) => limit(Math.round((v / h + n - 1) / 2), 0, n - 1), ok = read(x) === i && read(y) === j;
      if (Math.abs(x) < edge && Math.abs(y) < edge) cloud.add('circle', { cx: CX + UNIT * x, cy: CY - UNIT * y, r: 2.6, class: `${ok ? 'd' : 'c'} solid plain` });
    }
    const i = Math.floor(sent[2].i * n), j = Math.floor(sent[2].j * n), x = at(i), y = at(j), high = Math.hypot(x, y) * 26, turn = Math.atan2(y, x);
    svg.set(ray, { d: `M${CX} ${CY}L${round(CX + UNIT * x, 1)} ${round(CY - UNIT * y, 1)}` }); svg.set(mark, { cx: CX + UNIT * x, cy: CY - UNIT * y });
    svg.set(wave, { d: Array.from({ length: 41 }, (_, k) => `${k ? 'L' : 'M'}${268 + k * 2} ${round(146 - high * Math.cos(TAU * 2 * k / 40 + turn), 1)}`).join('') });
    svg.set(word, {}, code(i, bits / 2) + code(j, bits / 2));
    svg.set(note[0], {}, 'these bits in');
    svg.set(note[1], {}, 'one wave');
  }
  stage.drawn(draw);
  const set = (v) => { d = limit(Math.round(v), NEAREST, FARTHEST); };
  stage.handle({ at: () => [X(d), HALL], way: 'sideways', to: (x) => set(NEAREST + (x - 46) / 290 * (FARTHEST - NEAREST)), axes: [{ label: 'Distance in meters', min: NEAREST, max: FARTHEST, step: 1, get: () => d, set, say: (v) => `${v} m` }] });
  stage.numbers(() => { const w = wrong() * 100; return `[a:${4 ** (bits / 2)} points] | [c:misread] ${w < 0.5 ? 'under 1' : say(w, 0)}%`; });
  stage.stepper({ label: 'Bits in each step', min: 2, max: 8, step: 2, get: () => bits, set: (v) => { bits = v; } });
  const put = (m, b) => () => { d = m; bits = b; stage.update(); };
  return {
    checks: { close: () => !stage.held && bits === 8 && wrong() < FEW, away: () => !stage.held && bits === 8 && d >= 12, fit: () => !stage.held && d >= 12 && bits === most() && wrong() < FEW },
    solve: { close: put(3, 8), away: put(12, 8), fit: put(12, 4) },
    test: { wrong, most },
  };
});
