// A swarm without a leader: sixty birds, each of which looks only at its seven nearest neighbors and follows three rules. Sliders say how strong each rule is,
// and a finger flies a falcon into the flock. The sky has no edge: who leaves on one side comes back on the other.
visual('biology-behavior-swarm', (stage) => {
  const W = 360, H = 292, N = 60, NEAR = 7, SPEED = 46, FEAR = 62;
  const rule = { apart: 0.5, same: 0, together: 0 };
  const hawk = { x: 316, y: 44, a: 2.6 };
  let seed = 7, scared = false, calmed = false, since = 0, shown = { same: 0, largest: 0, close: 0 };
  const chance = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }; // the same flock each time
  const birds = Array.from({ length: N }, () => ({ x: chance() * W, y: chance() * H, a: chance() * TAU }));

  // ---- The rules ----

  const wrap = (d, size) => d - size * Math.round(d / size);
  const gap = (p, q) => [wrap(q.x - p.x, W), wrap(q.y - p.y, H)];
  /** Where a bird wants to fly, from its seven nearest neighbors, and from the falcon when it is near. */
  function wish(p) {
    const near = birds.filter((q) => q !== p).map((q) => { const [dx, dy] = gap(p, q); return { a: q.a, dx, dy, d: Math.hypot(dx, dy) + 1e-6 }; }).sort((m, n) => m.d - n.d).slice(0, NEAR);
    let [x, y] = [Math.cos(p.a), Math.sin(p.a)], [mx, my] = [0, 0];
    for (const n of near) {
      x += rule.same * 1.2 * Math.cos(n.a) / NEAR;
      y += rule.same * 1.2 * Math.sin(n.a) / NEAR;
      mx += n.dx / NEAR;
      my += n.dy / NEAR;
      if (n.d < 16) { const k = rule.apart * 2.2 * (1 - n.d / 16) / n.d; x -= k * n.dx; y -= k * n.dy; }
    }
    const m = Math.hypot(mx, my), k = rule.together * 0.9 * Math.min(1, m / 30) / (m || 1), [hx, hy] = gap(hawk, p), h = Math.hypot(hx, hy) + 1e-6, flee = h < FEAR ? 5 * (1 - h / FEAR) / h : 0;
    return [x + k * mx + flee * hx, y + k * my + flee * hy];
  }
  function step(dt) {
    const wishes = birds.map(wish);
    birds.forEach((p, i) => {
      const turn = wrap(Math.atan2(wishes[i][1], wishes[i][0]) - p.a, TAU);
      p.a += limit(turn, -1, 1) * Math.min(1, 5 * dt) + (chance() - 0.5) * 2.2 * Math.sqrt(dt); // no bird flies exactly as it wants
      p.x = (p.x + SPEED * Math.cos(p.a) * dt + W) % W;
      p.y = (p.y + SPEED * Math.sin(p.a) * dt + H) % H;
    });
    const close = birds.filter((p) => Math.hypot(...gap(hawk, p)) < 40).length;
    if (stage.held && close >= 3) scared = true;
    calmed = scared && !stage.held;
  }
  /** How much they fly the same way (0 to 1), how many are in the largest flock, and how many pairs nearly touch. */
  function measure() {
    const same = Math.hypot(birds.reduce((s, p) => s + Math.cos(p.a), 0), birds.reduce((s, p) => s + Math.sin(p.a), 0)) / N;
    const head = birds.map((_, i) => i), of = (i) => (head[i] === i ? i : (head[i] = of(head[i]))), size = {};
    let close = 0;
    for (let i = 0; i < N; i++) for (let j = 0; j < i; j++) { const d = Math.hypot(...gap(birds[i], birds[j])); if (d < 34) head[of(i)] = of(j); if (d < 6) close++; }
    for (let i = 0; i < N; i++) size[of(i)] = (size[of(i)] ?? 0) + 1;
    return { same, largest: Math.max(...Object.values(size)), close };
  }
  const settle = (seconds) => { for (let t = 0; t < seconds; t += 1 / 30) step(1 / 30); shown = measure(); };

  // ---- The drawing ----

  const g = stage.canvas(W, H, 'Sixty birds in the sky, and a falcon');
  const shape = (x, y, a, size) => { const [c, s] = [Math.cos(a) * size, Math.sin(a) * size], to = (u, v) => [x + u * c - v * s, y + u * s + v * c]; g.beginPath(); g.moveTo(...to(1.3, 0)); g.lineTo(...to(-0.6, 1.1)); g.lineTo(...to(-0.2, 0)); g.lineTo(...to(-0.6, -1.1)); g.closePath(); g.fill(); };
  function draw() {
    g.clear();
    g.globalAlpha = 0.16;
    g.fillStyle = stage.color('a');
    g.beginPath(); g.roundRect(2, 2, W - 4, H - 4, 14); g.fill();
    g.globalAlpha = 1;
    g.save();
    g.beginPath(); g.roundRect(2, 2, W - 4, H - 4, 14); g.clip();
    g.fillStyle = stage.color('text');
    for (const p of birds) for (const dx of p.x < 8 ? [0, W] : p.x > W - 8 ? [0, -W] : [0]) for (const dy of p.y < 8 ? [0, H] : p.y > H - 8 ? [0, -H] : [0]) shape(p.x + dx, p.y + dy, p.a, 5.5);
    g.restore();
    // The falcon, and around it how near it may come before they flee.
    g.strokeStyle = g.fillStyle = stage.color('c');
    g.globalAlpha = 0.45; g.lineWidth = 1.5; g.setLineDash([3, 5]);
    g.beginPath(); g.arc(hawk.x, hawk.y, 20, 0, TAU); g.stroke();
    g.setLineDash([]); g.globalAlpha = 1;
    shape(hawk.x, hawk.y, hawk.a, 13);
  }
  shown = measure();
  stage.drawn(draw);
  stage.numbers(() => `Same way: **${Math.round(shown.same * 100)}%** | largest flock: **${shown.largest} of ${N}**`);
  const put = (x, y) => { const [u, v] = [limit(x, 24, W - 24), limit(y, 24, H - 24)], d = Math.hypot(u - hawk.x, v - hawk.y); if (d > 1.5) hawk.a = Math.atan2(v - hawk.y, u - hawk.x); [hawk.x, hawk.y] = [u, v]; if (stage.calm) settle(0.1); };
  stage.handle({ at: () => [hawk.x, hawk.y], to: put, axes: [
    { label: 'Falcon, from left to right', min: 24, max: W - 24, step: 4, get: () => hawk.x, set: (v) => put(v, hawk.y), say: (v) => `${Math.round(v / W * 100)}%` },
    { label: 'Falcon, from top to bottom', min: 24, max: H - 24, step: 4, get: () => hawk.y, set: (v) => put(hawk.x, v), say: (v) => `${Math.round(v / H * 100)}%` }] });
  // With the animations off, a change shows the flock as it is half a minute later.
  const slider = (label, color, name) => stage.slider({ label, color, min: 0, max: 1, step: 0.25, get: () => rule[name], set: (v) => { rule[name] = v; if (stage.calm) settle(30); }, say: (v) => (v ? `${v * 100}%` : 'off') });
  slider('1. Keep a distance', 'b', 'apart');
  slider('2. Fly the same way as the others', 'd', 'same');
  slider('3. Stay near the others', 'a', 'together');
  stage.motion((s) => {
    step(s);
    draw();
    since += s;
    if (since > 0.4) { since = 0; shown = measure(); stage.update(); }
  }, { held: false });
  const set = (apart, same, together) => Object.assign(rule, { apart, same, together });
  const go = (act) => () => { act(); stage.update(); };
  /** Goes on until it is so: the flock is one of chance, and comes together at one time or another. */
  const until = (is) => { for (let k = 0; k < 120; k++) { settle(1); if (is()) return; } };
  const aligned = () => rule.same > 0 && !rule.together && shown.same >= 0.85, flock = () => rule.apart > 0 && rule.same > 0 && rule.together > 0 && shown.same >= 0.8 && shown.largest >= 50;
  return {
    checks: { same: aligned, flock, falcon: () => calmed && rule.together > 0 && rule.same > 0 },
    solve: {
      same: go(() => { set(0.5, 1, 0); until(aligned); }), flock: go(() => { set(0.5, 1, 1); until(flock); }),
      falcon: go(() => { set(0.5, 1, 1); const p = birds[0]; [hawk.x, hawk.y] = [limit(p.x, 24, W - 24), limit(p.y, 24, H - 24)]; scared = calmed = true; settle(1); [hawk.x, hawk.y] = [316, 44]; }),
    },
    film: {
      // The falcon is carried into the middle of the flock, held there while they scatter, and taken away again.
      falcon: async (film) => {
        set(0.5, 1, 1);
        settle(6);
        const p = birds[0];
        await film.set(0, limit(p.x, 24, W - 24), limit(p.y, 24, H - 24));
        await film.wait(1.2);
        await film.set(0, 316, 44);
      },
    },
  };
});
