// A stream from above, and a stick that dips into it again and again. Each ring grows at the speed of a wave, and the stream carries it along.
visual('engineering-channel-rings', (stage) => {
  const G = 9.81, W = 360, H = 318, WIDE = 196, CY = WIDE / 2, CX = 150, M = 21, EVERY = 0.55, COUNT = 11; // M: units for each meter
  let speed = 1, deep = 0.4, phase = 0.35; // m/s, m
  const wave = () => Math.sqrt(G * deep), froude = () => speed / wave(), wedge = () => Math.asin(Math.min(1, 1 / froude())) / TAU * 360;
  const svg = stage.svg(W, H, 'A stream from above with rings on it that start at one spot, and below the same stream from the side');
  svg.add('rect', { x: 0, y: 0, width: W, height: WIDE, class: 'a area plain', style: 'fill-opacity:.12' });
  const clip = svg.add('clipPath', { id: 'channel-rings-water' });
  clip.append(svg.add('rect', { x: 0, y: 0, width: W, height: WIDE }));
  const on = svg.group({ 'clip-path': 'url(#channel-rings-water)' }), edge = on.add('path', { class: 'c bold dashed' }), rings = Array.from({ length: COUNT }, () => on.add('circle', { class: 'a bold' }));
  svg.add('circle', { cx: CX, cy: CY, r: 5, class: 'f dot' });
  const says = svg.add('text', { x: 8, y: 20, class: 'strong' }), angle = svg.add('text', { x: W - 8, y: 20, class: 'c strong end' });
  // Below: from the side, with the depth to pull and the arrow of the speed.
  const FLOOR = 306, D = 54, A0 = 92, V = 36, Y = (m) => FLOOR - m * D, DX = 40;
  const water = svg.add('rect', { x: 0, width: W, class: 'a area plain' }), top = svg.add('path', { class: 'a bold' });
  svg.add('path', { d: `M0 ${FLOOR}H${W}`, class: 'f heavy' });
  const arrow = svg.arrow('b heavy'), AY = 290;
  const gripD = [svg.add('circle', { r: 14, class: 'a halo' }), svg.add('circle', { r: 8, class: 'a grip' })], gripV = [svg.add('circle', { r: 14, class: 'b halo' }), svg.add('circle', { r: 8, class: 'b grip' })];
  const tip = () => A0 + speed * V;
  function draw() {
    const c = wave(), f = froude();
    rings.forEach((ring, k) => { const t = (k + phase) * EVERY; svg.set(ring, { cx: CX + speed * t * M, cy: CY, r: c * t * M, style: `stroke-opacity:${round(limit(1.05 - k / COUNT, 0.1, 1))}` }); });
    svg.show(edge, f > 1);
    if (f > 1) { const t = Math.tan(wedge() / 360 * TAU), far = W - CX; svg.set(edge, { d: `M${W} ${round(CY - far * t, 1)}L${CX} ${CY}L${W} ${round(CY + far * t, 1)}` }); }
    svg.set(says, { class: `strong ${f > 1 ? 'c' : 'd'}` }, Math.abs(f - 1) < 0.02 ? 'At the limit' : f > 1 ? 'Rushing: no ring gets upstream' : 'Calm: rings get upstream');
    svg.set(angle, {}, f > 1.02 ? `${say(wedge(), 0)}°` : '');
    svg.set(water, { y: Y(deep), height: deep * D });
    svg.set(top, { d: `M0 ${Y(deep)}H${W}` });
    arrow.to(A0, AY, tip() - 9, AY, 13);
    for (const e of gripD) svg.set(e, { cx: DX, cy: Y(deep) });
    for (const e of gripV) svg.set(e, { cx: tip(), cy: AY });
  }
  stage.motion((s) => { phase = (phase + s / EVERY * 0.6) % 1; draw(); }, { held: false });
  stage.drawn(draw);
  stage.numbers(() => `[b:v] = ${say(speed, 1)} m/s | [a:h] = ${say(deep)} m | [a:Wave] ≈ ${say(wave(), 1)} m/s | **Fr ≈ ${say(froude())}**`);
  const setV = (v) => { speed = limit(snap(v, 0.1), 0.5, 6); }, setD = (m) => { deep = limit(snap(m, 0.05), 0.1, 1.6); };
  stage.handle({ at: () => [tip(), AY], way: 'sideways', to: (x) => setV((x - A0) / V), axes: [{ label: 'Speed of the stream', min: 0.5, max: 6, step: 0.1, get: () => speed, set: setV, say: (v) => `${say(v)} meters per second` }] });
  stage.handle({ at: () => [DX, Y(deep)], way: 'upright', to: (x, y) => setD((FLOOR - y) / D), axes: [{ label: 'Depth of the stream', min: 0.1, max: 1.6, step: 0.05, get: () => deep, set: setD, say: (m) => `${say(m)} meters` }] });
  const go = (v, d) => () => { speed = v; deep = d; stage.update(); };
  return {
    checks: {
      rush: () => !stage.held && deep === 0.4 && froude() > 1.03,
      calm: () => !stage.held && speed >= 3 && froude() < 0.97,
      wedge: () => !stage.held && Math.abs(wedge() - 30) <= 1.6,
    },
    solve: { rush: go(3, 0.4), calm: go(3, 1.3), wedge: go(4, 0.4) },
  };
});
