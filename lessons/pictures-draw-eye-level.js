// A street seen through a fixed window, and beside it the one who looks. Pull the eye up and down: the horizon goes with it, and cuts all people at the same height.
visual('pictures-draw-eye-level', (stage) => {
  const W = 360, H = 292, M = 56, GROUND = 254, LEFT = 74, RIGHT = 356, TOP = 6, MID = 215, NEAR = 5, VIEW = NEAR * M; // at 5 m, one meter is 56 units
  const PEOPLE = [[-2.45, 5.5], [-5.6, 16], [12.6, 28]], ON = -0.85, TABLE = 0.75, ROOF = 2.3, THICK = 0.12, HANG = 22; // the handle hangs under the feet, so the person can be seen
  let eye = 2, z = 9;
  const sky = () => GROUND - eye * M;
  /** The one rule: a place x beside the middle, y above the ground and z meters away, on the window. */
  const on = (x, y, far) => [MID + x * VIEW / far, sky() + (eye - y) * VIEW / far].map((v) => round(v, 1));
  const shape = (...all) => `M${all.map((p) => on(...p)).join('L')}Z`;
  const mix = (color, part) => `fill:color-mix(in srgb, var(--${color}) ${part}%, var(--card))`;

  const svg = stage.svg(W, H, 'On the left somebody who looks, with an eye to pull. On the right what this eye sees: people near and far, a market stall and the horizon');
  const cut = svg.add('clipPath', { id: 'draw-eye-cut' });
  cut.append(svg.add('rect', { x: LEFT, y: TOP, width: RIGHT - LEFT, height: 260, rx: 12 }));
  const view = svg.group({ 'clip-path': 'url(#draw-eye-cut)' });
  view.add('rect', { x: LEFT, y: TOP, width: RIGHT - LEFT, height: H, class: 'plain', style: mix('info', 12) });
  const land = view.add('rect', { x: LEFT, width: RIGHT - LEFT, height: H, class: 'plain', style: mix('good', 20) });
  // A person of 1.6 m, drawn in meters with the feet at 0. The eyes are at 1.5 m.
  const BODY = 'M-.2 -1.24q0 -.1 .1 -.1h.2q.1 0 .1 .1L.18 -.72h-.05L.12 0h-.1L0 -.68L-.02 0h-.1L-.13 -.72h-.05Z';
  const person = (style) => {
    const g = view.group();
    g.add('path', { d: BODY, class: 'plain', style });
    g.add('circle', { cx: 0, cy: -1.49, r: 0.12, class: 'plain', style });
    return (x, far) => { const [px, py] = on(x, 0, far); g.root.setAttribute('transform', `translate(${px} ${py}) scale(${round(VIEW / far, 2)})`); };
  };
  const others = [];
  const walkers = [person(mix('warn', 85))];
  for (const _ of PEOPLE) others.push(person(mix('muted', 75)));
  const stall = view.group(), part = (style, cls = '') => stall.add('path', { class: cls, style });
  const back = part('stroke:var(--text)'), top = part(mix('bad', 18)), front = part(mix('bad', 34)), posts = part('stroke:var(--text);stroke-width:2.5'), roofFace = part(mix('bad', 18)), edge = part(mix('bad', 55));
  for (const e of [top, front, roofFace, edge]) e.style.stroke = 'var(--text)';

  const line = svg.add('line', { x2: RIGHT, class: 'e bold' });
  svg.add('line', { x1: 2, x2: LEFT - 8, y1: GROUND, y2: GROUND, class: 'axis' });
  const box = svg.add('rect', { x: 16, width: 36, class: 'f area' }), body = svg.add('path', { style: 'stroke:var(--text);stroke-width:8' }), head = svg.add('circle', { cx: 34, r: 10, style: 'stroke:none;fill:var(--text)' });
  const halo = svg.add('circle', { cx: 34, r: 15, class: 'e halo' }), grip = svg.add('circle', { cx: 34, r: 8, class: 'e grip' });
  const stem = svg.add('line', { class: 'b' }), haloB = svg.add('circle', { r: 14, class: 'b halo' }), gripB = svg.add('circle', { r: 8, class: 'b grip' });

  function draw() {
    const y = sky(), a = 7, b = 8.2, l = 0.55, r = 2.75;
    svg.set(land, { y });
    svg.set(line, { x1: 34, y1: y, y2: y });
    PEOPLE.forEach(([x, far], i) => others[i](x, far));
    walkers[0](ON, z);
    svg.set(back, { d: [[l, b], [r, b]].map(([x, far]) => `M${on(x, 0, far)}L${on(x, ROOF, far)}`).join('') });
    svg.set(posts, { d: [l, r].map((x) => `M${on(x, 0, a)}L${on(x, ROOF, a)}`).join('') });
    svg.set(top, { d: shape([l, TABLE, a], [r, TABLE, a], [r, TABLE, b], [l, TABLE, b]) });
    svg.set(front, { d: shape([l, TABLE, a], [r, TABLE, a], [r, 0.1, a], [l, 0.1, a]) });
    const up = eye > ROOF + THICK ? ROOF + THICK : ROOF; // its top from above, or its underside from below
    svg.set(roofFace, { d: shape([l - 0.2, up, a - 0.2], [r + 0.2, up, a - 0.2], [r + 0.2, up, b + 0.2], [l - 0.2, up, b + 0.2]) });
    svg.set(edge, { d: shape([l - 0.2, ROOF, a - 0.2], [r + 0.2, ROOF, a - 0.2], [r + 0.2, ROOF + THICK, a - 0.2], [l - 0.2, ROOF + THICK, a - 0.2]) });
    svg.show(top, eye > TABLE);
    // The one who looks: on a box when the eye is higher than a standing person's, with bent knees when it is lower.
    const foot = Math.max(0, eye - 1.5), hip = Math.max(0.12, Math.min(eye, 1.5) - 0.72) + foot, knee = Math.sqrt(Math.max(0, 0.4 ** 2 - ((hip - foot) / 2) ** 2)), Y = (v) => GROUND - v * M;
    svg.set(box, { y: Y(foot), height: foot * M });
    svg.show(box, foot > 0.03);
    svg.set(body, { d: `M34 ${y + 10}L34 ${Y(hip)}L${34 + knee * M} ${Y((hip + foot) / 2)}L34 ${Y(foot) - 3}` });
    for (const e of [head, halo, grip]) svg.set(e, { cy: y });
    const [px, py] = on(ON, 0, z);
    for (const e of [haloB, gripB]) svg.set(e, { cx: px, cy: py + HANG });
    svg.set(stem, { x1: px, x2: px, y1: py + 2, y2: py + HANG });
  }
  stage.drawn(draw);
  const rise = (v) => { eye = limit(snap(v, 0.1), 0.6, 3.4); }, walk = (v) => { z = limit(snap(v, 0.5), 5, 40); };
  stage.handle({ at: () => [34, sky()], way: 'upright', to: (_, y) => rise((GROUND - y) / M), axes: [{ label: 'How high the eye is', min: 0.6, max: 3.4, step: 0.1, get: () => eye, set: rise, say: (v) => `${say(v)} meters` }] });
  stage.handle({ at: () => { const [x, y] = on(ON, 0, z); return [x, y + HANG]; }, way: 'upright', to: (_, y) => walk(y - HANG <= sky() + 1 ? 40 : VIEW * eye / (y - HANG - sky())), axes: [{ label: 'How far away the person is', min: 5, max: 40, step: 0.5, get: () => z, set: walk, say: (v) => `${say(v)} meters` }] });
  stage.numbers(() => `[e:Your eyes: ${say(eye)} m high] | [b:The person: ${say(z)} m away]`);
  const go = (to) => () => { to(); stage.update(); };
  return {
    checks: { same: () => !stage.held && eye === 1.5, far: () => !stage.held && eye === 1.5 && z >= 25, low: () => !stage.held && eye <= 0.7, roof: () => !stage.held && eye >= 2.7 },
    solve: { same: go(() => rise(1.5)), far: go(() => { rise(1.5); walk(35); }), low: go(() => rise(0.6)), roof: go(() => rise(3.2)) },
  };
});
