// A rope's end is led by a finger along the way of a bowline. Then the rope is pulled: the loop of a bowline keeps its length, and
// a running loop gets smaller until it sits tight. Lengths are measured along the drawn rope.
visual('things-knot-bowline', (stage) => {
  const W = 360, H = 250, PX = 76, PY = 122, R = 25, CM = 8; // 8 units are a centimeter
  let fixed = true, led = 0, pull = 0;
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
  // From the long part on the right, through the small loop, the large one around the post, and then the way of the end. z is toward the eye.
  const WAY = [[366, 148, 0], [312, 148, 0], [266, 148, 0], [216, 147, 0], [176, 134, 0], [166, 108, 0], [178, 80, 0], [204, 70, 0], [232, 82, 0], [242, 110, 0], [236, 138, 11], [216, 170, 8], [166, 202, 0], [101, 204, 0], [54, 168, 0], [40, 108, 0], [64, 52, 0], [111, 36, 0],
    [148, 52, 0], [175, 75, -13], [204, 94, 0], [240, 98, 13], [268, 106, 4], [284, 126, -6], [288, 148, -13], [276, 168, 0], [260, 162, 8], [255, 147, 14], [240, 128, 13], [212, 118, 0], [188, 120, -5], [169, 124, -13], [144, 132, -6]];
  const FIRST = 18, PER = 6, whole = smooth(WAY, PER), START = FIRST * PER, END = whole.length - 1;
  // Pulled tight: the small loop closes around the two parts in it, and the large one lies at the post. The knot moves away from the post for that, as the loop keeps its length.
  const KX = 222, KY = 118;
  const tight = WAY.map(([x, y, z], i) => {
    if (i < 3) return [x, y - 7 * i / 2, z];
    if (i >= 11 && i <= FIRST) return [[236, 153, 8], [160, 155, 0], [84, 152, 0], [49, 138, 0], [45, 108, 0], [78, 91, 0], [146, 88, 0], [217, 87, 0]][i - 11];
    return [KX + 51 + (x - KX) * 0.72 + (i === WAY.length - 1 ? -6 : 0), KY + (y - KY) * 0.72, z];
  });
  const length = (list, from = 0, to = list.length - 1) => { let s = 0; for (let i = from; i < to; i++) s += Math.hypot(list[i + 1][0] - list[i][0], list[i + 1][1] - list[i][1]); return s; };
  /** A running loop: the end is tied around its own rope, which slides through. [p] from wide to tight. */
  function running(p) {
    const kx = 210 - 88 * p, y = PY, a = Math.max(R + 7, 78 - 46 * p), mid = PX + (1 - p) * 26, pts = [[366, y, 0], [kx + 40, y, 0], [kx, y, 0]], n = 14;
    // The loop goes from the knot around the post and back to the knot.
    for (let i = 1; i < n; i++) { const t = Math.PI * (i / n * 2 - 1) + Math.PI, r = a * (1 - 0.1 * (1 - p)); pts.push([mid + Math.max(a, (kx - 20 - mid)) * Math.cos(t) * (Math.cos(t) > 0 ? 1 : a / Math.max(a, kx - 20 - mid)), y + r * Math.sin(t), 0]); }
    for (const q of [[-14, -11, 5], [0, -3, 13], [12, 4, 6], [13, 15, -4], [0, 8, -13], [-13, -2, -6], [-16, -14, 9], [-10, -25, 15], [2, -34, 8]]) pts.push([kx + q[0], y + q[1], q[2]]);
    return smooth(pts, 4);
  }
  const loop = () => fixed ? Math.round(length(whole, 11 * PER, FIRST * PER) / CM) : Math.round(length(running(pull), 8, 4 * 15) / CM);

  const svg = stage.svg(W, H, 'A rope with a loop around a post'), paint = svg.group();
  svg.add('circle', { cx: PX, cy: PY, r: R, class: 'f area bold' });
  svg.add('text', { x: PX, y: PY + 5, class: 'middle' }, 'post');
  const show = ropes(paint, 260, 9), ahead = svg.add('path', { class: 'b bold', style: 'stroke-dasharray:1 7;stroke-linecap:round' });
  const arrow = svg.arrow('e bold'), word = svg.add('text', { x: 348, y: 240, class: 'end strong' });
  const halo = svg.add('circle', { r: 14, class: 'b halo' }), grip = svg.add('circle', { r: 8, class: 'b grip' });
  const tied = () => led >= END - START - 1, at = () => whole[START + Math.round(led)];
  const tail = svg.add('path', { class: 'b', style: 'stroke-width:3' });
  let hold = null, slide = null;
  function draw() {
    const loose = fixed && !tied();
    const now = !fixed ? running(pull) : tied() ? smooth(WAY.map((p, i) => p.map((v, k) => v + (tight[i][k] - v) * pull)), PER) : whole.slice(0, START + Math.round(led) + 1);
    show([{ points: now, color: 'a' }]);
    const t = now.slice(-2), e = now.at(-1);
    svg.set(tail, { d: `M${t.map((p) => `${round(p[0], 1)} ${round(p[1], 1)}`).join('L')}` });
    svg.show(ahead, loose);
    if (loose) svg.set(ahead, { d: `M${whole.slice(START + Math.round(led)).map((p) => `${round(p[0], 1)} ${round(p[1], 1)}`).join('L')}` });
    for (const g of [halo, grip]) { svg.show(g, loose); svg.set(g, { cx: e[0], cy: e[1] }); }
    const y = fixed ? 148 - 7 * pull : PY;
    if (pull > 0) arrow.to(300, y + 22, 300 + 48 * pull, y + 22); else arrow.show(false);
    svg.set(word, { class: `${fixed ? 'd' : 'c'} end strong` }, loose ? '' : `loop: ${loop()} cm`);
    hold?.show(loose);
    slide?.show(!loose);
  }
  stage.drawn(draw);
  hold = stage.handle({
    at, to: (x, y) => {
      // Along the rope's way, to the nearest place that can be reached without a jump.
      const far = (i) => Math.hypot(whole[START + i][0] - x, whole[START + i][1] - y);
      let i = Math.round(led);
      for (let go = true; go;) {
        go = false;
        for (let d = -9; d <= 9; d++) { const k = i + d; if (k >= 0 && k <= END - START && far(k) < far(i) - 1e-6) { i = k; go = true; } }
      }
      led = i;
    },
    axes: [{ label: 'How far the end is led along its way', min: 0, max: END - START, step: 1, get: () => led, set: (v) => { led = limit(Math.round(v), 0, END - START); } }],
  });
  slide = stage.slider({ label: 'Pull at the rope', color: 'e', min: 0, max: 100, step: 5, get: () => Math.round(pull * 100), set: (v) => { pull = v / 100; }, say: (v) => (v ? `${v}%` : 'loose') });
  stage.choice({ label: 'The loop', options: ['Bowline', 'Running loop'], get: () => (fixed ? 0 : 1), set: (i) => { if (fixed !== (i === 0)) pull = 0; fixed = i === 0; } });
  stage.buttons([['Untie it', () => { fixed = true; led = pull = 0; }]]);
  draw();
  const set = (f, p) => () => { fixed = f; if (f) led = END - START; pull = p; stage.update(); };
  return {
    checks: { tie: () => fixed && tied() && !stage.held, pull: () => fixed && tied() && pull === 1, runs: () => !fixed && pull === 1 },
    solve: { tie: set(true, 0), pull: set(true, 1), runs: set(false, 1) },
    film: { tie: async (f) => { for (const k of [30, 50, END - START]) await f.set(0, k); await f.wait(0.5); } },
  };
});
