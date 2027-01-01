// An L-shaped room: a cut is pulled from its inner corner down or to the left, or the missing piece is pulled out. Each way gives the same area.
visual('primary-cut-the-l', (stage) => {
  const W = 8, H = 6, CX = 3, CY = 4, U = 36, X = 36, FOOT = 252, GAP = 5; // the room without its corner, and its inner corner, in meters
  // The three ways from the inner corner: where each ends, and the rectangles it makes, as [x, y, width, height].
  const WAYS = {
    down: { end: [CX, 0], parts: [[0, 0, CX, H], [CX, 0, W - CX, CY]] },
    left: { end: [0, CY], parts: [[0, CY, CX, H - CY], [0, 0, W, CY]] },
    fill: { end: [W, H], parts: [[0, 0, W, H], [CX, CY, W - CX, H - CY]] },
  };
  let way = 'down', t = 0; // which way the point went, and how far: 0 to 1
  const at = () => { const e = WAYS[way].end; return [CX + (e[0] - CX) * t, CY + (e[1] - CY) * t]; };
  const px = ([x, y]) => [X + x * U, FOOT - y * U], done = () => t === 1;
  const svg = stage.svg(360, 284, 'A room shaped like an L, on squares of one meter. A point at its inner corner can be pulled three ways');
  const pieces = [0, 1].map(() => svg.add('path', {})), squares = svg.add('path', { class: 'grid' }), edge = svg.add('path', { class: 'f bold' }), hole = svg.add('path', { class: 'c area dashed' });
  const cut = svg.add('line', { class: 'c heavy dashed' }), texts = [0, 1].map(() => svg.add('text', { class: 'strong middle' }));
  for (const [x, y, v] of [[W / 2, 0, '8 m'], [CX / 2, H, '3 m']]) svg.add('text', { x: X + x * U, y: FOOT - y * U + (y ? -9 : 22), class: 'middle' }, v);
  svg.add('text', { x: X - 8, y: FOOT - H * U / 2 + 5, class: 'end' }, '6 m');
  svg.add('text', { x: X + W * U + 6, y: FOOT - CY * U / 2 + 5 }, '4 m');
  const grip = svg.group();
  grip.add('circle', { r: 20, class: 'e halo' });
  grip.add('circle', { r: 13, class: 'e grip' });
  const box = ([x, y, w, h], less = 0) => { const [a, b] = px([x, y + h]); return `M${a + less} ${b + less}h${w * U - 2 * less}v${h * U - 2 * less}h${-(w * U - 2 * less)}Z`; };
  const ell = `M${[[0, 0], [W, 0], [W, CY], [CX, CY], [CX, H], [0, H]].map((p) => px(p).join(' ')).join('L')}Z`;
  let all = '';
  for (let x = 1; x < W; x++) all += `M${px([x, 0]).join(' ')}V${px([0, x < CX ? H : CY])[1]}`;
  for (let y = 1; y < H; y++) all += `M${px([0, y]).join(' ')}H${px([y < CY ? W : CX, 0])[0]}`;
  svg.set(squares, { d: all });
  stage.drawn(() => {
    const [a, b] = WAYS[way].parts, fill = way === 'fill' && t > 0, here = px(at()), from = px([CX, CY]);
    // Cut: two rectangles a little apart. Not cut yet, or filled up: the L in one piece.
    svg.set(pieces[0], { d: done() && !fill ? box(a, GAP / 2) : ell, class: done() && !fill ? 'a area' : 'f area plain' });
    svg.set(pieces[1], { d: done() && !fill ? box(b, GAP / 2) : '', class: 'b area' });
    svg.set(edge, { d: ell });
    svg.show(edge, !done() || fill);
    svg.set(hole, { d: fill ? box([CX, CY, (W - CX) * t, (H - CY) * t]) : '' });
    svg.set(cut, { x1: from[0], y1: from[1], x2: here[0], y2: here[1] });
    svg.show(cut, t > 0 && !done() && !fill);
    const middle = ([x, y, w, h]) => px([x + w / 2, y + h / 2]);
    const put = (e, p, color, words) => svg.set(e, { x: p[0], y: p[1] + 5, class: `${color} strong middle` }, words);
    svg.show(texts[0], done());
    svg.show(texts[1], done());
    if (done() && !fill) { put(texts[0], middle(a), 'a', `${a[2]} × ${a[3]} = ${a[2] * a[3]}`); put(texts[1], middle(b), 'b', `${b[2]} × ${b[3]} = ${b[2] * b[3]}`); }
    if (done() && fill) { put(texts[0], middle([0, 0, W, CY]), '', '8 × 6 = 48'); put(texts[1], middle(b), 'c', '5 × 2 = 10'); }
    svg.set(grip.root, { transform: `translate(${here.join(' ')})` });
  });
  stage.numbers(() => (!done() ? 'How many squares?' : way === 'fill' ? '48 − [c:10] = **38** squares' : way === 'down' ? '[a:18] + [b:20] = **38** squares' : '[a:6] + [b:32] = **38** squares'));
  /** The nearest place on the three ways, in meters. Close to an end, or to the corner, it goes there. */
  function put(x, y) {
    let near = Infinity;
    for (const [k, { end }] of Object.entries(WAYS)) {
      const d = [end[0] - CX, end[1] - CY], s = limit(((x - CX) * d[0] + (y - CY) * d[1]) / (d[0] ** 2 + d[1] ** 2), 0, 1), off = Math.hypot(CX + d[0] * s - x, CY + d[1] * s - y);
      if (off < near - 1e-6) [near, way, t] = [off, k, s > 0.9 ? 1 : s < 0.08 ? 0 : s];
    }
  }
  stage.handle({ at: () => px(at()), to: (x, y) => put((x - X) / U, (FOOT - y) / U), axes: [
    { label: 'The point, left and right', min: 0, max: W, step: 1, get: () => at()[0], set: (x) => put(x, at()[1]) },
    { label: 'The point, down and up', min: 0, max: H, step: 1, get: () => at()[1], set: (y) => put(at()[0], y) },
  ] });
  const go = (k) => () => { [way, t] = [k, 1]; stage.update(); }, is = (k) => () => way === k && done();
  return { checks: { down: is('down'), left: is('left'), fill: is('fill') }, solve: { down: go('down'), left: go('left'), fill: go('fill') } };
});
