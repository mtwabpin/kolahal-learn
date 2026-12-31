// The Doppler effect: a finger drags a siren that sends out rings. An ear at each side hears how often they arrive.
visual('physics-siren-rings', (stage) => {
  const W = 360, H = 300, SPEED = 70, BEAT = 0.4, PITCH = 600, FASTEST = 0.6 * SPEED, KEEP = 16;
  const EARS = [{ x: 24, y: 150 }, { x: W - 24, y: 150 }];
  // The siren, where the finger wants it, the time, and each ring with the time and the place where it began.
  let x = 180, y = 150, goal = [180, 150], t = 0, due = BEAT * 0.5, rings = Array.from({ length: KEEP }, (_, k) => ({ t: -(k + 0.5) * BEAT, x: 180, y: 150 }));
  const arrives = (r, ear) => r.t + Math.hypot(r.x - ear.x, r.y - ear.y) / SPEED;
  /** What an ear hears: how close together the last two rings came in. Also how long ago the last one did. */
  function hears(ear) {
    const i = rings.findIndex((r) => arrives(r, ear) <= t + 1e-9);
    if (i < 0 || !rings[i + 1]) return { pitch: PITCH, ago: 1 };
    return { pitch: Math.round(PITCH * BEAT / (arrives(rings[i], ear) - arrives(rings[i + 1], ear)) / 10) * 10, ago: t - arrives(rings[i], ear) };
  }
  /** Lets s seconds go by. The siren follows the finger, but never faster than 0.6 of the speed of sound. */
  function pass(s, most = FASTEST) {
    for (let left = s; left > 1e-9; left -= 0.02) {
      const d = Math.min(left, 0.02), far = Math.hypot(goal[0] - x, goal[1] - y), step = Math.min(far, most * d);
      if (far) { x += (goal[0] - x) / far * step; y += (goal[1] - y) / far * step; }
      t += d;
      if (t >= due - 1e-9) { rings.unshift({ t: due, x, y }); rings.length = KEEP; due += BEAT; }
    }
  }

  const svg = stage.svg(W, H, 'A siren seen from above, with rings of sound around it, and an ear at each side');
  const cut = svg.add('clipPath', { id: 'siren-edge' });
  cut.append(svg.add('rect', { x: 0, y: 0, width: W, height: H, rx: 12 }));
  const inside = svg.group({ 'clip-path': 'url(#siren-edge)' });
  inside.add('rect', { x: 0, y: 0, width: W, height: H, class: 'f area plain', style: 'fill-opacity:.07' });
  const circles = Array.from({ length: KEEP }, () => inside.add('circle', { class: 'a bold' }));
  const ears = EARS.map((e, i) => {
    const g = svg.group(), side = i ? 'end' : '', tx = i ? W - 8 : 8;
    g.add('path', { d: 'M-7 -4c2 -13 16 -12 15 0c0 8 -6 10 -7 16c-1 6 -7 5 -8 0', class: 'f bold', transform: `translate(${e.x} ${e.y - 4})${i ? '' : ' scale(-1 1)'}` });
    return { hit: g.add('circle', { cx: e.x, cy: e.y, r: 17, class: 'b bold' }), value: g.add('text', { x: tx, y: e.y + 38, class: `b strong ${side}` }), word: g.add('text', { x: tx, y: e.y + 56, class: side }) };
  });
  const grip = svg.add('circle', { r: 9, class: 'e grip' }), halo = svg.add('circle', { r: 15, class: 'e halo' });

  let let_go = false;
  function draw() {
    // Without animations time goes by while the finger moves, and a little when it lets go.
    if (stage.calm && let_go && !stage.held) { let_go = false; pass(1); }
    circles.forEach((c, i) => {
      const r = rings[i], wide = r ? (t - r.t) * SPEED : 0;
      svg.set(c, { cx: r?.x, cy: r?.y, r: Math.max(0, wide), style: `stroke-opacity:${limit(1 - wide / 420, 0.15, 1).toFixed(2)}` });
    });
    EARS.forEach((e, i) => {
      const { pitch, ago } = hears(e);
      svg.set(ears[i].value, {}, `${pitch === PITCH ? '' : '≈ '}${pitch} Hz`);
      svg.set(ears[i].word, {}, pitch > PITCH * 1.03 ? 'higher' : pitch < PITCH * 0.97 ? 'lower' : 'as sent');
      svg.set(ears[i].hit, { style: `stroke-opacity:${limit(1 - ago / 0.25, 0, 1).toFixed(2)}` });
    });
    for (const e of [grip, halo]) svg.set(e, { cx: x, cy: y });
  }
  stage.motion((s) => { pass(s); stage.update(); }, { held: false });
  function move(px, py) {
    const was = goal;
    goal = [limit(px, 52, W - 52), limit(py, 24, H - 24)];
    if (stage.calm) { let_go = true; pass(Math.hypot(goal[0] - was[0], goal[1] - was[1]) / (SPEED * 0.4), SPEED * 0.4); }
  }
  stage.drawn(draw);
  stage.numbers(() => `The siren sends **${PITCH} Hz** all the time`);
  stage.handle({
    at: () => [x, y], to: move,
    axes: [
      { label: 'The siren, to the right', min: 52, max: W - 52, step: 8, get: () => Math.round(goal[0]), set: (n) => move(n, goal[1]), say: (n) => say(n - 180) },
      { label: 'The siren, down', min: 24, max: H - 24, step: 8, get: () => Math.round(goal[1]), set: (n) => move(goal[0], n), say: (n) => say(n - 150) },
    ],
  });
  /** From rest at one place to another, and s seconds in all: for the tests. */
  const drive = (from, to, s) => () => {
    [x, y] = from;
    goal = to;
    rings = Array.from({ length: KEEP }, (_, k) => ({ t: due - (k + 1) * BEAT, x, y }));
    pass(s);
    let_go = false;
    stage.update();
  };
  return {
    checks: { front: () => hears(EARS[1]).pitch >= 900, behind: () => hears(EARS[1]).pitch <= 450, both: () => EARS.every((e) => hears(e).pitch <= 560) },
    solve: { front: drive([110, 150], [290, 150], 4), behind: drive([250, 150], [70, 150], 3.6), both: drive([180, 150], [180, 30], 4.2) },
  };
});
