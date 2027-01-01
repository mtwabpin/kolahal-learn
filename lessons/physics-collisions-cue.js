// A ball hits one that rests, head-on or off center, seen from above. Places at equal times show both ways, and below the arrows of the momentum make a triangle.
visual('physics-collisions-cue', (stage) => {
  const KINDS = [1, 3, 1 / 3]; // how many times as heavy the resting ball is
  let kind = 0, off = 0.3, clock = null; // off: how far beside the middle it comes, as a share of the widest that still touches
  /** What comes out without any loss, for a speed of 1. The push goes along the line through both centers. */
  function out(s = off, k = KINDS[kind]) {
    const sin = s, cos = Math.sqrt(1 - s * s), b = 2 / (1 + k) * cos; // B's speed, along that line
    return { sin, cos, b: [b * cos, b * sin], a: [1 - k * b * cos, -k * b * sin] };
  }
  const size = ([x, y]) => Math.hypot(x, y);
  /** The angle between both ways, in degrees, or null if one of them doesn't move. */
  const angle = (o = out()) => (size(o.a) < 1e-6 || size(o.b) < 1e-6 ? null : Math.acos(limit((o.a[0] * o.b[0] + o.a[1] * o.b[1]) / size(o.a) / size(o.b), -1, 1)) * 180 / Math.PI);

  const W = 360, H = 324, R = 15, BX = 150, BY = 121, STEPS = 5, START = 34;
  const FARS = [140, 108, 120], LONGS = [130, 92, 150]; // the way for A's speed before, and its momentum below, so that all fits for each mass
  const svg = stage.svg(W, H, 'Two balls from above: one comes from the left and hits the other, and both go on in different directions');
  svg.add('rect', { x: 3, y: 3, width: W - 6, height: 238, rx: 12, class: 'd area', style: 'fill-opacity:.12;stroke-opacity:.5' });
  const POCKET = [BX + 132 * Math.cos(Math.PI / 6), BY + 132 * Math.sin(Math.PI / 6)];
  svg.add('circle', { cx: POCKET[0], cy: POCKET[1], r: 21, style: 'fill:var(--text);fill-opacity:.28;stroke:none' });
  const aim = svg.add('path', { class: 'a dashed' }), axis = svg.add('path', { class: 'f dashed bold' });
  const ways = ['a', 'b'].map((c) => svg.add('path', { class: `${c} bold` }));
  const trail = ['a', 'b'].map((c) => Array.from({ length: STEPS }, () => svg.add('circle', { r: R, class: `${c} area`, style: 'fill-opacity:.16;stroke-opacity:.45' })));
  const touch = svg.add('circle', { r: R, class: 'a', style: 'stroke-dasharray:3 4' });
  const ballB = svg.add('circle', { class: 'b solid' }), nameB = svg.add('text', { class: 'middle on' }, 'B');
  const ballA = svg.add('circle', { r: R, class: 'a solid' }), nameA = svg.add('text', { class: 'middle on' }, 'A');
  const halo = svg.add('circle', { r: 21, class: 'a halo' });
  // The triangle of the momentum, below.
  const TX = 24, TY = 306;
  const sides = ['f heavy', 'a heavy', 'b heavy'].map((c) => svg.arrow(c)), right = svg.add('path', { class: 'e bold' });
  const size1 = svg.add('text', { x: 224, y: 284, class: 'e strong' }), size2 = svg.add('text', { x: 224, y: 302 }, 'between both ways');

  function draw() {
    const o = out(), k = KINDS[kind], FAR = FARS[kind], LONG = LONGS[kind], ay = BY - 2 * R * off, cx = BX - 2 * R * o.cos;
    const fly = clock === null ? null : Math.max(0, clock), A = [cx, ay], B = [BX, BY];
    svg.set(aim, { d: `M${START} ${ay}H${round(cx, 1)}` });
    svg.set(axis, { d: `M${round(cx - o.cos * 26, 1)} ${round(ay - o.sin * 26, 1)}L${round(BX + o.cos * 26, 1)} ${round(BY + o.sin * 26, 1)}` });
    svg.set(touch, { cx: round(cx, 1), cy: round(ay, 1) });
    [o.a, o.b].forEach((v, i) => {
      const from = i ? B : A;
      svg.set(ways[i], { d: `M${round(from[0], 1)} ${round(from[1], 1)}l${round(v[0] * FAR, 1)} ${round(v[1] * FAR, 1)}` });
      trail[i].forEach((c, n) => { const q = (n + 1) / STEPS; svg.show(c, size(v) > 0.02); svg.set(c, { cx: round(from[0] + v[0] * FAR * q, 1), cy: round(from[1] + v[1] * FAR * q, 1) }); });
    });
    const atA = clock === null ? [START, ay] : clock < 0 ? [cx + clock * FAR, ay] : [A[0] + o.a[0] * FAR * fly, A[1] + o.a[1] * FAR * fly], atB = clock === null ? B : [B[0] + o.b[0] * FAR * (fly ?? 0), B[1] + o.b[1] * FAR * (fly ?? 0)];
    svg.set(ballA, { cx: round(atA[0], 1), cy: round(atA[1], 1) });
    svg.set(nameA, { x: round(atA[0], 1), y: round(atA[1] + 5, 1) });
    svg.set(ballB, { cx: round(atB[0], 1), cy: round(atB[1], 1), r: R, style: `stroke:var(--text);stroke-width:${k > 1 ? 5 : k < 1 ? 0 : 1.5}` });
    svg.set(nameB, { x: round(atB[0], 1), y: round(atB[1] + 5, 1) });
    svg.set(halo, { cx: START, cy: ay });
    svg.show(halo, clock === null);
    // The momentum: A's and B's put together are what A brought.
    const up = off >= 0 ? 1 : -1, base = up > 0 ? TY + 12 : 250, m = [o.a[0] * LONG, o.a[1] * LONG], tip = [TX + m[0], base + m[1]];
    sides[0].to(TX, base, TX + LONG, base);
    sides[1].to(TX, base, tip[0], tip[1]);
    sides[2].to(tip[0], tip[1], TX + LONG, base);
    const g = angle(o), square = g !== null && Math.abs(g - 90) < 0.01;
    svg.set(size1, {}, g === null ? 'A stops' : `${say(g, 0)}°`);
    svg.set(size2, {}, g === null ? 'B goes on alone' : 'between both ways');
    if (square) {
      const ua = o.a.map((v) => v / size(o.a) * 11), ub = o.b.map((v) => v / size(o.b) * 11);
      svg.set(right, { d: size(m) > 20 && size(o.b) * LONG > 20 ? `M${round(tip[0] - ua[0], 1)} ${round(tip[1] - ua[1], 1)}l${round(ub[0], 1)} ${round(ub[1], 1)}l${round(ua[0], 1)} ${round(ua[1], 1)}` : '' });
    } else svg.set(right, { d: '' });
  }
  const run = stage.motion((s) => { clock += s * 0.9; if (clock > 1) { clock = null; run.rest(); } draw(); }, { go: false });
  stage.drawn(draw);
  stage.numbers(() => { const o = out(); return `A came with 100% | now [a:A ${say(size(o.a) * 100, 0)}%], [b:B ${say(size(o.b) * 100, 0)}%] of that speed`; });
  const set = (v) => { off = limit(snap(v, 0.01), -0.95, 0.95); clock = null; run.rest(); };
  stage.handle({
    at: () => [START, BY - 2 * R * off], way: 'upright', to: (_, y) => set((BY - y) / (2 * R)),
    axes: [{ label: 'How far beside the middle A comes', min: -0.95, max: 0.95, step: 0.01, get: () => off, set, say: (v) => (v ? `${say(Math.abs(v) * 100, 0)}% ${v > 0 ? 'above' : 'below'}` : 'head-on') }],
  });
  stage.choice({ label: 'How heavy the resting ball B is', options: ['B equal', 'B × 3', 'B × ⅓'], get: () => kind, set: (i) => { kind = i; clock = null; run.rest(); } });
  stage.buttons([['Play', () => { if (stage.calm) return; clock = -0.7; run.go(); }]]);
  const put = (k, v) => () => { kind = k; set(v); stage.update(); };
  return {
    checks: {
      full: () => !stage.held && kind === 0 && Math.abs(off) < 0.005,
      pocket: () => !stage.held && kind === 0 && Math.abs(off - 0.5) < 0.075,
      even: () => !stage.held && kind === 0 && Math.abs(size(out().a) - size(out().b)) < 0.04,
      heavy: () => !stage.held && kind === 1 && Math.abs(off) > 0.1,
    },
    solve: { full: put(0, 0), pocket: put(0, 0.5), even: put(0, 0.71), heavy: put(1, 0.5) },
  };
});
