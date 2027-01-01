// A sheet is loaded in two directions. A point in the plane of both stresses shows whether it yields, by Tresca and by von Mises, and three circles show why.
visual('engineering-mohr-yield', (stage) => {
  // MPa. The third principal stress, across the sheet, is zero. YIELD is what the tensile test gave.
  const YIELD = 240, MOST = 280;
  let a = 100, b = 40;
  const shear = () => (Math.max(a, b, 0) - Math.min(a, b, 0)) / 2, mises = () => Math.sqrt(a * a - a * b + b * b);
  const gives = () => [shear() > YIELD / 2 - 0.01, mises() > YIELD - 0.01];

  const W = 360, H = 328, L = 8, T = 18, SIZE = 210, K = SIZE / 2 / 300, CX = L + SIZE / 2, CY = T + SIZE / 2, svg = stage.svg(W, H, 'The plane of two principal stresses with the limits of Tresca and von Mises, the loaded sheet, and its three circles of stress');
  const px = (v) => CX + v * K, py = (v) => CY - v * K;
  svg.add('path', { d: `M${L} ${CY}H${L + SIZE}M${CX} ${T}V${T + SIZE}`, class: 'axis' });
  svg.add('text', { x: L + SIZE + 6, y: CY + 5 }, 'σ₁');
  svg.add('text', { x: CX, y: T - 5, class: 'middle' }, 'σ₂');
  // The ellipse a² − ab + b² = Y²: its axes lie along the diagonals, √2 Y and √(2/3) Y long.
  svg.add('ellipse', { cx: CX, cy: CY, rx: Math.SQRT2 * YIELD * K, ry: Math.sqrt(2 / 3) * YIELD * K, transform: `rotate(-45 ${CX} ${CY})`, class: 'd bold', style: 'fill:var(--c);fill-opacity:.1' });
  const Y = YIELD;
  svg.add('path', { d: `M${[[Y, 0], [Y, Y], [0, Y], [-Y, 0], [-Y, -Y], [0, -Y]].map(([p, q]) => `${px(p)} ${py(q)}`).join('L')}Z`, class: 'e bold', style: 'fill:var(--c);fill-opacity:.1' });
  const stem = svg.add('path', { class: 'a dashed' }), grip = [svg.add('circle', { r: 8, class: 'a grip' }), svg.add('circle', { r: 14, class: 'a halo' })];
  const SX = 288, SY = 92, B = 21, sheet = svg.add('rect', { x: SX - B, y: SY - B, width: 2 * B, height: 2 * B }), arrows = [0, 1, 2, 3].map(() => svg.arrow('a heavy'));
  const said = [svg.add('text', { x: SX, y: 192, class: 'middle' }), svg.add('text', { x: SX, y: 210, class: 'middle strong' })];
  const ZX = 180, ZY = 270, Q = 0.4, qx = (v) => ZX + v * Q;
  svg.add('path', { d: `M${qx(-300)} ${ZY}H${qx(300)}`, class: 'axis' });
  svg.add('path', { d: `M${qx(-300)} ${ZY - 120 * Q}H${qx(300)}M${qx(-300)} ${ZY + 120 * Q}H${qx(300)}`, class: 'e dashed' });
  svg.add('text', { x: qx(300) + 6, y: ZY - 120 * Q + 5, class: 'e' }, 'τ 120');
  svg.add('text', { x: qx(300) + 8, y: ZY + 5 }, 'σ');
  const rings = [2, 1, 0].map((i) => svg.add('circle', { cy: ZY, class: i ? 'f bold' : 'c bold' })).reverse(), ends = [0, 1, 2].map((i) => svg.add('circle', { cy: ZY, r: 4, class: i === 2 ? 'f dot' : 'a dot' }));
  function draw() {
    const [t, m] = gives(), x = px(a), y = py(b);
    svg.set(stem, { d: `M${x} ${CY}V${y}H${CX}` });
    for (const e of grip) svg.set(e, { cx: x, cy: y });
    svg.set(sheet, { class: m ? 'c area' : t ? 'b area' : 'd area' });
    [[1, 0, a], [-1, 0, a], [0, -1, b], [0, 1, b]].forEach(([ux, uy, v], i) => {
      const near = B + 4, far = near + Math.abs(v) * 0.14;
      if (Math.abs(v) < 5) arrows[i].show(false); else if (v > 0) arrows[i].to(SX + ux * near, SY + uy * near, SX + ux * far, SY + uy * far, 11); else arrows[i].to(SX + ux * far, SY + uy * far, SX + ux * near, SY + uy * near, 11);
    });
    svg.set(said[0], {}, t === m ? 'Both criteria say' : 'Tresca: it yields');
    svg.set(said[1], { class: `middle strong ${m ? 'c' : t ? 'b' : 'd'}` }, t === m ? (t ? 'it yields' : 'it holds') : 'Mises: it holds');
    const s = [a, b, 0].sort((p, q) => q - p);
    [[s[0], s[2]], [s[0], s[1]], [s[1], s[2]]].forEach(([p, q], i) => svg.set(rings[i], { cx: qx((p + q) / 2), r: Math.max(0, (p - q) / 2 * Q) }));
    [a, b, 0].forEach((v, i) => svg.set(ends[i], { cx: qx(v) }));
  }
  stage.drawn(draw);
  stage.numbers(() => `[a:σ₁] ${say(a)} | [a:σ₂] ${say(b)} MPa | [c:largest shear] ${say(shear())} | [d:von Mises] ${say(mises(), 0)} MPa`);
  // No load far beyond the limit: the largest circle has room up to a shear of MOST / 2. A finger farther out gives the same mix of both stresses, a key stops.
  const wide = (p, q) => Math.max(p, q, 0) - Math.min(p, q, 0);
  const put = (p, q) => { const k = Math.min(1, MOST / wide(p, q)); [a, b] = [snap(p * k, 10), snap(q * k, 10)]; if (wide(a, b) > MOST) { if (Math.abs(a) > Math.abs(b)) a -= 10 * Math.sign(a); else b -= 10 * Math.sign(b); } };
  const alone = (v, other) => limit(snap(v, 10), Math.max(other, 0) - MOST, Math.min(other, 0) + MOST);
  const axis = (label, get, set) => ({ label, min: -MOST, max: MOST, step: 10, get, set, say: (v) => `${say(v)} MPa` });
  stage.handle({ at: () => [px(a), py(b)], to: (x, y) => put((x - CX) / K, (CY - y) / K), axes: [axis('Stress sideways', () => a, (v) => { a = alone(v, b); }), axis('Stress up and down', () => b, (v) => { b = alone(v, a); })] });
  const solve = (p, q) => () => { put(p, q); stage.update(); };
  return {
    checks: { one: () => !stage.held && (b === 0 && Math.abs(a) === YIELD || a === 0 && Math.abs(b) === YIELD), both: () => !stage.held && a === b && Math.abs(a) === YIELD, against: () => !stage.held && a === -b && Math.abs(a) >= 120 && Math.abs(a) <= 140 },
    solve: { one: solve(240, 0), both: solve(240, 240), against: solve(120, -120) },
  };
});
