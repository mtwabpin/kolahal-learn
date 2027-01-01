// Two norths: the Earth from above the North Pole, with a compass that a finger carries around. The needle leads to the magnetic pole, the map to the North Pole.
visual('earth-where-needle', (stage) => {
  const W = 360, H = 316, CX = 133, CY = 164, PER = 4.35, EDGE = 60, POLE = [80, 250]; // PER: units for each degree. POLE: latitude and longitude of the magnetic pole
  const rad = (d) => d * TAU / 360, deg = (a) => a * 360 / TAU;
  let lat = 66, lon = 352;
  /** A place on the map: the distance from the pole is right, and east is against the clock, as seen from above the pole. */
  const at = (la, lo) => { const r = (90 - la) * PER; return [CX + r * Math.cos(rad(lo)), CY - r * Math.sin(rad(lo))]; };
  /** The direction from a place to the magnetic pole along the ground, in degrees to the right of north. A magnet in the middle of the Earth turns a needle so. */
  const aside = (la = lat, lo = lon) => {
    const [p, q, l] = [rad(la), rad(POLE[0]), rad(POLE[1] - lo)];
    return deg(Math.atan2(Math.sin(l) * Math.cos(q), Math.cos(p) * Math.sin(q) - Math.sin(p) * Math.cos(q) * Math.cos(l)));
  };
  /** The shortest way on the ball between two places, as points on the map. */
  const ball = ([la, lo]) => [Math.cos(rad(la)) * Math.cos(rad(lo)), Math.cos(rad(la)) * Math.sin(rad(lo)), Math.sin(rad(la))];
  const along = (from, to) => {
    const a = ball(from), b = ball(to), w = Math.acos(limit(a.reduce((s, v, i) => s + v * b[i], 0), -1, 1));
    return Array.from({ length: 17 }, (_, k) => {
      const t = k / 16, [x, y, z] = a.map((v, i) => (w < 1e-4 ? v : (Math.sin((1 - t) * w) * v + Math.sin(t * w) * b[i]) / Math.sin(w)));
      return at(deg(Math.asin(limit(z, -1, 1))), deg(Math.atan2(y, x))).map((v) => round(v, 1)).join(' ');
    });
  };

  const svg = stage.svg(W, H, 'The north of the Earth from above, with the North Pole, the magnetic pole and a compass');
  svg.add('circle', { cx: CX, cy: CY, r: 30 * PER, class: 'd area plain', style: 'fill-opacity:.14' });
  for (const l of [60, 70, 80]) {
    svg.add('circle', { cx: CX, cy: CY, r: (90 - l) * PER, class: 'f', style: 'stroke-opacity:.45' });
    if (l < 80) svg.add('text', { x: CX + (90 - l) * PER * Math.cos(rad(40)), y: CY - (90 - l) * PER * Math.sin(rad(40)) + 4, class: 'middle' }, `${l}°`);
  }
  for (let l = 0; l < 360; l += 30) { const [x, y] = at(60, l), [u, v] = at(80, l); svg.add('path', { d: `M${u} ${v}L${x} ${y}`, class: 'f', style: 'stroke-opacity:.3' }); }
  const lead = svg.add('path', { class: 'c bold dashed' }), right = svg.add('path', { class: 'a bold' });
  const [mx, my] = at(...POLE);
  svg.add('circle', { cx: CX, cy: CY, r: 6, class: 'a dot' });
  svg.add('text', { x: CX, y: CY - 12, class: 'a strong middle' }, 'North Pole');
  svg.add('circle', { cx: mx, cy: my, r: 6, class: 'c dot' });
  svg.add('text', { x: mx - 8, y: my + 20, class: 'c strong middle' }, 'magnetic pole');
  const needle = (g, l, w) => {
    g.add('path', { d: `M${-w} 0L0 ${-l}L${w} 0Z`, class: 'c solid plain' });
    g.add('path', { d: `M${-w} 0L0 ${l}L${w} 0Z`, class: 'f solid plain', style: 'fill-opacity:.5' });
  };
  const small = svg.group();
  small.add('circle', { r: 17, class: 'bold', style: 'fill:var(--card);stroke:var(--text)' });
  const tiny = small.group();
  needle(tiny, 14, 4.5);

  // The compass from close by, with the true north at the top.
  const IX = 312, IY = 76, IR = 44;
  svg.add('circle', { cx: IX, cy: IY, r: IR, class: 'bold', style: 'fill:var(--card);stroke:var(--text)' });
  svg.add('path', { d: `M${IX} ${IY}V${IY - IR - 8}`, class: 'a bold' });
  svg.add('text', { x: IX, y: 18, class: 'a strong middle' }, 'north');
  const wedge = svg.add('path', { class: 'c area' }), large = svg.group();
  needle(large, 36, 7);
  const says = svg.add('text', { x: IX, y: IY + IR + 22, class: 'c strong middle' }), side = svg.add('text', { x: IX, y: IY + IR + 39, class: 'middle' });

  function draw() {
    const [x, y] = at(lat, lon), d = aside(), n = deg(Math.atan2(CX - x, y - CY)) || 0; // n: how the way to the pole is turned on the map, from up, to the right
    svg.set(small.root, { transform: `translate(${round(x)} ${round(y)})` });
    svg.set(tiny.root, { transform: `rotate(${round(n + d)})` });
    svg.set(large.root, { transform: `translate(${IX} ${IY}) rotate(${round(d)})` });
    svg.set(lead, { d: `M${along([lat, lon], POLE).join('L')}` });
    svg.set(right, { d: `M${round(x)} ${round(y)}L${CX} ${CY}` });
    const a = rad(d), whole = Math.round(Math.abs(d));
    svg.set(wedge, { d: whole < 2 ? '' : `M${IX} ${IY}V${IY - 30}A30 30 0 0 ${d > 0 ? 1 : 0} ${round(IX + 30 * Math.sin(a), 1)} ${round(IY - 30 * Math.cos(a), 1)}Z` });
    svg.set(says, {}, `${whole}°`);
    svg.set(side, {}, whole === 0 ? 'right' : whole > 177 ? 'to the south' : d > 0 ? 'too far east' : 'too far west');
  }
  stage.drawn(draw);
  stage.numbers(() => { const d = Math.round(Math.abs(aside())); return d ? `After 1 km by the [c:needle] you are ≈ ${Math.round(200 * Math.sin(rad(d) / 2)) * 10} m from where you wanted to be` : 'The [c:needle] leads you exactly [a:north]'; });
  const set = (la, lo) => { [lat, lon] = [limit(la, EDGE + 2, 88), (lo % 360 + 360) % 360]; };
  stage.handle({
    at: () => at(lat, lon),
    to: (x, y) => {
      let lo = deg(Math.atan2(CY - y, x - CX));
      // Close to the line through both poles, a finger is put exactly on it.
      for (const l of [POLE[1], POLE[1] - 180]) { const g = ((lo - l) % 360 + 540) % 360 - 180; if (Math.abs(Math.sin(rad(g))) * Math.hypot(x - CX, y - CY) < 4 && Math.abs(g) < 90) lo = l; }
      set(90 - Math.hypot(x - CX, y - CY) / PER, lo);
    },
    axes: [
      { label: 'Latitude of the compass', min: EDGE + 2, max: 88, step: 1, get: () => lat, set: (v) => set(v, lon), say: (v) => `${say(v, 0)}° north` },
      { label: 'Around the pole', min: 0, max: 359, step: 1, get: () => lon, set: (v) => set(lat, v), say: () => `the needle is ${Math.round(Math.abs(aside()))}° off` },
    ],
  });
  const go = (la, lo) => () => { [lat, lon] = [la, lo]; stage.update(); };
  return {
    checks: { right: () => Math.abs(aside()) < 1, east: () => aside() >= 30 && aside() < 90, south: () => Math.abs(aside()) > 170 },
    solve: { right: go(67, 250), east: go(74, 190), south: go(85, 250) },
  };
});
