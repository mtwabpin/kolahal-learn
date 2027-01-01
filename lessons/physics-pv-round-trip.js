// A hot-air machine with two warm and two cold sides (Stirling's loop). A finger carries the point around it: clockwise heat becomes work and lifts a weight,
// the other way the weight sinks and heat is carried from the cold place to the hot one.
visual('physics-pv-round-trip', (stage) => {
  const HOT = 600, COLD = 300, SMALL = 1, LARGE = Math.E; // kelvin and liters. p · V in joules is the temperature here, so the warm side gives 600 J: 600 · ln(LARGE ÷ SMALL)
  let s = 0; // sides gone: 4 are one round, and below 0 it goes counterclockwise

  // ---- The numbers ----
  const turn = () => Math.floor(s / 4 + 1e-9), rest = (x = s) => ((x % 4) + 4) % 4;
  /** How far along each of the four sides the gas has come in all, in rounds. */
  const along = (side, x = s) => { const n = Math.floor(x / 4 + 1e-9); return n + limit(x - 4 * n - side, 0, 1); };
  const hotGave = () => HOT * along(0), coldGot = () => COLD * along(2), work = () => hotGave() - coldGot();
  /** Volume and temperature at a place of the loop. Along the curves each step gives the same work, along the upright sides the same heat. */
  const state = (x) => {
    const r = rest(x), side = Math.min(3, Math.floor(r)), u = r - side;
    return [[LARGE ** u, HOT], [LARGE, HOT + (COLD - HOT) * u], [LARGE ** (1 - u), COLD], [SMALL, COLD + (HOT - COLD) * u]][side];
  };

  // ---- The drawing ----
  const W = 360, H = 300;
  const svg = stage.svg(W, H, 'A loop in the diagram of pressure and volume, a hot and a cold place, and a weight that the work lifts');
  const fills = svg.group({ style: 'shape-rendering:crispEdges' }), areas = { 1: fills.add('path', { class: 'd plain', style: 'fill:var(--c);fill-opacity:.34' }), '-1': fills.add('path', { class: 'f plain', style: 'fill:var(--c);fill-opacity:.34' }) };
  const plot = stage.plot({ svg, x: [0, 3.2], y: [0, 720], box: [36, 14, 222, 262], xStep: 1, yStep: 200, yName: 'pressure in kPa' });
  svg.add('text', { x: 222, y: 296, class: 'end' }, 'volume in L');
  const { X, Y } = plot, place = (x) => { const [v, t] = state(x); return [X(v), Y(t / v)]; };
  const trace = (from, to) => { const n = Math.max(2, Math.ceil(Math.abs(to - from) * 14)); return Array.from({ length: n + 1 }, (_, i) => place(from + (to - from) * i / n)); };
  const path = (list) => list.map(([x, y], i) => `${i ? 'L' : 'M'}${round(x, 1)} ${round(y, 1)}`).join('');
  // A little short of the corner, where a round would begin again.
  ['c', 'f', 'a', 'f'].forEach((c, i) => svg.add('path', { d: path(trace(i, i + 0.9999)), class: `${c} heavy` }));
  svg.add('text', { x: X(1.72), y: Y(425), class: 'c' }, '600 K');
  svg.add('text', { x: X(1.28), y: Y(72), class: 'a' }, '300 K');
  const grip = [svg.add('circle', { r: 8, class: 'e grip' }), svg.add('circle', { r: 14, class: 'e halo' })];
  svg.add('text', { x: X(1) - 19, y: Y(600) + 5, class: 'strong end' }, 'A');
  // The two places, the machine as a wheel between them, and its net of wire.
  const box = (y, c, name) => { svg.add('rect', { x: 238, y, width: 116, height: 44, rx: 10, class: `${c} area` }); svg.add('text', { x: 296, y: y + 17, class: `${c} middle`, style: 'stroke:none' }, name); return svg.add('text', { x: 296, y: y + 36, class: 'strong middle', style: 'stroke:none' }); };
  const hot = box(6, 'c', 'hot place'), cold = box(250, 'a', 'cold place'), MX = 262, MY = 128, arrows = [svg.arrow('c heavy'), svg.arrow('a heavy')];
  svg.add('circle', { cx: MX, cy: MY, r: 20, class: 'e area' });
  const spoke = svg.add('path', { class: 'e bold' });
  const net = svg.add('rect', { x: MX - 15, y: 176, width: 30, height: 22, rx: 3, class: 'b' });
  svg.add('path', { d: [5, 10, 15, 20, 25].map((x) => `M${MX - 15 + x} 176v22`).join('') + [7, 15].map((y) => `M${MX - 15} ${176 + y}h30`).join(''), class: 'b', style: 'stroke-width:1' });
  // The weight hangs over a wheel, and its ruler moves along when it goes higher or lower than there is room.
  const RX = 338, R0 = 232, STEP = 17, ruler = svg.group(), rope = svg.add('path', { class: 'f' }), weight = svg.add('path', { class: 'd solid' });
  svg.add('circle', { cx: RX, cy: 66, r: 7, class: 'f' });
  let low = -1;

  function draw() {
    const start = Math.sign(s) * 4 * Math.max(0, Math.floor(Math.abs(s) / 4 + 1e-9) - 1), list = trace(start, s), out = { 1: '', '-1': '' };
    for (let x = X(SMALL); x < X(LARGE) - 0.5; x += 2) {
      const over = [];
      for (let i = 1; i < list.length; i++) { const [[a, p], [b, q]] = [list[i - 1], list[i]], m = x + 1; if ((a <= m) !== (b <= m)) over.push([p + (q - p) * (m - a) / (b - a), Math.sign(b - a)]); }
      over.sort((a, b) => a[0] - b[0]);
      let times = 0;
      over.forEach(([y, sign], i) => { times += sign; if (times) out[Math.sign(times)] += `M${round(x)} ${round(y, 1)}h2V${round(over[i + 1]?.[0] ?? Y(0), 1)}h-2Z`; });
    }
    for (const k of [1, -1]) svg.set(areas[k], { d: out[k] });
    const [x, y] = place(s), meters = work() / 100, side = Math.min(3, Math.floor(rest())), a = -Math.PI / 2 + s * TAU / 4;
    for (const g of grip) svg.set(g, { cx: x, cy: y });
    const words = (v, more, less) => (Math.abs(v) < 0.5 ? '0 J' : `${v > 0 ? more : less} ${say(Math.abs(v), 0)} J`);
    svg.set(hot, {}, words(hotGave(), 'gave', 'got'));
    svg.set(cold, {}, words(coldGot(), 'got', 'gave'));
    svg.set(spoke, { d: `M${MX} ${MY}L${round(MX + 20 * Math.cos(a), 1)} ${round(MY + 20 * Math.sin(a), 1)}` });
    const back = way < 0, flows = [side === 0 && rest() > 0.01, side === 2 && rest() > 2.01];
    if (flows[0]) arrows[0].to(MX, back ? MY - 24 : 54, MX, back ? 54 : MY - 24, 13); else arrows[0].show(false);
    if (flows[1]) arrows[1].to(MX, back ? 246 : 204, MX, back ? 204 : 246, 13); else arrows[1].show(false);
    const kept = (HOT - state(s)[1]) / (HOT - COLD);
    svg.set(net, { style: `fill:var(--c);fill-opacity:${round(kept * 0.6)}` });
    if (meters < low + 0.5) low = Math.floor(meters - 0.5);
    if (meters > low + 7.5) low = Math.ceil(meters - 7.5);
    ruler.clear();
    for (let m = low; m <= low + 9; m++) {
      const ty = R0 - (m - low) * STEP;
      ruler.add('path', { d: `M${RX - 22} ${ty}h8`, class: 'f' });
      if (m % 3 === 0) ruler.add('text', { x: RX - 26, y: ty + 4, class: 'end' }, `${say(m)} m`);
    }
    const wy = R0 - (meters - low) * STEP;
    svg.set(rope, { d: `M${RX + 7} 66V${wy - 10}M${RX - 7} 66L${MX + 14} ${MY - 14}` });
    svg.set(weight, { d: `M${RX - 4} ${round(wy - 9, 1)}H${RX + 15}L${RX + 18} ${round(wy, 1)}H${RX - 7}Z` });
  }
  let way = 1;
  /** To a place of the loop. Close to a corner it is the corner. */
  function move(x) {
    if (Math.abs(x - Math.round(x)) < 0.04) x = Math.round(x);
    if (x !== s) way = Math.sign(x - s);
    s = limit(x, -40, 40);
  }
  /** The place of the loop that is nearest to the finger, going along from where the point is. */
  function follow(px, py) {
    let best = s;
    for (let n = 0; n < 8; n++) {
      const from = best, far = (x) => { const [a, b] = place(x); return Math.hypot(a - px, b - py); };
      let least = far(from) - 0.01;
      for (let d = -0.4; d <= 0.4; d += 0.02) if (far(from + d) < least) { least = far(from + d); best = from + d; }
      if (best === from) break;
    }
    // A corner is easy to miss with a finger, so it holds the point a little.
    const corner = Math.round(best), [a, b] = place(corner);
    move(Math.hypot(a - px, b - py) < 11 ? corner : best);
  }
  stage.drawn(draw);
  stage.numbers(() => `Rounds: ${say(s / 4, 2)} | [d:Work] by the gas: **${Math.round(work()) > 0 ? '+' : ''}${say(Math.round(work()))} J**`);
  stage.handle({ at: () => place(s), to: follow, axes: [{ label: 'Around the loop, clockwise', min: -40, max: 40, step: 0.1, get: () => s, set: move, say: (x) => `${round(x / 4, 2)} rounds, ${Math.round(work())} joules` }] });
  const go = (x) => () => { way = Math.sign(x - s) || way; s = x; stage.update(); }, on = (x) => () => !stage.held && Math.abs(s - x) < 0.06;
  return { checks: { top: on(1), round: on(4), back: on(-4) }, solve: { top: go(1), round: go(4), back: go(-4) } };
});
