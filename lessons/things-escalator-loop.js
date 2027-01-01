// An escalator, cut open: steps on a chain that goes around in a loop. Each step has two pairs of wheels on two rails, and that keeps it level on the slope.
visual('things-escalator-loop', (stage) => {
  const STEP = 30, SLOPE = Math.PI / 6, DEEP = 52, BEND = 46; // units: 0.4 m from step to step along the chain; the slope of 30°; from the way up to the way back; the radius of the bends
  const BACK = [-0.825 * STEP, 0.675 * STEP], ARM = Math.hypot(...BACK); // from the wheels on the chain to the second pair of wheels
  let at = 0, gone = 0, rail = 1, top = false, auto = false;

  // The way of the chain as points about a unit apart: { x, y, turn }, turn being how far the step has turned over, 0 to π.
  const X0 = 40, X1 = 318, YT = 142;
  const way = (() => {
    const list = [], bend = BEND * Math.sin(SLOPE), rise = BEND * (1 - Math.cos(SLOPE)), flat = 44, run = X1 - X0 - 2 * flat - 2 * bend, high = run * Math.tan(SLOPE) + 2 * rise, Y0 = YT + high;
    const up = (x) => { // the height of the chain over its lowest place
      const u = x - X0 - flat;
      if (u <= 0) return 0;
      if (u < bend) return BEND - Math.sqrt(BEND ** 2 - u * u);
      if (u < bend + run) return rise + (u - bend) * Math.tan(SLOPE);
      const v = 2 * bend + run - u;
      return v > 0 ? high - BEND + Math.sqrt(BEND ** 2 - v * v) : high;
    };
    const r = DEEP / 2;
    for (let x = X0; x <= X1; x += 0.5) list.push({ x, y: Y0 - up(x), turn: 0 });
    for (let k = 1; k < 80; k++) { const a = k * Math.PI / 80; list.push({ x: X1 + r * Math.sin(a), y: YT + r - r * Math.cos(a), turn: a }); }
    for (let x = X1; x >= X0; x -= 0.5) list.push({ x, y: Y0 - up(x) + DEEP, turn: Math.PI });
    for (let k = 1; k < 80; k++) { const a = k * Math.PI / 80; list.push({ x: X0 - r * Math.sin(a), y: Y0 + r + r * Math.cos(a), turn: Math.PI + a }); }
    let s = 0;
    list.forEach((p, i) => { const q = list[i - 1]; if (q) s += Math.hypot(p.x - q.x, p.y - q.y); p.s = s; });
    return { list, long: s + Math.hypot(list[0].x - list.at(-1).x, list[0].y - list.at(-1).y), Y0 };
  })();
  const COUNT = Math.round(way.long / STEP), PITCH = way.long / COUNT; // a chain has room for whole steps only
  const mod = (s) => ((s % way.long) + way.long) % way.long;
  function spot(s) {
    const t = mod(s), l = way.list;
    let a = 0, b = l.length - 1;
    while (b - a > 1) { const m = (a + b) >> 1; if (l[m].s <= t) a = m; else b = m; }
    const p = l[a], q = t >= l.at(-1).s ? { ...l[0], s: way.long, turn: TAU } : l[b], k = limit((t - p.s) / (q.s - p.s || 1), 0, 1);
    return { x: p.x + (q.x - p.x) * k, y: p.y + (q.y - p.y) * k, turn: p.turn + (q.turn - p.turn) * k };
  }
  /** How far a step at s is tilted when its second wheels are moved from their own rail toward that of the chain. */
  function tilt(s) {
    if (rail === 1) return 0;
    const p = spot(s);
    let back = ARM;
    for (let k = 0; k < 6; k++) { const q = spot(s - back); back += ARM - Math.hypot(q.x - p.x, q.y - p.y); }
    const q = spot(s - back), now = Math.atan2(q.y - p.y, q.x - p.x), own = Math.atan2(BACK[1], BACK[0]) + p.turn;
    let by = now - own;
    by -= Math.round(by / TAU) * TAU;
    return by * (1 - rail);
  }
  const START = 30 + PITCH * 0.5; // where the marked step is at 0
  const place = () => spot(START + at * way.long);

  const W = 360, H = 328, svg = stage.svg(W, H, 'An escalator cut open from the side: steps on a loop of chain, up over the slope and back below it'), Y0 = way.Y0;
  // The floors at both ends, with the combs where the steps come out and go in.
  const C0 = X0 + 14, C1 = X1 - 14;
  const line = (f, from = 0, to = way.long, by = 3) => { let d = ''; for (let s = from; s <= to + 0.01; s += by) { const [x, y] = f(s); d += `${d ? 'L' : 'M'}${round(x, 1)} ${round(y, 1)}`; } return d; };
  svg.add('path', { d: `${line((s) => { const p = spot(s); return [p.x, p.y]; })}Z`, class: 'a bold' });
  const second = svg.add('path', { class: 'c bold' });
  for (const [x, y] of [[X0, Y0 + DEEP / 2], [X1, YT + DEEP / 2]]) { svg.add('circle', { cx: x, cy: y, r: DEEP / 2 - 6, class: 'f area' }); svg.add('circle', { cx: x, cy: y, r: 4, class: 'f solid' }); }
  const steps = Array.from({ length: COUNT }, (_, k) => {
    const g = svg.group(), c = k ? 'f' : 'b', end = 0.74, low = [-STEP * Math.cos(end), -4 + STEP * Math.sin(end)];
    // The front of a step is part of a circle around the back edge of its tread: so the next one slides along it without a gap.
    g.add('path', { d: `M0 -4H${-STEP}A${STEP} ${STEP} 0 0 0 ${round(low[0])} ${round(low[1])}L0 2Z`, class: `${c} area`, style: k ? '' : 'fill-opacity:.55' });
    g.add('path', { d: `M0 -4H${-STEP}`, class: `${c} bold` });
    g.add('circle', { r: 3.2, class: 'a solid plain' });
    g.add('circle', { cx: BACK[0], cy: BACK[1], r: 3.2, class: 'c solid plain' });
    return g;
  });
  svg.add('path', { d: `M2 ${Y0 - 4}H${C0}l6 3M${W - 2} ${YT - 4}H${C1}l-6 3`, class: 'e heavy' });
  // The handrail, which runs along, and one who stands on the marked step.
  const railing = (x) => { const s = way.list.find((p) => p.x >= x); return s.y - 66; };
  svg.add('path', { d: `M${X0 - 14} ${Y0 - 62}${line((s) => { const p = spot(s); return [p.x, railing(p.x)]; }, 0, way.list.find((p) => p.x >= X1).s - 1, 6).replace('M', 'L')}L${X1 + 14} ${YT - 62}`, class: 'f heavy', style: 'stroke-opacity:.45' });
  const person = svg.group();
  person.add('circle', { cy: -101, r: 9, class: 'e solid plain' });
  person.add('path', { d: 'M-10 -44V-74Q-10 -88 0 -88Q10 -88 10 -74V-44H7V-2H-7V-44Z', class: 'e solid plain' });
  person.root.style.opacity = 0.85;
  const halo = svg.add('circle', { r: 14, class: 'b halo' }), grip = svg.add('circle', { r: 8, class: 'b grip' });

  function draw() {
    for (let k = 0; k < COUNT; k++) { const s = START + at * way.long + k * PITCH, p = spot(s); svg.set(steps[k].root, { transform: `translate(${round(p.x)} ${round(p.y)}) rotate(${round((p.turn + tilt(s)) * 180 / Math.PI)})` }); }
    svg.set(second, { d: `${line((s) => { const p = spot(s), a = p.turn + tilt(s), [c, n] = [Math.cos(a), Math.sin(a)]; return [p.x + BACK[0] * c - BACK[1] * n, p.y + BACK[0] * n + BACK[1] * c]; }, 0, way.long - 1, 4)}Z` });
    const p = place(), x = p.x - STEP / 2;
    for (const e of [halo, grip]) svg.set(e, { cx: p.x, cy: p.y });
    svg.show(person, p.turn === 0 && x > C0 - 8 && x < C1 + 8 && rail > 0.7);
    svg.set(person.root, { transform: `translate(${round(x)} ${round(p.y - 4)})` });
  }
  /** The marked step goes on by [by] of a whole round, forward or back. */
  function move(by) { at += by; gone += by; if (at > 1) at -= 1; if (at < 0) at += 1; const p = place(); if (p.turn === 0 && p.x > X1 - 40) top = true; }
  const run = stage.motion((s) => { if (!auto) return run.rest(); move(s * 37 / way.long); stage.update(); }, { go: false });
  stage.drawn(draw);
  stage.numbers(() => { const p = place(), a = Math.round(tilt(START + at * way.long) * 180 / Math.PI), over = p.turn > 0; return `[b:Step] ${over ? (Math.abs(p.turn - Math.PI) < 0.01 ? 'upside down, on its way back' : 'turning over') : a ? `tilted by ${Math.abs(a)}°` : 'level'}`; });
  stage.handle({
    at: () => { const p = place(); return [p.x, p.y]; },
    to: (x, y) => {
      // The nearest place on the loop, not far from where the step is: so a finger can't jump from the way up to the way back.
      auto = false;
      let best = 0, near = Infinity;
      for (let d = -70; d <= 70; d += 1) { const p = spot(START + at * way.long + d), l = Math.hypot(p.x - x, p.y - y); if (l < near - 1e-6) { near = l; best = d; } }
      move(best / way.long);
    },
    axes: [{ label: 'Marked step, around the loop', min: 0, max: 1, step: 0.02, get: () => at, set: (v) => { auto = false; gone += v - at; at = v; const p = place(); if (p.turn === 0 && p.x > X1 - 40) top = true; }, say: (v) => `${Math.round(v * 100)}%` }],
  });
  stage.slider({ label: 'Second rail', color: 'c', min: 0, max: 1, step: 0.1, get: () => rail, set: (v) => { rail = v; }, say: (v) => (v === 1 ? 'in its place' : v === 0 ? 'on the chain\'s rail' : 'moved') });
  stage.buttons([[() => (auto ? 'Stop' : 'Let it run'), () => { auto = !auto; if (auto) { if (stage.calm) { move(0.1); auto = false; } else run.go(); } }]]);
  const upper = () => { const p = place(); return p.turn === 0 && p.x > X1 - 34; }, high = (() => { const s = way.list.find((p) => p.x >= X1 - 18).s; return (s - START) / way.long; })();
  return {
    checks: { up: upper, round: () => gone >= 0.97, flat: () => rail <= 0.05 },
    solve: { up() { at = high; gone = at; stage.update(); }, round() { at = 1; gone = 1; stage.update(); }, flat() { rail = 0; stage.update(); } },
    film: { up: async (f) => { await f.set(0, high * 0.5); await f.set(0, high); }, round: async (f) => { await f.set(0, 0.55); await f.set(0, 0.8); await f.set(0, 1); }, flat: async (f) => { await f.set(1, 0); } },
  };
});
