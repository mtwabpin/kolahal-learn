// Arc and sector: one corner of a slice is pulled along the rim and outward. A dashed copy of the first slice stays for comparing.
visual('math-circle-arc-sector', (stage) => {
  const X = 180, Y = 152, CM = 24, FIRST = [3, 160], RADIAN = 180 / Math.PI;
  let [r, raw] = FIRST; // the radius in cm, and the angle in degrees
  const angle = () => (Math.abs(raw - RADIAN) < 0.6 ? RADIAN : raw);
  const arc = (a = angle(), k = r) => a / 360 * TAU * k, area = (a = angle(), k = r) => a / 360 * Math.PI * k * k;
  const at = (a, k) => [X + k * CM * Math.cos(a * Math.PI / 180), Y - k * CM * Math.sin(a * Math.PI / 180)];
  const n = ([x, y]) => `${round(x, 1)} ${round(y, 1)}`;
  const rim = (a, k) => `${n(at(0, k))}A${k * CM} ${k * CM} 0 ${a > 180 ? 1 : 0} 0 ${n(at(a, k))}`;

  const svg = stage.svg(360, 304, 'A slice of a circle with a corner to pull');
  const whole = svg.add('circle', { cx: X, cy: Y, class: 'f', style: 'stroke-opacity:.45' });
  const slice = svg.add('path', { class: 'a area plain' }), rings = svg.add('path', { class: 'a', style: 'stroke-opacity:.5' });
  const sides = svg.add('path', { class: 'd bold' });
  const edge = svg.add('path', { class: 'c heavy' });
  svg.add('path', { d: `M${X} ${Y}L${rim(FIRST[1], FIRST[0])}Z`, class: 'dashed bold', style: 'stroke:var(--text);stroke-opacity:.7' });
  const wedge = svg.add('path', { class: 'b area' });
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const long = svg.add('text', { y: Y + 19, class: 'd strong middle' }), turn = svg.add('text', { class: 'b strong middle' });
  stage.drawn(() => {
    const a = angle(), P = at(a, r), m = at(a / 2, 40 / CM);
    svg.set(whole, { r: r * CM });
    svg.set(slice, { d: `M${X} ${Y}L${rim(a, r)}Z` });
    let lines = '';
    for (let k = 1; k < r; k++) lines += `M${rim(a, k)}`; // thinner rings inside: the nearer to the middle, the shorter
    svg.set(rings, { d: lines });
    svg.set(sides, { d: `M${n(at(0, r))}L${X} ${Y}L${n(P)}` });
    svg.set(edge, { d: `M${rim(a, r)}` });
    svg.set(wedge, { d: `M${X} ${Y}L${rim(a, 20 / CM)}Z` });
    svg.set(long, { x: X + r * CM / 2 }, `${say(r)} cm`);
    svg.show(long, a < 325);
    svg.set(turn, { x: m[0], y: m[1] + 5 }, a === RADIAN ? '57.3°' : `${say(a, 0)}°`);
    svg.show(turn, a >= 50);
    for (const c of [halo, grip]) svg.set(c, { cx: P[0], cy: P[1] });
  });
  stage.numbers(() => `[b:${angle() === RADIAN ? '≈ 57.3' : say(angle(), 0)}°] | [d:radius ${say(r)} cm] | [c:arc ${is(arc(), 1)} cm] | [a:area ${is(area(), 1)} cm²]`);
  const setR = (v) => { r = limit(snap(v, 0.5), 2, 6); }, setA = (v) => { raw = limit(Math.round(v), 5, 355); };
  stage.handle({
    at: () => at(angle(), r),
    to: (x, y) => {
      setR(Math.hypot(x - X, y - Y) / CM);
      let a = Math.atan2(Y - y, x - X) * 180 / Math.PI;
      if (a < 0) a += 360;
      if (Math.abs(a - Math.round(a / 20) * 20) < 2.5) a = Math.round(a / 20) * 20; // it catches at every 20°
      if (Math.abs(a - RADIAN) < 2) a = 57; // and at 1 radian, which is too near to 60° to be found otherwise
      setA(Math.abs(a - raw) > 180 ? (raw > 180 ? 355 : 5) : a); // it doesn't jump from a full circle to nothing
    },
    axes: [
      { label: 'The angle of the slice, in degrees', min: 5, max: 355, step: 1, get: () => raw, set: setA },
      { label: 'The radius, in cm', min: 2, max: 6, step: 0.5, get: () => r, set: setR },
    ],
  });
  const set = (k, a) => () => { setR(k); setA(a); stage.update(); };
  return {
    checks: { double: () => r === 6 && raw === 160, same: () => r === 6 && raw === 40, radian: () => angle() === RADIAN },
    solve: { double: set(6, 160), same: set(6, 40), radian: set(6, 57) },
  };
});
