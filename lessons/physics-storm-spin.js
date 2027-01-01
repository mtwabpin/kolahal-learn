// Why storms turn: air that flows to a place of low pressure, as a satellite sees it. The finger moves the storm north and south on a
// small globe, and puts a balloon into the wind. The farther from the equator, the more the air is turned aside.
visual('physics-storm-spin', (stage) => {
  const W = 360, H = 232, X = 112, Y = 116, R = 104, EYE = 13, GX = 292, GY = 112, GLOBE = 54, RAD = TAU / 360;
  let place = 40, balloon = [60, 62]; // degrees north, and the balloon from the middle of the storm: to the east and to the north

  // ---- The numbers ----
  /**
   * How much faster the air goes round than inward. The push of the pressure, the turning aside and the rubbing on the ground are in
   * balance. Then the way is a spiral with the same slant everywhere: the angle grows with ratio * ln(start / r).
   */
  const ratio = () => 3 * Math.sin(place * RAD);
  const onWay = (r0, a0, r) => { const a = a0 + ratio() * Math.log(r0 / r); return [r * Math.cos(a), r * Math.sin(a)]; };
  /** Where the wind blows at a point, as a step of length 1: to the east, to the north. */
  function wind([e, n]) {
    const k = ratio(), l = Math.hypot(1, k) * Math.hypot(e, n);
    return [(-e - k * n) / l, (-n + k * e) / l];
  }
  const sense = () => (!place ? null : place > 0 ? 'counterclockwise' : 'clockwise');

  const svg = stage.svg(W, H, 'A storm seen from above: air flows to the low pressure in its middle. On the right is a globe with the place of the storm');
  svg.add('circle', { cx: X, cy: Y, r: R + 6, class: 'a area plain', style: 'fill-opacity:.14' });
  const PATHS = 10, paths = Array.from({ length: PATHS }, () => svg.add('path', { class: 'a bold' })), heads = Array.from({ length: PATHS * 2 }, () => svg.add('path', { class: 'a solid plain' }));
  const dots = Array.from({ length: PATHS * 3 }, () => svg.add('circle', { r: 2.6, style: 'fill:var(--text);stroke:none' }));
  const mine = svg.add('path', { class: 'c heavy' });
  svg.add('circle', { cx: X, cy: Y, r: EYE, style: 'fill:var(--card);stroke:var(--text);stroke-width:1.5' });
  svg.add('text', { x: X, y: Y + 5, class: 'strong middle', style: 'stroke:none' }, 'L');
  svg.add('text', { x: 2, y: 14 }, 'N');
  svg.add('path', { d: 'M7 34V20M3 25l4 -5l4 5', style: 'stroke:var(--text)' });
  const halo = svg.add('circle', { r: 14, class: 'c halo' }), grip = svg.add('circle', { r: 8, class: 'c grip' });
  let phase = 0;

  // The globe.
  svg.add('circle', { cx: GX, cy: GY, r: GLOBE, class: 'a area', style: 'fill-opacity:.2' });
  for (const l of [-60, -30, 0, 30, 60]) { const w = GLOBE * Math.cos(l * RAD); svg.add('path', { d: `M${GX - w} ${GY - GLOBE * Math.sin(l * RAD)}H${GX + w}`, class: l ? 'grid' : 'f bold' }); }
  svg.add('ellipse', { cx: GX, cy: GY, rx: 26, ry: GLOBE, class: 'grid' });
  svg.add('path', { d: `M${GX} ${GY - GLOBE}v-12M${GX} ${GY + GLOBE}v12`, class: 'f bold' });
  svg.arrow('f').to(GX - 14, GY + GLOBE + 22, GX + 14, GY + GLOBE + 22, 9);
  svg.add('text', { x: GX, y: GY + GLOBE + 42, class: 'middle' }, 'the Earth turns');
  const spotHalo = svg.add('circle', { cx: GX, r: 14, class: 'b halo' }), spot = svg.add('circle', { cx: GX, r: 8, class: 'b grip' });
  const where = svg.add('text', { x: GX, y: 24, class: 'b strong middle' });
  const words = (v) => (v ? `${Math.abs(v)}° ${v > 0 ? 'N' : 'S'}` : 'equator');

  const to = ([e, n]) => `${(X + e).toFixed(1)} ${(Y - n).toFixed(1)}`;
  const trace = (r0, a0) => Array.from({ length: 31 }, (_, i) => `${i ? 'L' : 'M'}${to(onWay(r0, a0, r0 * (EYE / r0) ** (i / 30)))}`).join('');
  function air() {
    dots.forEach((e, i) => {
      const a = (i % PATHS) / PATHS * TAU, k = (phase + Math.floor(i / PATHS) / 3) % 1, [dx, dy] = onWay(R, a, Math.sqrt(R * R - (R * R - EYE * EYE) * k));
      svg.set(e, { cx: X + dx, cy: Y - dy });
    });
  }
  function draw() {
    paths.forEach((e, i) => {
      const a = i / PATHS * TAU;
      svg.set(e, { d: trace(R, a) });
      [88, 48].forEach((r, k) => {
        const p = onWay(R, a, r), [e2, n2] = wind(p), tip = (along, side) => to([p[0] + e2 * along - n2 * side, p[1] + n2 * along + e2 * side]);
        svg.set(heads[i * 2 + k], { d: `M${tip(7, 0)}L${tip(-4, 5)}L${tip(-4, -5)}Z` });
      });
    });
    svg.set(mine, { d: trace(Math.hypot(...balloon), Math.atan2(balloon[1], balloon[0])) });
    for (const e of [halo, grip]) svg.set(e, { cx: X + balloon[0], cy: Y - balloon[1] });
    for (const e of [spot, spotHalo]) svg.set(e, { cy: GY - GLOBE * Math.sin(place * RAD) });
    svg.set(where, {}, words(place));
    air();
  }
  stage.drawn(draw);
  function toward() {
    const [e, n] = wind(balloon), k = (Math.round(Math.atan2(n, e) / TAU * 8) + 8) % 8;
    return ['east', 'northeast', 'north', 'northwest', 'west', 'southwest', 'south', 'southeast'][k];
  }
  stage.numbers(() => `${sense() ? `Turns **${sense()}**` : 'Flows **straight in**'} | [c:balloon] starts to the ${toward()}`);
  const put = (e, n) => { if (!e && !n) e = 1; const r = Math.hypot(e, n), k = limit(r, 34, R - 6) / r; balloon = [e * k, n * k]; };
  stage.handle({
    at: () => [X + balloon[0], Y - balloon[1]], to: (x, y) => put(x - X, Y - y),
    axes: [
      { label: 'The balloon, from west to east of the storm', min: -96, max: 96, step: 4, get: () => balloon[0], set: (v) => put(v, balloon[1]), say: () => `starts to the ${toward()}` },
      { label: 'The balloon, from south to north of the storm', min: -96, max: 96, step: 4, get: () => balloon[1], set: (v) => put(balloon[0], v), say: () => `starts to the ${toward()}` },
    ],
  });
  const go = (v) => { place = limit(Math.round(v), -75, 75); if (Math.abs(place) < 5) place = 0; };
  stage.handle({
    at: () => [GX, GY - GLOBE * Math.sin(place * RAD)], to: (x, y) => go(Math.asin(limit((GY - y) / GLOBE, -1, 1)) / RAD), way: 'upright',
    axes: [{ label: 'How far north the storm is', min: -75, max: 75, step: 5, get: () => place, set: go, say: words }],
  });
  stage.motion((s) => { phase = (phase + s * 0.12) % 1; air(); });
  return {
    checks: { straight: () => place === 0, south: () => place <= -15, cold: () => place >= 30 && toward() === 'south' },
    solve: {
      straight: () => { place = 0; stage.update(); },
      south: () => { place = -35; stage.update(); },
      cold: () => { place = 50; balloon = [-72, 28]; stage.update(); },
    },
  };
});
