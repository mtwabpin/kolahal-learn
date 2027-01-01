// Two ropes that are tied twice. The first half of the knot is always the same. In the second half the blue rope goes first in front again, or the
// yellow one does: a square knot or a granny knot. Below, the bow on a shoe that is tied in the same way.
visual('things-knot-square-granny', (stage) => {
  const W = 360, H = 318, CX = 180, CY = 84, U = 33;
  let square = false, pull = 0;
  /** A smooth curve through points, with [per] pieces between two of them. */
  function smooth(list, per, shut = false) {
    const n = list.length, at = (i) => (shut ? list[(i + n) % n] : list[limit(i, 0, n - 1)]), out = [];
    for (let i = 0; i < (shut ? n : n - 1); i++) for (let k = 0; k < per; k++) {
      const t = k / per, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
      out.push(b.map((_, j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3)));
    }
    if (!shut) out.push([...list[n - 1]]);
    return out;
  }
  /** Ropes seen from the front, as short pieces from back to front. Each has a rim in the card's color, so that it is seen what goes over what. */
  function ropes(group, most, wide) {
    const pool = Array.from({ length: most }, () => [group.add('path', { style: `stroke:var(--card);stroke-width:${wide + 5};stroke-linecap:butt` }), group.add('path'), group.add('path', { style: 'stroke:var(--card);stroke-width:1.3;stroke-opacity:.55' })]);
    /** lists: [{ points: [[x, y, z], …], color, shut }], z toward the eye. */
    return (lists) => {
      const all = [];
      for (const { points, color, shut } of lists) points.forEach((a, i) => {
        const b = points[i + 1] ?? (shut ? points[0] : null);
        if (b) all.push([a, b, color, a[2] + b[2]]);
      });
      all.sort((p, q) => p[3] - q[3]);
      pool.forEach((part, i) => {
        const p = all[i];
        for (const e of part) svg.show(e, !!p);
        if (!p) return;
        const [a, b, color] = p, d = `M${round(a[0], 1)} ${round(a[1], 1)}L${round(b[0], 1)} ${round(b[1], 1)}`, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l, w = wide * 0.36, mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
        svg.set(part[0], { d });
        svg.set(part[1], { d, class: color, style: `stroke-width:${wide};stroke-linecap:round` });
        svg.set(part[2], { d: `M${round(mx - uy * w - ux * 2, 1)} ${round(my + ux * w - uy * 2, 1)}L${round(mx + uy * w + ux * 2, 1)} ${round(my - ux * w + uy * 2, 1)}` });
      });
    };
  }
  const mix = (a, b, p) => a.map((v, k) => v + (b[k] - v) * p);
  // The blue rope from the left: first half below, then around, second half above and back to the left. z is toward the eye.
  const LOOSE = [[-5.6, -0.5, 0], [-3, -0.5, 0], [-1.45, -0.5, 1], [-0.6, -0.62, 0], [0, -0.8, -1], [0.8, -1, 0], [1.45, -0.5, 1], [1.62, 0, 1], [1.45, 0.5, 1], [0.8, 1, 0], [0, 0.8, -1], [-0.6, 0.62, 0], [-1.45, 0.5, 1], [-2.5, 0.55, 1], [-3.7, 0.7, 1]];
  const TIGHT = [[-5.6, -0.3, 0], [-3, -0.3, 0], [-0.98, -0.35, 1], [-0.45, -0.36, 0], [0, -0.52, -1], [0.55, -0.62, 0], [0.98, -0.3, 1], [1.1, 0, 1], [0.98, 0.3, 1], [0.55, 0.62, 0], [0, 0.52, -1], [-0.45, 0.36, 0], [-0.98, 0.35, 1], [-2, 0.33, 1], [-3.2, 0.36, 1]];
  // The granny knot twists as it gets tight, and so its ends stand across: here the blue one up and the yellow one down.
  const UP = [...TIGHT.slice(0, 12), [-0.95, 0.5, 1], [-1.2, 1.2, 1.5], [-1.25, 2.1, 1.5]], DOWN = [...TIGHT.slice(0, 12), [-1.2, 0.15, 2], [-1.35, -0.8, 2], [-1.3, -2.1, 2]];
  function shape(yellow) {
    const end = square ? TIGHT : yellow ? DOWN : UP, p = pull;
    return smooth(LOOSE.map((a, i) => {
      const q = mix(a, end[i], p), turn = !square && a[1] > 0 && i < 13 ? -1 : 1, z = i === 7 && !square ? 0 : q[2] * turn;
      // In the granny knot the whole second half is the other way around, up to its free end.
      const s = yellow ? -1 : 1, free = i >= 13 && !square ? (yellow ? 3 * p - 1 : 1 * p - 1 + p) : null;
      return [CX + s * U * q[0], CY - U * q[1], (free ?? z * s) * 8];
    }), 5);
  }
  const svg = stage.svg(W, H, 'Two ropes tied twice, and below a shoe from above with its bow'), knot = svg.group(), show = ropes(knot, 150, 11);
  const pulls = [svg.arrow('e bold'), svg.arrow('e bold')], name = svg.add('text', { x: CX, y: 172, class: 'middle strong' });
  // A shoe from above, its toe up. The laces pull from side to side, as the ropes do.
  const SX = 180, SY = 250;
  svg.add('path', { d: `M${SX} 186C${SX + 34} 186 ${SX + 36} 222 ${SX + 30} 250C${SX + 27} 268 ${SX + 30} 286 ${SX + 25} 300C${SX + 18} 314 ${SX - 18} 314 ${SX - 25} 300C${SX - 30} 286 ${SX - 27} 268 ${SX - 30} 250C${SX - 36} 222 ${SX - 34} 186 ${SX} 186Z`, class: 'f area bold', style: 'fill-opacity:.15' });
  svg.add('path', { d: [226, 238].map((y) => `M${SX - 17} ${y}L${SX + 17} ${y + 10}M${SX + 17} ${y}L${SX - 17} ${y + 10}`).join(''), class: 'f bold' });
  svg.add('text', { x: SX + 54, y: 204, class: 'f' }, 'toe');
  svg.add('path', { d: `M${SX + 50} 199H${SX + 34}`, class: 'f' });
  const bow = svg.group(), loops = [1, -1].map((s) => bow.add('path', { d: `M0 0C${s * 14} -20 ${s * 46} -20 ${s * 44} -3C${s * 42} 12 ${s * 16} 10 0 0Z`, class: `${s > 0 ? 'b' : 'a'} heavy`, style: 'fill:none' }));
  for (const s of [1, -1]) bow.add('path', { d: `M0 0Q${s * 18} 10 ${s * 34} 24`, class: `${s > 0 ? 'b' : 'a'} heavy` });
  bow.add('circle', { r: 5.5, class: 'f solid' });
  const word = svg.add('text', { x: 20, y: 262, class: 'strong' });
  function draw() {
    show([{ points: shape(false), color: 'a' }, { points: shape(true), color: 'b' }]);
    const l = 10 + 26 * pull;
    pulls[0].to(8 + l, 124, 8, 124);
    pulls[1].to(352 - l, 124, 352, 124);
    svg.set(name, { class: `${pull < 0.95 ? 'f' : square ? 'd' : 'c'} middle strong` }, pull < 0.95 ? '' : square ? 'square knot' : 'granny knot');
    svg.set(bow.root, { transform: `translate(${SX} ${SY - 6}) rotate(${square ? 0 : round(-72 * pull, 1)})` });
    svg.set(word, { class: `${square ? 'd' : 'c'} strong` }, pull < 0.95 ? '' : square ? 'bow across' : 'bow along');
  }
  stage.drawn(draw);
  stage.choice({ label: 'The second half', options: ['Yellow in front', 'Blue in front'], get: () => (square ? 1 : 0), set: (i) => { if (square !== (i === 1)) pull = 0; square = i === 1; } });
  stage.slider({ label: 'Pull at both ropes', color: 'e', min: 0, max: 100, step: 5, get: () => Math.round(pull * 100), set: (v) => { pull = v / 100; }, say: (v) => (v ? `${v}%` : 'loose') });
  const set = (q) => () => { square = q; pull = 1; stage.update(); };
  return { checks: { granny: () => !square && pull === 1, square: () => square && pull === 1 }, solve: { granny: set(false), square: set(true) } };
});
