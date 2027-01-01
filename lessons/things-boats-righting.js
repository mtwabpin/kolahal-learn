// A boat seen from the front. The finger leans it by its mast, and moves a heavy weight up and down in it. The water pushes up at the middle of what is under water, which is calculated from the shape of the hull.
visual('things-boats-righting', (stage) => {
  // The hull, in meters from the point amidships where the water reaches when it stands upright: x to the right, y down.
  const HULL = [[-1.25, -0.5], [-1.2, -0.05], [-1, 0.22], [-0.55, 0.38], [0, 0.42], [0.55, 0.38], [1, 0.22], [1.2, -0.05], [1.25, -0.5], [0.5, -0.66], [-0.5, -0.66]];
  const DEG = TAU / 360, OWN = -0.2, SHARE = 0.5, MAST = 2.45, M = 50; // where the boat's own weight is, the part of all weight that can be moved, the mast, units for a meter
  let lean = 15, weight = -0.3, speed = 0, far = 15, ended = null, busy = false;
  const middle = () => OWN * (1 - SHARE) + weight * SHARE;
  const turn = ([x, y], a = lean) => { const [c, s] = [Math.cos(a * DEG), Math.sin(a * DEG)]; return [x * c - y * s, x * s + y * c]; };
  /** What of the hull, leaned by [a], is below the height [h]: its corners. */
  function below(a, h) {
    const list = HULL.map((p) => turn(p, a)), out = [];
    list.forEach((p, i) => { const q = list[(i + 1) % list.length]; if (p[1] >= h) out.push(p); if ((p[1] >= h) !== (q[1] >= h)) { const t = (h - p[1]) / (q[1] - p[1]); out.push([p[0] + (q[0] - p[0]) * t, h]); } });
    return out;
  }
  const size = (list) => { let a = 0, x = 0, y = 0; list.forEach((p, i) => { const q = list[(i + 1) % list.length], k = p[0] * q[1] - q[0] * p[1]; a += k / 2; x += (p[0] + q[0]) * k / 6; y += (p[1] + q[1]) * k / 6; }); return a ? [Math.abs(a), x / a, y / a] : [0, 0, 0]; };
  const NEEDS = size(below(0, 0))[0];
  /** How the boat lies in the water at a lean: the height of the surface seen from the boat's middle, and the middle of what is under water. */
  function lies(a) {
    let [lo, hi] = [-2, 2];
    for (let k = 0; k < 30; k++) { const m = (lo + hi) / 2; if (size(below(a, m))[0] > NEEDS) lo = m; else hi = m; }
    const wet = below(a, lo), [, x, y] = size(wet);
    return { h: lo, wet, x, y };
  }
  /** How far to the side the water's push is from the weight: above 0 it turns the boat on over to the right. */
  const arm = (a) => turn([0, middle()], a)[0] - lies(a).x;
  function step(s) {
    for (let t = 0; t < s; t += 0.01) { speed += (arm(lean) * 900 - speed * 2.4) * 0.01; lean += speed * 0.01; }
    while (lean > 180) lean -= 360;
    while (lean < -180) lean += 360;
    if (Math.abs(speed) < 0.6 && Math.abs(arm(lean)) < 0.004) { busy = false; speed = 0; ended = Math.abs(lean) > 120 ? 'over' : Math.abs(lean) < 12 ? 'up' : 'aslant'; if (ended === 'up' && Math.abs(lean) < 1) lean = 0; }
  }

  const W = 360, H = 308, CX = 180, SEA = 168;
  const svg = stage.svg(W, H, 'A boat seen from the front in the water, with its weight pulling down and the water pushing up');
  svg.add('rect', { x: 0, y: SEA, width: W, height: H - SEA, class: 'a area plain', style: 'fill-opacity:.14' });
  const boat = svg.group(), wet = svg.add('path', { class: 'a area plain', style: 'fill-opacity:.55' });
  boat.add('path', { d: `M0 ${-0.66 * M}V${-MAST * M}`, class: 'f heavy' });
  boat.add('path', { d: `M${HULL.map(([x, y]) => `${x * M} ${y * M}`).join('L')}Z`, class: 'f area bold' });
  boat.add('path', { d: `M0 ${-0.6 * M}V${1.55 * M}`, class: 'f', style: 'stroke-width:7;stroke-opacity:.55' });
  svg.add('path', { d: `M0 ${SEA}H${W}`, class: 'a bold' });
  const lead = svg.add('path', { class: 'c area bold' });
  const up = svg.arrow('a heavy'), down = svg.arrow('c heavy'), gap = svg.add('path', { class: 'b heavy' }), upLine = svg.add('path', { class: 'a dashed' }), downLine = svg.add('path', { class: 'c dashed' });
  const [upDot, downDot] = ['a', 'c'].map((c) => svg.add('circle', { r: 5.5, class: `${c} dot` }));
  const upText = svg.add('text', { y: 283, class: 'a strong middle' }, 'water'), downText = svg.add('text', { class: 'c strong middle' }, 'weight');
  const halos = ['e', 'c'].map((c) => svg.add('circle', { r: 14, class: `${c} halo` })), grips = ['e', 'c'].map((c) => svg.add('circle', { r: 8, class: `${c} grip` }));
  const says = [0, 1].map((i) => svg.add('text', { x: 8, y: 20 + i * 19, class: i ? '' : 'strong' }));
  let now = null, lift = 0;
  const put = (p) => { const [x, y] = turn(p); return [CX + x * M, lift + y * M]; };
  function draw() {
    now = lies(lean);
    lift = SEA - now.h * M; // the boat's own middle in the drawing
    boat.root.setAttribute('transform', `translate(${CX} ${round(lift, 2)}) rotate(${round(lean, 2)})`);
    svg.set(wet, { d: `M${now.wet.map(([x, y]) => `${round(CX + x * M, 1)} ${round(lift + y * M, 1)}`).join('L')}Z` });
    const g = put([0, middle()]), b = [CX + now.x * M, lift + now.y * M], w = put([0, weight]), apart = Math.abs(g[0] - b[0]);
    svg.set(lead, { transform: `translate(${w.map((v) => round(v, 1)).join(' ')}) rotate(${round(lean, 1)})`, d: 'M-19 0C-19 -11 -10 -13 0 -13S19 -11 19 0S10 13 0 13S-19 11 -19 0Z' });
    // The two forces are equal, so their arrows are equally long.
    down.to(...g, g[0], g[1] + 64, 13);
    up.to(...b, b[0], b[1] - 64, 13);
    for (const [e, p] of [[downDot, g], [upDot, b]]) svg.set(e, { cx: p[0], cy: p[1] });
    svg.set(upLine, { d: `M${round(b[0], 1)} ${round(b[1], 1)}V262` });
    svg.set(downLine, { d: `M${round(g[0], 1)} ${round(g[1] + 64, 1)}V262` });
    const close = apart < 62, [l, r] = [Math.min(g[0], b[0]), Math.max(g[0], b[0])], c = (l + r) / 2, [tl, tr] = close ? [c - 31, c + 31] : [l, r];
    svg.set(gap, { d: apart > 2 ? `M${round(l, 1)} 262H${round(r, 1)}` : '' });
    svg.set(upText, { x: b[0] < g[0] ? tl : tr });
    svg.set(downText, { x: b[0] < g[0] ? tr : tl, y: 283 });
    for (const e of [upText, downText]) svg.show(e, Math.abs(lean) < 150); // upside down the mast is there
    const top = put([0, -MAST]);
    for (const e of [halos[0], grips[0]]) svg.set(e, { cx: top[0], cy: top[1] });
    for (const e of [halos[1], grips[1]]) svg.set(e, { cx: w[0], cy: w[1] });
    const turns = arm(lean) * Math.sign(lean || 1), still = Math.abs(lean) < 1.5 || Math.abs(turns) < 0.004;
    const words = busy ? [turns > 0 ? 'it tips over' : 'it comes back', ''] : ended === 'over' ? ['upside down', 'pull the mast to lift it'] : ended === 'up' && far >= 15 ? ['upright again', `after ${Math.round(far)}°`] : still ? ['in balance', ''] : turns < 0 ? ['these two turn', 'it back up'] : ['these two turn', 'it over'];
    svg.set(says[0], { class: `${turns > 0.004 && !still || ended === 'over' ? 'c' : 'd'} strong` }, words[0]);
    svg.set(says[1], {}, words[1]);
  }
  stage.drawn(draw);
  stage.numbers(() => `Leans by **${Math.round(Math.abs(lean))}°** | The [c:weight] and the push of the [a:water] are [b:${Math.round(Math.abs(arm(lean)) * 100)} cm] apart`);
  const run = stage.motion((s) => { step(s * 1.6); if (busy) draw(); else { run.rest(); stage.update(); } }, { go: false });
  const tilt = (v) => { lean = limit(Math.round(v), -180, 180); far = Math.abs(lean); speed = 0; busy = false; ended = null; };
  const letGo = () => { if (busy || ended) return; far = Math.abs(lean); busy = true; speed = 0; if (stage.calm) { for (let k = 0; k < 4000 && busy; k++) step(0.02); } else run.go(); };
  const shift = (v) => { weight = limit(snap(v, 0.05), -0.55, 1.45); if (ended !== 'over') ended = null; };
  stage.handle({
    at: () => put([0, -MAST]), to: (x, y) => { if (Math.hypot(x - CX, y - lift) > 15) tilt(Math.atan2(x - CX, lift - y) / DEG); },
    axes: [{ label: 'The top of the mast', min: -180, max: 180, step: 1, get: () => lean, set: tilt, say: (v) => `${Math.round(v)} degrees from upright` }],
  });
  stage.handle({
    at: () => put([0, weight]), to: (x, y) => { const a = -lean * DEG; shift(((x - CX) * Math.sin(a) + (y - lift) * Math.cos(a)) / M); },
    axes: [{ label: 'The heavy weight, up and down in the boat', min: -0.55, max: 1.45, step: 0.05, get: () => weight, set: shift, say: (v) => `${Math.round(-v * 100)} centimeters over the water line` }],
  });
  stage.buttons([['Let go', letGo], ['Upright', () => { run.rest(); tilt(0); }]]);
  const settle = (w, a) => () => { run.rest(); weight = w; tilt(a); busy = true; for (let k = 0; k < 4000 && busy; k++) step(0.02); stage.update(); };
  const film = (w, a) => async (f) => { if (ended === 'over') await f.press('Upright'); if (weight !== w) await f.set(1, w); await f.set(0, a); await f.wait(0.3); await f.press('Let go', 3); };
  return {
    checks: { back: () => ended === 'up' && far >= 25, over: () => ended === 'over', keel: () => ended === 'up' && far >= 90 && weight >= 1.3 },
    solve: { back: settle(-0.3, 30), over: settle(-0.55, 75), keel: settle(1.45, 100) },
    film: { back: film(-0.3, 30), over: film(-0.55, 75), keel: film(1.45, 100) },
  };
});
