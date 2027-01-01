// Two cabins and somebody who waits. To the right of the building is time: the line of a cabin shows where it will be, by the rule that it first finishes its direction.
visual('things-elevator-calls', (stage) => {
  const FLOOR = 2, STOP = 8, TOP = 9, END = 50; // seconds for a floor and for a stop; floors; seconds drawn
  const A = { from: 2, way: 1, stops: [5, 8], c: 'a', name: 'A' }, B = { from: 7, way: -1, stops: [4, 0], c: 'b', name: 'B' };
  let floor = 3, way = -1, time = 0;
  /** The way of a cabin as corners [second, floor], until its door opens where somebody waits on floor f to go in direction d. */
  function path(cab, f, d) {
    const out = [[0, cab.from]];
    let t = 0, p = cab.from;
    const go = (to) => { t += Math.abs(to - p) * FLOOR; p = to; out.push([t, p]); }, wait = () => { t += STOP; out.push([t, p]); };
    const ahead = d === cab.way && (f - cab.from) * cab.way > 0, last = cab.stops.at(-1);
    for (const s of cab.stops) {
      if (ahead && (s - f) * cab.way >= 0) break;
      go(s);
      if (s === last && s === f) return out;
      wait();
    }
    if (p !== f) go(f);
    return out;
  }
  const comes = (cab, f = floor, d = way) => path(cab, f, d).at(-1)[0], first = (f, d) => Math.min(comes(A, f, d), comes(B, f, d));
  const can = (f, d) => f + d >= 0 && f + d <= TOP;
  const longest = Math.max(...Array.from({ length: TOP + 1 }, (_, f) => [-1, 1].filter((d) => can(f, d)).map((d) => first(f, d))).flat());
  const where = (cab, t) => { const p = path(cab, floor, way); for (let k = 1; k < p.length; k++) if (t <= p[k][0]) { const [[t0, f0], [t1, f1]] = [p[k - 1], p[k]]; return f0 + (f1 - f0) * (t - t0) / (t1 - t0 || 1); } return p.at(-1)[1]; };

  const W = 360, H = 328, Y = (f) => 288 - f * 29, X = (t) => 142 + t * 4.2, SX = { A: 42, B: 74 }, PX = 110, AXIS = 302;
  const svg = stage.svg(W, H, 'A building of ten floors with two elevators. Beside it lines show where each cabin is, second by second');
  for (let f = 0; f <= TOP; f++) {
    svg.add('path', { d: `M24 ${Y(f)}H${W - 6}`, class: 'grid' });
    svg.add('text', { x: 16, y: Y(f) - 8, class: 'middle' }, f);
  }
  for (const k of ['A', 'B']) svg.add('rect', { x: SX[k] - 14, y: Y(TOP) - 27, width: 28, height: 27 + 29 * TOP, rx: 3, class: 'f', style: 'stroke-opacity:.5' });
  svg.add('path', { d: `M${X(0)} ${Y(TOP) - 24}V${Y(0)}`, class: 'axis' });
  for (let t = 10; t <= END; t += 10) { svg.add('path', { d: `M${X(t)} ${Y(TOP) - 24}V${Y(0)}`, class: 'grid' }); svg.add('text', { x: X(t) - (t === END ? 8 : 0), y: H - 2, class: 'middle' }, t === END ? `${t} s` : t); }
  const mine = svg.add('path', { class: 'e dashed bold' });
  const sets = [A, B].map((cab) => ({
    cab, rings: svg.group(), line: svg.add('path', { class: cab.c }), end: svg.add('circle', { r: 6, class: `${cab.c} dot` }), word: svg.add('text', { class: `${cab.c} strong` }),
    box: svg.add('rect', { width: 22, height: 23, rx: 3, class: `${cab.c} solid plain` }), name: svg.add('text', { class: 'on middle' }, cab.name), arrow: svg.add('path', { class: `${cab.c} solid plain` }),
  }));
  const person = svg.add('path', { class: 'e solid plain' }), head = svg.add('circle', { r: 4.5, class: 'e solid plain' }), want = svg.arrow('e bold');
  const halo = svg.add('circle', { cx: PX, r: 14, class: 'e halo' }), nowLine = svg.add('path', { class: 'f bold' });
  const haloT = svg.add('circle', { cy: AXIS, r: 13, class: 'f halo' }), gripT = svg.add('circle', { cy: AXIS, r: 8, class: 'f grip' });
  const MID = (f) => Y(f) - 13;

  function draw() {
    const ends = sets.map(({ cab }) => comes(cab)), best = ends[0] <= ends[1] ? 0 : 1;
    svg.set(mine, { d: `M${PX + 16} ${MID(floor)}H${X(Math.max(...ends))}` });
    sets.forEach(({ cab, rings, line, end, word, box, name, arrow }, i) => {
      const p = path(cab, floor, way), t = ends[i], x = SX[cab.name], at = MID(where(cab, Math.min(time, t)));
      svg.set(line, { d: `M${p.map(([s, f]) => `${X(s)} ${MID(f)}`).join('L')}`, class: `${cab.c} ${i === best ? 'heavy' : 'bold'}`, style: i === best ? '' : 'stroke-opacity:.6' });
      svg.set(end, { cx: X(t), cy: MID(floor) });
      svg.set(word, { x: limit(X(t) + 8, 0, W - 34), y: MID(floor) + (floor > 7 ? 20 : -9) + (Math.abs(ends[0] - ends[1]) < 8 && i ? 29 : 0) }, `${t} s`);
      svg.set(box, { x: x - 11, y: at - 11.5 });
      svg.set(name, { x, y: at + 5 });
      svg.set(arrow, { d: at - cab.way * 17 > 4 ? `M${x - 6} ${at - cab.way * 14}h12l-6 ${-cab.way * 7}Z` : '' });
      rings.clear();
      for (const s of cab.stops) if (Math.abs(MID(s) - at) > 20) rings.add('circle', { cx: x, cy: MID(s), r: 5, class: `${cab.c} bold` });
    });
    const y = Y(floor), x = PX - 3;
    svg.set(head, { cx: x, cy: y - 22 });
    svg.set(person, { d: `M${x - 5} ${y - 8}V${y - 12}Q${x - 5} ${y - 16.5} ${x} ${y - 16.5}Q${x + 5} ${y - 16.5} ${x + 5} ${y - 12}V${y - 8}H${x + 3.5}V${y - 1}H${x - 3.5}V${y - 8}Z` });
    svg.set(halo, { cx: x, cy: y - 13 });
    want.to(PX + 21, MID(floor) + way * 10, PX + 21, MID(floor) - way * 11, 9);
    svg.set(nowLine, { d: `M${X(time)} ${Y(TOP) - 24}V${AXIS}` });
    for (const e of [haloT, gripT]) svg.set(e, { cx: X(time) });
  }
  const setFloor = (f) => { const g = limit(Math.round(f), 0, TOP); if (g === floor) return; floor = g; if (!can(floor, way)) way = -way; time = 0; };
  stage.drawn(draw);
  stage.numbers(() => { const [a, b] = [comes(A), comes(B)]; return `After ${round(time)} s: | ${time >= Math.min(a, b) ? `[${a <= b ? 'a:A' : 'b:B'}] opens its door` : 'you wait'}`; });
  stage.handle({
    at: () => [PX - 3, MID(floor)], way: 'upright', to: (x, y) => setFloor((288 - 13 - y) / 29),
    axes: [{ label: 'Your floor', min: 0, max: TOP, step: 1, get: () => floor, set: setFloor, say: (v) => `Floor ${v}` }],
  });
  stage.handle({
    at: () => [X(time), AXIS], way: 'sideways', to: (x) => { time = limit(Math.round((x - X(0)) / 4.2), 0, END); },
    axes: [{ label: 'Time', min: 0, max: END, step: 1, get: () => time, set: (v) => { time = v; }, say: (v) => `${v} s` }],
  });
  stage.choice({ label: 'Which button you press', options: ['Up', 'Down'], get: () => (way > 0 ? 0 : 1), set: (i) => { const d = i ? -1 : 1; if (d === way || !can(floor, d)) return; way = d; time = 0; } });
  return {
    checks: { down: () => floor === 3 && way < 0 && time >= 16, up: () => floor === 3 && way > 0, worst: () => first(floor, way) === longest },
    solve: { down() { [floor, way, time] = [3, -1, 16]; stage.update(); }, up() { [floor, way, time] = [3, 1, 0]; stage.update(); }, worst() { [floor, way, time] = [2, 1, 0]; stage.update(); } },
    film: { down: async (f) => { await f.set(1, 16); }, up: async (f) => { if (floor !== 3) await f.set(0, 3); await f.set(2, 0); }, worst: async (f) => { await f.set(0, 6); if (way < 0) await f.set(2, 0); await f.set(0, 2); } },
  };
});
