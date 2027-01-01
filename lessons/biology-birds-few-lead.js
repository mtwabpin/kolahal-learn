// Forty birds that follow the three rules of a flock: keep a distance, fly as the neighbors do, stay near them. A few of them also know a direction. A finger
// pulls the flag to where they want to go, a slider says how many know it, and the flock is seen to follow, though no bird can tell who knows.
visual('biology-birds-few-lead', (stage) => {
  const W = 360, H = 292, N = 40, NEAR = 7, SPEED = 46, KNOW = 0.9, FAST = 2.6, RX = 152, RY = 118, CX = W / 2, CY = H / 2;
  let know = 0, flag = -90, seed = 11, share = 0, good = 0, from = null, turned = 0, few = 0;
  const chance = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }; // the same flock each time
  const birds = Array.from({ length: N }, () => ({ x: CX + (chance() - 0.5) * 150, y: CY + (chance() - 0.5) * 120, a: 0.1 + (chance() - 0.5) * 0.7 }));

  // ---- The rules ----

  const wrap = (d, size) => d - size * Math.round(d / size), goal = () => flag / 360 * TAU;
  function wish(p, knows) {
    const near = birds.filter((q) => q !== p).map((q) => { const dx = wrap(q.x - p.x, W), dy = wrap(q.y - p.y, H); return { a: q.a, dx, dy, d: Math.hypot(dx, dy) + 1e-6 }; }).sort((m, n) => m.d - n.d).slice(0, NEAR);
    let [x, y, mx, my] = [Math.cos(p.a), Math.sin(p.a), 0, 0];
    for (const n of near) {
      x += 1.2 * Math.cos(n.a) / NEAR;
      y += 1.2 * Math.sin(n.a) / NEAR;
      mx += n.dx / NEAR;
      my += n.dy / NEAR;
      if (n.d < 16) { const k = 1.1 * (1 - n.d / 16) / n.d; x -= k * n.dx; y -= k * n.dy; }
    }
    const m = Math.hypot(mx, my), k = 0.9 * Math.min(1, m / 30) / (m || 1);
    return [x + k * mx + (knows ? KNOW * Math.cos(goal()) : 0), y + k * my + (knows ? KNOW * Math.sin(goal()) : 0)];
  }
  function step(dt) {
    const wishes = birds.map((p, i) => wish(p, i < know));
    birds.forEach((p, i) => {
      const turn = wrap(Math.atan2(wishes[i][1], wishes[i][0]) - p.a, TAU);
      p.a += limit(turn, -1, 1) * Math.min(1, 5 * dt) + (chance() - 0.5) * 1.6 * Math.sqrt(dt); // no bird flies exactly as it wants
      p.x = (p.x + SPEED * Math.cos(p.a) * dt + W) % W;
      p.y = (p.y + SPEED * Math.sin(p.a) * dt + H) % H;
    });
    // The share that flies toward the flag, give or take 45 degrees, and for how long it has been most of them.
    const now = birds.filter((p) => Math.cos(p.a - goal()) > Math.SQRT1_2).length / N;
    share += (now - share) * Math.min(1, dt * 1.5);
    good = share >= 0.7 && now >= 0.7 ? good + dt : 0;
  }
  const settle = (seconds) => { for (let t = 0; t < seconds; t += 1 / 30) step(1 / 30); };

  // ---- The drawing ----

  const g = stage.canvas(W, H, 'Forty birds in the sky, some of which know the way, and a flag at the edge of the sky');
  const at = () => [CX + RX * Math.cos(goal()), CY + RY * Math.sin(goal())];
  function shape(x, y, a, size) { const [c, s] = [Math.cos(a) * size, Math.sin(a) * size], to = (u, v) => [x + u * c - v * s, y + u * s + v * c]; g.beginPath(); g.moveTo(...to(1.3, 0)); g.lineTo(...to(-0.6, 1.1)); g.lineTo(...to(-0.2, 0)); g.lineTo(...to(-0.6, -1.1)); g.closePath(); g.fill(); }
  function draw() {
    g.clear();
    g.globalAlpha = 0.16;
    g.fillStyle = stage.color('a');
    g.beginPath(); g.roundRect(2, 2, W - 4, H - 4, 14); g.fill();
    g.globalAlpha = 1;
    g.save();
    g.beginPath(); g.roundRect(2, 2, W - 4, H - 4, 14); g.clip();
    birds.forEach((p, i) => {
      for (const dx of p.x < 9 ? [0, W] : p.x > W - 9 ? [0, -W] : [0]) for (const dy of p.y < 9 ? [0, H] : p.y > H - 9 ? [0, -H] : [0]) {
        g.fillStyle = stage.color(i < know ? 'c' : 'text');
        shape(p.x + dx, p.y + dy, p.a, i < know ? 7.5 : 5.5);
      }
    });
    g.restore();
    // The flag, and a faint arrow toward it.
    const [x, y] = at(), c = Math.cos(goal()), s = Math.sin(goal());
    g.strokeStyle = g.fillStyle = stage.color('b');
    g.globalAlpha = 0.5; g.lineWidth = 1.5; g.setLineDash([3, 5]);
    g.beginPath(); g.moveTo(CX + 34 * c, CY + 34 * s); g.lineTo(x - 22 * c, y - 22 * s); g.stroke();
    g.setLineDash([]);
    g.beginPath(); g.arc(x, y, 17, 0, TAU); g.stroke();
    g.globalAlpha = 1; g.lineWidth = 3;
    g.beginPath(); g.moveTo(x - 5, y + 11); g.lineTo(x - 5, y - 11); g.stroke();
    g.beginPath(); g.moveTo(x - 5, y - 11); g.lineTo(x + 10, y - 6); g.lineTo(x - 5, y - 1); g.closePath(); g.fill();
  }
  stage.drawn(draw);
  stage.numbers(() => `[c:${know} of ${N}] know the way | **${Math.round(share * 100)}%** fly toward the [b:flag]`);
  const pull = (a) => {
    const to = ((Math.round(a / 5) * 5) % 360 + 540) % 360 - 180;
    from ??= flag;
    if (to === flag) return;
    flag = to;
    good = share = 0;
    if (Math.abs(((flag - from) % 360 + 540) % 360 - 180) >= 60) { turned = know; few = know; }
    if (stage.calm) settle(30);
  };
  stage.handle({ at, to: (x, y) => pull(Math.atan2((y - CY) / RY, (x - CX) / RX) / TAU * 360), axes: [{ label: 'Direction of the flag', min: -180, max: 180, step: 5, get: () => flag, set: pull, say: (v) => `${v}°` }] });
  // A new number of birds that know: from here on the flag has to be pulled again for a task that asks for it.
  const tell = (v) => { if (v === know) return; know = v; from = flag; turned = few = 0; good = 0; if (stage.calm) settle(30); };
  stage.slider({ label: 'Birds that know the way', color: 'c', min: 0, max: 20, step: 1, get: () => know, set: tell, say: (v) => `${v} of ${N}` });
  let since = 0;
  stage.motion((s) => { for (let k = 0; k < 2; k++) step(s * FAST / 2); draw(); since += s; if (since > 0.3) { since = 0; stage.update(); } }, { held: false });
  const go = (act) => () => { act(); stage.update(); };
  const until = (is) => { for (let k = 0; k < 240; k++) { if (is()) return; settle(0.5); } };
  const led = () => know >= 1 && good > 1.5, again = () => turned >= 1 && led(), least = () => few >= 1 && few <= 8 && led();
  return {
    checks: { lead: led, turn: again, few: least },
    solve: {
      lead: go(() => { tell(10); until(led); }), turn: go(() => { if (know < 8) tell(10); from = flag; pull(flag + 90); until(again); }),
      few: go(() => { tell(8); from = flag; pull(flag - 90); until(least); }),
    },
    film: {
      lead: async (f) => { await f.set(1, 10); await f.wait(3.5); },
      turn: async (f) => { await f.set(0, flag + 90 > 180 ? flag - 90 : flag + 90); await f.wait(4); },
      few: async (f) => { await f.set(1, 8); await f.set(0, flag - 90 < -180 ? flag + 90 : flag - 90); await f.wait(4.5); },
    },
  };
});
