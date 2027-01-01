// A strip of paper seen from its edge. It is folded in half again and again, always the right half over the left one, and then opened.
// Which layer lies where is worked out fold by fold, and from that comes which way each crease bends.
visual('things-fold-halves', (stage) => {
  const LONG = 320, THICK = 3, MOST = 4, W = 360, H = 318, X0 = 20, Y0 = 196, rad = Math.PI / 180;
  let n = 0, lift = 0, open = 0;
  /** The height of each piece in the packet after [k] folds, from the left end of the strip on. */
  function layers(k) {
    let h = [0];
    for (let f = 0; f < k; f++) {
      const all = h.length * 2, next = [];
      // A piece that runs to the right has its second half on the right. That half is turned over, onto the top.
      h.forEach((v, j) => next.push(...(j % 2 ? [all - 1 - v, v] : [v, all - 1 - v])));
      h = next;
    }
    return h;
  }
  /** The creases after [k] folds: { up: 1 for a valley and -1 for a mountain as seen from above, gap: layers between its two sides, last: whether the last fold made it }. */
  const creases = (k) => { const h = layers(k); return h.slice(1).map((v, i) => ({ up: Math.sign(v - h[i]) * (i % 2 ? -1 : 1), gap: Math.abs(v - h[i]), last: i % 2 === 0 })); };
  /** The strip as points. turn(crease) says by how much it bends there, from 0 to half a turn. */
  function strip(k, turn) {
    const long = LONG / 2 ** k, points = [[0, 0]], at = [];
    let x = 0, y = 0, a = 0;
    const on = (d) => { x += d * Math.cos(a); y += d * Math.sin(a); points.push([x, y]); };
    on(long);
    for (const c of creases(k)) {
      const t = turn(c), parts = Math.ceil(t / 0.3), r = c.gap * THICK / 2, piece = t / (parts || 1);
      for (let i = 0; i < parts; i++) {
        a += c.up * piece / 2;
        on(2 * r * Math.sin(piece / 2));
        if (i === parts >> 1) at.push([x, y]);
        a += c.up * piece / 2;
      }
      if (!parts) at.push([x, y]);
      on(long);
    }
    return { points, at };
  }

  const svg = stage.svg(W, H, 'A strip of paper from its edge, folded in half again and again, and below it the strip from above with its creases');
  const table = svg.add('path', { d: `M8 ${Y0 + 5}H352`, class: 'axis' });
  const paper = svg.add('path', { class: 'e', style: 'stroke-width:2.4;stroke-linejoin:round' });
  const dots = Array.from({ length: 2 ** MOST - 1 }, () => svg.add('circle', { r: 3.5 }));
  svg.add('text', { x: X0, y: 232, class: 'f' }, 'The strip from above');
  svg.add('rect', { x: X0, y: 240, width: LONG, height: 40, class: 'e area' });
  const lines = dots.map(() => svg.add('path', { class: 'bold' })), letters = dots.map(() => svg.add('text', { y: 300, class: 'middle strong' }));
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const half = () => LONG / 2 ** n / 2, high = () => (2 ** n - 0.5) * THICK;
  const at = () => [X0 + half() * (1 + Math.cos(lift)), Y0 - high() - half() * Math.sin(lift) + (lift ? 0 : high() / 2)];
  const ready = () => open === 0 && n < MOST;

  function draw() {
    // Let go: the half falls over, or back.
    if (lift && !stage.held) { if (lift > 1.9) n++; lift = 0; }
    const k = lift ? n + 1 : n, bend = (180 - open) * rad, { points, at: places } = strip(k, (c) => (lift && c.last ? lift : bend));
    const xs = points.map((p) => p[0]), ys = points.map((p) => p[1]), share = limit(open / 50, 0, 1);
    const dx = (W / 2 - (Math.min(...xs) + Math.max(...xs)) / 2 - X0) * share + X0, dy = (100 + (Math.min(...ys) + Math.max(...ys)) / 2 - Y0) * share + Y0;
    const P = ([x, y]) => `${round(x + dx, 1)} ${round(dy - y, 1)}`;
    svg.set(paper, { d: `M${points.map(P).join('L')}` });
    svg.show(table, open === 0);
    const list = open ? creases(n) : [];
    dots.forEach((dot, i) => {
      const c = list[i];
      for (const e of [dot, lines[i], letters[i]]) svg.show(e, !!c);
      if (!c) return;
      const color = c.up > 0 ? 'b' : 'a', x = X0 + (i + 1) * LONG / 2 ** n;
      svg.set(dot, { cx: places[i][0] + dx, cy: dy - places[i][1], class: `${color} solid` });
      svg.set(lines[i], { d: `M${x} 241V279`, class: `${color} bold${c.up > 0 ? ' dashed' : ''}` });
      svg.set(letters[i], { x, class: `${color} middle strong` }, c.up > 0 ? 'V' : 'M');
    });
    const [x, y] = at();
    for (const e of [halo, grip]) { svg.set(e, { cx: x, cy: y }); svg.show(e, ready()); }
    hold?.show(ready());
  }
  let hold = null;
  const reset = () => { n = lift = open = 0; };
  stage.drawn(draw);
  stage.numbers(() => `Layers: **${2 ** n}** | [b:V] valley, [a:M] mountain`);
  hold = stage.handle({
    way: 'sideways', at, to: (x) => { if (ready()) lift = Math.acos(limit((x - X0) / half() - 1, -1, 1)); },
    axes: [{ label: 'How many times it is folded in half', min: 0, max: MOST, step: 1, get: () => n, set: (v) => { if (ready()) n = limit(Math.round(v), n, MOST); } }],
  });
  stage.slider({ label: 'Opened at each crease to', min: 0, max: 180, step: 5, get: () => open, set: (v) => { open = n ? v : 0; }, say: (v) => `${v}°` });
  stage.buttons([['A strip without folds', reset]]);
  const fold = (k, o) => () => { reset(); n = k; open = o; stage.update(); };
  const film = (k, o) => async (f) => {
    if (n) await f.press('A strip without folds');
    for (let i = 0; i < k; i++) { const p = at(); await f.move(p, [X0 + 1, p[1]], 0.9); }
    await f.set(1, o);
    await f.wait(0.6);
  };
  return {
    checks: { one: () => n === 1 && open >= 150, three: () => n === 3 && open >= 150, corners: () => n === 4 && open === 90 },
    solve: { one: fold(1, 180), three: fold(3, 180), corners: fold(4, 90) },
    film: { one: film(1, 180), three: film(3, 180), corners: film(4, 90) },
  };
});
