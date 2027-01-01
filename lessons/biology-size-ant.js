// An ant that grows, and the pile of ants like itself that it can carry. What its legs hold grows with their cross-section, its weight with its volume. So what is held, its own body
// counted in, is always equally high: a finger pulls the ant larger, and the pile has room for fewer and fewer.
visual('biology-size-ant', (stage) => {
  const HOLDS = 11, LONG = 5; // the small ant's legs hold 11 bodies, its own and 10 more; it is 5 mm long
  let size = 1;
  /** How many bodies like its own it can carry. */
  const loads = () => Math.max(HOLDS / size - 1, 0);

  const W = 360, H = 262, GROUND = 246, TALL = 12, WIDE = 2.35, LEFT = 26; // TALL: the small ant's body, and WIDE how many times as long it is
  const svg = stage.svg(W, H, 'An ant that carries a pile of ants like itself');
  svg.add('path', { d: `M4 ${GROUND}H356`, class: 'axis' });
  const PARTS = [[0.5, 0.5, 0.5, 0.48], [1.03, 0.62, 0.09, 0.13], [1.33, 0.5, 0.3, 0.26], [1.98, 0.5, 0.36, 0.38]];
  /** A body, 1 high and WIDE long, from its lower left corner. */
  function body(g, cls, face) {
    for (const [x, y, rx, ry] of PARTS) g.add('ellipse', { cx: x, cy: -y, rx, ry, class: `${cls} solid`, style: 'stroke:var(--card);stroke-width:.04' });
    g.add('path', { d: 'M1.6 -.5H1.7', class: cls, style: 'stroke-width:.14' });
    if (face) g.add('circle', { cx: 2.1, cy: -0.6, r: 0.05, style: 'fill:var(--card);stroke:none' });
  }
  const ant = svg.group();
  for (const [x, foot] of [[1.15, 0.72], [1.33, 1.3], [1.5, 2.05]]) for (const back of [0.12, 0]) ant.add('path', { d: `M${x} -.35L${(x + foot) / 2 + (foot > 1.4 ? 0.12 : -0.1) + back} -.5L${foot + back} .45`, class: 'e', style: `stroke-width:.09;fill:none;stroke-opacity:${back ? 0.5 : 1}` });
  ant.add('path', { d: 'M2.1 -.82L2.2 -1.02L2.34 -.8', class: 'e', style: 'stroke-width:.05;fill:none' });
  body(ant, 'e', true);
  const pile = svg.group(), clip = svg.add('clipPath', { id: 'size-ant-cut' }), window = svg.add('rect', { x: 0 });
  clip.append(window);
  const copies = Array.from({ length: HOLDS }, () => { const g = pile.group(); body(g, 'b', false); return g; });
  const part = svg.group({ 'clip-path': 'url(#size-ant-cut)' }), last = part.group();
  body(last, 'b', false);
  const mark = svg.add('path', { class: 'd bold' });
  const grip = [svg.add('circle', { r: 14, class: 'e halo' }), svg.add('circle', { r: 8, class: 'e grip' })];

  const high = () => TALL * size, belly = () => GROUND - 0.45 * high(), end = () => LEFT + high() * WIDE;
  const hold = () => [end() + 15, GROUND - Math.max(0.95 * high(), 20)];
  function draw() {
    const h = high(), b = belly(), put = (g, n) => svg.set(g.root, { transform: `translate(${LEFT} ${round(b - n * h, 2)}) scale(${round(h, 3)})` });
    put(ant, 0);
    const whole = Math.floor(loads() + 1e-6), rest = loads() - whole;
    copies.forEach((g, i) => { svg.show(g, i < whole); put(g, i + 1); });
    svg.show(part, rest > 0.02);
    put(last, whole + 1);
    const top = b - (whole + 1 + rest) * h;
    svg.set(window, { y: top, width: W, height: rest * h });
    svg.set(mark, { d: `M6 ${b - HOLDS * TALL}h12M12 ${b - HOLDS * TALL}V${b}M6 ${b}h12` });
    for (const g of grip) svg.set(g, { cx: hold()[0], cy: hold()[1] });
  }
  stage.drawn(draw);
  const count = () => say(loads(), 1);
  stage.numbers(() => `[e:The ant] is **${say(LONG * size, 1)} mm** long | it carries ${loads() * 10 % 1 > 0.001 ? 'about ' : ''}**${count()}** times its [b:own weight]`);
  const grow = (v) => { size = limit(snap(v, 0.5), 1, 11); };
  stage.handle({ at: hold, to: (x) => grow((x - 15 - LEFT) / (TALL * WIDE)), way: 'sideways', axes: [{ label: 'The length of the ant', min: 1, max: 11, step: 0.5, get: () => size, set: grow, say: (v) => `${say(v * LONG, 1)} millimeters` }] });
  const go = (v) => () => { size = v; stage.update(); }, at = (v) => () => !stage.held && Math.abs(size - v) < 0.1;
  return { checks: { twice: at(2), one: at(5.5), none: at(11) }, solve: { twice: go(2), one: go(5.5), none: go(11) } };
});
