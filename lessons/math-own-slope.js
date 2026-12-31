// Whose slope is what. A point on a circle: how fast its height (the sine) changes is the upright part of its speed, and that is
// as long as its distance to the side (the cosine). Then b^x: a curve to pull up and down until its slope is its own height.
visual('math-own-slope', (stage) => {
  const W = 360, H = 316, R = 104, CX = 180, CY = 158;
  let power = false, angle = 50, base = 2, x = 0.6;
  const cos = () => Math.cos(angle * TAU / 360), sin = () => Math.sin(angle * TAU / 360);
  const height = (v = x) => base ** v, slope = () => Math.log(base) * height();

  const svg = stage.svg(W, H, 'A point that goes round a circle with its speed as an arrow, or the curve of b to the power x with its slope');
  // The circle.
  const round_ = svg.group(), put = (e, x1, y1, x2, y2) => svg.set(e, { x1, y1, x2, y2 });
  round_.add('line', { x1: CX - R - 24, x2: CX + R + 24, y1: CY, y2: CY, class: 'grid' });
  round_.add('line', { x1: CX, x2: CX, y1: CY - R - 24, y2: CY + R + 24, class: 'grid' });
  round_.add('circle', { cx: CX, cy: CY, r: R, class: 'f' });
  const radius = round_.add('line', { class: 'f' });
  const cosine = round_.add('line', { class: 'b heavy' }), sine = round_.add('line', { class: 'a heavy' });
  const aside = round_.add('line', { class: 'a bold dashed' }), upright = round_.add('line', { class: 'b heavy' }), arrow = round_.add('path', { class: 'e bold' });
  const words = { cos: round_.add('text', { class: 'b strong middle' }, 'cos'), sin: round_.add('text', { class: 'a strong' }, 'sin'), up: round_.add('text', { class: 'b strong' }, 'speed up') };
  // The curve.
  const field = svg.group(), plot = stage.plot({ svg: field, x: [-2, 2], y: [-1.6, 5.4], box: [30, 10, 346, 290], xStep: 1, yStep: 1 });
  const curve = plot.curve(height, 'f bold'), tangent = plot.points([[0, 0]], 'e bold');
  const tall = field.add('line', { class: 'a heavy' }), rise = field.add('line', { class: 'b heavy' }), run = field.add('line', { class: 'f bold' });
  const point = field.add('circle', { r: 6, class: 'a dot' }), one = field.add('text', { class: 'middle' }, '1'), name = field.add('text', { x: 40, y: 28, class: 'strong' });
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });

  const onCircle = () => [CX + R * cos(), CY - R * sin()], hold = () => (power ? [plot.X(1), plot.Y(base)] : onCircle());
  function drawCircle() {
    const [px, py] = onCircle(), c = cos() * R, s = sin() * R, [tx, ty] = [px - s, py - c];
    put(radius, CX, CY, px, py);
    put(cosine, CX, CY, px, CY);
    put(sine, px, CY, px, py);
    put(aside, px, py, tx, py);
    put(upright, tx, py, tx, ty);
    // The head, turned as the arrow is.
    const turn = Math.atan2(ty - py, tx - px), wing = (d) => `${tx - 11 * Math.cos(turn + d)} ${ty - 11 * Math.sin(turn + d)}`;
    svg.set(arrow, { d: `M${px} ${py}L${tx} ${ty}M${wing(0.45)}L${tx} ${ty}L${wing(-0.45)}` });
    svg.show(words.cos, Math.abs(c) > 34);
    svg.show(words.sin, Math.abs(s) > 34);
    svg.show(words.up, Math.abs(c) > 34 && Math.abs(s) > 20);
    svg.set(words.cos, { x: CX + c / 2, y: CY + (s >= 0 ? 18 : -8) });
    // On the side to which the arrow doesn't point.
    svg.set(words.sin, { x: px + (s >= 0 ? 8 : -8), y: CY - s * 0.36 + 5, class: `a strong ${s >= 0 ? '' : 'end'}` });
    svg.set(words.up, { x: tx + (s > 0 ? -9 : 9), y: py - c / 2 + 5, class: `b strong ${s > 0 ? 'end' : ''}` }, c > 0 ? 'rises' : 'falls');
  }
  function drawPower() {
    const h = height(), m = slope(), { X, Y } = plot;
    curve.redo(height);
    tangent.redo([[-2, h - m * (x + 2)], [2, h + m * (2 - x)]]);
    // Side by side, so that both can be seen when they are equally tall.
    put(tall, X(x) + 3, Y(0), X(x) + 3, Y(h));
    put(rise, X(x) - 3, Y(h - m), X(x) - 3, Y(h));
    put(run, X(x - 1), Y(h - m), X(x) - 3, Y(h - m));
    svg.set(one, { x: X(x - 0.5), y: Y(h - m) + (h - m > 0.2 ? 15 : -7) });
    svg.set(point, { cx: X(x), cy: Y(h) });
    svg.set(name, {}, `y = ${say(base)}ˣ`);
  }
  function draw() {
    svg.show(round_, !power);
    svg.show(field, power);
    if (power) drawPower(); else drawCircle();
    const [hx, hy] = hold();
    for (const e of [halo, grip]) svg.set(e, { cx: hx, cy: hy });
  }
  stage.drawn(draw);
  stage.numbers(() => (power ? `[a:height] ${is(height())} | [b:slope] ${is(slope())}` : `${angle}° | [a:sine] ${is(sin())} | [b:its speed] ${is(cos())}`));
  const setAngle = (a) => { angle = ((Math.round(a / 5) * 5) % 360 + 360) % 360; }, setBase = (b) => { base = limit(snap(b, 0.02), 1.5, 4); };
  const circleHandle = stage.handle({
    at: onCircle, to: (px, py) => setAngle(Math.atan2(CY - py, px - CX) * 360 / TAU),
    axes: [{ label: 'Angle', min: 0, max: 355, step: 5, get: () => angle, set: setAngle, say: (v) => `${v} degrees` }],
  });
  const curveHandle = stage.handle({ at: () => [plot.X(1), plot.Y(base)], to: (px, py) => setBase(plot.yAt(py)), way: 'upright', axes: [{ label: 'Base b', min: 1.5, max: 4, step: 0.02, get: () => base, set: setBase }] });
  stage.choice({ label: 'Function', options: ['Sine', '$b^x$'], get: () => Number(power), set: (i) => { power = i === 1; } });
  const slider = stage.slider({ label: 'Place x', min: -1, max: 1, step: 0.1, get: () => x, set: (v) => { x = v; } });
  // Each scene has its own handle.
  stage.again.push(() => { circleHandle.show(!power); curveHandle.show(power); slider.show(power); });
  stage.again.at(-1)();
  const go = (change) => () => { change(); stage.update(); };
  return {
    checks: { top: () => !power && Math.abs(cos()) < 0.01, half: () => !power && Math.abs(cos() + 0.5) < 0.01, own: () => power && Math.abs(Math.log(base) - 1) < 0.02 },
    solve: { top: go(() => setAngle(90)), half: go(() => setAngle(120)), own: go(() => { power = true; base = 2.72; }) },
  };
});
