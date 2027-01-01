// A stick on a hand. The finger moves its free end around: upright it has a pole on the wrong side, hanging it swings. Ghosts show where it will be in the next moments.
visual('engineering-stability-stick', (stage) => {
  // An even stick on a pivot, without friction: angle'' = ± 1.5 g / length · angle, the angle counted from upright or from hanging.
  const G = 9.81, EVERY = 0.1, COUNT = 5;
  let long = 0.4, angle = 15; // m, degrees from upright, to the right
  const up = () => Math.abs(angle) < 90, pole = () => Math.sqrt(1.5 * G / long), double = () => Math.LN2 / pole();
  /** Where the real stick is after each tenth of a second, let go at rest: angle'' = 1.5 g / length · sin(angle), in small steps. */
  function future() {
    const out = [], h = 0.001;
    let a = angle / 360 * TAU, v = 0;
    for (let k = 1; k <= COUNT * EVERY / h; k++) { v += 1.5 * G / long * Math.sin(a) * h; a += v * h; if (k % Math.round(EVERY / h) === 0) out.push(a * 360 / TAU); }
    return out;
  }

  const W = 360, H = 300, PX = 122, PY = 150, M = 78, svg = stage.svg(W, H, 'A stick on a hand with faint sticks for the next half second, and beside it the plane of s with the poles of the stick');
  const end = (deg, l = long) => [PX + l * M * Math.sin(deg * TAU / 360), PY - l * M * Math.cos(deg * TAU / 360)];
  svg.add('path', { d: `M${PX} ${PY - 130}V${PY + 130}`, class: 'grid' });
  const ghosts = Array.from({ length: COUNT }, (_, k) => svg.add('path', { class: 'f', style: `stroke-width:5;stroke-opacity:${round(0.5 - k * 0.08)}` }));
  const stick = svg.add('path', { class: 'a', style: 'stroke-width:9' });
  svg.add('circle', { cx: PX, cy: PY, r: 7, class: 'f dot' });
  const halo = svg.add('circle', { r: 14, class: 'a halo' }), grip = svg.add('circle', { r: 8, class: 'a grip' });
  const plane = stage.plot({ svg, x: [-10, 10], y: [-10, 10], box: [256, 86, 354, 214], xStep: 5, yStep: 5, numbers: false });
  plane.inside.add('rect', { x: plane.X(0), y: plane.top, width: plane.right - plane.X(0), height: plane.bottom - plane.top, class: 'c area plain' });
  svg.add('text', { x: 305, y: 76, class: 'middle' }, 'plane of s');
  svg.add('text', { x: 356, y: 231, class: 'c end' }, 'grows');
  svg.add('text', { x: 254, y: 231, class: 'd' }, 'dies away');
  const crosses = [0, 1].map(() => svg.add('path', { class: 'e heavy' })), says = svg.add('text', { x: 305, y: 256, class: 'middle strong' });

  function draw() {
    const p = pole(), list = angle === 0 || Math.abs(angle) === 180 ? [] : future();
    ghosts.forEach((g, k) => { svg.show(g, k < list.length); if (k < list.length) { const [x, y] = end(list[k]); svg.set(g, { d: `M${PX} ${PY}L${round(x, 1)} ${round(y, 1)}` }); } });
    const [x, y] = end(angle);
    svg.set(stick, { d: `M${PX} ${PY}L${round(x, 1)} ${round(y, 1)}` });
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
    crosses.forEach((c, k) => { const s = k ? -p : p, cx = plane.X(up() ? s : 0), cy = plane.Y(up() ? 0 : s); svg.set(c, { class: `${up() && !k ? 'c' : 'e'} heavy`, d: `M${round(cx - 6, 1)} ${round(cy - 6, 1)}l12 12m0 -12l-12 12` }); });
    svg.set(says, {}, up() ? `s = ±${say(p, 1)}` : `s = ±${say(p, 1)}i`);
  }
  stage.drawn(draw);
  stage.numbers(() => `[a:stick] ${say(long * 100, 0)} cm | ${up() ? `tilt ${say(Math.abs(angle), 0)}° | ${Math.abs(angle) > 30 ? 'falls over' : `doubles every ${say(double(), 2)} s`}` : `hangs | a swing every ${say(TAU / pole(), 1)} s`}`);
  const setAngle = (v) => { let a = Math.round(v); if (Math.abs(a) < 3) a = 0; if (Math.abs(Math.abs(a) - 180) < 3) a = 180; angle = a; }, setLong = (v) => { long = limit(snap(v, 0.05), 0.2, 1.5); };
  stage.handle({
    at: () => end(angle), to: (x, y) => { setAngle(Math.atan2(x - PX, PY - y) * 360 / TAU); setLong(Math.hypot(x - PX, y - PY) / M); },
    axes: [{ label: 'Tilt of the stick from upright', min: -180, max: 180, step: 1, get: () => angle, set: (v) => { angle = Math.round(v); }, say: (v) => `${say(v)} degrees` }, { label: 'Length of the stick', min: 0.2, max: 1.5, step: 0.05, get: () => long, set: setLong, say: (v) => `${say(v)} meters` }],
  });
  const solve = (a, l) => () => { angle = a; long = l; stage.update(); };
  return {
    checks: { upright: () => !stage.held && angle === 0, slow: () => !stage.held && up() && Math.abs(angle) >= 3 && Math.abs(angle) <= 30 && double() >= 0.2, hangs: () => !stage.held && Math.abs(angle) >= 130 },
    solve: { upright: solve(0, 0.4), slow: solve(8, 1.3), hangs: solve(165, 1.2) },
  };
});
