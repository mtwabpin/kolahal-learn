// A reward with a hole in it: a robot in a narrow room of seven fields with three crumbs. A finger sets what gives points, and of all ways to spend 16 steps the robot takes one with
// the most points, worked out backward from the last step. Time goes down: the robot's way is a line, and a crumb leaves a trail of dots for as long as it lies on the floor.
visual('learning-machines-reward-crumbs', (stage) => {
  const W = 360, H = 278, FIELDS = 7, STEPS = 16, FIELD = 46, LEFT = 19, TOP = 38, STEP = 13.5, CRUMBS = [1, 4, 6], START = CRUMBS.reduce((m, f) => m | 1 << f, 0);
  const points = { pick: 0, tip: 0, rest: 0 }; // for a crumb picked up, for one tipped out, and for each that lies there at the end
  let time = 0;
  const many = (m) => { let n = 0; for (; m; m &= m - 1) n++; return n; };
  /** The best way from the start: [{ at, floor, did }] for each moment. Of ways with as many points it takes the one with the least work, and works early. */
  function plan() {
    const all = 1 << FIELDS, key = (at, floor) => at * all + floor, worth = [new Float64Array(FIELDS * all)], does = [];
    for (let at = 0; at < FIELDS; at++) for (let floor = 0; floor < all; floor++) worth[0][key(at, floor)] = points.rest * many(floor);
    const can = (at, floor) => [
      ['stay', at, floor, 0], ...(at < FIELDS - 1 ? [['right', at + 1, floor, 0]] : []), ...(at ? [['left', at - 1, floor, 0]] : []),
      ...(floor >> at & 1 ? [['pick', at, floor & ~(1 << at), points.pick]] : many(floor) < CRUMBS.length ? [['tip', at, floor | 1 << at, points.tip]] : []),
    ];
    for (let n = 1; n <= STEPS; n++) {
      const now = new Float64Array(FIELDS * all), act = new Array(FIELDS * all), work = 1e-4 + (STEPS - n) * 1e-7;
      for (let at = 0; at < FIELDS; at++) for (let floor = 0; floor < all; floor++) {
        if (many(floor) > CRUMBS.length) continue;
        let best = -Infinity;
        for (const c of can(at, floor)) { const v = c[3] + worth[n - 1][key(c[1], c[2])] - (c[0] === 'stay' ? 0 : work); if (v > best + 1e-12) { best = v; act[key(at, floor)] = c; } }
        now[key(at, floor)] = best;
      }
      worth.push(now);
      does.push(act);
    }
    const way = [{ at: 0, floor: START, did: null }];
    for (let n = STEPS; n > 0; n--) { const { at, floor } = way.at(-1), [did, a, f] = does[n - 1][key(at, floor)]; way.push({ at: a, floor: f, did }); }
    return way;
  }
  let way = plan(), made = '';
  const times = (did) => way.filter((s) => s.did === did).length, dirt = () => many(way.at(-1).floor);
  const total = () => times('pick') * points.pick + times('tip') * points.tip + dirt() * points.rest;

  const svg = stage.svg(W, H, 'A room with crumbs seen from above as a row of fields, and below it what the robot does in 16 steps, time going down');
  const X = (f) => LEFT + (f + 0.5) * FIELD, Y = (t) => TOP + t * STEP, END = Y(STEPS);
  for (let f = 0; f < FIELDS; f++) svg.add('rect', { x: X(f) - FIELD / 2 + 1, y: TOP, width: FIELD - 2, height: END - TOP, rx: 4, class: 'f area plain', style: 'fill-opacity:.1' });
  svg.add('text', { x: LEFT, y: 15 }, 'start');
  svg.add('text', { x: W - LEFT, y: 15, class: 'end' }, 'time goes down');
  svg.add('line', { x1: LEFT, x2: W - LEFT, y1: END, y2: END, class: 'axis', style: 'stroke-width:3' });
  svg.add('text', { x: LEFT, y: END + 17 }, 'at the end');
  const crumb = (into, x, y) => into.add('path', { d: `M${x - 7.5} ${y + 4}l2.500 -9l7.500 -1.300l5 5l-1.300 6.500l-7.500 1.300Z`, class: 'b solid', style: 'stroke:var(--card);stroke-width:1' });
  const lie = svg.add('path', { class: 'b', style: 'stroke-width:4;stroke-linecap:round' }), line = svg.add('path', { class: 'e heavy', style: 'stroke-linejoin:round' });
  const marks = svg.group(), last = svg.group(), now = svg.group(), robot = svg.group(), halo = svg.add('circle', { r: 17, class: 'e halo' });
  robot.add('path', { d: 'M0 -9v-4', class: 'e bold' });
  robot.add('rect', { x: -12, y: -9, width: 24, height: 18, rx: 6, class: 'e solid', style: 'stroke:var(--card);stroke-width:2' });
  for (const x of [-5, 5]) robot.add('circle', { cx: x, cy: -1, r: 2.5, style: 'fill:var(--card);stroke:none' });
  stage.drawn(() => {
    if (made !== (made = Object.values(points).join())) way = plan();
    let dots = '';
    way.forEach((s, t) => { if (t && t < STEPS) for (let f = 0; f < FIELDS; f++) if (s.floor >> f & 1) dots += `M${X(f) + 13} ${Y(t)}h.01`; });
    svg.set(lie, { d: dots || null });
    svg.set(line, { d: way.map((s, t) => `${t ? 'L' : 'M'}${X(s.at)} ${Y(t)}`).join('') });
    for (const g of [marks, last, now]) g.clear();
    way.forEach((s, t) => {
      if (s.did !== 'pick' && s.did !== 'tip') return;
      const [x, y, up] = [X(s.at), Y(t - 0.5), s.did === 'pick'];
      marks.add('circle', { cx: x, cy: y, r: 6, class: up ? 'd solid' : 'c', style: up ? 'stroke:var(--card);stroke-width:1' : 'fill:var(--card);stroke-width:2' });
      marks.add('path', { d: `M${x - 3.5} ${y}h7${up ? `M${x} ${y - 3.5}v7` : ''}`, class: up ? '' : 'c', style: `stroke-width:2${up ? ';stroke:var(--card)' : ''}` });
    });
    const s = way[time], x = X(s.at), y = Y(time);
    for (let f = 0; f < FIELDS; f++) {
      if (s.floor >> f & 1) crumb(now, X(f) + 13, y);
      if (way[STEPS].floor >> f & 1) crumb(last, X(f) + 13, END + 13);
    }
    svg.set(robot.root, { transform: `translate(${x - 4} ${y})` });
    svg.set(halo, { cx: x - 4, cy: y });
  });
  const set = (t) => { time = limit(Math.round(t), 0, STEPS); };
  stage.handle({ at: () => [X(way[time].at) - 4, Y(time)], way: 'upright', to: (x, y) => set((y - TOP) / STEP), axes: [{ label: 'Steps that have passed', min: 0, max: STEPS, step: 1, get: () => time, set }] });
  stage.numbers(() => `**${say(total())} points** | ${dirt() ? `crumbs left: **${dirt()}**` : '**clean** at the end'}`);
  const slide = (label, color, name, min, max) => stage.slider({ label, color, min, max, get: () => points[name], set: (v) => { points[name] = Math.round(v) + 0; } });
  slide('points for each crumb picked up', 'd', 'pick', 0, 3);
  slide('for each crumb tipped out again', 'c', 'tip', -3, 0);
  slide('for each crumb left at the end', 'b', 'rest', -3, 0);
  const go = (pick, tip, rest) => () => { Object.assign(points, { pick, tip, rest }); stage.update(); };
  return {
    checks: {
      hole: () => points.pick > 0 && !points.tip && !points.rest && times('tip') > 0,
      patch: () => points.pick > 0 && points.tip < 0 && !points.rest && !dirt() && !times('tip'),
      result: () => !points.pick && !points.tip && points.rest < 0 && !dirt(),
    },
    solve: { hole: go(1, 0, 0), patch: go(1, -1, 0), result: go(0, 0, -1) },
  };
});
