// A sign on a boom, held by a cable and a hinge. One body is pulled out of the picture, and at each place where it was cut off a force appears.
visual('engineering-statics-cut-free', (stage) => {
  // The boom is 4 m long and the cable is fixed 3 m above the hinge: a triangle with the sides 3, 4 and 5. The boom's own weight is left out.
  const WEIGHT = 300, LONG = 4, HIGH = 3, SIN = 0.6, COS = 0.8;
  let body = 0, out = 0, place = 2;

  /** What holds the boom, in newtons: torque around the hinge gives the cable, then the sums sideways and upright give the hinge. */
  function hold(x) {
    const cable = WEIGHT * x / (LONG * SIN);
    return { cable, side: cable * COS, up: WEIGHT - cable * SIN };
  }

  const W = 360, H = 330, M = 40, X = 42, Y = 148, AWAY = [104, 84], N = 0.15;
  const svg = stage.svg(W, H, 'A sign that hangs from a boom at a wall, and below it the body that was pulled free, with its forces');
  svg.add('rect', { x: 8, y: 14, width: 22, height: 168, class: 'f area plain' });
  svg.add('path', { d: 'M30 14V182', class: 'f bold' });
  /** The things that belong to the chosen body go along with it: the rest stays. */
  const sets = [svg.group(), svg.group(), svg.group(), svg.group()], [there, cut, free, forces] = sets;
  const bodies = (g, ghost) => ({
    boom: g.add('rect', { x: X, y: Y - 5, width: LONG * M, height: 10, rx: 4, class: ghost ? 'f dashed' : 'f solid' }),
    hook: g.add('path', { class: ghost ? 'f dashed' : 'f bold' }),
    sign: g.add('rect', { y: Y + 20, width: 66, height: 30, rx: 5, class: ghost ? 'f dashed' : 'a area' }),
    word: ghost ? null : g.add('text', { y: Y + 40, class: 'middle strong' }, 'CAFE'),
  });
  const cable = there.add('path', { d: `M${X - 10} ${Y - HIGH * M}L${X + LONG * M} ${Y}`, class: 'f bold' });
  there.add('path', { d: `M30 ${Y - HIGH * M}H${X - 8}M30 ${Y}H${X}`, class: 'f heavy' });
  const ghost = bodies(there, true), still = bodies(there, false), moved = bodies(free, false);
  there.add('circle', { cx: X, cy: Y, r: 5, class: 'f dot' });
  const line = cut.add('rect', { class: 'e bold dashed', rx: 12 });
  const arrows = ['a', 'd', 'd', 'd'].map((c) => ({ arrow: forces.arrow(`${c} bold`), text: forces.add('text', { class: c }) }));
  const grip = [svg.add('circle', { r: 8, class: 'e grip' }), svg.add('circle', { r: 14, class: 'e halo' })];

  const shift = () => [AWAY[0] * out, AWAY[1] * out], sx = () => X + place * M;
  const held = () => { const [dx, dy] = shift(); return body === 0 ? [sx() + 19 + dx, Y + 35 + dy] : [X + 18 + dx, Y + dy]; };
  function draw() {
    const [dx, dy] = shift(), x = sx(), f = hold(place), on = [body > 0, body !== 1], gone = out > 0.02;
    for (const g of [ghost, still, moved]) {
      svg.set(g.hook, { d: `M${x} ${Y + 5}V${Y + 20}` });
      svg.set(g.sign, { x: x - 33 });
      if (g.word) svg.set(g.word, { x: x - 11 });
    }
    const see = (g, boom, sign, hook) => { svg.show(g.boom, boom); svg.show(g.sign, sign); svg.show(g.hook, hook); if (g.word) svg.show(g.word, sign); };
    see(still, !gone || !on[0], !gone || !on[1], !gone || body === 1);
    see(moved, gone && on[0], gone && on[1], gone && body !== 1);
    see(ghost, gone && on[0], gone && on[1], false);
    svg.set(free.root, { transform: `translate(${round(dx, 1)} ${round(dy, 1)})` });
    svg.set(forces.root, { transform: `translate(${round(dx, 1)} ${round(dy, 1)})` });
    svg.set(cable, { class: gone && body ? 'f dashed' : 'f bold' });
    const box = body === 0 ? [x - 41, Y + 12, 82, 46] : body === 1 ? [X - 8, Y - 13, LONG * M + 18, 26] : [X - 8, Y - 13, Math.max(LONG * M + 18, place * M + 49), 74];
    svg.set(line, { x: box[0], y: box[1], width: box[2], height: box[3] });
    svg.show(cut, !gone);
    // The forces on the body that was cut free, each at the place of the cut.
    const put = (i, seen, from, to, words, at, anchor) => { // at: where its words go
      const { arrow, text } = arrows[i], real = seen && out > 0.2;
      if (real) arrow.to(...from, ...to); else arrow.show(false);
      svg.show(text, real && out > 0.85 && Math.hypot(to[0] - from[0], to[1] - from[1]) > 1);
      svg.set(text, { x: at[0], y: at[1], class: `${i ? 'd' : 'a'} strong ${anchor ?? ''}` }, words);
    };
    const end = X + LONG * M, low = body === 1 ? Y + 5 : Y + 50, l = WEIGHT * N;
    put(0, true, [x, low], [x, low + l], `${WEIGHT} N`, [x + 9, low + l - 4]);
    if (body === 0) {
      put(1, true, [x, Y + 20], [x, Y + 20 - l], `${WEIGHT} N`, [x + 9, Y - 14]);
      put(2, false, [0, 0], [0, 0], '', [0, 0]);
      put(3, false, [0, 0], [0, 0], '', [0, 0]);
    } else {
      const c = f.cable * N, s = f.side * N, u = f.up * N;
      put(1, true, [end, Y], [end - c * COS, Y - c * SIN], `${say(f.cable, 0)} N`, [end - c * COS / 2 + 8, Y - c * SIN / 2 - 6]);
      put(2, true, [X - 6 - s, Y], [X - 6, Y], `${say(f.side, 0)} N`, [X - 14, Y + 19], 'end');
      put(3, true, [X, Y - 6], [X, Y - 6 - u], `${say(f.up, 0)} N`, [X - 8, Y - 16], 'end');
    }
    for (const e of grip) svg.set(e, { cx: held()[0], cy: held()[1] });
  }
  stage.drawn(draw);
  const pull = (v) => { out = limit(snap(v, 0.01), 0, 1); };
  stage.handle({
    at: held,
    to: (x, y) => { const [hx, hy] = held(), [dx, dy] = shift(); pull(((x - hx + dx) * AWAY[0] + (y - hy + dy) * AWAY[1]) / (AWAY[0] ** 2 + AWAY[1] ** 2)); },
    axes: [{ label: 'How far the body is pulled out', min: 0, max: 1, step: 0.01, get: () => out, set: pull, say: (v) => `${Math.round(v * 100)}%` }],
  });
  stage.choice({ label: 'What is cut free', options: ['Sign', 'Boom', 'Both'], get: () => body, set: (i) => { if (i !== body) out = 0; body = i; } });
  stage.slider({ label: 'The sign hangs at', color: 'a', min: 1, max: 4, step: 0.5, get: () => place, set: (v) => { place = v; }, say: (v) => `${say(v)} m from the wall` });
  const solve = (b, x) => () => { [body, out, place] = [b, 1, x]; stage.update(); };
  return {
    checks: { sign: () => body === 0 && out > 0.9, boom: () => body === 1 && out > 0.9, both: () => body === 2 && out > 0.9 },
    solve: { sign: solve(0, 2), boom: solve(1, 2), both: solve(2, 2) },
  };
});
