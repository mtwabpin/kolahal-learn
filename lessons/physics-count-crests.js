// Wavelength, frequency and speed: a finger stretches the wave, a clock runs for 5 seconds, and the waves that pass a post are counted.
visual('physics-count-crests', (stage) => {
  const SECONDS = 5, POST = 7.3, FROM = 0.5, SPEEDS = [4, 2];
  // The length of a wave in meters, and where one of its crests is. count is the time that was counted, or null.
  let long = 2, kind = 0, crest = POST - 0.5, count = null, waits = false;
  const speed = () => SPEEDS[kind], often = () => speed() / long, waves = () => count * often(), full = () => count === SECONDS;
  const height = (x) => Math.cos((x - crest) / long * TAU);

  const W = 360, H = 224, PIECE = 348 / 36, M = 46, MID = 84, TALL = 27, X = (m) => 8 + m * M, LINE = 146, FLOOR = 186;
  const svg = stage.svg(W, H, 'A wave runs along a rope to the right, past a post. Under it the length of one wave, and a ruler in meters');
  const ends = [0, 1].map(() => svg.add('line', { y1: MID - TALL - 6, y2: LINE, class: 'b dashed' }));
  svg.add('line', { x1: X(POST), x2: X(POST), y1: 38, y2: FLOOR, class: 'c heavy' });
  const rope = svg.add('path', { class: 'a heavy' });
  const beads = [0, 1].map(() => svg.add('circle', { r: 7, class: 'b dot' }));
  const bar = svg.add('path', { class: 'b bold' }), name = svg.add('text', { y: LINE - 10, class: 'b strong middle' });
  const grip = svg.add('circle', { cy: LINE, r: 8, class: 'b grip' }), halo = svg.add('circle', { cy: LINE, r: 14, class: 'b halo' });
  svg.add('line', { x1: X(0), x2: W - 4, y1: FLOOR, y2: FLOOR, class: 'axis' });
  for (let m = 0; m <= 7; m++) {
    svg.add('line', { x1: X(m), x2: X(m), y1: FLOOR, y2: FLOOR + 7, class: 'axis' });
    svg.add('text', { x: X(m) + (m ? 0 : 2), y: FLOOR + 24, class: 'middle' }, m === 7 ? '7 m' : m);
  }
  const said = svg.add('text', { x: W - 6, y: 22, class: 'c strong end' });
  svg.arrow('a bold').to(X(0) + 4, 17, X(0) + 40, 17);
  const goes = svg.add('text', { x: X(0) + 47, y: 22, class: 'a strong' });

  function draw() {
    // A few smooth pieces: many short lines take far longer to paint.
    const y = (px) => MID - TALL * height((px - X(0)) / M), lean = (px) => (y(px + 0.5) - y(px - 0.5)) * PIECE / 3;
    let d = `M${X(0)} ${y(X(0)).toFixed(1)}`;
    for (let px = X(0), to; px < W - 5; px = to) {
      to = px + PIECE;
      d += `C${(px + PIECE / 3).toFixed(1)} ${(y(px) + lean(px)).toFixed(1)} ${(to - PIECE / 3).toFixed(1)} ${(y(to) - lean(to)).toFixed(1)} ${to.toFixed(1)} ${y(to).toFixed(1)}`;
    }
    svg.set(rope, { d });
    [FROM, FROM + long].forEach((m, i) => {
      svg.set(ends[i], { x1: X(m), x2: X(m) });
      svg.set(beads[i], { cx: X(m), cy: MID - TALL * height(m) });
    });
    svg.set(bar, { d: `M${X(FROM)} ${LINE - 7}v14M${X(FROM)} ${LINE}H${X(FROM + long)}` });
    for (const e of [grip, halo]) svg.set(e, { cx: X(FROM + long) });
    svg.set(name, { x: X(FROM + long / 2) }, long < 1.5 ? 'λ' : `λ = ${say(long)} m`);
    svg.set(goes, {}, `${speed()} m/s`);
    svg.set(said, {}, waits ? 'at the next crest …' : count === null ? '' : `${say(count, 1)} s: ${full() ? say(waves(), 1) : Math.floor(waves() + 1e-9)} waves`);
  }
  const motion = stage.motion((s) => {
    const was = crest;
    crest += speed() * s;
    if (waits) {
      // The clock starts when a crest is at the post.
      const k = Math.floor((crest - POST) / long);
      if (k !== Math.floor((was - POST) / long)) { waits = false; count = 0; }
    } else if (count !== null && count < SECONDS) count = Math.min(SECONDS, count + s);
    stage.update();
  });
  const clear = () => { count = null; waits = false; };
  function stretch(to) {
    to = snap(limit(to, 1, 6), 0.5);
    if (to === long) return;
    // The left bead stays as high as it is.
    crest = FROM + (crest - FROM) * to / long;
    long = to;
    clear();
  }
  stage.drawn(draw);
  stage.numbers(() => (full() ? `[c:Frequency] f ${is(often(), 1)} each second` : `λ = ${say(long)} m | Frequency: not counted yet`));
  stage.handle({
    at: () => [X(FROM + long), LINE], way: 'sideways', to: (x) => stretch((x - X(FROM)) / M),
    axes: [{ label: 'Length of a wave', min: 1, max: 6, step: 0.5, get: () => long, set: stretch, say: (n) => `${say(n)} m` }],
  });
  stage.choice({ label: 'The rope', options: ['Tight: 4 m/s', 'Loose: 2 m/s'], get: () => kind, set: (i) => { if (i !== kind) clear(); kind = i; } });
  stage.buttons([[`Count for ${SECONDS} seconds`, () => { clear(); if (stage.calm || !motion.on) count = SECONDS; else waits = true; }]]);
  const solve = (k, l) => () => { kind = k; stretch(l); waits = false; count = SECONDS; stage.update(); };
  return {
    checks: { count: () => full(), one: () => full() && kind === 0 && often() === 1, loose: () => full() && kind === 1 && often() === 1 },
    solve: { count: solve(0, 2), one: solve(0, 4), loose: solve(1, 2) },
  };
});
