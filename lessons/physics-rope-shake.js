// A wave on a rope: a finger shakes the left end. Each piece does later what the hand did, and only goes up and down.
visual('physics-rope-shake', (stage) => {
  const W = 360, H = 226, MID = 108, LEFT = 30, MOST = 62, SPEED = 110, DX = 2, CELLS = 166, GAP = 10, RED = 16, FAR = RED * GAP;
  // past[k] is how high the hand was when what is now k steps along the rope left it. hand is where the finger wants it, now where it is.
  let past = Array(CELLS).fill(0), rest = 0, hand = 0, now = 0, run = 0, top = 0, touched = false;
  const height = (far) => { const k = Math.max(0, (far - rest) / DX), i = Math.floor(k); return far < rest ? now : past[Math.min(i, CELLS - 1)] * (1 - k + i) + past[Math.min(i + 1, CELLS - 1)] * (k - i); };
  /** The highest places of the rope that are hills of their own, as distances from the hand. */
  const crests = () => past.flatMap((y, k) => (k > 3 && k < CELLS - 3 && y > 9 && y > past[k - 1] && y >= past[k + 1] && y > past[k - 3] && y > past[k + 3] - 1e-9 ? [k * DX + rest] : []));
  const red = () => height(FAR);
  const quiet = () => !hand && Math.abs(now) < 0.2 && past.every((y) => Math.abs(y) < 0.3);

  /** Lets s seconds go by, in small steps. */
  function pass(s) {
    for (let left = s; left > 1e-9; left -= 0.008) {
      const d = Math.min(left, 0.008);
      // Nobody holds it: the hand goes back to the middle.
      if (!stage.held && !shaking) hand = Math.abs(hand) < 0.3 ? 0 : hand * Math.exp(-d / 0.1);
      if (shaking) hand = shaking(run / SPEED);
      now += (hand - now) * (1 - Math.exp(-d / 0.03));
      run += SPEED * d;
      for (rest += SPEED * d; rest >= DX; rest -= DX) { past.unshift(now); past.pop(); }
      // Only what this hand sent counts, not the hill that was there at the start.
      if (run > FAR) top = Math.max(top, red());
    }
  }
  let shaking = null;

  const svg = stage.svg(W, H, 'A rope of many pieces. Its left end is in your hand. One piece is red');
  svg.add('line', { x1: LEFT, x2: W - 4, y1: MID, y2: MID, class: 'f dashed' });
  svg.add('path', { d: `M${LEFT + FAR} ${MID - MOST - 8}V${MID + MOST + 8}`, class: 'c dashed' });
  svg.add('path', { d: `M${LEFT + FAR - 5} ${MID - MOST - 3}l5 -6l5 6M${LEFT + FAR - 5} ${MID + MOST + 3}l5 6l5 -6`, class: 'c bold' });
  svg.add('text', { x: W - 34, y: 20, class: 'e strong end' }, 'the wave');
  svg.arrow('e bold').to(W - 30, 15, W - 6, 15);
  const line = svg.add('path', { class: 'a bold', style: 'stroke-opacity:.45' });
  const pieces = Array.from({ length: 33 }, (_, i) => (i === RED ? null : svg.add('circle', { r: 4, class: 'a solid plain' })));
  const special = svg.add('circle', { r: 8, class: 'c dot' });
  const apart = svg.group(), bar = apart.add('path', { class: 'b bold' }), many = apart.add('text', { y: H - 4, class: 'b strong middle' });
  const grip = svg.add('circle', { cx: LEFT, r: 8, class: 'e grip' }), halo = svg.add('circle', { cx: LEFT, r: 14, class: 'e halo' });

  const space = () => { const c = crests(); return c.length > 1 ? Math.min(...c.slice(1).map((x, i) => x - c[i])) : null; };
  function draw() {
    // Without animations time goes by when the finger moves, and what was sent runs on when it lets go.
    if (stage.calm && !stage.held && !shaking && hand) pass(1.9);
    let d = '';
    for (let far = 0; far <= 328; far += 3) d += `${far ? 'L' : 'M'}${LEFT + far} ${(MID - height(far)).toFixed(1)}`;
    svg.set(line, { d });
    pieces.forEach((p, i) => { if (p) svg.set(p, { cx: LEFT + i * GAP, cy: MID - height(i * GAP) }); });
    svg.set(special, { cx: LEFT + FAR, cy: MID - red() });
    for (const e of [grip, halo]) svg.set(e, { cy: MID - now });
    const c = crests(), s = space();
    svg.show(apart, s !== null);
    if (s !== null) {
      const i = c.slice(1).findIndex((x, k) => x - c[k] === s), [p, q] = [LEFT + c[i], LEFT + c[i + 1]], y = H - 28;
      svg.set(bar, { d: `M${p} ${y - 6}v12M${p} ${y}H${q}M${q} ${y - 6}v12` });
      svg.set(many, { x: limit((p + q) / 2, 70, W - 70) }, `${Math.round(s / GAP)} pieces apart`);
    }
  }
  const motion = stage.motion((s) => {
    pass(s);
    if (quiet()) motion.rest();
    stage.update();
  }, { go: false, held: false });
  function move(y) {
    y = limit(y, -MOST, MOST);
    touched = true;
    if (stage.calm) { const d = Math.abs(y - hand) / 260; hand = y; pass(d); } else { hand = y; if (!motion.on) motion.go(); }
  }
  // One hill on its way, to look at before the first touch.
  past = past.map((_, k) => { const u = (k * DX - 40) / 84; return u > 0 && u < 1 ? 46 * Math.sin(u * Math.PI) ** 2 : 0; });
  stage.drawn(draw);
  stage.handle({
    at: () => [LEFT, MID - now], way: 'upright', to: (x, y) => move(MID - y),
    axes: [{ label: 'Your hand, up or down', min: -MOST, max: MOST, step: 1, get: () => Math.round(hand), set: move, say: (n) => `${say(n)}` }],
  });
  /** A hand that moves by itself for s seconds: for the tests. */
  const shake = (f, s) => () => {
    [past, rest, hand, now, run, top, touched] = [Array(CELLS).fill(0), 0, 0, 0, 0, 0, true];
    shaking = f;
    pass(s);
    [shaking, hand] = [null, 0];
    motion.rest();
    stage.update();
  };
  /** For the film: a finger on the end goes up and down once for each time in starts, by the film's clock. */
  const shakes = async (film, starts, long, high) => {
    const all = starts.at(-1) + long, end = [LEFT, MID];
    let began = null;
    const up = (t) => { const from = starts.find((s) => t > s && t < s + long); return from === undefined ? 0 : high * Math.sin((t - from) / long * Math.PI) ** 2; };
    // The finger is where the hand is.
    Object.defineProperty(end, 1, { get: () => MID - (began === null ? 0 : up((performance.now() - began) / 1000)) });
    // Held all the way, so that the hand doesn't sink back between two pictures.
    // A little longer than the shaking, as a film that is quicker shortens the move.
    await film.move(end, end, all * 1.2, (x, y) => { began ??= performance.now(); stage.held = true; film.stage.parts[0].set([MID - y]); });
    stage.held = false;
    stage.update();
  };
  return {
    checks: {
      passed: () => touched && !stage.held && top > 15 && Math.abs(red()) < 3,
      two: () => touched && run > 60 && crests().length >= 2 && crests()[1] < run,
      close: () => touched && run > 60 && space() !== null && crests()[1] < run && space() <= 80,
    },
    solve: {
      passed: shake((t) => (t < 0.7 ? 48 * Math.sin(t / 0.7 * Math.PI) ** 2 : 0), 2.35),
      two: shake((t) => 42 * Math.sin(t * TAU / 1.25), 3.6),
      close: shake((t) => 42 * Math.sin(t * TAU / 0.62), 3.7),
    },
    film: {
      passed: async (film) => {
        await shakes(film, [0], 0.6, 48);
        await film.wait(2);
      },
      two: async (film) => {
        await shakes(film, [0, 1], 0.5, 46);
        await film.wait(0.6);
      },
      close: async (film) => {
        await shakes(film, [0, 0.6], 0.42, 44);
        await film.wait(0.8);
      },
    },
  };
});
