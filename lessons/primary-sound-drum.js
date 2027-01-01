// A drum with rice on it: a stick is pulled up and let go, the skin trembles and the rice jumps. A hand on the skin stops both, and the sound.
visual('primary-sound-drum', (stage) => {
  const W = 360, H = 312, SKIN = 216, L = 96, R = 264, MID = 180, REST = 176, HIGH = 44, HEAD = 11, AWAY = [318, 120];
  // The rice jumps half as high as the stick came down. The line is for the second task.
  const JUMP = 0.5, LINE = SKIN - 62, FADE = 5;
  // jump: how high the rice jumps now. It is what is left of the trembling.
  let stick = REST, jump = 0, falling = false, from = REST, speed = 0, back = false, struck = false, best = 0, stopped = false, t = 0.1;
  const hand = { x: AWAY[0], y: AWAY[1] };
  const touching = () => hand.y > SKIN - 30 && hand.x > L - 8 && hand.x < R + 8;
  const swing = () => 11 * Math.sqrt(jump / 80);

  function hit() {
    struck = true;
    stopped = false;
    jump = touching() ? 1.5 : Math.max(jump, (SKIN - HEAD - from) * JUMP);
    best = touching() ? best : Math.max(best, jump);
    [falling, back, speed] = [false, true, 0];
  }
  function drop(y) {
    [from, stick, falling, back, speed] = [y, y, true, false, 0];
    if (stage.calm) { hit(); back = false; stick = REST; } else motion.go();
  }

  const svg = stage.svg(W, H, 'A drum with grains of rice on its skin, a stick over it and a hand beside it');
  const arcs = [1, 2, 3, 4].flatMap((k) => [-1, 1].map((s) => ({ k, e: svg.add('path', { class: 'e bold', d: `M${MID + s * (92 + 18 * k)} ${SKIN - 26 - 9 * k}q${s * (10 + 3 * k)} ${26 + 9 * k} 0 ${52 + 18 * k}` }) })));
  svg.add('path', { d: `M${L} ${SKIN}L${L + 12} 296Q${MID} 308 ${R - 12} 296L${R} ${SKIN}Z`, class: 'a area' });
  let zigzag = `M${L + 2} ${SKIN + 12}`;
  for (let k = 1; k <= 8; k++) zigzag += `L${L + 4 + k * 20} ${k % 2 ? 290 : SKIN + 12}`;
  svg.add('path', { d: zigzag, class: 'a' });
  svg.add('line', { x1: L - 6, x2: R + 6, y1: LINE, y2: LINE, class: 'd dashed bold' });
  const ghosts = [-1, 1].map(() => svg.add('path', { class: 'a dashed' })), skin = svg.add('path', { class: 'a heavy' });
  // Each grain has its place, its own height of the full jump, and where it is in its jump.
  const grains = Array.from({ length: 15 }, (_, k) => ({ x: L + 15 + k * 9.9, part: 0.62 + 0.38 * ((k * 0.618) % 1), at: (k * 0.382) % 1, e: svg.add('ellipse', { rx: 4.6, ry: 2.6, class: 'b solid plain' }) }));
  const rod = svg.add('path', { class: 'f', style: 'stroke-width:7' }), head = svg.add('circle', { cx: MID, r: HEAD, class: 'c grip' }), ring = svg.add('circle', { cx: MID, r: 18, class: 'c halo' });
  const hint = svg.arrow('c dashed');
  const palm = svg.group();
  palm.add('path', { d: 'M-25 2q-1 -11 10 -11h17q3 -11 9 -9q5 2 1 11q11 1 13 8q1 11 -10 12h-30q-10 -1 -10 -11Z', class: 'd solid', style: 'stroke:var(--card);stroke-width:2' });
  palm.add('path', { d: 'M-24 -1h11M-25 4h12', style: 'stroke:var(--card)' });
  palm.add('circle', { r: 29, class: 'd halo' });

  const bow = (by, x) => SKIN + by * Math.sin(Math.PI * (x - L) / (R - L));
  const sheet = (by) => `M${L} ${SKIN}Q${MID} ${SKIN + 2 * by} ${R} ${SKIN}`;
  function draw() {
    const s = swing(), now = stage.calm ? s * 0.6 : s * Math.sin(t * 46);
    svg.set(skin, { d: sheet(now) });
    ghosts.forEach((e, i) => { svg.show(e, s > 1); svg.set(e, { d: sheet(i ? s : -s) }); });
    for (const g of grains) { const up = jump < 1 ? 0 : 4 * g.at * (1 - g.at) * jump * g.part; svg.set(g.e, { cx: g.x, cy: bow(now, g.x) - 4 - up, transform: up > 2 ? `rotate(${round(g.at * 300)} ${round(g.x)} ${round(bow(now, g.x) - 4 - up)})` : null }); }
    for (const { k, e } of arcs) { const loud = Math.sqrt(jump / 80) * 4.4 - k + 1; svg.show(e, loud > 0.15); svg.set(e, { style: `stroke-opacity:${round(limit(loud, 0, 1))}` }); }
    svg.set(rod, { d: `M${MID} ${stick}l58 -34` });
    for (const e of [head, ring]) svg.set(e, { cy: stick });
    hint.to(MID, stick - 22, MID, HIGH + 14);
    if (struck || stick < REST) hint.show(false);
    svg.set(palm.root, { transform: `translate(${round(hand.x, 1)} ${round(hand.y, 1)})` });
  }
  const motion = stage.motion((s) => {
    t += s;
    if (falling) {
      speed += 1500 * s;
      stick = Math.min(stick + speed * s, SKIN - HEAD);
      if (stick >= SKIN - HEAD) hit();
    } else if (back) {
      stick = Math.max(REST, stick - 260 * s);
      if (stick <= REST) back = false;
    }
    if (jump > 0) {
      jump *= touching() ? Math.exp(-s * 14) : Math.exp(-s / FADE);
      if (jump < 0.8) jump = 0;
      for (const g of grains) g.at = (g.at + s / (0.16 + 0.055 * Math.sqrt(jump * g.part))) % 1;
    }
    if (!falling && !back && jump === 0) motion.rest();
    stage.update();
  }, { go: false, held: false });
  const moved = (x, y) => {
    [hand.x, hand.y] = [limit(x, 32, W - 32), limit(y, 34, SKIN - 12)];
    // It has to stop something: a drum at rest doesn't count.
    if (touching() && jump > 8) { stopped = true; if (stage.calm) jump = 0; }
  };
  stage.drawn(draw);
  stage.numbers(() => `The skin: **${jump > 0 ? 'trembles' : 'rests'}** | Sound: **${jump > 48 ? 'loud' : jump > 0 ? 'quiet' : 'none'}**`);
  let lifted = false;
  stage.handle({
    at: () => [MID, stick], way: 'upright', to: (_, y) => { [falling, back, lifted] = [false, false, true]; stick = limit(y, HIGH, SKIN - HEAD - 6); },
    axes: [{ label: 'Let the stick fall from', min: 20, max: 160, step: 10, get: () => snap(SKIN - HEAD - from, 10), set: (n) => drop(SKIN - HEAD - n), say: (n) => `${n} up` }],
  });
  // Let go: then it falls.
  stage.again.push(() => { if (lifted && !stage.held) { lifted = false; drop(stick); } });
  stage.handle({
    at: () => [hand.x, hand.y], to: moved,
    axes: [
      { label: 'Hand, from left to right', min: 40, max: 320, step: 10, get: () => hand.x, set: (x) => moved(x, hand.y) },
      { label: 'Hand, from the top down', min: 40, max: SKIN - 12, step: 12, get: () => hand.y, set: (y) => moved(hand.x, y), say: () => (touching() ? 'on the drum' : 'over the drum') },
    ],
  });
  const strike = (y) => { [hand.x, hand.y] = AWAY; from = y; stick = REST; hit(); back = false; if (!stage.calm) motion.go(); stage.update(); };
  return {
    checks: { strike: () => struck && jump > 0, high: () => best * 0.95 > SKIN - LINE, stop: () => stopped && touching() && jump < 1 },
    solve: { strike: () => strike(110), high: () => strike(50), stop: () => { strike(70); moved(214, SKIN - 12); jump = 0; stage.update(); } },
    film: {
      strike: async (film) => { await film.move([MID, stick], [MID, 112], 0.9); await film.wait(1.3); },
      high: async (film) => { await film.move([MID, stick], [MID, 48], 1.1); await film.wait(1.6); },
      stop: async (film) => { await film.move([MID, stick], [MID, 70], 0.8); await film.wait(0.8); await film.move([hand.x, hand.y], [214, SKIN - 12], 1); await film.wait(1); },
    },
  };
});
