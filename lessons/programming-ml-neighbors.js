// Nearest neighbors: a leaf is named after the examples that are most like it. A finger moves it, and so makes it longer or wider.
visual('programming-ml-neighbors', (stage) => {
  const W = 360, H = 322, CM = 41, X0 = 3.6, Y0 = 7.05; // units for a centimeter, the length at the left edge and the width at the upper one
  // Length and width in cm, and what somebody wrote beside it. One of the wide ones got the wrong name.
  const LEAVES = [[7, 1.3, 0], [8.6, 1.6, 0], [9.9, 2, 0], [5.6, 1.1, 0], [10.6, 1.2, 0], [7.9, 2.4, 0], [5.2, 3.7, 1], [6.2, 4.5, 1], [7.3, 4.1, 1], [8.2, 5, 1], [5.4, 5.3, 1], [7, 6.1, 1], [9.2, 5.6, 1], [10.4, 4.6, 1], [6.5, 5.3, 0]];
  const WRONG = 14, NAMES = ['willow', 'beech'], COLORS = ['a', 'b'], MANY = [1, 3, 5];
  let leaf = [8.6, 3.7], many = 0;
  const nearest = (p, k) => LEAVES.map(([l, w], i) => [(l - p[0]) ** 2 + (w - p[1]) ** 2, i]).sort((a, b) => a[0] - b[0]).slice(0, k).map((d) => d[1]);
  const votes = (p, k) => nearest(p, k).filter((i) => LEAVES[i][2] === 0).length;
  const name = (p = leaf, k = MANY[many]) => (votes(p, k) > k / 2 ? 0 : 1);

  const svg = stage.svg(W, H, 'Leaves on a chart, further right when they are longer and further up when they are wider, and one leaf without a name');
  const X = (l) => 26 + (l - X0) * CM, Y = (w) => 10 + (Y0 - w) * CM, RIGHT = 354, LOW = Y(0.45);
  const land = svg.add('path', { class: 'a area plain', style: 'fill-opacity:.16' });
  svg.add('path', { d: `M26 10V${LOW}H${RIGHT}`, class: 'axis' });
  svg.add('text', { x: RIGHT, y: LOW + 18, class: 'end' }, 'longer →');
  svg.add('text', { x: 14, y: 14, class: 'end', transform: 'rotate(-90 14 14)' }, 'wider →');
  for (const l of [4, 6, 8, 10]) svg.add('text', { x: X(l), y: LOW + 18, class: 'middle' }, l === 4 ? '4 cm' : l);
  const lines = svg.group(), leaves = svg.group(), top = svg.group();
  /** A leaf in its own shape, much smaller than the scale of the chart. The one without a name is drawn larger. */
  function shape(into, [l, w], c, large = 1) {
    const a = l * 2.1 * large, b = w * 2.1 * large, x = X(l), y = Y(w);
    into.add('path', { d: `M${x - a} ${y}Q${x} ${y - b * 1.9} ${x + a} ${y}Q${x} ${y + b * 1.9} ${x - a} ${y}Z`, class: `${c} area`, style: 'fill-opacity:.55' });
    into.add('path', { d: `M${x - a - 5} ${y}H${x + a * 0.7}`, class: c });
  }
  LEAVES.forEach((l) => shape(leaves, l, COLORS[l[2]]));
  let drawn = -1;
  /** Where each place of the chart gets the name willow: rows of little squares, done anew only when the number of neighbors changes. */
  function areas() {
    if (drawn === many) return;
    drawn = many;
    let d = '';
    const s = 6;
    for (let y = 10; y < LOW - 1; y += s) {
      let from = null;
      for (let x = 26; x < RIGHT + s; x += s) {
        const on = x < RIGHT - 4 && name([X0 + (x + s / 2 - 26) / CM, Y0 - (y + s / 2 - 10) / CM]) === 0;
        if (on && from === null) from = x;
        if (!on && from !== null) { d += `M${from} ${y}H${x}v${Math.min(s, LOW - y)}H${from}Z`; from = null; }
      }
    }
    svg.set(land, { d });
  }
  stage.drawn(() => {
    areas();
    lines.clear();
    top.clear();
    const near = nearest(leaf, MANY[many]), c = COLORS[name()], [x, y] = [X(leaf[0]), Y(leaf[1])];
    for (const i of near) {
      const [l, w, kind] = LEAVES[i];
      lines.add('line', { x1: x, y1: y, x2: X(l), y2: Y(w), class: `${COLORS[kind]} heavy` });
      top.add('circle', { cx: X(l), cy: Y(w), r: 5, class: `${COLORS[kind]} dot` });
    }
    shape(top, leaf, c, 1.8);
    top.add('circle', { cx: x, cy: y, r: 14, class: 'e halo' });
    top.add('circle', { cx: x, cy: y, r: 7, class: 'e grip' });
  });
  const move = (l, w) => { leaf = [limit(snap(l, 0.1), 4, 11.2), limit(snap(w, 0.1), 0.9, 6.7)]; };
  stage.handle({
    at: () => [X(leaf[0]), Y(leaf[1])], to: (x, y) => move(X0 + (x - 26) / CM, Y0 - (y - 10) / CM),
    axes: [
      { label: 'Length of the leaf', min: 4, max: 11.2, step: 0.1, get: () => leaf[0], set: (v) => move(v, leaf[1]), say: (v) => `${say(v)} cm` },
      { label: 'Width of the leaf', min: 0.9, max: 6.7, step: 0.1, get: () => leaf[1], set: (v) => move(leaf[0], v), say: (v) => `${say(v)} cm` },
    ],
  });
  stage.numbers(() => {
    const k = MANY[many], a = votes(leaf, k);
    return `[a:willow ${a}] : [b:beech ${k - a}] | the machine says **${NAMES[name()]}**`;
  });
  stage.choice({ label: 'How many neighbors are asked', options: ['1 neighbor', '3', '5'], get: () => many, set: (i) => { many = i; } });
  const fooled = () => leaf[1] >= 4 && nearest(leaf, 1)[0] === WRONG;
  const set = (l, w, k) => () => { [leaf, many] = [[l, w], k]; stage.update(); };
  return {
    checks: { narrow: () => name() === 0 && leaf[1] < 3, fooled: () => many === 0 && fooled(), vote: () => many > 0 && fooled() && name() === 1 },
    solve: { narrow: set(8.6, 1.9, 0), fooled: set(6.7, 5.2, 0), vote: set(6.7, 5.2, 1) },
  };
});
