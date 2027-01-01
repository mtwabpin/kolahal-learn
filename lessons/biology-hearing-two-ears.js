// A head from above, and a bird that sings far away. Its sound comes in even fronts and has a longer way to one ear: straight on, and then around the head.
// A finger carries the bird around, and another turns the head. When the bird hides, two places fit what the ears hear, and turning the head tells them apart.
visual('biology-hearing-two-ears', (stage) => {
  const W = 360, H = 328, CX = 180, CY = 142, R = 42, FAR = 124, HEAD = 0.0875, SPEED = 343, NOSE = 62, HIDE = 132;
  let bird = 40, face = 0, hidden = 0, from = 40;
  const turn = (a) => ((a % 360) + 540) % 360 - 180;

  // ---- The rule (Woodworth's: a head as a ball, a sound from far away) ----

  const real = () => (hidden ? HIDE : bird);
  /** How much earlier the right ear hears it, in milliseconds. [a] is the direction in degrees to the right of the nose. */
  function early(a) { const side = Math.asin(limit(Math.sin(a / 360 * TAU), -1, 1)); return HEAD / SPEED * (side + Math.sin(side)) * 1000; }
  const gap = () => early(turn(real() - face));
  /** The other direction with the same difference: behind instead of in front, mirrored at the line through both ears. */
  const twin = () => turn(180 - turn(real() - face) + face);

  // ---- The drawing ----

  const svg = stage.svg(W, H, 'A head from above, with a bird that sings far away, and a time line for both ears');
  const at = (a, r) => [CX + r * Math.sin(a / 360 * TAU), CY - r * Math.cos(a / 360 * TAU)], txt = (p) => p.map((v) => v.toFixed(1)).join(' ');
  const fronts = svg.add('path', { class: 'f', style: 'stroke-opacity:.5' });
  const near = svg.add('path', { class: 'd bold' }), far = svg.add('path', { class: 'a bold' }), extra = svg.add('path', { class: 'c', style: 'stroke-width:5' });
  const head = svg.group();
  head.add('path', { d: `M-9 ${-R + 2}Q0 ${-R - 16} 9 ${-R + 2}Z`, style: 'fill:var(--tile);stroke:var(--text);stroke-width:2' });
  head.add('circle', { r: R, style: 'fill:var(--card);stroke:none' });
  head.add('circle', { r: R, style: 'fill:var(--tile);stroke:var(--text);stroke-width:2' });
  for (const s of [-1, 1]) head.add('ellipse', { cx: s * (R + 1), cy: 0, rx: 5, ry: 10, class: `${s < 0 ? 'a' : 'd'} solid` });
  const letters = [svg.add('text', { class: 'a strong middle' }, 'L'), svg.add('text', { class: 'd strong middle' }, 'R')];
  const stick = svg.add('path', { class: 'e dashed' }), halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const singer = (c) => {
    const g = svg.group();
    g.add('circle', { r: 17, class: `${c} halo` });
    g.add('path', { d: 'M-15 6L-7 1Q-5 -7 2 -7Q3 -12 8 -12Q12 -11 12 -7L17 -5L12 -3Q12 7 2 8Q-5 8 -8 5Z', class: `${c} solid`, style: 'stroke:var(--card);stroke-width:1' });
    g.add('path', { d: 'M-5 0Q1 5 7 -1', style: 'stroke:var(--card);stroke-width:1.6' });
    g.add('circle', { cx: 8, cy: -8, r: 1.4, style: 'fill:var(--card);stroke:none' });
    return g;
  };
  const shown = singer('b'), ghosts = [singer('b'), singer('b')];
  ghosts.forEach((g) => { svg.set(g.root, { style: 'opacity:.6' }); g.add('text', { y: 5, class: 'strong middle', x: 0 }, ''); });
  const marks = ghosts.map(() => svg.add('text', { class: 'b strong middle' }, '?'));
  // The time line: when the same piece of song is at each ear.
  const LEFT = 92, MS = 250, TY = 302, X = (ms) => LEFT + ms * MS;
  svg.add('path', { d: `M${LEFT} ${TY}H${X(1)}`, class: 'axis' });
  for (const v of [0, 0.2, 0.4, 0.6, 0.8]) { svg.add('path', { d: `M${X(v)} ${TY}v5`, class: 'axis' }); svg.add('text', { x: X(v), y: TY + 19, class: 'middle' }, say(v, 1)); }
  svg.add('text', { x: X(1), y: TY + 19, class: 'end' }, 'ms');
  svg.add('text', { x: LEFT - 8, y: TY - 7, class: 'end' }, 'at the ears');
  const wait = svg.add('path', { class: 'c', style: 'stroke-width:5' }), pins = [svg.add('path', { class: 'a heavy' }), svg.add('path', { class: 'd heavy' })];
  const pinNames = [svg.add('text', { class: 'a strong middle' }, 'L'), svg.add('text', { class: 'd strong middle' }, 'R')];

  function draw() {
    const a = real(), rel = turn(a - face), side = Math.asin(limit(Math.sin(rel / 360 * TAU), -1, 1)), g = gap(), right = rel >= 0;
    const ear = (s) => at(face + s * 90, R + 1), u = [Math.sin(a / 360 * TAU), -Math.cos(a / 360 * TAU)];
    svg.set(head.root, { transform: `translate(${CX} ${CY}) rotate(${face})` });
    letters.forEach((t, i) => { const [x, y] = at(face + (i ? 90 : -90), R - 14); svg.set(t, { x, y: y + 5 }); });
    const n = at(face, NOSE);
    svg.set(stick, { d: `M${txt(at(face, R + 10))}L${txt(n)}` });
    for (const e of [halo, grip]) svg.set(e, { cx: n[0], cy: n[1] });
    // The ways of the sound: to the near ear straight, to the far one past the edge of the head and around it.
    const s = right ? 1 : -1, E = ear(s), F = ear(-s), lead = R * Math.abs(Math.sin(side)), out = 96;
    const show = !hidden;
    for (const e of [fronts, near, far, extra]) svg.show(e, show);
    if (show) {
      const p = [-u[1], u[0]], cross = (v) => v[0] * p[0] + v[1] * p[1], c = [CX, CY], sign = cross([F[0] - CX, F[1] - CY]) >= 0 ? 1 : -1;
      const T = [c[0] + sign * p[0] * (R + 3), c[1] + sign * p[1] * (R + 3)], meet = [T[0] + u[0] * lead, T[1] + u[1] * lead];
      svg.set(near, { d: `M${txt([E[0] + u[0] * (out - lead), E[1] + u[1] * (out - lead)])}L${txt(E)}` });
      svg.set(far, { d: `M${txt([T[0] + u[0] * out, T[1] + u[1] * out])}L${txt(meet)}` });
      const steps = 14, t0 = Math.atan2(T[1] - CY, T[0] - CX), t1 = Math.atan2(F[1] - CY, F[0] - CX), way = Math.atan2(Math.sin(t1 - t0), Math.cos(t1 - t0));
      let d = `M${txt(meet)}L${txt(T)}`;
      for (let k = 1; k <= steps; k++) { const q = t0 + way * k / steps; d += `L${txt([CX + (R + 3) * Math.cos(q), CY + (R + 3) * Math.sin(q)])}`; }
      svg.set(extra, { d });
      let w = '';
      for (let k = 0; k < 5; k++) { const r = lead + k * 15; if (r > out) break; w += `M${txt([CX + u[0] * r + p[0] * 62, CY + u[1] * r + p[1] * 62])}L${txt([CX + u[0] * r - p[0] * 62, CY + u[1] * r - p[1] * 62])}`; }
      svg.set(fronts, { d: w });
    }
    svg.show(shown, !hidden);
    const b = at(bird, FAR);
    svg.set(shown.root, { transform: `translate(${txt(b)})${Math.sin(bird / 360 * TAU) > 0 ? ' scale(-1 1)' : ''}` });
    [HIDE, twin()].forEach((w, i) => { const q = at(w, FAR), l = at(w, FAR - 27); svg.show(ghosts[i], Boolean(hidden)); svg.show(marks[i], Boolean(hidden)); svg.set(ghosts[i].root, { transform: `translate(${txt(q)})${Math.sin(w / 360 * TAU) > 0 ? ' scale(-1 1)' : ''}` }); svg.set(marks[i], { x: l[0], y: l[1] + 5 }); });
    const tl = Math.max(0, g), tr = Math.max(0, -g);
    svg.set(wait, { d: Math.abs(g) > 0.004 ? `M${X(0)} ${TY - 9}H${X(Math.abs(g))}` : '' });
    [tl, tr].forEach((t, i) => { svg.set(pins[i], { d: `M${X(t)} ${TY}v-18` }); });
    const close = Math.abs(g) < 0.07, aside = close ? (g > 0 ? 7 : -7) : 0; // the later one stands to the right
    svg.set(pinNames[0], { x: X(tl) + aside, y: TY - 24 });
    svg.set(pinNames[1], { x: X(tr) - aside, y: TY - 24 });
  }
  stage.drawn(draw);
  const where = (a) => { const v = Math.round(Math.abs(a)); return v === 0 ? 'straight ahead' : v === 180 ? 'straight behind' : `${v}° to the ${a < 0 ? 'left' : 'right'}`; };
  stage.numbers(() => {
    const g = gap(), ms = say(Math.abs(g), 2), who = Math.abs(g) < 0.005 ? 'both ears at once' : `${g > 0 ? 'right' : 'left'} ear first, by [c:${ms} ms]`;
    return hidden ? `${who[0].toUpperCase()}${who.slice(1)} | two places fit this` : `Bird ${where(turn(bird - face))}${Math.abs(Math.sin((bird - face) / 360 * TAU)) < 0.01 ? '' : ' of the nose'} | ${who}`;
  });
  const fly = (a) => { bird = turn(Math.round(a / 2) * 2); }, look = (a) => { face = turn(Math.round(a / 2) * 2); };
  const angle = (x, y) => Math.atan2(x - CX, CY - y) / TAU * 360;
  const carry = stage.handle({ at: () => at(bird, FAR), to: (x, y) => fly(angle(x, y)), axes: [{ label: 'Direction of the bird', min: -180, max: 180, step: 2, get: () => bird, set: fly, say: where }] });
  stage.handle({ at: () => at(face, NOSE), to: (x, y) => look(angle(x, y)), axes: [{ label: 'Direction of the nose', min: -180, max: 180, step: 2, get: () => face, set: look, say: where }] });
  stage.choice({ label: 'The bird', options: ['You see the bird', 'The bird hides'], get: () => hidden, set: (i) => { if (i && !hidden) from = face; hidden = i; carry.show(!i); } });
  const go = (act) => () => { act(); stage.update(); }, still = (f) => () => !stage.held && f();
  return {
    checks: {
      same: still(() => !hidden && Math.abs(gap()) < 0.02),
      most: still(() => !hidden && Math.abs(gap()) > 0.64),
      turn: still(() => hidden === 1 && Math.abs(turn(face - from)) >= 20),
    },
    solve: {
      same: go(() => { bird = 0; face = 0; }), most: go(() => { bird = 90; face = 0; }),
      turn: go(() => { if (!hidden) from = face; hidden = 1; carry.show(false); face = turn(from - 30); }),
    },
    film: { turn: async (f) => { await f.set(2, 1); await f.wait(0.8); await f.set(1, turn(face - 36)); await f.wait(0.8); } },
  };
});
