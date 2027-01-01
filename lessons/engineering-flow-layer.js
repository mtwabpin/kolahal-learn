// Air along a flat plate. A probe goes anywhere in the layer where the plate slows the air: Blasius' solution of the boundary layer equations.
visual('engineering-flow-layer', (stage) => {
  const NU = 1.5e-5, RHO = 1.2; // air at 20 °C
  let U = 1, x = 0.5, y = 8; // m/s, m, mm
  // f''' + f f''/2 = 0, in steps of 0.02 with the known slope at the wall. f' is the speed as a part of U.
  const STEP = 0.02, WALLSLOPE = 0.332057, F = [[0, 0]];
  {
    let s = [0, 0, WALLSLOPE];
    const d = ([a, b, c]) => [b, c, -a * c / 2], on = (p, q, h) => p.map((v, i) => v + q[i] * h);
    for (let i = 0; i < 450; i++) {
      const k1 = d(s), k2 = d(on(s, k1, STEP / 2)), k3 = d(on(s, k2, STEP / 2)), k4 = d(on(s, k3, STEP));
      s = s.map((v, j) => v + STEP / 6 * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]));
      F.push([s[0], s[1]]);
    }
  }
  const look = (eta, k) => { const i = eta / STEP, n = Math.floor(i); if (n >= 449) return k ? 1 : eta - 9 + F[450][0]; return F[n][k] + (F[n + 1][k] - F[n][k]) * (i - n); };
  const unit = (at) => Math.sqrt(NU * at / U) * 1000; // mm for each 1 of eta
  const part = (at, mm) => (at < 1e-6 ? (mm > 0 ? 1 : 0) : look(mm / unit(at), 1));
  const thick = (at) => 4.91 * unit(at); // where the speed is 99%
  const drag = (at) => WALLSLOPE * RHO * U * U / Math.sqrt(U * at / NU) * 1000; // mPa

  const W = 360, H = 250, LEFT = 24, LONG = 262, FLOOR = 214, MM = 8.2, X = (m) => LEFT + m * LONG, Y = (mm) => FLOOR - mm * MM;
  const svg = stage.svg(W, H, 'Air flows along a flat plate. Near the plate it is slower. A probe shows how fast it is at one place');
  svg.add('path', { d: `M${LEFT} ${FLOOR}H${X(1)}V${FLOOR + 8}H${LEFT + 12}Z`, class: 'f solid' });
  for (const m of [0, 0.25, 0.5, 0.75, 1]) svg.add('text', { x: X(m), y: FLOOR + 27, class: 'middle' }, m === 1 ? '1 m' : m);
  const layer = svg.add('path', { class: 'a area plain', style: 'fill-opacity:.13' }), edge = svg.add('path', { class: 'a dashed' });
  const clip = svg.add('clipPath', { id: 'flow-layer-air' });
  clip.append(svg.add('rect', { x: 0, y: 24, width: W, height: FLOOR - 24 }));
  const smoke = svg.group({ 'clip-path': 'url(#flow-layer-air)' }), lines = Array.from({ length: 16 }, () => smoke.add('path', { class: 'a', style: 'stroke-opacity:.55' }));
  const shape = svg.add('path', { class: 'b bold' }), base = svg.add('path', { class: 'b' }), rays = Array.from({ length: 9 }, () => svg.arrow('b'));
  const halo = svg.add('circle', { r: 14, class: 'b halo' }), grip = svg.add('circle', { r: 8, class: 'b grip' });
  svg.add('text', { x: 356, y: 16, class: 'end' }, 'heights drawn 31 times as large');

  // Lines of smoke let go at the front edge at equal times. Each bit keeps its stream function, ψ = √(νUx) f(η).
  const HEIGHTS = [0.15, 0.4, 0.8, 1.3, 2, 2.8, 3.7, 4.8, 6, 7.5, 9.5, 12, 15, 19, 23.5];
  let made = 0, ways = [], phase = 0;
  const etaOf = (f) => { let a = 0, b = 450; if (f >= F[450][0]) return 9 + f - F[450][0]; while (b - a > 1) { const c = (a + b) >> 1; if (F[c][0] > f) b = c; else a = c; } return (a + (f - F[a][0]) / (F[b][0] - F[a][0])) * STEP; };
  function prepare() {
    if (made === U) return;
    made = U;
    ways = HEIGHTS.map((h) => {
      const way = [[0, h, 0]];
      let t = 0;
      for (let i = 1; i <= 50; i++) {
        const at = i / 50, eta = etaOf(h / unit(at)); // ψ = U h, so f = U h / √(νUx) = h / unit
        t += 0.02 / (U * (look(eta, 1) + (way[i - 1][3] ?? 1)) / 2);
        way.push([at, eta * unit(at), t, look(eta, 1)]);
      }
      return way;
    });
  }
  const GAP = 0.13; // seconds between two lines at 1 m/s
  function draw() {
    prepare();
    const rim = Array.from({ length: 41 }, (_, k) => `${round(X(k / 40), 1)} ${round(Y(thick(k / 40)), 1)}`).join('L');
    svg.set(layer, { d: `M${rim}L${X(1)} ${FLOOR}H${LEFT}Z` });
    svg.set(edge, { d: `M${rim}` });
    lines.forEach((line, n) => {
      const t = (n + phase) * GAP / U, d = [];
      for (const way of ways) {
        const i = way.findIndex((q) => q[2] > t);
        if (i < 1) continue;
        const q = (t - way[i - 1][2]) / (way[i][2] - way[i - 1][2]);
        d.push(`${round(X(way[i - 1][0] + 0.02 * q), 1)} ${round(Y(way[i - 1][1] + (way[i][1] - way[i - 1][1]) * q), 1)}`);
      }
      svg.show(line, d.length > 1);
      svg.set(line, { d: d.length > 1 ? `M${d.join('L')}` : '' });
    });
    const LENGTH = 58, px = X(x), top = Math.min(22, Math.max(thick(x) * 1.3, y));
    svg.set(base, { d: `M${px} ${FLOOR}V${Y(top)}` });
    svg.set(shape, { d: `M${Array.from({ length: 41 }, (_, k) => { const mm = top * k / 40; return `${round(px + LENGTH * part(x, mm), 1)} ${round(Y(mm), 1)}`; }).join('L')}` });
    rays.forEach((ray, k) => { const mm = top * (k + 1) / 9; ray.to(px, Y(mm), px + LENGTH * part(x, mm), Y(mm), 6); });
    for (const e of [halo, grip]) svg.set(e, { cx: px, cy: Y(y) });
  }
  stage.motion((s) => { phase = (phase + s * U * 1.3) % 1; draw(); }, { held: false });
  stage.drawn(draw);
  stage.numbers(() => `[b:Probe] ${say(x)} m along, ${say(y, 1)} mm up: ${say(part(x, y) * 100, 0)}% of U | [a:δ] here ≈ ${say(thick(x), 1)} mm`);
  const setX = (m) => { x = limit(snap(m, 0.05), 0.05, 1); }, setY = (mm) => { y = limit(snap(mm, 0.5), 0, 22); };
  stage.handle({
    at: () => [X(x), Y(y)], to: (px, py) => { setX((px - LEFT) / LONG); setY((FLOOR - py) / MM); },
    axes: [{ label: 'The probe, along the plate', min: 0.05, max: 1, step: 0.05, get: () => x, set: setX, say: (m) => `${say(m)} meters from the front edge` },
      { label: 'The probe, above the plate', min: 0, max: 22, step: 0.5, get: () => y, set: setY, say: (mm) => `${say(mm)} millimeters, ${say(part(x, mm) * 100, 0)}% of the speed` }],
  });
  let sliding = false;
  stage.controls.addEventListener('pointerdown', () => { sliding = true; });
  for (const e of ['pointerup', 'pointercancel']) stage.controls.addEventListener(e, () => { sliding = false; stage.update(); });
  stage.slider({ label: 'Speed of the air', letter: 'U', color: 'a', min: 1, max: 5, step: 0.25, get: () => U, set: (q) => { U = q; }, say: (q) => `${say(q)} m/s` });
  const go = (u, m, mm) => () => { U = u; x = m; y = mm; stage.update(); }, free = () => !stage.held && !sliding;
  return {
    checks: {
      wall: () => free() && y === 0,
      edge: () => free() && U === 1 && x === 1 && Math.abs(y - thick(1)) <= 0.8,
      thin: () => free() && U === 4,
    },
    solve: { wall: go(1, 0.5, 0), edge: go(1, 1, 19), thin: go(4, 1, 9.5) },
  };
});
