// A creature that winds up before it jumps. A finger pulls its body down and to one side, and it leaps the other way: up, and across. The dots are where it would fly.
visual('pictures-moving-windup', (stage) => {
  const W = 360, H = 300, HOME = 180, FEET = 250, REST = 206, STONES = [56, 180, 304], HALF = 35, G = 900, PUSH = 14, EDGE = 155, DEEP = 32, SIDE = 30, GRIP = [-25, 0], BERRY = [180, 86], STEP = 1 / 12;
  let pull = [0, 0], last = null, far = { berry: false, right: false, plain: false }, play = null, was = false;

  /** The flight that a pull of (x, y) gives: the body's places twelve times a second, with the legs working like a spring. */
  function flight([dx, dy]) {
    const vx = -dx * PUSH, vy = dy * PUSH, end = 2 * vy / G;
    return { end, at: (s) => [HOME + vx * s, REST - vy * s + G * s * s / 2], lands: HOME + vx * end, top: vy * vy / 2 / G };
  }
  const stone = (x) => STONES.findIndex((s) => Math.abs(x - s) <= HALF);
  const berry = (f) => { for (let s = 0; s <= f.end; s += 0.005) { const [x, y] = f.at(s); if (Math.hypot(x - BERRY[0], y - 20 - BERRY[1]) < 17) return true; } return false; };

  const svg = stage.svg(W, H, 'A creature on the middle one of three stones in water, and a berry on a twig above it');
  svg.add('path', { d: `M0 272Q15 266 30 272T60 272T90 272T120 272T150 272T180 272T210 272T240 272T270 272T300 272T330 272T360 272V${H}H0Z`, class: 'a area plain' });
  for (const x of STONES) svg.add('path', { d: `M${x - HALF - 5} 290Q${x - HALF - 6} ${FEET} ${x - HALF + 8} ${FEET}H${x + HALF - 8}Q${x + HALF + 6} ${FEET} ${x + HALF + 5} 290Z`, class: 'f solid plain', style: 'fill-opacity:.55' });
  svg.add('path', { d: `M360 30Q270 34 ${BERRY[0]} 50V${BERRY[1] - 10}`, class: 'd bold', style: 'fill:none' });
  svg.add('path', { d: 'M262 36Q250 20 232 22Q240 38 262 36ZM300 32Q296 52 276 54Q280 36 300 32Z', class: 'd solid plain' });
  const fruit = svg.add('circle', { cx: BERRY[0], cy: BERRY[1], r: 11, class: 'c solid plain' });
  const trail = svg.group(), aim = svg.group();
  function creature(g) {
    const legs = g.add('path', { class: 'e heavy', style: 'fill:none;stroke-linecap:round;stroke-linejoin:round' }), body = g.group();
    body.add('path', { d: 'M-3 -23Q-10 -36 -18 -36M3 -23Q5 -38 13 -41', class: 'e bold', style: 'fill:none;stroke-linecap:round' });
    body.add('ellipse', { rx: 24, ry: 25, class: 'e solid plain' });
    body.add('circle', { cx: 11, cy: -8, r: 7, style: 'fill:var(--card);stroke:none' });
    body.add('circle', { cx: 13.5, cy: -8, r: 3, style: 'fill:var(--text);stroke:none' });
    return { root: g.root, body, legs };
  }
  /** Its body at x, y, and its feet on the ground at `foot`, or hanging. A low body is wide. */
  function put(c, x, y, foot) {
    const low = foot === null ? 0 : limit((y - REST) / DEEP, 0, 1), sx = 1 + 0.28 * low, sy = 1 / sx;
    svg.set(c.body.root, { transform: `translate(${round(x, 1)} ${round(y, 1)}) scale(${round(sx, 3)} ${round(sy, 3)})` });
    const leg = (s) => {
      const hip = [x + s * 9, y + 18 * sy];
      if (foot === null) return `M${round(hip[0], 1)} ${round(hip[1], 1)}l${s * 3 - 3} 15h6`;
      const f = [foot + s * 11, FEET - 2], knee = [(hip[0] + f[0]) / 2 + s * 9 * low + 3, (hip[1] + f[1]) / 2];
      return `M${hip.map((v) => round(v, 1)).join(' ')}L${knee.map((v) => round(v, 1)).join(' ')}L${f.join(' ')}h6`;
    };
    svg.set(c.legs, { d: leg(-1) + leg(1) });
  }
  const me = creature(svg.group()), splash = svg.add('path', { class: 'a bold', style: 'fill:none;stroke-linecap:round' });
  const grip = [svg.add('circle', { r: 14, class: 'e halo', style: 'fill:var(--card);fill-opacity:.45' }), svg.add('circle', { r: 8, class: 'e grip' })];

  /** What a jump leaves to be seen, and what it reached. */
  function land(jump) {
    const f = flight(jump.pull);
    last = jump;
    far.berry = jump.wound && berry(f);
    far.right = jump.wound && f.lands > HOME + 20 && stone(f.lands) === 2;
    if (!jump.wound) far.plain = true;
  }
  function leap(wound, p = pull, asked = false) {
    if (p[1] < 3) return;
    const jump = { pull: [...p], wound };
    pull = [0, 0];
    last = null;
    far = { ...far, berry: false, right: false };
    if (stage.calm && !asked) return land(jump); // a button plays it all the same
    play = { jump, s: wound ? -0.5 : -0.35 };
    run.go();
  }
  const run = stage.motion((s) => {
    if (!play) return; // a frame that was on its way when it was stopped
    play.s += s;
    const f = flight(play.jump.pull);
    if (play.s > f.end + 0.6) { const { jump } = play; play = null; run.rest(); land(jump); stage.update(); } else draw();
  }, { go: false, held: false });

  function draw() {
    if (was && !stage.held && pull[1] >= 3) leap(true);
    else if (was && !stage.held) pull = [0, 0];
    was = !!stage.held;
    aim.clear();
    trail.clear();
    let x = HOME + pull[0], y = REST + pull[1], foot = HOME, wet = null;
    if (play) {
      const { jump: { pull: p, wound }, s } = play, f = flight(p);
      if (s < 0) { // it goes down, waits, and pushes off. Without winding up it stands still until it goes
        const down = !wound ? 0 : s < -0.36 ? (s + 0.5) / 0.14 : s < -0.08 ? 1 : -s / 0.08;
        [x, y] = [HOME + p[0] * down, REST + p[1] * down];
      } else if (s < f.end) { [x, y] = f.at(s); foot = null; } else if (stone(f.lands) >= 0) { const sink = Math.max(0, 1 - (s - f.end) / 0.2); [x, y, foot] = [f.lands, REST + 14 * sink, f.lands]; } else { wet = f.lands; [x, y] = [-99, 0]; }
    } else if (pull[1] >= 3) {
      const f = flight(pull);
      for (let s = 0.04; s < f.end; s += 0.05) { const [a, b] = f.at(s); aim.add('circle', { cx: a, cy: b, r: 2.5, class: 'e solid plain' }); }
      aim.add('circle', { cx: f.lands, cy: REST, r: 24, class: 'e dashed', style: 'fill:none' });
    } else if (last) {
      const f = flight(last.pull);
      const old = (a, b, c) => put(creature(trail.group({ opacity: 0.3 })), a, b, c);
      if (last.wound) old(HOME + last.pull[0], REST + last.pull[1], HOME);
      for (let s = STEP; s < f.end; s += STEP) old(...f.at(s), null);
      if (stone(f.lands) > -1) { if (stone(f.lands) !== 1) old(f.lands, REST, f.lands); } else wet = f.lands;
    }
    put(me, x, y, foot);
    svg.set(splash, { d: wet === null ? '' : `M${wet - 12} 264Q${wet - 22} 250 ${wet - 26} 254M${wet} 262V242M${wet + 12} 264Q${wet + 22} 250 ${wet + 26} 254` });
    svg.show(fruit, !(far.berry && last));
    for (const e of grip) { svg.show(e, !play); svg.set(e, { cx: HOME + GRIP[0] + pull[0], cy: REST + GRIP[1] + pull[1] }); }
  }
  /** Down by y, and to the side no farther than it can fly without leaving the picture. */
  const set = (x, y) => {
    if (play) return;
    const down = limit(Math.round(y), 0, DEEP), most = Math.min(SIDE, Math.floor(EDGE / (2 * PUSH * PUSH / G * Math.max(down, 1))));
    pull = [limit(Math.round(x), -most, most), down];
  };
  stage.drawn(draw);
  stage.handle({
    at: () => [HOME + GRIP[0] + pull[0], REST + GRIP[1] + pull[1]], to: (x, y) => set(x - HOME - GRIP[0], y - REST - GRIP[1]),
    axes: [{ label: 'The body, to the side', min: -SIDE, max: SIDE, step: 1, get: () => pull[0], set: (v) => set(v, pull[1]) }, { label: 'The body, down', min: -DEEP, max: 0, step: 1, get: () => -pull[1], set: (v) => set(pull[0], -v), say: (v) => say(-v) }],
  });
  const again = (wound) => () => { if (!play) leap(wound, pull[1] >= 3 ? pull : last?.pull ?? [0, 24], true); };
  stage.buttons([['Jump', again(true)], ['No wind-up', again(false)]]);
  const go = (p, wound = true) => () => { play = null; run.rest(); pull = [0, 0]; land({ pull: p, wound }); stage.update(); };
  const drag = (x, y) => async (f) => { await f.move([HOME + GRIP[0], REST + GRIP[1]], [HOME + GRIP[0] + x, REST + GRIP[1] + y], 1.3); await f.wait(2); };
  return {
    checks: { berry: () => !play && far.berry, right: () => !play && far.right, plain: () => !play && far.plain },
    solve: { berry: go([0, 30]), right: go([-12, 24]), plain: go([-12, 24], false) },
    film: { berry: drag(0, 30), right: drag(-12, 24), plain: async (f) => { await f.press('No wind-up', 2.2); } },
    test: { flight, berry, stone },
  };
});
