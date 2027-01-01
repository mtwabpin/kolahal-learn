// The ends of an integral in polar coordinates: a ray or an arc sweeps over an area, and what is seen on it are the ends of the inner integral.
visual('engineering-math-coord-sweep', (stage) => {
  const W = 360, H = 316, CX = 140, CY = 158, U = 62, R = 2, DEG = Math.PI / 180, GRIP = 2.42; // 62 units are 1
  let way = 0, phi = -75, r = 0.5; // the ray's angle in degrees, and the arc's distance

  // ---- The numbers: the area lies in the circle r = 2, to the right of the line x = 1 ----
  const half = (q) => (q <= 1 ? 0 : Math.acos(Math.min(1, 1 / q))); // an arc is in the area from -half to +half
  const ray = () => (Math.abs(phi) >= 60 ? null : [1 / Math.cos(phi * DEG), R]);
  /** What has been swept so far. */
  const swept = () => {
    if (way) { const q = Math.min(r, R); return q <= 1 ? 0 : q * q * half(q) - Math.sqrt(q * q - 1); }
    const a = limit(phi, -60, 60) * DEG;
    return 2 * (a + Math.PI / 3) - (Math.tan(a) + Math.sqrt(3)) / 2;
  };
  const turn = (a) => { phi = limit(snap(a, 1), -80, 80); for (const g of [-60, 0, 60]) if (Math.abs(phi - g) < 3) phi = g; };
  const pull = (q) => { r = limit(snap(q, 0.01), 0.3, 2.3); for (const g of [Math.SQRT2, R]) if (Math.abs(r - g) < 0.08) r = g; };

  // ---- The drawing ----
  const at = (q, a) => [CX + q * U * Math.cos(a), CY - q * U * Math.sin(a)], path = (list) => `M${list.map((p) => p.map((n) => n.toFixed(1)).join(' ')).join('L')}`, line = (n, g) => Array.from({ length: n + 1 }, (_, k) => g(k / n));
  const arc = (q, a, b) => line(24, (t) => at(q, a + (b - a) * t));
  const svg = stage.svg(W, H, 'A circle, a line that cuts off a part at its right, and a ray or an arc that sweeps over this part');
  svg.add('circle', { cx: CX, cy: CY, r: R * U, class: 'f', style: 'stroke-width:1.5' });
  svg.add('path', { d: `M${CX - 135} ${CY}H${CX + 165}M${CX} ${CY + 148}V${CY - 148}`, class: 'axis' });
  svg.add('path', { d: `M${CX + U} ${CY + 148}V${CY - 148}`, class: 'f', style: 'stroke-width:1.5' });
  svg.add('text', { x: CX + U - 6, y: CY + 28, class: 'end' }, 'x = 1');
  svg.add('text', { x: CX - 104, y: CY - 104, class: 'middle' }, 'r = 2');
  const area = path([...arc(R, -Math.PI / 3, Math.PI / 3)]);
  svg.add('path', { d: `${area}Z`, class: 'b area', style: 'fill-opacity:.15' });
  const done = svg.add('path', { class: 'b area plain', style: 'fill-opacity:.55' });
  const all = svg.add('path', { class: 'e dashed' }), inner = svg.add('path', { class: 'c', style: 'stroke-width:6' }), ends = [0, 1].map(() => svg.add('circle', { r: 5, class: 'c dot' }));
  svg.add('circle', { cx: CX, cy: CY, r: 4, class: 'dot' });
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const hand = () => (way ? at(r, 0) : at(GRIP, phi * DEG));
  function draw() {
    let d = '', cut = null;
    if (way) {
      const q = Math.min(r, R), a = half(q);
      if (q > 1.001) d = `${path(arc(q, -a, a))}Z`;
      if (r > 1.001 && r <= R) cut = arc(r, -a, a);
      svg.set(all, { d: path(arc(r, -Math.PI, 0)) + path(arc(r, 0, Math.PI)) });
    } else {
      const b = limit(phi, -60, 60) * DEG, a = -Math.PI / 3;
      if (b > a + 1e-6) d = `${path([at(1 / Math.cos(a), a), ...arc(R, a, b), at(1 / Math.cos(b), b)])}Z`;
      if (ray()) cut = [at(ray()[0], phi * DEG), at(R, phi * DEG)];
      svg.set(all, { d: path([at(0, 0), at(GRIP - 0.2, phi * DEG)]) });
    }
    svg.show(done, d);
    svg.set(done, { d: d || 'M0 0' });
    for (const e of [inner, ...ends]) svg.show(e, cut);
    if (cut) { svg.set(inner, { d: path(cut) }); ends.forEach((e, k) => { const [cx, cy] = k ? cut.at(-1) : cut[0]; svg.set(e, { cx, cy }); }); }
    const [x, y] = hand();
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
  }
  stage.drawn(draw);
  stage.numbers(() => {
    const a = half(r) / DEG, end = way ? (r > 1 && r <= R ? `[c:Inside] from ${say(-a, 0)}° to ${say(a, 0)}°` : '[c:Inside] nothing') : ray() ? `[c:Inside] from $r$ ${is(ray()[0])} to 2` : Math.abs(phi) === 60 ? '[c:Inside] one point' : '[c:Inside] nothing';
    return `${way ? `[e:Arc] $r$ ${is(r)}` : `[e:Ray] at ${say(phi)}°`} | ${end} | [b:Swept area] ${is(swept())}`;
  });
  stage.handle({
    at: hand,
    to: (x, y) => { if (way) pull((x - CX) / U); else turn(Math.atan2(CY - y, Math.max(x - CX, 1)) / DEG); },
    axes: [{ label: 'The ray or the arc, from its start to its end', min: 0, max: 160, step: 1, get: () => (way ? (r - 0.3) / 2 * 160 : phi + 80), set: (k) => { if (way) r = round(0.3 + k / 160 * 2, 4); else phi = k - 80; for (const g of way ? [Math.SQRT2, R] : []) if (Math.abs(r - g) < 0.0063) r = g; }, say: () => `${way ? `arc at ${say(r)}` : `ray at ${say(phi)} degrees`}, swept area ${say(swept())}` }],
  });
  const choose = (k) => { if (k !== way) { way = k; phi = -75; r = 0.5; } };
  stage.choice({ label: 'What sweeps', options: ['A ray turns', 'An arc grows'], get: () => way, set: choose });
  const go = (k, q) => () => { choose(k); if (k) r = q; else phi = q; stage.update(); };
  return {
    checks: { first: () => !stage.held && !way && phi === -60, all: () => !stage.held && !way && phi >= 60, quarter: () => !stage.held && way === 1 && r === Math.SQRT2, grown: () => !stage.held && way === 1 && r >= R },
    solve: { first: go(0, -60), all: go(0, 60), quarter: go(1, Math.SQRT2), grown: go(1, R) },
  };
});
