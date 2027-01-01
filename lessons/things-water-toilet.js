// A toilet cut open: a tank with a float that shuts the water off, and a bowl with a bend that empties it once it is full of water.
visual('things-water-toilet', (stage) => {
  const LEAST = 2, MOST = 7, BOWL = 2.5; // liters: what the float allows in the tank, and what stands in the bowl above the lip of the bend
  const WEIR = 227, LIP = 271, PER = (LIP - WEIR) / BOWL, FULL = 10.4; // units: the top of the bend's floor, its lower lip, height for a liter; so high over the bend the pipe is full
  let set = 3, tank = set, bowl = BOWL, plug = false, pulls = false, busy = false, last = null, paper = [0, 1, 2, 3].map(() => 0), time = 0;
  const level = () => LIP - bowl * PER, over = () => Math.max(0, WEIR - level());
  /** What runs over the bend, liters a second: a little as over a dam, or all that a full pipe pulls. */
  const away = () => (pulls ? 3.2 : 1.6 * (over() / 10) ** 1.5);
  const falls = () => (plug ? 2.6 * Math.sqrt(Math.max(tank, 0) / MOST) : 0);
  const filling = () => busy && tank < set - 1e-6;
  function step(s) {
    for (let left = Math.min(s, 0.1); left > 0; left -= 0.01) {
      const dt = 0.01, down = falls(), fill = filling() ? (plug ? 0.15 : 2) : 0;
      time += dt;
      bowl += (down + (plug ? 0 : fill * 0.55) - away()) * dt; // a thin hose lets a part of the new water into the bowl
      tank = Math.min(tank + (fill - down) * dt, Math.max(set, tank));
      if (tank <= 0.12) plug = false;
      if (!pulls && over() >= FULL) { pulls = true; last.took = true; }
      if (pulls) paper = paper.map((p, k) => p + dt * (p > 0 || time > last.since + k * 0.2 ? 0.95 : 0));
      else last.since = time;
      if (pulls && bowl <= 0) { pulls = false; bowl = 0; }
      if (!plug && !filling() && over() < 0.4) { busy = false; bowl = Math.min(bowl, BOWL); return; }
    }
  }

  const W = 360, H = 330, BASE = 117, UNIT = 12.5, BALL = 274, yOf = (v) => BASE - v * UNIT;
  // The bend: points along the middle of the pipe, and its two edges.
  const KNOTS = [[122, 236], [122, 252], [128, 274], [150, 284], [173, 268], [188, 232], [210, 214], [231, 232], [236, 268], [236, 300], [236, 336]], R = 13;
  const mid = [];
  for (let i = 1; i < KNOTS.length - 2; i++) for (let k = 0; k < 8; k++) {
    const t = k / 8, at = (n) => { const [a, b, c, d] = [-1, 0, 1, 2].map((o) => KNOTS[i + o][n]); return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3); };
    mid.push([at(0), at(1)]);
  }
  mid.push([236, 300], [236, 330]);
  const edge = (side) => mid.map(([x, y], i) => { const a = mid[Math.max(0, i - 1)], b = mid[Math.min(mid.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [x - side * R * (b[1] - a[1]) / l, y + side * R * (b[0] - a[0]) / l]; });
  const lower = edge(1), upper = edge(-1), line = (list) => list.map(([x, y]) => `${round(x, 1)} ${round(y, 1)}`).join('L'), TOP = mid.reduce((best, p, i) => (i > 20 && p[1] < mid[best][1] ? i : best), 21);
  const tube = (from, to) => `M${line(lower.slice(from, to))}L${line(upper.slice(from, to).reverse())}Z`;
  const LEFT = `C34 205 104 200 ${round(lower[0][0])} 250`, RIGHT = `M${round(upper[0][0])} 250C138 212 184 214 186 152`;

  const svg = stage.svg(W, H, 'A toilet cut open from the side: a tank with a float, a bowl below it, and a bent pipe behind the bowl');
  const clip = `bowl${Stage.count = (Stage.count ?? 0) + 1}`, cut = svg.add('clipPath', { id: clip });
  for (const d of [`M34 152${LEFT}L${round(lower[0][0])} 268H${round(upper[0][0])}V250${RIGHT.replace(/^M[^C]*/, '')}Z`, tube(0, TOP + 1)]) cut.append(svg.add('path', { d }));
  const standing = svg.add('rect', { x: 20, width: 240, height: 180, class: 'a area plain', 'clip-path': `url(#${clip})` });
  const pulled = svg.add('path', { d: tube(12, mid.length), class: 'a area plain' }), runs = svg.add('path', { d: `M${line(lower.slice(TOP).map(([x, y]) => [x + 3, y - 2]))}`, class: 'a' });
  const inTank = svg.add('rect', { x: 196, width: 148, class: 'a area plain' }), top = svg.add('path', { class: 'a bold' }), surface = svg.add('path', { class: 'a bold', 'clip-path': `url(#${clip})` });
  const falling = svg.add('path', { d: 'M213 122V132Q213 142 196 145Q184 148 180 176Q174 200 146 214', class: 'a' });
  svg.add('path', { d: 'M4 320H222M250 320H356', class: 'axis' });
  // Porcelain.
  svg.add('path', { d: `M30 152H34${LEFT}L${line(lower)}`, class: 'f heavy' });
  svg.add('path', { d: `${RIGHT}M${line(upper)}`, class: 'f heavy' });
  svg.add('path', { d: `M${round(upper[0][0])} 250L${line([upper[0]])}`, class: 'f heavy' });
  svg.add('path', { d: 'M194 12V119H203M223 119H346V12M203 119V128Q203 136 190 138M223 119V136Q222 150 200 153L186 154', class: 'f heavy' });
  // In the tank: the plug on its chain, the pipe that takes too much, the valve with arm and float.
  const stopper = svg.add('path', { class: 'f solid' }), chain = svg.add('path', { class: 'f' });
  svg.add('path', { d: 'M237 24V112Q237 118 226 121', class: 'f', style: 'stroke-width:5;stroke-opacity:.45' });
  svg.add('path', { d: 'M358 30H332', class: 'f', style: 'stroke-width:9' });
  svg.add('path', { d: 'M326 22h12v16h-12z', class: 'f solid' });
  const hose = svg.add('path', { d: 'M326 24C300 8 250 4 238 24', class: 'f' }), fresh = svg.add('path', { class: 'a bold' });
  const arm = svg.add('path', { class: 'e heavy' }), halo = svg.add('circle', { cx: BALL, r: 15, class: 'e halo' }), ball = svg.add('circle', { cx: BALL, r: 10, class: 'e grip' });
  const floatName = svg.add('text', { x: BALL + 19, class: 'e' }, 'float');
  svg.add('text', { x: 258, y: 214 }, 'the bend');
  svg.add('path', { d: 'M254 210L228 213', class: 'f' });
  const scraps = paper.map(() => svg.add('path', { d: 'M-6 -4L5 -5L7 3L-5 5Z', class: 'b dot' }));
  const words = svg.add('text', { x: 20, y: 30, class: 'strong' }), more = svg.add('text', { x: 20, y: 50 });

  const spot = (p) => { const at = limit(p, 0, 1) * (mid.length - 1), i = Math.min(Math.floor(at), mid.length - 2), t = at - i; return [0, 1].map((n) => mid[i][n] + (mid[i + 1][n] - mid[i][n]) * t); };
  function draw() {
    const y = level(), t = yOf(tank), open = filling();
    svg.set(standing, { y });
    svg.set(surface, { d: `M20 ${round(y)}H${y < WEIR ? 210 : 200}` });
    svg.show(pulled, pulls);
    if (pulls) svg.set(pulled, { d: tube(Math.max(mid.findIndex((p, i) => i > 16 && p[1] < y) - 1, 12), mid.length) });
    svg.show(runs, !pulls && over() > 0.3);
    svg.set(runs, { style: `stroke-width:${round(1 + over() * 0.7, 1)}` });
    svg.set(inTank, { y: t, height: BASE - t });
    svg.set(top, { d: `M196 ${round(t)}H344` });
    svg.show(falling, falls() > 0.05);
    svg.set(falling, { style: `stroke-width:${round(2 + falls() * 4, 1)};stroke-opacity:.6` });
    const lift = plug ? 20 : 0;
    svg.set(stopper, { d: `M204 ${115 - lift}H222L218 ${121 - lift}H208Z` });
    svg.set(chain, { d: `M213 ${115 - lift}L213 8M206 7h14` });
    svg.set(arm, { d: `M332 34L300 ${round(34 + (open ? limit((t - yOf(set)) * 0.35, 2, 16) : 0))}L${BALL} ${round(t)}` });
    for (const e of [halo, ball]) svg.set(e, { cy: t });
    svg.show(halo, !busy);
    svg.set(floatName, { y: limit(t + 19, 50, 112) }); // below the surface, so that no line goes through it
    svg.show(fresh, open);
    svg.set(fresh, { d: `M334 40V${round(t)}` });
    svg.set(hose, { class: open ? 'a bold' : 'f' });
    paper.forEach((p, k) => {
      const wide = Math.max(0, WEIR + 10 - y) * 0.5, [x, h] = p > 0 ? spot(p) : [123 + (k - 1.5) * (8 + wide * 0.5), y - 2 + (k % 2) * 3];
      svg.show(scraps[k], p < 1);
      svg.set(scraps[k], { transform: `translate(${round(x, 1)} ${round(h, 1)}) rotate(${k * 70 + p * 300})` });
    });
    const say_ = !last ? ['', ''] : pulls ? ['The bend is full:', 'it pulls the bowl empty'] : busy && plug ? (last.took ? ['The bowl is empty:', 'air got into the bend'] : ['Water comes down', 'and runs over the bend']) : busy ? ['The tank fills up', 'until the float shuts it'] : last.took ? [`${say(last.used)} L: all gone`, 'the full bend pulled it out'] : [`${say(last.used)} L: too little`, 'it ran over, the paper stayed'];
    svg.set(words, {}, say_[0]);
    svg.set(more, {}, say_[1]);
  }
  stage.drawn(draw);
  stage.numbers(() => `The [e:float] shuts the water off at **${say(set)} liters**`);
  const fit = (v) => { if (busy) return; set = limit(snap(v, 0.5), LEAST, MOST); tank = set; };
  stage.handle({
    at: () => [BALL, yOf(tank)], way: 'upright', to: (_, y) => fit((BASE - y) / UNIT),
    axes: [{ label: 'The float', min: LEAST, max: MOST, step: 0.5, get: () => set, set: fit, say: (v) => `${say(v)} liters` }],
  });
  const run = stage.motion((s) => { step(s * 1.25); if (!busy) { run.rest(); stage.update(); } else draw(); }, { go: false });
  function flush() {
    if (busy) return;
    Object.assign(last = {}, { used: set, took: false, since: 0 });
    [busy, plug, time, paper] = [true, true, 0, paper.map(() => 0)];
    if (stage.calm) { for (let k = 0; k < 2000 && busy; k++) step(0.1); } else run.go();
  }
  stage.buttons([['Flush', flush]]);
  const ended = (f) => () => !busy && last !== null && f(last);
  const go = (v) => () => { run.rest(); busy = plug = pulls = false; bowl = BOWL; fit(v); flush(); for (let k = 0; k < 2000 && busy; k++) step(0.1); stage.update(); };
  const film = (v) => async (m) => { if (set !== v) await m.set(0, v); await m.press('Flush', 6); };
  return {
    checks: { little: ended((l) => !l.took), whole: ended((l) => l.took), least: ended((l) => l.took && l.used === 4.5) },
    solve: { little: go(3), whole: go(6.5), least: go(4.5) },
    film: { little: film(3), whole: film(6.5), least: film(4.5) },
  };
});
