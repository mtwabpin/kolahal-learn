// A clothesline that is pulled tight by hand, through a loop in the line, or through a loop with wheels. The pull in the line is the sum of the
// three strands at the loop, and each bend takes a share by friction: e to the friction times half a turn. The sag follows from weight and pull.
visual('things-knot-line-pulley', (stage) => {
  const W = 360, H = 292, LX = 26, TOP = 62, EYE = 236, HOOK = 326, METER = 52, SPAN = 4, WEIGHT = 30, MOST = 100, LEAST = 10, WAYS = ['By hand', 'Rope loop', 'Wheels'];
  const BEND = [1, Math.exp(0.25 * Math.PI), Math.exp(0.05 * Math.PI)];
  let way = 0, hand = 20;
  /** The pulls in the strands: the hand's, the one that comes back from the hook, and the one that goes to it. */
  const strands = () => (way ? [hand, hand / BEND[way], hand / BEND[way] ** 2] : [hand]);
  const pull = () => strands().reduce((a, b) => a + b, 0), sag = () => WEIGHT * SPAN / (8 * pull()); // in meters
  const svg = stage.svg(W, H, 'A clothesline between two posts, pulled tight on the right');
  svg.add('path', { d: 'M4 262H356', class: 'd heavy' });
  svg.add('path', { d: `M${LX - 4} 262V${TOP - 14}M${HOOK + 10} 262V${TOP - 14}`, class: 'f heavy', style: 'stroke-width:8' });
  svg.add('path', { d: `M${HOOK + 8} ${TOP}H${HOOK - 2}`, class: 'f heavy' });
  const shirts = [0.2, 0.5, 0.8].map((at, i) => ({ at, e: svg.add('path', { class: `${'bda'[i]} area` }) }));
  const line = svg.add('path', { class: 'e', style: 'stroke-width:4' }), legs = svg.add('path', { class: 'e', style: 'stroke-width:4' }), last = svg.add('path', { class: 'a', style: 'stroke-width:4' });
  const wheels = [0, 1].map(() => svg.add('circle', { r: 8, class: 'f solid', style: 'fill:var(--card);stroke-width:3' })), eye = svg.add('circle', { r: 7, class: 'e', style: 'stroke-width:4' });
  const arrow = svg.arrow('c bold'), dip = svg.add('path', { class: 'f dashed' }), dipText = svg.add('text', { y: 30, class: 'middle strong' });
  const halo = svg.add('circle', { r: 14, class: 'a halo' }), grip = svg.add('circle', { r: 8, class: 'a grip' });
  // The hand pulls down to the right from the loop, or down from the hook.
  const from = () => (way ? [EYE, TOP + 9] : [HOOK - 8, TOP + 3]), to_ = () => { const l = 68 + hand * 0.72; return way ? [EYE + l * 0.42, TOP + 9 + l * 0.91] : [HOOK - 8 - l * 0.34, TOP + 3 + l * 0.94]; };
  function draw() {
    const s = sag() * METER, end = way ? EYE - 7 : HOOK - 8, mid = (LX + EYE) / 2, a = EYE - LX;
    // A parabola between the post and the loop. By hand the last piece runs on straight.
    const y = (x) => TOP + s * (1 - ((x - mid) / (a / 2)) ** 2);
    svg.set(line, { d: `M${LX} ${TOP}Q${mid} ${round(TOP + 2 * s, 1)} ${EYE} ${TOP}${way ? '' : `H${end}`}` });
    for (const { at, e } of shirts) {
      const x = LX + a * at, t = y(x) + 1;
      svg.set(e, { d: `M${round(x - 11, 1)} ${round(t, 1)}h22l9 13l-8 6l-5 -6v36h-14v-36l-5 6l-8 -6Z` });
    }
    svg.show(dip, s > 7);
    svg.set(dip, { d: `M${LX + 4} ${TOP}H${EYE - 8}` });
    svg.set(dipText, { x: mid, class: `${sag() < 0.1 ? 'd' : 'c'} middle strong` }, `sags ${say(sag() * 100, 0)} cm`);
    for (const e of [legs, eye]) svg.show(e, way > 0);
    const r = way === 2 ? 10 : 7;
    svg.set(legs, { d: `M${EYE + 7} ${TOP - 3}L${HOOK - 6} ${TOP - r}A${r} ${r} 0 0 1 ${HOOK - 6} ${TOP + r}L${EYE + 2} ${TOP + 5}` });
    svg.set(eye, { cx: EYE, cy: TOP });
    svg.show(wheels[0], way === 2);
    svg.show(wheels[1], true);
    svg.set(wheels[0], { cx: EYE, cy: TOP });
    svg.set(wheels[1], { cx: HOOK - 6, cy: TOP, r: way === 2 ? 8 : 5 });
    const [fx, fy] = from(), [hx, hy] = to_();
    svg.set(last, { d: `M${fx} ${fy}L${round(hx, 1)} ${round(hy, 1)}` });
    const l = Math.hypot(hx - fx, hy - fy), u = [(hx - fx) / l, (hy - fy) / l];
    arrow.to(hx + u[0] * 17, hy + u[1] * 17, hx + u[0] * (22 + hand * 0.22), hy + u[1] * (22 + hand * 0.22));
    for (const g of [halo, grip]) svg.set(g, { cx: hx, cy: hy });
  }
  const set = (v) => { hand = limit(snap(v, 5), LEAST, MOST); };
  stage.drawn(draw);
  stage.numbers(() => `[a:Your hand ${hand} N] | [e:line ${say(Math.round(pull()), 0)} N]`);
  stage.handle({ at: to_, to: (x, y) => { const [a, b] = from(), d = way ? [0.42, 0.91] : [-0.34, 0.94]; set((((x - a) * d[0] + (y - b) * d[1]) - 68) / 0.72); }, axes: [{ label: 'How hard the hand pulls, in newtons', min: LEAST, max: MOST, step: 5, get: () => hand, set, say: (v) => `${v} newtons` }] });
  stage.choice({ label: 'How the line is pulled', options: WAYS, get: () => way, set: (i) => { if (way !== i) hand = 20; way = i; } });
  const full = (k) => () => way === k && hand === MOST && !stage.held, solve = (k) => () => { way = k; hand = MOST; stage.update(); };
  const film = (k) => async (f) => { if (way !== k) await f.press(WAYS[k]); await f.set(0, MOST); await f.wait(0.5); };
  return { checks: { hand: full(0), loop: full(1), wheels: full(2) }, solve: { hand: solve(0), loop: solve(1), wheels: solve(2) }, film: { hand: film(0), loop: film(1), wheels: film(2) } };
});
