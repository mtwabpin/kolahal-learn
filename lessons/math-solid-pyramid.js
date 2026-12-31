// A pyramid in its box, as a stack of thin slices. The finger pulls the tip aside and the slices slide, but none of them changes.
// With the tip over a corner, two more pyramids of the same shape fill the rest of the box.
visual('math-solid-pyramid', (stage) => {
  const W = 360, H = 292, U = 118, TILT = 29 * TAU / 360, X = 14, Y = 200, N = 14, FAR = 1.12, EDGE = 6;
  let tip = [0.5, 0.5], out = FAR; // the tip over the bottom, from 0 to 1 both ways, and how far the two others are pulled out
  const volume = () => EDGE ** 3 / 3;
  const corner = () => tip[0] === 0 && tip[1] === 0;

  // Seen from the front: the left corner is x = 0, y = 0. x goes to the front corner, y to the back one, z up.
  const see = ([x, y, z]) => [X + (x + y) * Math.SQRT1_2 * U, Y - ((y - x) * Math.SQRT1_2 * Math.sin(TILT) + z * Math.cos(TILT)) * U];
  const EYE = [Math.SQRT1_2 * Math.cos(TILT), -Math.SQRT1_2 * Math.cos(TILT), Math.sin(TILT)];
  const points = (list) => list.map((p) => see(p).map((v) => v.toFixed(1)).join()).join(' ');
  const line = (...list) => list.map((p, i) => `${i ? 'L' : 'M'}${see(p).map((v) => v.toFixed(1)).join(' ')}`).join('');
  const svg = stage.svg(W, H, 'A pyramid of thin slices in a box of the same width and height');
  svg.add('path', { d: line([0, 0, 0], [0, 1, 0], [1, 1, 0]) + line([0, 1, 0], [0, 1, 1]), class: 'f dashed' });
  const body = svg.group();
  svg.add('path', { d: line([0, 0, 0], [1, 0, 0], [1, 1, 0], [1, 1, 1], [0, 1, 1], [0, 0, 1], [0, 0, 0]) + line([0, 0, 1], [1, 0, 1], [1, 1, 1]) + line([1, 0, 0], [1, 0, 1]), class: 'f' });
  const front = svg.group(), over = svg.group();
  const tint = (n) => `fill:color-mix(in srgb,var(--c) ${n}%,var(--card));fill-opacity:1`;

  /** The stack: each slice is a flat box, as wide as the pyramid is in the middle of it. */
  function stack() {
    for (let k = 0; k < N; k++) {
      const s = 1 - (k + 0.5) / N, [x, y] = tip.map((t) => t * (1 - s)), [low, high] = [k / N, (k + 1) / N], a = { class: 'a' };
      body.add('polygon', { points: points([[x, y, low], [x + s, y, low], [x + s, y, high], [x, y, high]]), ...a, style: tint(62) });
      body.add('polygon', { points: points([[x + s, y, low], [x + s, y + s, low], [x + s, y + s, high], [x + s, y, high]]), ...a, style: tint(46) });
      body.add('polygon', { points: points([[x, y, high], [x + s, y, high], [x + s, y + s, high], [x, y + s, high]]), ...a, style: tint(26) });
    }
  }
  /** A smooth pyramid over a side of the box, with the tip in the upper left corner. The lines on it are its slices. */
  function pyramid(into, base, color, move) {
    const all = [...base, [0, 0, 1]].map((p) => p.map((v, i) => v + move[i])), top = all[4], middle = [0, 1, 2].map((i) => all.reduce((s, p) => s + p[i], 0) / 5);
    const faces = [all.slice(0, 4), ...[0, 1, 2, 3].map((i) => [all[i], all[(i + 1) % 4], top])];
    for (const f of faces) {
      const [u, v] = [1, 2].map((i) => f[i].map((w, k) => w - f[0][k])), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      const sign = Math.sign(n.reduce((s, w, i) => s + w * (f[0][i] - middle[i]), 0)), l = Math.hypot(...n);
      if (sign * n.reduce((s, w, i) => s + w * EYE[i], 0) < 1e-6) continue; // on the back
      into.add('polygon', { points: points(f), class: color, style: tint(Math.round(46 + 16 * -sign * n[1] / l - 20 * Math.max(0, sign * n[2] / l))) });
      if (f.length === 3) for (let k = 1; k < N; k++) { const at = (p) => p.map((w, i) => w + (top[i] - w) * k / N); into.add('path', { d: line(at(f[0]), at(f[1])), class: color, style: 'stroke-width:.8;stroke-opacity:.6' }); }
    }
  }
  const knob = () => { const [x, y] = see([1, 1, 0.5]); return [x + out * Math.SQRT1_2 * U, y]; };
  function draw() {
    for (const g of [body, front, over]) g.clear();
    // The two others are pale until the tip is over the corner: only then is the stack of their shape.
    const back = body.group({ opacity: corner() ? 1 : 0.35 }), near = front.group({ opacity: corner() ? 1 : 0.35 });
    pyramid(back, [[0, 1, 0], [1, 1, 0], [1, 1, 1], [0, 1, 1]], 'd', [0, out, 0]);
    if (corner() && out < FAR) pyramid(body, [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0]], 'a', [0, 0, 0]); else stack();
    pyramid(near, [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]], 'b', [out, 0, 0]);
    const grip = ([cx, cy], color) => { over.add('circle', { cx, cy, r: 14, class: `${color} halo` }); over.add('circle', { cx, cy, r: 8, class: `${color} grip` }); };
    if (corner()) grip(knob(), 'c');
    grip(see([...tip, 1]), 'e');
  }
  const setTip = (x, y) => { tip = [x, y].map((v) => limit(snap(v, 0.1), 0, 1)); if (!corner()) out = FAR; };
  stage.handle({
    at: () => see([...tip, 1]),
    to: (px, py) => { const a = (px - X) / U / Math.SQRT1_2, b = ((Y - py) / U - Math.cos(TILT)) / Math.SQRT1_2 / Math.sin(TILT); setTip((a - b) / 2, (a + b) / 2); },
    axes: [{ label: 'The tip, toward the front corner', min: 0, max: 1, step: 0.1, get: () => tip[0], set: (v) => setTip(v, tip[1]) }, { label: 'The tip, toward the back corner', min: 0, max: 1, step: 0.1, get: () => tip[1], set: (v) => setTip(tip[0], v) }],
  });
  const setOut = (v) => { out = v < 0.06 ? 0 : Math.min(v, FAR); };
  const others = stage.handle({
    at: knob, way: 'sideways', to: (x) => setOut((x - see([1, 1, 0.5])[0]) / U / Math.SQRT1_2),
    axes: [{ label: 'How far the two other pyramids are outside', min: 0, max: FAR, step: 0.07, get: () => out, set: setOut, say: (v) => `${Math.round(v / FAR * 100)}%` }],
  });
  stage.drawn(() => { others.show(corner()); draw(); });
  stage.numbers(() => `box ${EDGE ** 3} cm³ | ${corner() && !out ? `[a:${volume()}] + [b:${volume()}] + [d:${volume()}] = ${EDGE ** 3} cm³` : `[a:pyramid] ${volume()} cm³`}`);
  const go = (x, y, v) => () => { setTip(x, y); out = v; stage.update(); };
  return {
    checks: { corner, full: () => corner() && out === 0 },
    solve: { corner: go(0, 0, FAR), full: go(0, 0, 0) },
  };
});
