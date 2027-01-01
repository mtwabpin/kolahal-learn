// A triangle that stands on the axis from 0 to 2w and has the height 1/w, so its area is always 1. A finger pulls its top along the dashed line of all such tops.
// A second one moves a place p on the axis, where the height is read.
visual('math-epsilon-area', (stage) => {
  const LEAST = 0.125, MOST = 4;
  let w = 1.6, p = 1;
  const f = (x) => Math.max(0, 1 - Math.abs(x / w - 1)) / w;

  const svg = stage.svg(360, 306, 'A triangle with the area 1, whose top can be pulled, and a place on the axis where its height is measured');
  const plot = stage.plot({ svg, x: [0, 8.2], y: [0, 8.3], box: [34, 10, 348, 236], xStep: 2, yStep: 2, grid: false }), { X, Y } = plot;
  plot.curve((x) => (x < 0.12 ? NaN : 1 / x), 'f dashed');
  const hill = svg.add('path', { class: 'a area' }), edge = svg.add('path', { class: 'a bold' });
  const post = svg.add('path', { class: 'b bold' }), dot = svg.add('circle', { r: 5, class: 'b dot' }), foot = svg.add('path', { class: 'b dashed' });
  const grips = ['a', 'b'].map((c) => [svg.add('circle', { r: 14, class: `${c} halo` }), svg.add('circle', { r: 8, class: `${c} grip` })]), name = svg.add('text', { y: 294, class: 'b strong middle' }, 'p');
  stage.drawn(() => {
    const d = `M${X(0)} ${Y(0)}L${X(w)} ${Y(1 / w)}L${X(2 * w)} ${Y(0)}`;
    svg.set(hill, { d: `${d}Z`, style: 'stroke:none' });
    svg.set(edge, { d: `${d}H${X(8.2)}` });
    svg.set(post, { d: `M${X(p)} ${Y(0)}V${Y(f(p))}` });
    svg.set(foot, { d: `M${X(p)} ${Y(0)}V276` });
    svg.set(dot, { cx: X(p), cy: Y(f(p)) });
    for (const g of grips[0]) svg.set(g, { cx: X(w), cy: Y(1 / w) });
    for (const g of grips[1]) svg.set(g, { cx: X(p), cy: 289 });
    svg.set(name, { x: X(p) + 25 });
  });
  stage.numbers(() => `[b:height at ${say(p, 1)}] ${is(f(p), 3)} | [a:top] ${is(1 / w)} | [a:area] = $\\frac{1}{2}$ · width · top = 1`);
  const pull = (v) => { w = limit(round(v, 3), LEAST, MOST); }, put = (v) => { p = limit(snap(v, 0.1), 0.3, 6); };
  /** The top on the dashed line that is nearest to the finger. */
  const near = (x, y) => { let best = w, least = Infinity; for (let k = 0; k <= 400; k++) { const v = LEAST * (MOST / LEAST) ** (k / 400), l = Math.hypot(X(v) - x, Y(1 / v) - y); if (l < least) [best, least] = [v, l]; } pull(best); };
  stage.handle({ at: () => [X(w), Y(1 / w)], to: near, axes: [{ label: 'Half the width of the triangle', min: LEAST, max: MOST, step: 0.025, get: () => w, set: pull, say: (v) => `half width ${say(v)}, height ${say(1 / v)}` }] });
  stage.handle({ at: () => [X(p), 289], way: 'sideways', to: (x) => put(plot.xAt(x)), axes: [{ label: 'The place p', min: 0.3, max: 6, step: 0.1, get: () => p, set: put, say: (v) => `${say(v)}, height there ${say(f(v), 3)}` }] });
  const go = (...v) => () => { [w, p] = v; stage.update(); };
  return {
    checks: { zero: () => !stage.held && p > 0.75 && w < p && f(p) === 0, again: () => !stage.held && p <= 0.55 && w < p && f(p) === 0, flat: () => !stage.held && 1 / w < 0.3 },
    solve: { zero: go(0.42, 1), again: go(0.18, 0.5), flat: go(3.8, 0.5) },
  };
});
