// A strip pinned at 0 on a number line. Half a turn puts every number on it at its opposite, and the order of two numbers turns round.
visual('math-below-zero-half-turn', (stage) => {
  const CX = 180, CY = 196, UNIT = 13.5, END = 158, A = 2, POLE = 46, SNAP = 14;
  let angle = 0, b = 6, turned = false; // the strip's angle in degrees, 0 to the right and 180 to the left; whether it was on the left
  const flat = () => angle === 0 || angle === 180, sign = () => (angle === 180 ? -1 : 1);
  const setAngle = (v) => { angle = v < SNAP ? 0 : v > 180 - SNAP ? 180 : Math.round(v); if (angle === 180) turned = true; };
  const setB = (v) => { b = limit(Math.round(v), 4, 9); };
  /** The place on the strip that is n from its pin. */
  const at = (n) => { const r = angle * TAU / 360; return [CX + n * UNIT * Math.cos(r), CY - n * UNIT * Math.sin(r)]; };
  const pole = () => POLE * Math.abs(Math.cos(angle * TAU / 360));

  const svg = stage.svg(360, 254, 'A number line from minus 10 to 10. A strip with the numbers a and b is pinned at 0 and can be turned to the other side');
  svg.add('path', { d: `M${CX + END} ${CY}A${END} ${END} 0 0 0 ${CX - END} ${CY}`, class: 'e dashed', style: 'stroke-opacity:.6' });
  svg.add('line', { x1: CX - 10.8 * UNIT, x2: CX + 10.8 * UNIT, y1: CY, y2: CY, class: 'axis' });
  for (let v = -10; v <= 10; v++) {
    const x = CX + v * UNIT;
    svg.add('line', { x1: x, x2: x, y1: CY, y2: CY + (v % 5 ? 6 : 11), class: 'axis' });
    if (v % 5 === 0) svg.add('text', { x, y: CY + 27, class: `middle ${v ? '' : 'strong'}` }, say(v));
  }
  svg.add('text', { x: 20, y: CY + 50 }, '← less');
  svg.add('text', { x: 340, y: CY + 50, class: 'end' }, 'more →');
  const strip = svg.add('path', { class: 'e', style: 'stroke-width:11;stroke-opacity:.35;stroke-linecap:round' });
  svg.add('circle', { cx: CX, cy: CY, r: 5, class: 'dot' });
  const flag = (color) => ({ pole: svg.add('path', { class: `${color} bold` }), foot: svg.add('circle', { r: 4, class: `${color} dot` }), text: svg.add('text', { class: `${color} strong middle` }) });
  const flags = { a: flag('a'), b: flag('b') }, top = svg.add('circle', { r: 5, class: 'a dot' });
  const grips = ['b', 'e'].map((color) => { const g = svg.group(); g.add('circle', { r: 14, class: `${color} halo` }); g.add('circle', { r: 8, class: `${color} grip` }); return g; });
  const put = (g, [x, y]) => svg.set(g.root, { transform: `translate(${x} ${y})` });
  const holdB = () => { const [x, y] = at(b); return [x, y - pole()]; }, holdEnd = () => at(END / UNIT);
  stage.drawn(() => {
    svg.set(strip, { d: `M${CX} ${CY}L${at(END / UNIT).map((v) => round(v, 1)).join(' ')}` });
    for (const [name, n, high, over] of [['a', A, pole() / 2, 10], ['b', b, pole(), 20]]) {
      const f = flags[name], [x, y] = at(n);
      svg.set(f.pole, { d: `M${round(x, 1)} ${round(y, 1)}v${-round(high, 1)}` });
      svg.set(f.foot, { cx: x, cy: y });
      svg.show(f.text, flat()); // on its way it stands at no number of the line
      svg.set(f.text, { x, y: y - high - over }, say(n * sign()));
      if (name === 'a') svg.set(top, { cx: x, cy: y - high });
    }
    put(grips[0], holdB());
    put(grips[1], holdEnd());
    svg.show(grips[0], flat());
    knob?.show(flat());
  });
  stage.numbers(() => (flat() ? `[b:${say(b * sign())}] is ${sign() < 0 ? 'less' : 'more'} than [a:${say(A * sign())}]: | **[b:${say(b * sign())}] ${sign() < 0 ? '<' : '>'} [a:${say(A * sign())}]**` : 'The strip is on its way'));
  stage.handle({
    at: holdEnd, axes: [{ label: 'The strip', min: 0, max: 180, step: 30, get: () => angle, set: setAngle, say: (v) => (v === 0 ? 'on the right side' : v === 180 ? 'on the left side' : `${v}° turned`) }],
    to: (x, y) => setAngle(y > CY ? (x < CX ? 180 : 0) : Math.atan2(CY - y, x - CX) * 360 / TAU),
  });
  var knob = stage.handle({
    at: holdB, to: (x) => setB((x - CX) * sign() / UNIT), way: 'sideways',
    axes: [{ label: 'The number b on the strip', min: 4, max: 9, step: 1, get: () => b, set: setB, say: () => say(b * sign()) }],
  });
  const set = (to, n) => () => { setAngle(to); if (to === 0) turned = true; b = n; stage.update(); };
  return {
    checks: { over: () => !stage.held && angle === 180, nine: () => !stage.held && angle === 180 && b === 9, back: () => !stage.held && angle === 0 && turned },
    solve: { over: set(180, 6), nine: set(180, 9), back: set(0, 9) },
  };
});
