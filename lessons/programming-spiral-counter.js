// A loop whose counter is used: each line the turtle draws is a little longer than the one before, and a square opens into a spiral.
visual('programming-spiral-counter', (stage) => {
  const W = 360, H = 332, HIGH = 208, BANDS = 10, SCALE = 0.95;
  let times = 30, base = 60, grow = 0, turn = 90, share = 1; // share: how much of the loop has run, from 0 to 1

  const length = (i) => base + i * grow;
  const ran = () => Math.max(1, Math.round(share * times));
  /** All corners of the turtle's way, y upward, from 0, 0 to the right. */
  function way() {
    const out = [[0, 0]];
    for (let i = 0; i < times; i++) { const a = i * turn * Math.PI / 180, [x, y] = out[i]; out.push([x + length(i) * Math.cos(a), y + length(i) * Math.sin(a)]); }
    return out;
  }
  const svg = stage.svg(W, H, 'What a turtle has drawn, and below it the loop that drew it');
  const cut = svg.add('clipPath', { id: 'spiral-counter-cut' });
  cut.append(svg.add('rect', { x: 0, y: 0, width: W, height: HIGH, rx: 12 }));
  svg.add('rect', { x: 0, y: 0, width: W, height: HIGH, rx: 12, class: 'f plain', style: 'fill:var(--c);fill-opacity:.08' });
  const paper = svg.group({ 'clip-path': 'url(#spiral-counter-cut)' }), code = svg.group();
  const bands = Array.from({ length: BANDS }, (_, k) => paper.add('path', { style: `stroke:color-mix(in oklab, var(--info), var(--bad) ${k / (BANDS - 1) * 100}%);stroke-width:2` }));
  const turtle = paper.group();
  for (const [x, y] of [[-6, -8], [6, -8], [-6, 8], [6, 8]]) turtle.add('circle', { cx: x, cy: y, r: 3, class: 'd solid plain' });
  turtle.add('circle', { cx: 12, cy: 0, r: 4, class: 'd solid plain' });
  turtle.add('ellipse', { cx: 0, cy: 0, rx: 10, ry: 8, class: 'd dot' });

  const MONO = 'font-family:var(--mono);font-variant-ligatures:none;stroke:none;fill:var(--text);font-size:15px;white-space:pre';
  const ruler = code.add('text', { style: MONO }, 'mmmmmmmmmm'), CHAR = ruler.getComputedTextLength() / 10 || 9; // each theme has a mono font of its own
  ruler.remove();
  const written = []; // what puts each number of the code anew
  let pulled = null; // what the number under a finger was before
  /** A line of code at [y]. A part is a text, or a number to pull sideways: { color, label, min, max, step, px, get, set }, a step for each px. */
  function line(y, ...parts) {
    let x = 10;
    for (const part of parts) {
      if (typeof part === 'string') {
        const blank = part.length - part.trimStart().length;
        code.add('text', { x: x + blank * CHAR, y: y + 5, style: MONO }, part.trim());
        x += part.length * CHAR;
        continue;
      }
      const at = part.at = [x + 26, y], { min, max, step = 1, px = 8, get, set } = part;
      code.add('rect', { x: x + 2, y: y - 15, width: 48, height: 30, rx: 10, class: `${part.color} area` });
      code.add('path', { d: `M${x + 9} ${y - 3}l-3 3l3 3M${x + 43} ${y - 3}l3 3l-3 3`, class: part.color });
      const text = code.add('text', { x: x + 26, y: y + 5, class: 'middle', style: `${MONO};font-weight:700` });
      written.push(() => svg.set(text, {}, get()));
      stage.handle({
        at: () => at, way: 'sideways',
        to: (to) => { pulled ??= get(); set(limit(pulled + Math.round((to - at[0]) / px) * step, min, max)); },
        axes: [{ label: part.label, min, max, step, get, set }],
      });
      x += 52;
    }
  }
  /** For the film: a finger pulls a number of the code to [goal]. */
  const pull = (film, { at: [x, y], step = 1, px = 8, get }, goal) => film.move([x, y], [x + (goal - get()) / step * px, y], 1);
  const number = (label, color, min, max, get, set, more) => ({ label, color, min, max, get, set: (v) => { set(v); share = 1; }, ...more });
  const N = number('How often the loop runs', 'a', 4, 80, () => times, (v) => { times = v; }, { px: 4 });
  const B = number('Length of the first line', 'f', 10, 120, () => base, (v) => { base = v; }, { step: 10 });
  const G = number('How much longer each line is', 'e', 0, 6, () => grow, (v) => { grow = v; }, { px: 16 });
  const A = number('Angle to turn', 'b', 30, 180, () => turn, (v) => { turn = v; }, { px: 4 });
  line(232, 'for i in range(', N, '):');
  line(273, '    forward(', B, ' + i * ', G, ')');
  line(314, '    left(', A, ')');

  function draw() {
    if (!stage.held) pulled = null;
    for (const write of written) write();
    const all = way(), upTo = ran(), a = turn * Math.PI / 180;
    // The circle through the corners of the first lines stays in the middle, so that the figure grows round it.
    const X = (p) => W / 2 + (p[0] - base / 2) * SCALE, Y = (p) => HIGH / 2 + (base / 2 / Math.tan(a / 2) - p[1]) * SCALE;
    const spot = (p) => `${round(X(p), 1)} ${round(Y(p), 1)}`;
    bands.forEach((band, k) => {
      const from = Math.round(k / BANDS * times), to = Math.min(upTo, Math.round((k + 1) / BANDS * times));
      svg.set(band, { d: to > from ? `M${all.slice(from, to + 1).map(spot).join('L')}` : '' });
    });
    svg.set(turtle.root, { transform: `translate(${spot(all[upTo])}) rotate(${-(upTo - 1) * turn})` });
  }
  stage.drawn(draw);
  stage.numbers(() => { const i = ran() - 1; return `i is ${i}: forward(${base} + ${i} × ${grow}), so **${length(i)}** long`; });
  stage.slider({ label: 'Run the loop', color: 'a', min: 0, max: 100, get: () => share * 100, set: (v) => { share = v / 100; }, say: () => `${ran()} of ${times} times` });
  const solve = (more) => () => { more(); share = 1; stage.update(); };
  return {
    checks: {
      grows: () => grow === 3,
      twist: () => grow > 0 && turn === 91,
      three: () => grow > 0 && Math.abs(turn - 120) <= 3,
    },
    solve: { grows: solve(() => { grow = 3; }), twist: solve(() => { grow = 3; turn = 91; }), three: solve(() => { grow = 3; turn = 121; }) },
    film: {
      grows: (film) => pull(film, G, 3),
      twist: (film) => pull(film, A, 91),
      three: (film) => pull(film, A, 121),
    },
  };
});
