// A beam on supports that can be changed, and a force that a finger pulls in any direction. What no support holds moves away.
visual('engineering-statics-supports', (stage) => {
  // The beam is 4 m long, and the force pulls at its middle. Forces in newtons, up and to the right are positive.
  const LONG = 4, AT = 2, LEFT = ['Roller', 'Hinge', 'Fixed'], RIGHT = ['None', 'Roller', 'Hinge'];
  let left = 0, right = 1, fx = 0, fy = -300, slide = 0, turn = 0;

  /** What the supports can give: for each one its part sideways, upright and its torque around the left end. */
  const gives = () => [
    { at: 0, name: 'up', v: [0, 1, 0] },
    ...(left > 0 ? [{ at: 0, name: 'side', v: [1, 0, 0] }] : []),
    ...(left > 1 ? [{ at: 0, name: 'moment', v: [0, 0, 1] }] : []),
    ...(right > 0 ? [{ at: LONG, name: 'up', v: [0, 1, LONG] }] : []),
    ...(right > 1 ? [{ at: LONG, name: 'side', v: [1, 0, 0] }] : []),
  ];
  /** The three equations of balance for three unknowns, solved by elimination. Null where they have no single answer. */
  function solve3(rows) {
    const m = [0, 1, 2].map((i) => [...rows.map((r) => r.v[i]), -[fx, fy, AT * fy][i]]);
    for (let i = 0; i < 3; i++) {
      const p = [0, 1, 2].filter((k) => k >= i).sort((a, b) => Math.abs(m[b][i]) - Math.abs(m[a][i]))[0];
      if (Math.abs(m[p][i]) < 1e-9) return null;
      [m[i], m[p]] = [m[p], m[i]];
      for (let k = 0; k < 3; k++) if (k !== i) { const q = m[k][i] / m[i][i]; m[k] = m[k].map((v, j) => v - q * m[i][j]); }
    }
    return m.map((r, i) => r[3] / r[i]);
  }
  /** Which way it can go: sideways where nothing holds it so, and around the left end where nothing keeps it from turning. */
  const loose = () => { const g = gives(); return { slides: fx !== 0 && !g.some((s) => s.name === 'side'), turns: fy !== 0 && right === 0 && left < 2 }; };
  function answer() {
    const g = gives(), { slides, turns } = loose();
    if (slides || turns) return { g, moves: true };
    if (g.length > 3) return { g, many: true };
    if (g.length === 3) return { g, values: solve3(g) };
    return { g, values: right ? [-fy / 2, -fy / 2] : g.map((s) => (s.name === 'side' ? -fx : 0)) };
  }

  const W = 360, H = 282, M = 54, X = 74, Y = 138, N = 0.2, XB = X + LONG * M;
  const svg = stage.svg(W, H, 'A beam on two supports, with a force in its middle and the forces of the supports');
  const stands = [svg.group(), svg.group()], beam = svg.group();
  beam.add('rect', { x: X - 8, y: Y - 7, width: LONG * M + 16, height: 14, rx: 5, class: 'f area' });
  beam.add('circle', { cx: X + AT * M, cy: Y, r: 4, class: 'f dot' });
  const load = svg.arrow('a heavy'), loadText = svg.add('text', { class: 'a strong middle' });
  const arrows = [0, 1, 2, 3, 4].map(() => ({ arrow: svg.arrow('d bold'), text: svg.add('text') }));
  const bend = svg.add('path', { class: 'd bold' }), bendTip = svg.add('path', { class: 'd solid' });
  const grip = [svg.add('circle', { r: 8, class: 'a grip' }), svg.add('circle', { r: 14, class: 'a halo' })];
  const said = svg.add('text', { x: W / 2, y: 18, class: 'strong middle' });

  /** A support under the beam at x: 1 a roller, 2 a hinge. */
  function stand(g, x, kind, wall) {
    g.clear();
    if (wall) {
      g.add('path', { d: `M${x - 8} ${Y - 34}V${Y + 34}`, class: 'f heavy' });
      for (let y = Y - 34; y < Y + 34; y += 11) g.add('path', { d: `M${x - 8} ${y}l-9 9`, class: 'f' });
      return;
    }
    if (!kind) return;
    const foot = Y + 30;
    g.add('path', { d: `M${x} ${Y + 7}L${x - 13} ${foot}H${x + 13}Z`, class: 'f bold' });
    if (kind === 1) for (const s of [-7, 7]) g.add('circle', { cx: x + s, cy: foot + 5, r: 4.5, class: 'f' });
    const ground = kind === 1 ? foot + 11 : foot;
    g.add('path', { d: `M${x - 22} ${ground}H${x + 22}`, class: 'f bold' });
    for (let k = -18; k < 22; k += 9) g.add('path', { d: `M${x + k} ${ground}l-5 6`, class: 'f' });
  }
  const tip = () => { const a = turn * TAU / 360, c = [X + AT * M * Math.cos(a) + slide, Y + AT * M * Math.sin(a)]; return { from: c, to: [c[0] + fx * N, c[1] - fy * N] }; };
  /** The point to pull at lies a little beyond the tip, so that the arrow can be seen. */
  const AHEAD = 13, hold = () => { const { to } = tip(), l = Math.hypot(fx, fy) || 1; return [to[0] + fx / l * AHEAD, to[1] - fy / l * AHEAD]; };
  /** Where it ends up when nothing holds it: a little to the side, or turned. Upward there is less room. */
  const aim = () => { const { slides, turns } = loose(); return [slides ? Math.sign(fx) * 30 : 0, turns ? (fy < 0 ? 30 : -15) : 0]; };
  let last = '';
  function draw() {
    const now = `${left} ${right}`;
    if (now !== last) { last = now; stand(stands[0], X, left + 1, left === 2); stand(stands[1], XB, right); }
    const [s, t] = aim();
    if (Math.abs(s - slide) > 0.01 || Math.abs(t - turn) > 0.01) { if (stage.calm) [slide, turn] = [s, t]; else go.go(); }
    // A roller goes along with the beam.
    svg.set(stands[0].root, { transform: `translate(${round(slide, 1)} 0)` });
    svg.set(stands[1].root, { transform: `translate(${round(slide, 1)} 0)` });
    svg.set(beam.root, { transform: `translate(${round(slide, 1)} 0) rotate(${round(turn, 1)} ${X} ${Y})` });
    const { from, to } = tip(), l = Math.hypot(fx, fy) || 1;
    load.to(...from, ...to, 13);
    for (const e of grip) svg.set(e, { cx: hold()[0], cy: hold()[1] });
    svg.set(loadText, { x: hold()[0] + (Math.abs(fx) > Math.abs(fy) ? 0 : fx > 0 ? -42 : 42), y: Math.abs(fx) > Math.abs(fy) ? to[1] - 20 : to[1] + 5 }, `${say(l, 0)} N`);
    const a = answer(), { g, values, many, moves } = a;
    svg.set(said, { class: `${moves ? 'c' : 'd'} strong middle` }, moves ? (loose().slides ? (loose().turns ? 'It rolls off and turns' : 'It rolls away') : 'It turns') : many ? `It holds, with ${g.length} unknowns` : 'It holds');
    svg.show(bend, false);
    svg.show(bendTip, false);
    arrows.forEach(({ arrow, text }, i) => {
      const r = g[i], v = values?.[i] ?? 0, x = r ? (r.at ? XB : X) : 0;
      const seen = r && !moves && (many || Math.abs(v) > 0.5);
      svg.show(text, seen);
      if (!seen || r.name === 'moment') arrow.show(false);
      if (!seen) return;
      const words = many ? '?' : r.name === 'moment' ? `${say(Math.abs(v), 0)} N·m` : `${say(Math.abs(v), 0)} N`;
      if (r.name === 'up') {
        const len = many ? 40 : Math.abs(v) * N, foot = left === 2 && !r.at ? Y + 42 : Y + 52, up = many || v > 0;
        arrow.to(x, up ? foot + len : foot, x, up ? foot : foot + len);
        svg.set(text, { x: x + 10, y: foot + len / 2 + 8, class: 'd strong' }, words);
      } else if (r.name === 'side') {
        const len = many ? 40 : Math.abs(v) * N, out = r.at ? 1 : -1, near = x + out * (left === 2 && !r.at ? 24 : 16), far = near + out * len, inward = many ? true : (v > 0) === (out < 0);
        arrow.to(inward ? far : near, Y, inward ? near : far, Y);
        svg.set(text, { x: limit((near + far) / 2, 26, W - 26), y: Y - 12, class: 'd strong middle' }, words);
      } else {
        // The moment of a fixed support, as an arc that turns the way it does.
        const side = many || v > 0 ? 1 : -1, r0 = 30, p = (deg) => [x + r0 * Math.cos(deg * TAU / 360), Y - side * r0 * Math.sin(deg * TAU / 360)];
        svg.show(bend, true);
        svg.show(bendTip, true);
        svg.set(bend, { d: `M${p(-62).map((q) => round(q, 1)).join(' ')}A${r0} ${r0} 0 0 ${side > 0 ? 0 : 1} ${p(50).map((q) => round(q, 1)).join(' ')}` });
        const [ax, ay] = p(66), [bx, by] = [p(46)[0], p(46)[1]], ux = (ax - bx) / Math.hypot(ax - bx, ay - by), uy = (ay - by) / Math.hypot(ax - bx, ay - by);
        svg.set(bendTip, { d: `M${round(ax, 1)} ${round(ay, 1)}L${round(bx - uy * 6, 1)} ${round(by + ux * 6, 1)}L${round(bx + uy * 6, 1)} ${round(by - ux * 6, 1)}Z` });
        svg.set(text, { x: x + 22, y: Y - 34, class: 'd strong' }, words);
      }
    });
  }
  const go = stage.motion((s) => {
    const [a, b] = aim(), near = (v, to, by) => (Math.abs(to - v) <= by ? to : v + Math.sign(to - v) * by);
    slide = near(slide, a, 70 * s);
    turn = near(turn, b, 90 * s);
    if (slide === a && turn === b) go.rest();
    stage.update();
  }, { go: false, held: false });
  stage.drawn(draw);
  stage.numbers(() => { const n = gives().length; return `[d:Unknowns] ${n} | equations 3`; });
  const pull = (x, y) => {
    [fx, fy] = [x, y].map((v) => limit(snap(v, 50), -300, 300));
    // Never so short that it can't be taken hold of.
    if (Math.hypot(fx, fy) < 150) { if (Math.abs(fx) > Math.abs(fy)) fx = fx < 0 ? -150 : 150; else fy = fy > 0 ? 150 : -150; }
  };
  const axis = (label, get, set) => ({ label, min: -300, max: 300, step: 50, get, set, say: (v) => `${say(v)} N` });
  stage.handle({
    at: hold, to: (x, y) => { const { from } = tip(), l = Math.hypot(x - from[0], y - from[1]) || 1, k = Math.max(0, l - AHEAD) / l / N; pull((x - from[0]) * k, (from[1] - y) * k); },
    axes: [axis('Force to the right', () => fx, (v) => { fx = v; }), axis('Force up', () => fy, (v) => { fy = v; })],
  });
  stage.choice({ label: 'Support on the left', options: LEFT.map((n) => `Left: ${n.toLowerCase()}`), get: () => left, set: (i) => { left = i; } });
  stage.choice({ label: 'Support on the right', options: RIGHT.map((n) => `Right: ${n.toLowerCase()}`), get: () => right, set: (i) => { right = i; } });
  const solve = (l, r, x, y) => () => { [left, right, fx, fy] = [l, r, x, y]; [slide, turn] = aim(); stage.update(); };
  return {
    checks: {
      rolls: () => left === 0 && right === 1 && fx >= 150 && Math.abs(fy) <= 50,
      holds: () => right > 0 && gives().length === 3 && Math.abs(fx) >= 150,
      alone: () => left === 2 && right === 0 && fy <= -150,
    },
    solve: { rolls: solve(0, 1, 300, 0), holds: solve(1, 1, 300, 0), alone: solve(2, 0, 0, -300) },
  };
});
