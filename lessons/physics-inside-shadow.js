// A block of soft tissue with a bone that a finger moves and a pocket of air. X-rays get weaker by thickness and material, and what is left makes the film.
visual('physics-inside-shadow', (stage) => {
  const W = 360, H = 292, S = 13.5, CX = 152, CY = 116, RX = 10, RY = 6.5, STEP = 0.1; // S: units for each cm. The block is 20 cm wide and 13 cm thick
  const SOFT = 0.2, BONE = 0.6, BR = 1.3, AIR = { x: -4, y: 2, rx: 1.3, ry: 2.6 }; // how much is lost in each cm, rounded values
  const TOPFILM = { y: 226, h: 30 }, SIDEFILM = { x: 312, w: 30 }, START = [4, -2];
  let bone = [...START], both = false;
  const inBody = (x, y) => (x / RX) ** 2 + (y / RY) ** 2 <= 1, inBone = (x, y) => (x - bone[0]) ** 2 + (y - bone[1]) ** 2 <= BR * BR, inAir = (x, y) => ((x - AIR.x) / AIR.rx) ** 2 + ((y - AIR.y) / AIR.ry) ** 2 <= 1;
  const loss = (x, y) => (!inBody(x, y) ? 0 : inBone(x, y) ? BONE : inAir(x, y) ? 0 : SOFT);
  /** The sum of all losses along a ray: from above at x, or from the left at y. What arrives is e to the power of minus that. */
  function along(v, side) { let s = 0; const end = side ? RX : RY; for (let t = -end; t < end; t += STEP) s += side ? loss(t + STEP / 2, v) : loss(v, t + STEP / 2); return s * STEP; }
  const X = (x) => CX + x * S, Y = (y) => CY + y * S, arrives = (v, side) => Math.exp(-along(v, side));
  /** Without bone and air there would be as much as this. */
  const plain = (v) => Math.exp(-2 * RY * Math.sqrt(Math.max(0, 1 - (v / RX) ** 2)) * SOFT);
  const hidden = () => Math.abs(bone[0] - AIR.x) < 0.45 && Math.abs(Math.log(arrives(bone[0]) / plain(bone[0]))) < 0.12;
  function put(x, y) {
    let p = [limit(x, -RX, RX), limit(y, -RY, RY)];
    const a = RX - BR - 0.4, b = RY - BR - 0.4, q = Math.hypot(p[0] / a, p[1] / b);
    if (q > 1) p = [p[0] / q, p[1] / q];
    // The bone stays out of the air.
    const u = (p[0] - AIR.x) / (AIR.rx + BR), v = (p[1] - AIR.y) / (AIR.ry + BR), d = Math.hypot(u, v);
    if (d < 1) { const k = d > 0.01 ? 1 / d : 1, w = d > 0.01 ? [u * k, v * k] : [0, -1]; p = [AIR.x + w[0] * (AIR.rx + BR), AIR.y + w[1] * (AIR.ry + BR)]; if (Math.hypot(p[0] / a, p[1] / b) > 1.02) return; }
    bone = p.map((n) => round(n, 2));
  }

  const g = stage.canvas(W, H, 'A block of soft tissue seen from its end, with a bone and a pocket of air, X-rays that go through it and the film behind it');
  const gray = (sum) => `rgb(${Array(3).fill(Math.round(limit(sum / 3.9, 0, 1) * 255)).join()})`; // the more is lost, the brighter the film
  const text = (t, x, y, align = 'left', color = 'muted', bold = false) => { g.fillStyle = stage.color(color); g.font = `${bold ? 600 : 400} 13px ${getComputedStyle(document.body).fontFamily}`; g.textAlign = align; g.fillText(t, x, y); };
  const oval = (x, y, rx, ry, fill, line) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.strokeStyle = line; g.lineWidth = 2; g.stroke(); } };
  function rays(side) {
    g.strokeStyle = stage.color('accent');
    const reach = side ? RY : RX, far = side ? RX : RY;
    for (let v = -reach + 0.5; v < reach; v += 1) {
      let s = 0;
      for (let t = -far - 1.1; t < far + 1.1; t += 0.55) {
        for (let k = 0; k < 5; k++) s += (side ? loss(t + k * 0.11, v) : loss(v, t + k * 0.11)) * 0.11;
        g.globalAlpha = 0.12 + 0.88 * Math.exp(-s);
        g.lineWidth = 0.5 + 2.4 * Math.exp(-s);
        g.beginPath();
        if (side) { g.moveTo(X(t), Y(v)); g.lineTo(X(t + 0.55), Y(v)); } else { g.moveTo(X(v), Y(t)); g.lineTo(X(v), Y(t + 0.55)); }
        g.stroke();
      }
    }
    g.globalAlpha = 1;
  }
  stage.drawn(() => {
    g.clear();
    g.globalAlpha = 0.16; oval(CX, CY, RX * S, RY * S, stage.color('c')); g.globalAlpha = 1;
    oval(CX, CY, RX * S, RY * S, null, stage.color('c'));
    oval(X(AIR.x), Y(AIR.y), AIR.rx * S, AIR.ry * S, stage.color('card'), stage.color('a'));
    rays(false);
    if (both) rays(true);
    text('air', X(AIR.x), Y(AIR.y) + 4, 'center', 'a', true);
    const [bx, by] = [X(bone[0]), Y(bone[1])];
    g.globalAlpha = 0.25; oval(bx, by, BR * S + 6, BR * S + 6, stage.color('accent')); g.globalAlpha = 1;
    oval(bx, by, BR * S, BR * S, stage.color('b'), stage.color('card'));
    text('bone', bx, by + 4, 'center', 'card', true);
    for (let x = -RX - 0.6; x < RX + 0.6; x += 0.15) { g.fillStyle = gray(along(x, false)); g.fillRect(X(x), TOPFILM.y, 0.15 * S + 0.7, TOPFILM.h); }
    g.strokeStyle = stage.color('muted'); g.lineWidth = 1; g.strokeRect(X(-RX - 0.6), TOPFILM.y, (2 * RX + 1.2) * S, TOPFILM.h);
    if (both) {
      for (let y = -RY - 0.6; y < RY + 0.6; y += 0.15) { g.fillStyle = gray(along(y, true)); g.fillRect(SIDEFILM.x, Y(y), SIDEFILM.w, 0.15 * S + 0.7); }
      g.strokeRect(SIDEFILM.x, Y(-RY - 0.6), SIDEFILM.w, (2 * RY + 1.2) * S);
      text('film 2', SIDEFILM.x + SIDEFILM.w / 2, Y(RY + 0.6) + 16, 'center');
    }
    text(both ? 'film 1' : 'the film', CX, TOPFILM.y + TOPFILM.h + 17, 'center');
    text('X-rays', 290, 13);
  });
  stage.numbers(() => `behind the bone **${(arrives(bone[0]) * 100).toFixed(0)}%** arrives | without bone and air it would be ${(plain(bone[0]) * 100).toFixed(0)}%`);
  stage.handle({
    at: () => [X(bone[0]), Y(bone[1])], to: (x, y) => put((x - CX) / S, (y - CY) / S),
    axes: [{ label: 'Bone, sideways in cm', min: -8, max: 8, step: 0.2, get: () => bone[0], set: (v) => put(v, bone[1]) }, { label: 'Bone, up and down in cm', min: -4.8, max: 4.8, step: 0.2, get: () => bone[1], set: (v) => put(bone[0], v) }],
  });
  stage.choice({ label: 'Where the X-rays come from', options: ['From above', 'From two sides'], get: () => (both ? 1 : 0), set: (i) => { both = i === 1; } });
  const go = (x, y, two = false) => { bone = [x, y]; both = two; stage.update(); };
  return {
    checks: { deep: () => !stage.held && Math.abs(bone[1] - START[1]) >= 2.5 && Math.abs(bone[0] - START[0]) < 0.9, hide: () => !stage.held && hidden(), side: () => !stage.held && both && hidden() },
    solve: { deep: () => go(4, 2.5), hide: () => go(-4, -2.8), side: () => go(-4, -2.8, true) },
  };
});
