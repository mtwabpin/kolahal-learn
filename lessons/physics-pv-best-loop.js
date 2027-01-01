// A loop between a hot and a cold place. Two of its corners can be moved, and the share of the heat that becomes work is calculated: the best there is comes
// when heat is taken in only at the hot temperature and given away only at the cold one. That is Carnot's loop.
visual('physics-pv-best-loop', (stage) => {
  // Helium, with 3/2 for the energy of its atoms. p · V in joules is the temperature in kelvin here.
  const COLD = 300, CV = 1.5, VA = 1, VB = 2, GAP = 1.3, MOST = 6.6;
  let hot = 450, c = 2.6, d = 1;

  // ---- The numbers ----
  /** Work by the gas and heat into it from one corner to the next, along p · V^m = the same, with the m that leads there. */
  function side([v1, t1], [v2, t2]) {
    const wide = Math.log(v2 / v1), energy = CV * (t2 - t1);
    if (Math.abs(wide) < 1e-9) return { w: 0, q: energy, m: Infinity };
    const m = 1 - Math.log(t2 / t1) / wide, w = Math.abs(m - 1) < 1e-9 ? t1 * wide : (t2 - t1) / (1 - m);
    return { w, q: energy + w, m };
  }
  const corners = () => [[VA, hot], [VB, hot], [c, COLD], [d, COLD]];
  const sides = () => corners().map((p, i, all) => side(p, all[(i + 1) % 4]));
  const sum = (list) => list.reduce((a, b) => a + b, 0), taken = () => sum(sides().map((x) => Math.max(x.q, 0))), work = () => sum(sides().map((x) => x.w));
  const share = () => work() / taken(), limitOf = () => 1 - COLD / hot;
  /** Where no heat flows between the two temperatures: T · V^(2/3) is the same at both corners. */
  const tight = (v) => v * (hot / COLD) ** CV;

  // ---- The drawing ----
  const W = 360, H = 318;
  const svg = stage.svg(W, H, 'A loop with the corners A, B, C and D in the diagram of pressure and volume, and a bar for the share of the heat that becomes work');
  const fill = svg.add('path', { class: 'd area plain' });
  const plot = stage.plot({ svg, x: [0, 7], y: [0, 720], box: [36, 12, 350, 238], xStep: 1, yStep: 200, yName: 'pressure in kPa', xSay: (v) => (v === 7 ? '7 L' : v) });
  const { X, Y } = plot, warm = plot.curve(() => 0, 'c dashed'), cool = plot.curve((v) => COLD / v, 'a dashed', 0.42, 7);
  const says = ['c', 'a'].map((k, i) => { svg.add('path', { d: `M214 ${i * 22 + 37}h24`, class: `${k} dashed` }); return svg.add('text', { x: 246, y: i * 22 + 42, class: k }); });
  const lines = [0, 1, 2, 3].map(() => svg.add('path', { class: 'heavy' })), arrows = ['c bold', 'a bold'].map((k) => [0, 1, 2, 3].map(() => svg.arrow(k)));
  const names = ['A', 'B', 'C', 'D'].map((n) => svg.add('text', { class: 'strong middle' }, n));
  const dots = [0, 1].map(() => svg.add('circle', { r: 4, class: 'f dot' })), grips = [0, 1].map(() => [svg.add('circle', { r: 8, class: 'e grip' }), svg.add('circle', { r: 14, class: 'e halo' })]);
  const BAR = [36, 350], at = (p) => BAR[0] + (BAR[1] - BAR[0]) * p;
  svg.add('rect', { x: BAR[0], y: 276, width: BAR[1] - BAR[0], height: 16, rx: 4, class: 'c area plain' });
  const part = svg.add('rect', { x: BAR[0], y: 276, height: 16, rx: 4, class: 'd solid plain' }), mark = svg.add('path', { class: 'e bold' }), best = svg.add('text', { y: 312, class: 'e middle' });
  const words = svg.add('text', { x: BAR[0], y: 269 });

  function draw() {
    const all = corners(), flows = sides();
    warm.redo((v) => hot / v, hot / 720, 7);
    svg.set(says[0], {}, `hot place: ${hot} K`);
    svg.set(says[1], {}, `cold place: ${COLD} K`);
    let whole = '';
    all.forEach(([v1, t1], i) => {
      const [v2] = all[(i + 1) % 4], { m, q } = flows[i], p1 = t1 / v1, t2 = all[(i + 1) % 4][1], N = 14;
      const list = Array.from({ length: N + 1 }, (_, k) => { const u = k / N; if (m === Infinity) return [v1, p1 + (t2 / v2 - p1) * u]; const v = v1 * (v2 / v1) ** u; return [v, p1 * (v1 / v) ** m]; }).map(([v, p]) => [X(v), Y(p)]);
      const way = list.map(([x, y], k) => `${k ? 'L' : 'M'}${round(x, 1)} ${round(y, 1)}`).join('');
      whole += i ? way.replace('M', 'L') : way;
      const none = Math.abs(q) < 3, [[ax, ay], [bx, by]] = [list[N / 2 - 1], list[N / 2 + 1]], l = Math.hypot(bx - ax, by - ay) || 1, mx = list[N / 2][0], my = list[N / 2][1], nx = (by - ay) / l, ny = -(bx - ax) / l;
      svg.set(lines[i], { d: way, class: `${none ? 'f' : q > 0 ? 'c' : 'a'} heavy` });
      // Going clockwise the outside is at the left hand: an arrow from there is heat that comes in.
      arrows[0][i].show(false); arrows[1][i].show(false);
      if (!none && q > 0) arrows[0][i].to(mx + nx * 24, my + ny * 24, mx + nx * 4, my + ny * 4, 9);
      if (!none && q < 0) arrows[1][i].to(mx + nx * 4, my + ny * 4, mx + nx * 24, my + ny * 24, 9);
    });
    svg.set(fill, { d: `${whole}Z` });
    const spot = all.map(([v, t]) => [X(v), Y(t / v)]);
    [[-14, -2], [14, -8], [18, -17], [-24, 6]].forEach(([dx, dy], i) => svg.set(names[i], { x: spot[i][0] + dx, y: spot[i][1] + dy }));
    dots.forEach((e, i) => svg.set(e, { cx: spot[i][0], cy: spot[i][1] }));
    grips.forEach((g, i) => { for (const e of g) svg.set(e, { cx: spot[i + 2][0], cy: spot[i + 2][1] }); });
    svg.set(part, { width: Math.max(0, at(share()) - BAR[0]) });
    svg.set(mark, { d: `M${at(limitOf())} 272V297` });
    svg.set(best, { x: at(limitOf()) }, `limit: ${Math.round(limitOf() * 100)} J`);
    svg.set(words, {}, `Of 100 J of heat, ${say(share() * 100, Math.abs(share() - limitOf()) < 0.0005 ? 0 : 1)} J become work`);
  }
  stage.drawn(draw);
  stage.numbers(() => `Heat taken in: ${Math.round(taken())} J | [d:Work]: ${Math.round(work())} J`);
  // The arrow keys go in steps of 0.05, so the nearest step is the place itself. A finger has more room.
  const near = (v, goal) => (Math.abs(v - goal) < 0.025 ? goal : v), drag = (v, goal) => (Math.abs(v - goal) < 0.12 ? goal : v);
  const setC = (v) => { c = limit(near(v, tight(VB)), d + GAP, MOST); }, setD = (v) => { d = limit(near(v, tight(VA)), VA, c - GAP); };
  const handle = (label, get, set, goal, min, max) => stage.handle({
    at: () => [X(get()), Y(COLD / get())], to: (x) => set(drag(plot.xAt(x), goal())), axes: [{ label, min, max, step: 0.05, get, set, say: (v) => `${say(v, 2)} liters` }],
  });
  handle('Volume at corner C', () => c, setC, () => tight(VB), 2.3, MOST);
  handle('Volume at corner D', () => d, setD, () => tight(VA), VA, 5.3);
  stage.slider({ label: 'Hot place', color: 'c', min: 400, max: 600, step: 50, get: () => hot, set: (v) => { hot = v; }, say: (v) => `${v} K` });
  const quiet = (i) => Math.abs(sides()[i].q) < 3, top = () => quiet(1) && quiet(3);
  const set = (t, vc, vd) => () => { hot = t; c = vc ?? tight(VB); d = vd ?? tight(VA); stage.update(); };
  return {
    checks: { right: () => !stage.held && quiet(1), left: () => !stage.held && top(), hotter: () => !stage.held && hot === 600 && top() },
    solve: { right: () => { c = Math.max(tight(VB), d + GAP); stage.update(); }, left: () => set(hot)(), hotter: set(600) },
  };
});
