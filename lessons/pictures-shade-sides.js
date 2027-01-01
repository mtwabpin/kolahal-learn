// A block of white card on a turntable, lit by one lamp. It has no outlines: only the tones of its sides show it. Below stands the tone at each place from left to right.
visual('pictures-shade-sides', (stage) => {
  const W = 360, H = 318, CX = 180, FLOOR = 168, TILT = 20 * Math.PI / 180, R = 66, TALL = 112, DISC = 112, GRIP = 130, LAMP = [-0.28, 0.75, 0.6]; // right, up, toward us
  const SIDES = [4, 6, 8, 12, 24, 48], STRIP = [CX - 84, CX + 84, 302, 54];
  let turn = 4, kind = 0;
  const count = () => SIDES[kind], radius = () => R * (count() === 4 ? 1.12 : 1), rad = (v) => v * Math.PI / 180;
  const P = ([x, y, z]) => [CX + x, FLOOR - y * Math.cos(TILT) + z * Math.sin(TILT)], n = (p) => p.map((v) => round(v, 1)).join(' '), path = (list) => `M${list.map((p) => n(P(p))).join('L')}Z`;
  const length = Math.hypot(...LAMP), light = (normal) => 0.1 + 0.88 * Math.max(0, normal.reduce((t, v, i) => t + v * LAMP[i] / length, 0));
  const gray = (b) => { const k = Math.min(1, b) ** 0.62, c = [[10, 255], [9, 246], [15, 230]].map(([from, to]) => Math.round(from + (to - from) * k)); return `rgb(${c})`; };
  /** The sides that face us: the angle of each to our view, its two edges and its tone. */
  const sides = () => Array.from({ length: count() }, (_, k) => {
    const wide = 360 / count(), at = (((k + 0.5) * wide + turn + 180) % 360 + 360) % 360 - 180, r = radius();
    return { at, edges: [at - wide / 2, at + wide / 2].map((v) => [r * Math.sin(rad(v)), r * Math.cos(rad(v))]), b: light([Math.sin(rad(at)), 0, Math.cos(rad(at))]) };
  }).filter((s) => Math.cos(rad(s.at)) > 1e-3).sort((p, q) => p.at - q.at);
  const svg = stage.svg(W, H, 'A block on a turntable without outlines, and below it a curve of how bright it is from left to right');
  const mask = svg.add('clipPath', { id: 'shade-sides' });
  mask.append(svg.add('rect', { x: 0, y: 0, width: W, height: 232, rx: 14 }));
  const scene = svg.group({ 'clip-path': 'url(#shade-sides)' });
  scene.add('rect', { x: 0, y: 0, width: W, height: 232, style: 'fill:#6a6472;stroke:none' });
  scene.add('ellipse', { cx: CX, cy: FLOOR + 5, rx: DISC, ry: DISC * Math.sin(TILT), style: 'fill:#4c4756;stroke:none' });
  scene.add('ellipse', { cx: CX, cy: FLOOR, rx: DISC, ry: DISC * Math.sin(TILT), style: 'fill:#a8a0aa;stroke:none' });
  const disc = scene.add('clipPath', { id: 'shade-sides-disc' });
  disc.append(scene.add('ellipse', { cx: CX, cy: FLOOR, rx: DISC, ry: DISC * Math.sin(TILT) }));
  const shade = scene.add('path', { style: 'fill:#4f4959;stroke:none', 'clip-path': 'url(#shade-sides-disc)' }), body = scene.group(), lid = scene.add('path');
  scene.add('circle', { cx: 34, cy: 34, r: 9, style: 'fill:#ffc861;stroke:#3a2a10' });
  scene.add('path', { d: Array.from({ length: 8 }, (_, k) => { const t = k / 8 * TAU; return `M${n([34 + 13 * Math.cos(t), 34 + 13 * Math.sin(t)])}L${n([34 + 17 * Math.cos(t), 34 + 17 * Math.sin(t)])}`; }).join(''), style: 'stroke:#ffc861;stroke-width:2.5' });
  const arm = scene.add('path', { style: 'stroke:#ffb3c4;stroke-width:2' }), halo = svg.add('circle', { r: 15, style: 'fill:#ffb3c4;fill-opacity:.35;stroke:none' }), grip = svg.add('circle', { r: 9, style: 'fill:#ffb3c4;stroke:#2a1620' });
  const [LEFT, RIGHT, FOOT, HIGH] = STRIP, tint = svg.add('path', { class: 'plain', style: 'fill:var(--accent);fill-opacity:.14' }), curve = svg.add('path', { class: 'e bold' });
  svg.add('line', { x1: LEFT, x2: RIGHT, y1: FOOT, y2: FOOT, class: 'axis' });
  svg.add('text', { x: LEFT - 8, y: FOOT - HIGH + 8, class: 'end' }, 'bright');
  svg.add('text', { x: LEFT - 8, y: FOOT + 1, class: 'end' }, 'dark');
  const held = () => { const t = rad(turn - 20); return [CX + GRIP * Math.sin(t), FLOOR + 6 + GRIP * Math.cos(t) * Math.sin(TILT)]; };
  function draw() {
    const list = sides(), r = radius(), rim = Array.from({ length: count() }, (_, k) => { const t = rad(k * 360 / count() + turn); return [r * Math.sin(t), r * Math.cos(t)]; });
    body.clear();
    for (const { edges: [p, q], b } of list) body.add('path', { d: path([[p[0], 0, p[1]], [q[0], 0, q[1]], [q[0], TALL, q[1]], [p[0], TALL, p[1]]]), style: `fill:${gray(b)};stroke:${gray(b)};stroke-width:.8` });
    svg.set(lid, { d: path(rim.map(([x, z]) => [x, TALL, z])), style: `fill:${gray(light([0, 1, 0]))};stroke:none` });
    // The shadow: each corner of the lid goes on along the light until it meets the disc.
    const k = TALL / LAMP[1], far = rim.map(([x, z]) => [x - LAMP[0] * k, 0, z - LAMP[2] * k]);
    svg.set(shade, { d: rim.map(([x, z], i) => { const m = (i + 1) % rim.length; return path([[x, 0, z], [rim[m][0], 0, rim[m][1]], far[m], far[i]]); }).join('') + path(far) });
    const [x, y] = held();
    svg.set(arm, { d: `M${n(P([DISC * 0.72 * Math.sin(rad(turn - 20)), 0, DISC * 0.72 * Math.cos(rad(turn - 20))]))}L${n([x, y])}` });
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
    const Y = (b) => FOOT - Math.min(1, b) * HIGH, steps = list.map(({ edges: [p, q], b }) => `${round(CX + p[0], 1)} ${round(Y(b), 1)}L${round(CX + q[0], 1)} ${round(Y(b), 1)}`).join('L');
    svg.set(curve, { d: `M${steps}` });
    svg.set(tint, { d: `M${round(CX + list[0].edges[0][0], 1)} ${FOOT}L${steps}L${round(CX + list.at(-1).edges[1][0], 1)} ${FOOT}Z` });
  }
  stage.drawn(draw);
  const put = (v) => { turn = limit(Math.round(v), -38, 78); };
  stage.handle({ at: held, way: 'sideways', to: (x) => { const v = 20 + Math.asin(limit((x - CX) / GRIP, -0.95, 0.95)) * 180 / Math.PI; put(kind ? v : [-25, 65].find((t) => Math.abs(t - v) < 3) ?? v); }, axes: [{ label: 'Turn the block', min: -38, max: 78, step: 1, get: () => turn, set: put, say: (v) => `${v} degrees` }] });
  const wide = () => sides().filter(({ edges: [p, q] }) => q[0] - p[0] > 4);
  const gap = () => { const l = wide(); return l.length < 2 ? 0 : Math.max(...l.slice(1).map((s, i) => Math.abs(s.b - l[i].b))); };
  stage.numbers(() => `Sides in view: **${sides().length}** | largest step: **${Math.round(gap() * 100)}** of 100`);
  stage.stepper({ label: 'Sides all around', min: 0, max: SIDES.length - 1, get: () => kind, set: (v) => { kind = v; }, say: (v) => String(SIDES[v]) });
  const go = (act) => () => { act(); stage.update(); };
  return {
    checks: { gone: () => !stage.held && !kind && wide().length === 2 && gap() < 0.02, clear: () => !stage.held && !kind && wide().length === 2 && gap() > 0.54, round: () => !stage.held && count() === 48 },
    solve: { gone: go(() => { kind = 0; turn = best(0); }), clear: go(() => { kind = 0; turn = best(1); }), round: go(() => { kind = 5; }) },
  };
  /** The turn of a box with the smallest step between its two sides, or the largest. */
  function best(most) {
    const before = turn, all = [];
    for (let v = -38; v <= 78; v++) { turn = v; if (wide().length === 2) all.push([most ? -gap() : gap(), v]); }
    turn = before;
    return all.sort((p, q) => p[0] - q[0])[0][1];
  }
});
