// A free kick from above. Where the foot meets the ball decides its spin, and the air pushes a ball that spins to the side.
visual('physics-sport-curve', (stage) => {
  const R = 0.11, MASS = 0.43, RHO = 1.2, DRAG = 0.22, FAR = 20, WALL = 9, POST = 3.66; // m, kg, kg/m³, meters
  const MEN = [-1.95, 0.2], KEEPER = [-0.5, 3.66]; // from where to where the wall stands, and what the goalkeeper can reach, in meters from the middle
  let off = 0, aim = 0.06; // mm from the middle of the ball, to the right; rad to the right
  /** Measured: 26 m/s from a hit in the middle, and 18.5 m/s with 10.2 turns a second from one 80 mm beside it. In between it is taken as a smooth curve. */
  const start = (o = off) => ({ v: 26 - 7.5 * (o / 80) ** 2, spin: 10.2 * o / 80 });
  const side = (s) => 0.33 * Math.tanh(s / 0.2); // the sideways force coefficient grows with the spin, and then levels off
  /** The flight in steps of 5 ms: [x, y] in meters, every step. To the right and forward count plus. */
  function fly(o = off, a = aim) {
    const { v: v0, spin } = start(o), w = spin * TAU, k = RHO * Math.PI * R * R / 2 / MASS, dt = 0.005, way = [[0, 0]];
    let x = 0, y = 0, vx = v0 * Math.sin(a), vy = v0 * Math.cos(a), at = null, hit = null;
    while (y < FAR && way.length < 600) {
      const v = Math.hypot(vx, vy), push = k * side(Math.abs(w) * R / v) * v * Math.sign(w), brake = k * DRAG * v;
      // Spin to the left, as seen from above, pushes to the left of the way.
      const ax = -brake * vx - push * vy, ay = -brake * vy + push * vx, x0 = x, y0 = y;
      vx += ax * dt; vy += ay * dt; x += vx * dt; y += vy * dt;
      if (y0 < WALL && y >= WALL) { at = x0 + (x - x0) * (WALL - y0) / (y - y0); if (at > MEN[0] - R && at < MEN[1] + R) { hit = at; way.push([at, WALL]); break; } }
      way.push(y > FAR ? [x0 + (x - x0) * (FAR - y0) / (y - y0), FAR] : [x, y]);
    }
    const end = way.at(-1)[0];
    return { way, at, end, result: hit !== null ? 'wall' : Math.abs(end) > POST - R ? 'wide' : end > KEEPER[0] ? 'saved' : 'goal', time: (way.length - 1) * dt };
  }

  const W = 360, H = 330, X0 = 168, Y0 = 282, M = 12.2, px = (x) => X0 + x * M, py = (y) => Y0 - y * M;
  const svg = stage.svg(W, H, 'A free kick from above: the ball below, a wall of players and the goal with its keeper above. At the lower right the ball from above, and where it is hit');
  svg.add('rect', { x: 2, y: 2, width: W - 4, height: H - 4, rx: 12, class: 'd area plain', style: 'fill-opacity:.13' });
  const gy = py(FAR);
  svg.add('path', { d: `M14 ${gy}H${W - 14}`, class: 'f', style: 'stroke-opacity:.6' });
  const net = svg.add('path', { d: `M${px(-POST)} ${gy}V${gy - 22}H${px(POST)}V${gy}`, style: 'stroke:var(--text);stroke-width:3' });
  svg.add('rect', { x: px(KEEPER[0]), y: gy - 8, width: (KEEPER[1] - KEEPER[0]) * M, height: 16, rx: 8, class: 'c area plain' });
  const man = (x, y, c) => { svg.add('ellipse', { cx: x, cy: y, rx: 7.5, ry: 4.5, class: `${c} solid` }); svg.add('circle', { cx: x, cy: y, r: 3.6, style: 'fill:var(--card);stroke:none' }); };
  man(px(1.5), gy, 'c');
  svg.add('text', { x: px(POST) + 10, y: gy - 8, class: 'c' }, 'keeper reaches this');
  svg.add('text', { x: px(-POST) - 8, y: gy - 8, class: 'end' }, 'goal');
  for (let i = 0; i < 5; i++) man(px(MEN[0] + 0.22 + i * 0.428), py(WALL), 'f');
  svg.add('text', { x: px(MEN[0]) - 10, y: py(WALL) + 5, class: 'end' }, 'wall');
  const straight = svg.add('path', { class: 'f dashed' }), path = svg.add('path', { class: 'a bold' }), marks = Array.from({ length: 14 }, () => svg.add('circle', { r: 4, class: 'a area' }));
  const ball = svg.add('circle', { r: 5.5, class: 'a dot' }), word = svg.add('text', { x: 14, y: H - 14, class: 'strong' });
  const arrow = svg.arrow('e bold'), halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  // The ball up close, from above: the foot comes from below.
  const BX = 300, BY = 246, BR = 40, UNIT = BR / 110;
  svg.add('circle', { cx: BX, cy: BY, r: BR, style: 'fill:var(--card)', class: 'a bold' });
  const seams = svg.group();
  seams.add('path', { d: 'M0 -11L10.5 -3.4L6.5 9H-6.5L-10.5 -3.4Z', class: 'a area' });
  for (let i = 0; i < 5; i++) seams.add('path', { d: 'M0 -11V-27', class: 'a', transform: `rotate(${i * 72})` });
  const turn = svg.add('path', { class: 'b bold' }), turnTip = svg.add('path', { class: 'b solid' }), foot = svg.arrow('b heavy');
  const haloB = svg.add('circle', { r: 14, class: 'b halo' }), gripB = svg.add('circle', { r: 8, class: 'b grip' });
  const spot = () => [BX + off * UNIT, BY + Math.sqrt(BR * BR - (off * UNIT) ** 2)], tip = () => [X0 + Math.sin(aim) * 58, Y0 - Math.cos(aim) * 58];
  let time = 0.0, angle = 0;
  const says = { wall: 'into the wall', wide: 'beside the goal', saved: 'the keeper has it', goal: 'goal' };
  function draw() {
    const f = fly(), d = f.way.map(([x, y], i) => `${i ? 'L' : 'M'}${round(px(x), 1)} ${round(py(y), 1)}`).filter((_, i) => i % 4 === 0 || i === f.way.length - 1).join('');
    svg.set(path, { d });
    svg.set(straight, { d: `M${X0} ${Y0}L${round(px(Math.tan(aim) * FAR), 1)} ${gy}` });
    marks.forEach((m, i) => { const p = f.way[(i + 1) * 20]; svg.show(m, p); if (p) svg.set(m, { cx: round(px(p[0]), 1), cy: round(py(p[1]), 1) }); });
    const p = time > 0 ? f.way[Math.min(f.way.length - 1, Math.floor(time / 0.005))] : [0, 0];
    svg.set(ball, { cx: round(px(p[0]), 1), cy: round(py(p[1]), 1) });
    const [tx, ty] = tip(), [fx, fy] = spot();
    arrow.to(X0, Y0, tx, ty); arrow.head.style.display = 'none';
    for (const e of [halo, grip]) svg.set(e, { cx: round(tx, 1), cy: round(ty, 1) });
    for (const e of [haloB, gripB]) svg.set(e, { cx: round(fx, 1), cy: round(fy, 1) });
    foot.to(fx, H - 3, fx, fy + 13, 0.01);
    svg.set(word, { class: `strong ${f.result === 'goal' ? 'd' : ''}` }, says[f.result]);
    svg.set(net, { style: `stroke:var(${f.result === 'goal' ? '--good' : '--text'});stroke-width:3` });
    svg.set(seams.root, { transform: `translate(${BX} ${BY}) rotate(${round(-angle * 360, 1)})` });
    // The turning: an arrow around the top of the ball, longer for more spin.
    const part = off / 80 * 1.25, r = BR + 9, from = -Math.PI / 2 + part / 1.1, to = -Math.PI / 2 - part / 1.1;
    const at = (a, q = r) => `${round(BX + Math.cos(a) * q, 1)} ${round(BY + Math.sin(a) * q, 1)}`, on = Math.abs(off) > 6;
    svg.set(turn, { d: on ? `M${at(from)}A${r} ${r} 0 0 ${off > 0 ? 0 : 1} ${at(to)}` : '' });
    svg.set(turnTip, { d: on ? `M${at(to - Math.sign(off) * 0.24)}L${at(to, r - 6)}L${at(to, r + 6)}Z` : '' });
  }
  let pause = 0;
  const run = stage.motion((s) => {
    const f = fly();
    time += s * 0.7; angle += start().spin * s * 0.25;
    if (time > f.time + 0.5) { time = 0; if (++pause > 2) { run.rest(); angle = 0; } }
    draw();
  }, { go: false });
  const again = () => { [time, pause, angle] = [0, 0, 0]; if (!stage.calm) run.go(); };
  stage.drawn(draw);
  stage.numbers(() => `[b:Hit] ${off ? `${Math.abs(off)} mm ${off > 0 ? 'right' : 'left'} of the middle` : 'in the middle'} | ${say(start().v, 0)} m/s, ${say(Math.abs(start().spin), 1)} turns a second`);
  const setAim = (a) => { aim = limit(snap(a, 0.01), -0.45, 0.45); again(); }, setOff = (o) => { off = limit(snap(o, 5), -80, 80); again(); };
  stage.handle({ at: tip, to: (x, y) => setAim(Math.atan2(x - X0, Math.max(1, Y0 - y))), axes: [{ label: 'Direction of the kick', min: -0.45, max: 0.45, step: 0.01, get: () => aim, set: setAim, say: (a) => `${say(Math.abs(a) * 180 / Math.PI, 0)}° to the ${a < 0 ? 'left' : 'right'}` }] });
  stage.handle({ at: spot, way: 'sideways', to: (x) => setOff((x - BX) / UNIT), axes: [{ label: 'Where the foot meets the ball', min: -80, max: 80, step: 5, get: () => off, set: setOff, say: (o) => (o ? `${Math.abs(o)} mm to the ${o < 0 ? 'left' : 'right'}` : 'in the middle') }] });
  const put = (o, a) => () => { setOff(o); setAim(a); stage.update(); };
  const passed = (f, right) => f.at !== null && (right ? f.at > MEN[1] : f.at < MEN[0]);
  return {
    checks: {
      bend: () => { const f = fly(); return !stage.held && Math.abs(off) >= 40 && f.result !== 'wall' && Math.abs(f.end - Math.tan(aim) * FAR) > 2; },
      right: () => { const f = fly(); return !stage.held && f.result === 'goal' && passed(f, true); },
      left: () => { const f = fly(); return !stage.held && f.result === 'goal' && passed(f, false); },
    },
    solve: { bend: put(-60, 0.06), right: put(80, 0.12), left: put(-80, -0.32) },
  };
});
