// Two cars meet at a crossing and lock together, seen from above. Each brings its momentum in its own direction, and the wreck slides along the diagonal of both.
visual('physics-collisions-crossing', (stage) => {
  const M = [1, 2], SLOW = 5, RANGE = [[5, 20], [3, 12]], FOUND = [18, 12]; // tons; m/s² of a wet road; m/s
  const u = [8, 10];
  let clock = null;
  const p = (i, w = u) => M[i] * w[i];
  /** The wreck: its speed in both directions, its speed, how far it slides and for how long. */
  function wreck(w = u) {
    const vx = p(0, w) / (M[0] + M[1]), vy = p(1, w) / (M[0] + M[1]), v = Math.hypot(vx, vy);
    return { vx, vy, v, way: v * v / (2 * SLOW), time: v / SLOW };
  }

  const W = 360, H = 330, OX = 110, OY = 246, METER = 12, K = 8;
  const svg = stage.svg(W, H, 'A crossing from above. Car A comes from the left, car B from below, and the wreck of both slides off between the two directions');
  svg.add('path', { d: `M0 ${OY - 32}H${OX - 32}V0H${OX + 32}V${OY - 32}H${W}V${OY + 32}H${OX + 32}V${H}H${OX - 32}V${OY + 32}H0Z`, style: 'fill:var(--line);fill-opacity:.6;stroke:none' });
  svg.add('path', { d: `M0 ${OY}H74M150 ${OY}H${W}M${OX} 0V208M${OX} 284V${H}`, class: 'f dashed', style: 'stroke-width:1.5' });
  /** A car from above, [long] units, looking to the right. */
  const car = (into, c, long) => {
    const g = into.group(), a = long / 2;
    g.add('rect', { x: -a, y: -11, width: long, height: 22, rx: 7, class: `${c} solid`, style: 'stroke:var(--card);stroke-width:1.5' });
    g.add('path', { d: `M${a - 19} -8Q${a - 13} 0 ${a - 19} 8L${a - 26} 7V-7ZM${-a + 7} -7Q${-a + 4} 0 ${-a + 7} 7L${-a + 12} 6V-6Z`, style: 'fill:var(--card);stroke:none;opacity:.75' });
    return g;
  };
  const end = wreck(FOUND), spot = (w, s) => [OX + w.vx / w.v * s * METER, OY - w.vy / w.v * s * METER];
  const marks = svg.add('path', { style: 'stroke:var(--text);stroke-width:3;stroke-opacity:.45', class: 'dashed' });
  const [fx, fy] = spot(end, end.way);
  svg.add('path', { d: `M${OX} ${OY}L${fx} ${fy}`, style: 'stroke:var(--accent);stroke-width:12;stroke-opacity:.22' });
  svg.add('circle', { cx: fx, cy: fy, r: 31, class: 'e dashed bold' });
  const box = svg.add('path', { class: 'f dashed' }), arrows = ['a', 'b'].map((c) => svg.arrow(`${c} heavy`));
  const both = svg.group(), shapes = [car(both, 'b', 58), car(both, 'a', 46)], alone = [car(svg, 'a', 46), car(svg, 'b', 58)];
  const sum = svg.arrow('d heavy');
  svg.add('text', { x: fx + 38, y: fy + 20, class: 'e strong' }, 'found here');
  const grips = ['a', 'b'].map((c) => ({ halo: svg.add('circle', { r: 14, class: `${c} halo` }), dot: svg.add('circle', { r: 8, class: `${c} grip` }) }));
  const words = ['a', 'b'].map((c, i) => svg.add('text', { class: `${c} strong ${i ? 'end' : 'middle'}` }));
  svg.add('text', { x: 20, y: OY - 40, class: 'a strong' }, 'A, 1 t');
  svg.add('text', { x: OX + 40, y: H - 14, class: 'b strong' }, 'B, 2 t');

  const tip = [() => [OX + p(0) * K, OY], () => [OX, OY - p(1) * K]];
  function draw() {
    const w = wreck(), t = clock === null ? w.time : clock, slid = t < 0 ? 0 : (w.v - SLOW * Math.min(t, w.time) / 2) * Math.min(t, w.time);
    const [x, y] = spot(w, slid), turn = Math.atan2(w.vy, w.vx) * 180 / Math.PI;
    svg.set(shapes[1].root, { transform: `translate(-12 4) rotate(${round(-turn * 0.5)})` });
    svg.set(shapes[0].root, { transform: `translate(9 -3) rotate(${round(-90 + (90 - turn) * 0.5)})` });
    svg.set(both.root, { transform: `translate(${round(x, 1)} ${round(y, 1)})` });
    svg.show(both, t >= 0);
    // Before the crash each one comes as fast as it is; at rest they are shown where they came from.
    const back = clock !== null && t < 0 ? t : null;
    svg.set(alone[0].root, { transform: `translate(${round(back === null ? 34 : OX - 24 + u[0] * back * METER * 0.45, 1)} ${OY})`, style: `opacity:${clock !== null && t >= 0 ? 0 : 1}` });
    svg.set(alone[1].root, { transform: `translate(${OX} ${round(back === null ? 298 : OY + 30 - u[1] * back * METER * 0.45, 1)}) rotate(-90)`, style: `opacity:${clock !== null && t >= 0 ? 0 : 1}` });
    svg.set(marks, { d: slid ? `M${OX - 6} ${OY - 6}L${round(x - 6, 1)} ${round(y - 6, 1)}M${OX + 6} ${OY + 6}L${round(x + 6, 1)} ${round(y + 6, 1)}` : '' });
    const [[ax], [, by]] = [tip[0](), tip[1]()];
    arrows[0].to(OX, OY, ax - 6, OY);
    arrows[1].to(OX, OY, OX, by + 6);
    for (const a of arrows) a.head.style.display = 'none';
    sum.to(OX, OY, ax, by, 14);
    svg.set(box, { d: `M${ax} ${OY}V${by}H${OX}` });
    grips.forEach((g, i) => { const [gx, gy] = tip[i](); for (const e of [g.halo, g.dot]) svg.set(e, { cx: gx, cy: gy }); });
    svg.set(words[0], { x: limit(ax, 0, W - 40), y: OY + 30 }, `${u[0]} m/s`);
    svg.set(words[1], { x: OX - 20, y: by + 5 }, `${u[1]} m/s`);
  }
  const run = stage.motion((s) => { clock += s; if (clock >= wreck().time) { clock = null; run.rest(); } draw(); }, { go: false });
  stage.drawn(draw);
  stage.numbers(() => { const w = wreck(); return `Momentum: [a:${say(p(0))}] to the right, [b:${say(p(1))}] up | Wreck: [d:${say(w.v, 1)} m/s], slides ${say(w.way, 1)} m`; });
  const set = (i, v) => { u[i] = limit(Math.round(v), ...RANGE[i]); clock = null; run.rest(); };
  [0, 1].forEach((i) => stage.handle({
    at: tip[i], way: i ? 'upright' : 'sideways', to: (x, y) => set(i, (i ? OY - y : x - OX) / K / M[i]),
    axes: [{ label: `Speed of car ${i ? 'B' : 'A'}`, min: RANGE[i][0], max: RANGE[i][1], step: 1, get: () => u[i], set: (v) => set(i, v), say: (v) => `${v} m/s` }],
  }));
  stage.buttons([['Let them drive', () => { if (stage.calm) return; clock = -1; run.go(); }]]);
  const put = (a, b) => () => { set(0, a); set(1, b); stage.update(); };
  return {
    checks: {
      same: () => !stage.held && u[0] === u[1],
      half: () => !stage.held && p(0) === p(1),
      found: () => !stage.held && u[0] === FOUND[0] && u[1] === FOUND[1],
    },
    solve: { same: put(10, 10), half: put(16, 8), found: put(18, 12) },
  };
});
