// A third thing behind two: how ill people are acts on how much medicine they get and on how well they recover. Each arrow has a grip that
// makes it stronger, weaker or turns its sign, and 140 invented patients follow. Those who are equally ill can be looked at alone.
visual('statistics-cause-third-thing', (stage) => {
  const draws = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
  const random = draws(11), N = 140, normal = () => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(TAU * random());
  const dot = (u, v) => u.reduce((s, x, i) => s + x * v[i], 0) / N;
  // Three rows of chance with mean 0 and spread 1 that have nothing to do with each other, so that the sample is as the rule says.
  const rows = [];
  while (rows.length < 3) {
    let u = Array.from({ length: N }, normal);
    const m = u.reduce((s, x) => s + x, 0) / N;
    u = u.map((x) => x - m);
    for (const v of rows) { const k = dot(u, v); u = u.map((x, i) => x - k * v[i]); }
    const s = Math.sqrt(dot(u, u));
    rows.push(u.map((x) => x / s));
  }
  const [ill, other, luck] = rows;
  let arrows = [0.5, -0.5, 0], same = 0; // ill → medicine, ill → recovery, medicine → recovery
  function patients() {
    const [a, b, c] = arrows, on = same ? 0 : 1;
    const x = ill.map((z, i) => on * a * z + other[i]), y = x.map((v, i) => on * b * ill[i] + c * v + luck[i]);
    const [sx, sy] = [Math.sqrt(dot(x, x)), Math.sqrt(dot(y, y))];
    return { x: x.map((v) => v / sx), y: y.map((v) => v / sy), r: dot(x, y) / (sx * sy) };
  }

  const svg = stage.svg(360, 326, 'Three boxes joined by arrows: how ill, medicine, recovery. Below, a cloud of patients by medicine and recovery');
  // Where each arrow starts and ends, and where its number stands beside the grip.
  const WAYS = [[[146, 34], [66, 112], [-20, -8]], [[214, 34], [294, 112], [20, -8]], [[98, 130], [256, 130], [0, -19]]];
  const shafts = WAYS.map(() => svg.arrow('f'));
  for (const [x, y, w, t] of [[180, 18, 92, 'how ill'], [54, 130, 84, 'medicine'], [304, 130, 86, 'recovery']]) {
    svg.add('rect', { x: x - w / 2, y: y - 15, width: w, height: 30, rx: 15, class: 'area', style: '--c:var(--muted)' });
    svg.add('text', { x, y: y + 5, class: 'middle strong', style: 'stroke:none' }, t);
  }
  const grips = WAYS.map(() => ({ halo: svg.add('circle', { r: 14 }), grip: svg.add('circle', { r: 8 }), text: svg.add('text', {}) }));
  const L = 74, RIGHT = 306, T = 164, B = 304, X = (v) => (L + RIGHT) / 2 + v * 38, Y = (v) => (T + B) / 2 - v * 23;
  svg.add('path', { d: `M${L} ${T}V${B}H${RIGHT}`, class: 'axis' });
  svg.add('text', { x: RIGHT, y: 320, class: 'end' }, 'more medicine');
  svg.add('text', { x: L - 8, y: T + 10, class: 'end' }, 'better');
  svg.add('text', { x: L - 8, y: T + 27, class: 'end' }, 'recovery');
  const cloud = svg.add('path', { class: 'a', style: 'stroke-width:6;stroke-opacity:.75' }), trend = svg.add('line', { class: 'e heavy' });
  const MOST = 2, color = (v) => (v > 0 ? 'd' : v < 0 ? 'c' : 'f');
  const spot = (i) => { const [[x1, y1], [x2, y2]] = WAYS[i], t = 0.5 + 0.3 * arrows[i] / MOST; return [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t]; };

  function draw() {
    WAYS.forEach(([from, to, off], i) => {
      const v = arrows[i], [x, y] = spot(i), g = grips[i], c = color(v), idle = same && i < 2;
      for (const e of [shafts[i].line, shafts[i].head]) svg.set(e, { class: `${c}${e === shafts[i].head ? ' solid' : ''}${v ? '' : ' dashed'}`, style: `stroke-width:${1.5 + 2.6 * Math.abs(v)};stroke-opacity:${idle ? 0.2 : 1};fill-opacity:${idle ? 0.2 : 1}` });
      shafts[i].to(...from, ...to, 10 + 3 * Math.abs(v));
      svg.set(g.halo, { cx: x, cy: y, class: `${c} halo` });
      svg.set(g.grip, { cx: x, cy: y, class: `${c} grip` });
      svg.set(g.text, { x: x + off[0], y: y + off[1] + (i < 2 ? 4 : 0), class: `${c} strong ${['end', '', 'middle'][i]}` }, v > 0 ? `+${say(v)}` : say(v));
    });
    const p = patients();
    svg.set(cloud, { d: p.x.map((v, i) => `M${round(X(limit(v, -2.9, 2.9)), 1)} ${round(Y(limit(p.y[i], -2.9, 2.9)), 1)}h0`).join('') });
    svg.set(trend, { x1: X(-2.7), x2: X(2.7), y1: Y(-2.7 * p.r), y2: Y(2.7 * p.r) });
  }
  stage.drawn(draw);
  stage.numbers(() => { const r = patients().r; return `medicine and recovery: [e:r ${Math.abs(r) < 0.005 ? '= 0' : `≈ ${say(r)}`}]`; });
  ['How ill acts on medicine', 'How ill acts on recovery', 'Medicine acts on recovery'].forEach((label, i) => {
    const [[x1, y1], [x2, y2]] = WAYS[i], set = (v) => { arrows = arrows.map((a, k) => (k === i ? limit(snap(v, 0.25), -MOST, MOST) : a)); };
    stage.handle({ at: () => spot(i), way: i === 2 ? 'sideways' : undefined, axes: [{ label, min: -MOST, max: MOST, step: 0.25, get: () => arrows[i], set }],
      to: (x, y) => { const t = ((x - x1) * (x2 - x1) + (y - y1) * (y2 - y1)) / ((x2 - x1) ** 2 + (y2 - y1) ** 2); set((t - 0.5) / 0.3 * MOST); } });
  });
  stage.choice({ label: 'Which patients', options: ['All patients', 'Only equally ill ones'], get: () => same, set: (v) => { same = v; } });
  const go = (list, s) => () => { [arrows, same] = [list, s]; stage.update(); };
  return {
    checks: {
      harm: () => !same && arrows[2] === 0 && arrows[0] > 0 && patients().r <= -0.6,
      hidden: () => !same && arrows[2] === 0.5 && Math.abs(patients().r) <= 0.1,
      shown: () => same === 1 && arrows[2] >= 0.5,
    },
    solve: { harm: go([1.5, -1.5, 0], 0), hidden: go([1, -1, 0.5], 0), shown: () => { if (arrows[2] < 0.5) arrows = [1, -1, 0.5]; same = 1; stage.update(); } },
  };
});
