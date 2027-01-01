// A beam is cut at a place that a finger moves. What the left part needs at the cut to stay at rest is the shear force and the bending moment.
visual('engineering-statics-beam-cut', (stage) => {
  // 6 m between the supports, 12 kN on it: in one place, or spread over its length. Shear force V is positive when the forces left of the cut
  // add up to one that points up, the bending moment M when it stretches the lower side.
  const LONG = 6, LOAD = 12;
  let cut = 1, place = 4, spread = 0;
  const left = () => (spread ? LOAD / 2 : LOAD * (LONG - place) / LONG);
  /** Everything to the left of x: V is the sum of the forces, M the sum of their torques around the cut. [after] counts a load that is right at x. */
  const shear = (x, after = true) => left() - (spread ? LOAD / LONG * x : x > place || (after && x === place) ? LOAD : 0);
  const moment = (x) => left() * x - (spread ? LOAD / LONG * x * x / 2 : x > place ? LOAD * (x - place) : 0);
  const at = () => !spread && Math.abs(cut - place) < 1e-6;

  const W = 360, H = 330, X = 42, M = 48, Y = 62, svg = stage.svg(W, H, 'A beam on two supports that is cut at one place, and below it the shear force and the bending moment along the beam');
  const px = (v) => X + v * M;
  const gone = svg.add('rect', { y: Y - 9, height: 18, class: 'f dashed', rx: 2 }), kept = svg.add('rect', { x: X - 8, y: Y - 9, height: 18, rx: 2, class: 'f area' });
  // What stands right of the cut is taken away too, so it is dashed.
  for (const [x, roll] of [[px(0), 0], [px(LONG), 1]]) { svg.add('path', { d: `M${x} ${Y + 10}l-9 12h18Z`, class: roll ? 'f dashed' : 'f' }); if (roll) svg.add('path', { d: `M${x - 10} ${Y + 26}h20`, class: 'f' }); }
  const ups = [0, LONG].map((v) => ({ arrow: svg.arrow(v ? 'd dashed' : 'd bold'), text: svg.add('text', { class: `d ${v ? 'end' : 'strong'}`, x: px(v) + (v ? -14 : 14), y: Y + 40 }), v }));
  const plotV = stage.plot({ svg, x: [0, LONG], y: [-12, 12], box: [X, 130, px(LONG), 194], xStep: 1, yStep: 12, numbers: false }), plotM = stage.plot({ svg, x: [0, LONG], y: [0, 20], box: [X, 216, px(LONG), 292], xStep: 1, yStep: 10, numbers: false });
  for (const [p, y, words, c] of [[plotV, 12, '12'], [plotV, -12, '−12'], [plotV, 0, '0'], [plotM, 20, '20'], [plotM, 0, '0']]) svg.add('text', { x: X - 6, y: p.Y(y) + 4, class: 'end' }, words);
  svg.add('text', { x: px(LONG), y: 126, class: 'b end' }, 'V in kN');
  svg.add('text', { x: px(LONG), y: 212, class: 'b end' }, 'M in kN·m');
  const all = [plotV, plotM].map((p) => p.points([[0, 0]], 'f')), areas = [plotV, plotM].map((p) => p.points([[0, 0]], 'b area plain')), lines = [plotV, plotM].map((p) => p.points([[0, 0]], 'b bold'));
  const line = svg.add('path', { class: 'e dashed' }), dots = [0, 1].map(() => svg.add('circle', { r: 5, class: 'b dot' }));
  const load = svg.arrow('a heavy'), loadText = svg.add('text', { y: 16, class: 'a strong' }), many = svg.group();
  for (let k = 0; k <= 12; k++) many.arrow('a').to(px(k / 2), 28, px(k / 2), Y - 10, 8);
  many.add('path', { d: `M${px(0)} 28H${px(LONG)}`, class: 'a bold' });
  many.add('text', { x: px(LONG / 2), y: 18, class: 'a strong middle' }, '2 kN on each meter');
  const V = svg.arrow('b heavy'), arc = svg.add('path', { class: 'b bold' }), arcTip = svg.add('path', { class: 'b solid' });
  const grip = ['a', 'e'].map((c) => [svg.add('circle', { r: 8, class: `${c} grip` }), svg.add('circle', { r: 14, class: `${c} halo` })]);

  /** V as corners: it jumps at the load. */
  const stepsV = (to) => (spread ? [[0, shear(0)], [to, shear(to)]] : to > place ? [[0, left()], [place, left()], [place, left() - LOAD], [to, left() - LOAD]] : [[0, left()], [to, left()]]);
  const stepsM = (to) => (spread ? Array.from({ length: 31 }, (_, k) => [to * k / 30, moment(to * k / 30)]) : to > place ? [[0, 0], [place, moment(place)], [to, moment(to)]] : [[0, 0], [to, moment(to)]]);
  function draw() {
    const x = px(cut), v = shear(cut), m = moment(cut);
    svg.set(kept, { width: x - X + 8 });
    svg.set(gone, { x, width: px(LONG) + 8 - x });
    for (const u of ups) { const f = u.v ? LOAD - left() : left(); u.arrow.to(px(u.v), Y + 28 + 5 + f * 1.7, px(u.v), Y + 28); svg.set(u.text, {}, say(f, 1)); }
    svg.show(many, spread);
    load.show(!spread);
    if (!spread) load.to(px(place), 20, px(place), Y - 10, 13);
    svg.show(loadText, !spread);
    svg.set(loadText, { x: px(place) + 18 }, `${LOAD} kN`);
    for (const e of grip[0]) { svg.show(e, !spread); svg.set(e, { cx: px(place), cy: 14 }); }
    [stepsV, stepsM].forEach((f, i) => {
      const part = f(cut);
      all[i].redo(f(LONG));
      lines[i].redo(part);
      areas[i].redo([[0, 0], ...part, [cut, 0]]);
    });
    svg.set(line, { d: `M${x} ${Y - 16}V306` });
    svg.set(dots[0], { cx: x, cy: plotV.Y(v) });
    svg.set(dots[1], { cx: x, cy: plotM.Y(m) });
    for (const e of grip[1]) svg.set(e, { cx: x, cy: 306 });
    // At the cut, on the left part: a positive V points down there, and a positive M turns counterclockwise.
    if (Math.abs(v) > 0.05) V.to(x + 7, Y - Math.sign(v) * (4 + Math.abs(v) * 1.3), x + 7, Y + Math.sign(v) * (4 + Math.abs(v) * 1.3)); else V.show(false);
    svg.show(arc, m > 0.1);
    svg.show(arcTip, m > 0.1);
    const r = 12 + m * 0.5, p = (deg) => [x + 14 + r * Math.cos(deg * TAU / 360), Y - r * Math.sin(deg * TAU / 360)], [a, b, t] = [p(-60), p(52), p(52 + 420 / r)];
    svg.set(arc, { d: `M${a.map((q) => round(q, 1)).join(' ')}A${round(r, 1)} ${round(r, 1)} 0 0 0 ${b.map((q) => round(q, 1)).join(' ')}` });
    const l = Math.hypot(t[0] - b[0], t[1] - b[1]), [ux, uy] = [(t[0] - b[0]) / l * 5, (t[1] - b[1]) / l * 5];
    svg.set(arcTip, { d: `M${t.map((q) => round(q, 1)).join(' ')}L${round(b[0] - uy, 1)} ${round(b[1] + ux, 1)}L${round(b[0] + uy, 1)} ${round(b[1] - ux, 1)}Z` });
  }
  stage.drawn(draw);
  stage.numbers(() => `At ${say(cut, 1)} m | [b:V] ${at() ? `from ${say(shear(cut, false), 1)} to ${say(shear(cut), 1)}` : is(shear(cut), 1)} kN | [b:M] ${is(moment(cut), 1)} kN·m`);
  const H1 = stage.handle({ at: () => [px(place), 14], way: 'sideways', to: (x) => { place = limit(snap((x - X) / M, 0.5), 1, 5); }, axes: [{ label: 'Place of the load', min: 1, max: 5, step: 0.5, get: () => place, set: (v) => { place = v; }, say: (v) => `${say(v)} m` }] });
  const go = (v) => { cut = limit(snap(v, 0.1), 0.2, 5.8); if (!spread && Math.abs(cut - place) < 0.11) cut = place; };
  stage.handle({ at: () => [px(cut), 306], way: 'sideways', to: (x) => go((x - X) / M), axes: [{ label: 'Place of the cut', min: 0.2, max: 5.8, step: 0.1, get: () => cut, set: (v) => { cut = snap(v, 0.1); }, say: (v) => `${say(v, 1)} m` }] });
  stage.choice({ label: 'The load', options: ['In one place', 'Spread out'], get: () => spread, set: (i) => { spread = i; H1.show(!i); } });
  const solve = (s, c) => () => { spread = s; H1.show(!s); if (!s) place = 4; cut = c; stage.update(); };
  return {
    checks: { jump: () => !spread && cut > place + 0.25, most: () => at(), spread: () => spread === 1 && Math.abs(cut - 3) < 0.06 },
    solve: { jump: solve(0, 5), most: solve(0, 4), spread: solve(1, 3) },
  };
});
