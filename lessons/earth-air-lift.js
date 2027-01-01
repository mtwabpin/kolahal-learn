// A parcel of air is lifted and let go. It cools by 9.8 °C for each km, and by less in a cloud, where its water gives off heat. If it is warmer than the air around, it goes on rising.
// The air around: 24 °C at the ground and 6.8 °C less for each km, up to 11 km. A warmer ground stirs the lowest part, where it then falls by 9.8 °C for each km.
visual('earth-air-lift', (stage) => {
  const W = 360, H = 318, TOP = 12, DEW = [-10, 14], LAPSE = 6.8, COLD = 11;
  let ground = 24, damp = 0, up = 0, goal = null, last = null; // up: height in km; goal: where it goes by itself; last: the last time it was let go

  // ---- The numbers ----
  const around = (z) => { const t = 24 - LAPSE * Math.min(z, COLD); return ground >= 24 ? Math.max(t, ground - 9.8 * z) : z >= 0.8 ? t : ground + (24 - LAPSE * 0.8 - ground) * z / 0.8; };
  const base = () => 0.125 * (ground - DEW[damp]); // km: where the cloud begins
  const press = (z) => 1013 * (1 - 0.0225577 * z) ** 5.2559, vapor = (t) => 6.112 * Math.exp(17.67 * t / (t + 243.5)); // hPa
  let table = [], made = '';
  /** The parcel's temperature at all heights, in steps of 20 m. */
  function inside(z) {
    const key = `${ground} ${damp}`;
    if (key !== made) {
      made = key;
      table = [ground];
      for (let i = 1; i <= TOP * 50; i++) {
        const t = table[i - 1], h = (i - 0.5) / 50;
        if (h < base()) { table.push(t - 9.8 / 50); continue; }
        const e = vapor(t), r = 0.622 * e / (press(h) - e), k = t + 273.15;
        table.push(t - 9.81 * (1 + 2.5e6 * r / (287 * k)) / (1004 + 2.5e6 ** 2 * r / (461.5 * k * k)) * 1000 / 50);
      }
    }
    const i = limit(z * 50, 0, TOP * 50), a = Math.floor(i), b = Math.min(TOP * 50, a + 1);
    return table[a] + (table[b] - table[a]) * (i - a);
  }
  const warmer = (z) => inside(z) - around(z);
  /** Where a parcel comes to rest that is let go at z. */
  function rests(z) {
    const SAME = 0.08;
    if (warmer(z) > -SAME) { let h = z; while (h < TOP && warmer(h + 0.02) > -SAME) h += 0.02; if (h > z + 0.1) return Math.min(h, TOP); }
    if (warmer(z) < -SAME) { let h = z; while (h > 0 && warmer(h) < -SAME) h -= 0.02; return Math.max(0, h); }
    return z;
  }

  const svg = stage.svg(W, H, 'Curves of temperature against height for the air around and for a parcel, and beside them the parcel in the sky');
  const plot = stage.plot({ svg, x: [-60, 35], y: [0, TOP], box: [34, 12, 236, 290], xStep: 20, yStep: 2, xSay: (v) => `${say(v)}°`, ySay: () => '' });
  for (let z = 2; z <= 12; z += 2) svg.add('text', { x: 28, y: plot.Y(z) + (z === 12 ? 9 : 4), class: 'end' }, z === 12 ? 'km' : String(z));
  const env = plot.points([], 'a bold'), own = plot.points([], 'c bold');
  const level = plot.inside.add('path', { class: 'f dashed' }), dots = ['a', 'c'].map((c) => svg.add('circle', { r: 6, class: `${c} dot` }));
  const SKY = [254, 354], MID = 304, Y = plot.Y, clip = svg.add('clipPath', { id: 'air-lift' });
  clip.append(svg.add('rect', { x: SKY[0], y: 12, width: 100, height: 290, rx: 12 }));
  const sky = svg.group({ 'clip-path': 'url(#air-lift)' });
  sky.add('rect', { x: SKY[0], y: 0, width: 100, height: 302, class: 'a area plain', style: 'fill-opacity:.16' });
  sky.add('rect', { x: SKY[0], y: Y(0), width: 100, height: 20, class: 'd area plain', style: 'fill-opacity:.7' });
  const cloud = sky.add('path', { style: 'fill:var(--text);fill-opacity:.28;stroke:none' }), line = sky.add('path', { style: 'stroke:var(--text);stroke-opacity:.5;stroke-dasharray:3 5' });
  const ball = sky.add('circle', { cx: MID, r: 15, class: 'c area', style: 'fill-opacity:.55' }), drops = sky.add('path', { style: 'stroke:var(--text);stroke-width:3' });
  const force = svg.arrow('e heavy'), halo = svg.add('circle', { cx: MID, r: 20, class: 'e halo' });
  const heights = Array.from({ length: 61 }, (_, i) => i / 5);
  let top = 0;
  function draw() {
    env.redo(heights.map((z) => [around(z), z]));
    own.redo(heights.map((z) => [inside(z), z]));
    svg.set(level, { d: `M${plot.left} ${Y(up)}H${plot.right}` });
    [around(up), inside(up)].forEach((t, i) => svg.set(dots[i], { cx: plot.X(t), cy: Y(up) }));
    const y = Y(up), d = warmer(up), b = base();
    svg.set(ball, { cy: y });
    svg.set(halo, { cy: y });
    const wet = up > b;
    svg.set(drops, { d: wet ? [[-6, -4], [4, -7], [0, 2], [-5, 7], [7, 5]].map(([p, q]) => `M${MID + p} ${y + q}h.1`).join('') : '' });
    top = Math.max(up, 0);
    const roof = Y(top) - 12, foot = Y(b), tall = foot - roof;
    svg.set(line, { d: b < TOP ? `M${SKY[0]} ${foot}H${SKY[1]}` : '' });
    svg.set(cloud, { d: wet && tall > 14 ? (() => { const n = Math.max(1, Math.round(tall / 26)), e = tall / n; let l = `M${MID - 26} ${foot}`, r = ''; for (let i = 0; i < n; i++) { l += `q-18 ${-e / 2} 0 ${-e}`; r += `q18 ${e / 2} 0 ${e}`; } return `${l}q26 -16 52 0${r}Z`; })() : '' });
    force.show(false);
    if (Math.abs(d) > 0.08) { const s = Math.sign(d), l = 12 + Math.min(Math.abs(d), 8) * 3; force.to(MID + 32, y - s * 6, MID + 32, limit(y - s * (6 + l), 4, 300), 12); }
  }
  stage.drawn(draw);
  const motion = stage.motion((s) => {
    if (goal === null) { motion.rest(); return; }
    const gap = goal - up, go = s * (1.2 + Math.abs(gap) * 1.1);
    if (Math.abs(gap) <= go) { up = goal; last = { ...last, done: true }; goal = null; motion.rest(); } else up += Math.sign(gap) * go;
    stage.update();
  }, { go: false });
  const free = () => {
    goal = rests(up);
    last = { from: up, to: goal, damp, done: false };
    if (stage.calm || Math.abs(goal - up) < 0.03) { up = goal; last.done = true; goal = null; } else motion.go();
  };
  const words = () => { const d = warmer(up); return Math.abs(d) <= 0.08 ? 'as warm as the air around' : `**${say(Math.abs(d), 1)} °C** ${d > 0 ? 'warmer' : 'colder'} than around`; };
  stage.numbers(() => `${say(up, 1)} km up: [c:parcel] ${say(inside(up), 0)} °C | ${words()}`);
  const lift = (z) => { goal = null; motion.rest(); last = null; up = limit(snap(z, 0.1), 0, TOP - 0.5); };
  stage.handle({
    at: () => [MID, Y(up)], way: 'upright', to: (_, y) => lift(plot.yAt(y)),
    axes: [{ label: 'Height of the parcel', min: 0, max: TOP - 0.5, step: 0.1, get: () => up, set: lift, say: (v) => `${say(v, 1)} kilometers, ${words().replace(/\*/g, '')}` }],
  });
  stage.slider({ label: 'Air at the ground', color: 'e', min: 16, max: 32, step: 1, get: () => ground, set: (v) => { ground = v; lift(0); }, say: (v) => `${v} °C` });
  stage.choice({ label: 'How much water is in the air', options: ['Dry air', 'Damp air'], get: () => damp, set: (i) => { damp = i; lift(0); } });
  stage.buttons([['Let go', free]]);
  const ended = (f) => () => !stage.held && !!last?.done && f(last);
  const solve = (g, w, z) => () => { ground = g; damp = w; goal = null; motion.rest(); up = z; goal = rests(z); last = { from: z, to: goal, damp: w, done: true }; up = goal; goal = null; stage.update(); };
  const film = (g, w, z) => async (f) => { if (damp !== w) await f.set(2, w); if (ground !== g) await f.set(1, g); if (up !== z) await f.set(0, z); await f.press('Let go', 3.4); };
  return {
    checks: { back: ended((l) => !l.damp && l.from >= 2 && l.to < l.from - 1), cloud: ended((l) => l.damp && l.from >= 0.5 && l.to >= l.from + 2), alone: ended((l) => l.damp && l.from <= 0.3 && l.to >= 6) },
    solve: { back: solve(24, 0, 3), cloud: solve(24, 1, 4), alone: solve(31, 1, 0) },
    film: { back: film(24, 0, 3), cloud: film(24, 1, 4), alone: film(31, 1, 0) },
  };
});
