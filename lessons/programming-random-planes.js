// A pattern that only shows in 3D: three random numbers in a row are the place of a point in a cube. With RANDU, a generator of the 1960s, all points lie on 15 planes,
// which are seen when the cube is turned so that they stand on edge. With the generator that Python has, there is nothing to find.
visual('programming-random-planes', (stage) => {
  const W = 360, H = 316, SIZE = 168, COUNT = 1500, NORMAL = [9, -6, 1].map((v) => v / Math.sqrt(118)), FRONT = [0.5, 0.35];
  /** RANDU: each number is 65539 times the one before, without what is above 2³¹. */
  function randu(seed) { let x = seed; return () => { x = (65539 * x) % 2 ** 31; return x / 2 ** 31; }; }
  /** The Mersenne Twister as Python has it: the same numbers as random.seed(seed) and then random.random(). */
  function twister(seed) {
    const mt = new Uint32Array(624); let at = 624;
    mt[0] = 19650218;
    for (let i = 1; i < 624; i++) mt[i] = Math.imul(1812433253, mt[i - 1] ^ (mt[i - 1] >>> 30)) + i;
    let i = 1;
    for (let k = 0; k < 624; k++) { mt[i] = (mt[i] ^ Math.imul(mt[i - 1] ^ (mt[i - 1] >>> 30), 1664525)) + seed; if (++i >= 624) { mt[0] = mt[623]; i = 1; } }
    for (let k = 0; k < 623; k++) { mt[i] = (mt[i] ^ Math.imul(mt[i - 1] ^ (mt[i - 1] >>> 30), 1566083941)) - i; if (++i >= 624) { mt[0] = mt[623]; i = 1; } }
    mt[0] = 0x80000000;
    const word = () => {
      if (at >= 624) { for (let k = 0; k < 624; k++) { const y = (mt[k] & 0x80000000) | (mt[(k + 1) % 624] & 0x7fffffff); mt[k] = mt[(k + 397) % 624] ^ (y >>> 1) ^ (y & 1 ? 0x9908b0df : 0); } at = 0; }
      let y = mt[at++];
      y ^= y >>> 11; y ^= (y << 7) & 0x9d2c5680; y ^= (y << 15) & 0xefc60000; y ^= y >>> 18;
      return y >>> 0;
    };
    return () => { const a = word() >>> 5, b = word() >>> 6; return (a * 67108864 + b) / 2 ** 53; };
  }
  const points = [randu(1), twister(1)].map((draw) => Array.from({ length: COUNT }, () => [draw(), draw(), draw()].map((v) => v - 0.5)));
  let which = 0, yaw = FRONT[0], tilt = FRONT[1], grab = null, turned = 0; // turned: how far the good points were turned, in radians
  /** The direction in which one looks, in the cube's own axes, and the two across it. */
  function eyes(y = yaw, t = tilt) {
    const [cy, sy, ct, st] = [Math.cos(y), Math.sin(y), Math.cos(t), Math.sin(t)];
    return { right: [cy, 0, -sy], up: [sy * st, ct, cy * st], look: [sy * ct, -st, cy * ct] };
  }
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const off = (y = yaw, t = tilt) => Math.abs(dot(eyes(y, t).look, NORMAL)); // 0 when the planes stand on edge
  /** The nearest turn from which the planes stand exactly on edge, when it is close. So a finger that is nearly there gets there. */
  function settle() {
    if (which || off() > 0.09) return;
    for (let k = 0; k < 20; k++) { const e = 1e-4, v = dot(eyes().look, NORMAL), a = (dot(eyes(yaw + e).look, NORMAL) - v) / e, b = (dot(eyes(yaw, tilt + e).look, NORMAL) - v) / e, l = a * a + b * b; if (l < 1e-6) return; yaw -= v * a / l; tilt = limit(tilt - v * b / l, -1.5, 1.5); }
  }
  const g = stage.canvas(W, H, 'A cube filled with 1500 points, which a finger turns');
  const CORNERS = Array.from({ length: 8 }, (_, k) => [k & 1, (k >> 1) & 1, k >> 2].map((v) => v - 0.5)), EDGES = CORNERS.flatMap((_, a) => [1, 2, 4].filter((b) => !(a & b)).map((b) => [a, a | b]));
  stage.drawn(() => {
    if (!stage.held && grab) { grab = null; settle(); }
    g.clear();
    const e = eyes(), put = (p) => [W / 2 + dot(p, e.right) * SIZE, H / 2 - dot(p, e.up) * SIZE];
    const seen = CORNERS.map(put);
    g.strokeStyle = stage.color('muted');
    g.globalAlpha = 0.45;
    g.lineWidth = 1.2;
    for (const [a, b] of EDGES) { g.beginPath(); g.moveTo(...seen[a]); g.lineTo(...seen[b]); g.stroke(); }
    g.globalAlpha = 0.85;
    g.fillStyle = stage.color(which ? 'd' : 'a');
    for (const p of points[which]) { const [x, y] = put(p); g.beginPath(); g.arc(x, y, 1.35, 0, TAU); g.fill(); }
    g.globalAlpha = 1;
  });
  const wrap = (v) => ((v + Math.PI) % TAU + TAU) % TAU - Math.PI;
  const turn = (y, t) => { const before = [yaw, tilt]; yaw = wrap(y); tilt = limit(t, -1.5, 1.5); if (which) turned += Math.hypot(wrap(yaw - before[0]), tilt - before[1]); };
  stage.handle({
    at: () => [W / 2, H / 2],
    to: (x, y) => { grab ??= [yaw, tilt]; turn(grab[0] - (x - W / 2) * 0.011, grab[1] + (y - H / 2) * 0.011); },
    axes: [
      { label: 'Turn sideways, in degrees', min: -180, max: 180, step: 1, get: () => yaw * 360 / TAU, set: (v) => turn(v * TAU / 360, tilt), say: (v) => `${Math.round(v)}°${!which && off() < 0.03 ? ', the points lie in stripes' : ''}` },
      { label: 'Turn up and down, in degrees', min: -86, max: 86, step: 1, get: () => tilt * 360 / TAU, set: (v) => turn(yaw, v * TAU / 360), say: (v) => `${Math.round(v)}°` },
    ],
  });
  // The whole drawing takes the finger.
  Object.assign(stage.parts.at(-1).box.style, { width: '100%', height: '100%', margin: '0', transform: 'translate(-50%, -50%)', borderRadius: '16px' });
  stage.choice({ label: 'The generator', options: ['RANDU', 'Python\'s'], get: () => which, set: (v) => { if (v !== which) { which = v; turned = 0; if (v) [yaw, tilt] = FRONT; } } });
  const EDGE = [-0.36, 0.36];
  const at = (w, y, t, far = 0) => () => { [which, yaw, tilt, turned, grab] = [w, y, t, far, null]; settle(); stage.update(); };
  const pull = (film, y, t, s) => film.move([W / 2 - 60, H / 2], [W / 2 - 60 - wrap(y - yaw) / 0.011, H / 2 + (t - tilt) / 0.011], s);
  return {
    checks: { planes: () => !stage.held && which === 0 && off() < 0.02, none: () => !stage.held && which === 1 && turned > 3 },
    solve: { planes: at(0, ...EDGE), none: at(1, 1.6, 0.9, 4) },
    film: {
      planes: async (film) => { await pull(film, ...EDGE, 1.8); await film.wait(1); },
      none: async (film) => { await film.press('Python\'s', 0.4); await pull(film, 1.7, -0.3, 1.6); await pull(film, 0.1, 0.8, 1.6); await film.wait(0.4); },
    },
  };
});
