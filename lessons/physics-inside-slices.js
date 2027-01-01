// A closed jar with something in it. A source goes around, each direction gives a shadow, and all shadows drawn back across the picture put it together (filtered back projection).
visual('physics-inside-slices', (stage) => {
  const W = 360, H = 308, CX = 180, CY = 154, RING = 134, HALF = 88, N = 120, BINS = 90, M = 180; // HALF: half the picture in the drawing. N: its pixels. BINS: directions in half a turn. M: places on the detector
  const turn = -0.5, [c0, s0] = [Math.cos(turn), Math.sin(turn)];
  /** How much of the rays each place takes, x and y from -1 to 1: the wall of the jar, and a key. */
  function thing(px, py) {
    const r = Math.hypot(px, py);
    if (r > 0.9) return 0;
    if (r > 0.8) return 0.55;
    const x = px * c0 + py * s0, y = -px * s0 + py * c0, h = Math.hypot(x + 0.38, y);
    if (h < 0.24) return h > 0.12 ? 1 : 0;
    if (x > -0.2 && x < 0.6 && Math.abs(y) < 0.055) return 1;
    return y > 0 && y < 0.24 && ((x > 0.46 && x < 0.57) || (x > 0.27 && x < 0.38)) ? 1 : 0;
  }
  const at = (i) => (i + 0.5) / N * 2 - 1, place = (x, y, b) => { const t = b / BINS * Math.PI; return (x * -Math.sin(t) + y * Math.cos(t)) / 1.45 * (M / 2) + M / 2 - 0.5; };
  const solid = new Float32Array(N * N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { let s = 0; for (const u of [-0.25, 0.25]) for (const v of [-0.25, 0.25]) s += thing(at(i + u), at(j + v)); solid[j * N + i] = s / 4; }
  /** The shadow from one direction: the sum along each ray. */
  const shadow = (b) => { const p = new Float32Array(M + 1); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const v = solid[j * N + i]; if (v) { const q = place(at(i), at(j), b), k = Math.floor(q), f = q - k; p[k] += v * (1 - f); p[k + 1] += v * f; } } return p; };
  /** The sharpening filter of Ramachandran and Lakshminarayanan: each place minus what its neighbors have, less and less with the distance. */
  const sharpen = (p) => { const o = new Float32Array(M + 1); for (let k = 0; k <= M; k++) { let s = p[k] / 4; for (let d = 1; d <= M; d += 2) s -= ((p[k - d] ?? 0) + (p[k + d] ?? 0)) / (Math.PI * d) ** 2; o[k] = s; } return o; };
  const sums = [new Float32Array(N * N), new Float32Array(N * N)];
  let angle = 200, seen = new Set(), sharp = false; // angle of the source in degrees, 0 is at the right, clockwise
  const bin = (a) => ((Math.round(a / 2) % BINS) + BINS) % BINS;
  function add(b) {
    if (seen.has(b)) return;
    seen.add(b);
    const p = shadow(b), two = [p, sharpen(p)];
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const q = place(at(i), at(j), b), k = Math.floor(q), f = q - k; for (const w of [0, 1]) sums[w][j * N + i] += two[w][k] * (1 - f) + two[w][k + 1] * f; }
  }
  /** The source goes the shorter way to an angle, and takes a shadow every two degrees. */
  function go(to) { let way = ((to - angle) % 360 + 540) % 360 - 180; const n = Math.ceil(Math.abs(way) / 2); for (let k = 1; k <= n; k++) add(bin(angle + way * k / n)); angle = ((angle + way) % 360 + 360) % 360; }
  const fresh = () => { seen = new Set(); for (const s of sums) s.fill(0); add(bin(angle)); };
  fresh();

  const g = stage.canvas(W, H, 'A ring with an X-ray source and a detector opposite, and in the middle the picture that the shadows make'), sheet = make('canvas'), pen = sheet.getContext('2d');
  sheet.width = sheet.height = N;
  const spot = (a, r) => [CX + r * Math.cos(a * TAU / 360), CY + r * Math.sin(a * TAU / 360)];
  stage.drawn(() => {
    g.clear();
    const sum = sums[sharp ? 1 : 0], image = pen.createImageData(N, N);
    let low = Infinity, high = -Infinity;
    for (const v of sum) { if (v < low) low = v; if (v > high) high = v; }
    if (sharp) low = Math.max(low, -high * 0.05);
    for (let i = 0; i < N * N; i++) { const v = limit((sum[i] - low) / (high - low), 0, 1) * 255; image.data.set([v, v, v, 255], i * 4); }
    pen.putImageData(image, 0, 0);
    g.save();
    g.beginPath(); g.arc(CX, CY, HALF, 0, TAU); g.clip();
    g.drawImage(sheet, CX - HALF, CY - HALF, 2 * HALF, 2 * HALF);
    g.restore();
    // The ring: each direction that has given its shadow is marked on both sides, since the same rays go both ways.
    g.lineWidth = 10; g.strokeStyle = stage.color('muted'); g.globalAlpha = 0.2;
    g.beginPath(); g.arc(CX, CY, RING, 0, TAU); g.stroke();
    g.globalAlpha = 1; g.strokeStyle = stage.color('a');
    for (const b of seen) for (const a of [b * 2, b * 2 + 180]) { g.beginPath(); g.arc(CX, CY, RING, (a - 1.1) * TAU / 360, (a + 1.1) * TAU / 360); g.stroke(); }
    // The newest shadow, drawn as a curve behind the jar, on the detector's side.
    const p = shadow(bin(angle)), flip = Math.round(angle / 2) % (2 * BINS) >= BINS ? -1 : 1, t = angle * TAU / 360, [ux, uy] = [-Math.cos(t), -Math.sin(t)], top = Math.max(...p);
    g.beginPath();
    for (let k = 0; k <= M; k++) { const side = ((k + 0.5 - M / 2) / (M / 2)) * 1.45 * HALF * flip; if (Math.abs(side) > HALF) continue; const out = 98 + 24 * p[k] / top, x = CX + ux * out - Math.sin(t) * side, y = CY + uy * out + Math.cos(t) * side; g.lineTo(x, y); }
    g.strokeStyle = stage.color('b'); g.lineWidth = 2.5; g.stroke();
    // The source, and the edges of its beam.
    const [sx, sy] = spot(angle, RING);
    g.strokeStyle = stage.color('accent'); g.lineWidth = 1; g.setLineDash([3, 4]);
    for (const k of [-0.92, 0.92]) { const [ox, oy] = [-Math.sin(t) * k * HALF, Math.cos(t) * k * HALF]; g.beginPath(); g.moveTo(CX - ux * 104 + ox, CY - uy * 104 + oy); g.lineTo(CX + ux * 98 + ox, CY + uy * 98 + oy); g.stroke(); }
    g.setLineDash([]);
    g.globalAlpha = 0.3; g.fillStyle = stage.color('accent'); g.beginPath(); g.arc(sx, sy, 17, 0, TAU); g.fill(); g.globalAlpha = 1;
    g.beginPath(); g.arc(sx, sy, 11, 0, TAU); g.fill();
    g.strokeStyle = stage.color('card'); g.lineWidth = 2; g.stroke();
  });
  stage.numbers(() => `shadows so far: **${seen.size}** of ${BINS} | turned through: **${seen.size === BINS ? 180 : (seen.size - 1) * 2}°**`);
  stage.handle({ at: () => spot(angle, RING), to: (x, y) => { if (Math.hypot(x - CX, y - CY) > 20) go(Math.atan2(y - CY, x - CX) * 360 / TAU); }, axes: [{ label: 'Direction of the source in degrees', min: 0, max: 360, step: 2, get: () => angle, set: go }] });
  stage.choice({ label: 'How the shadows are drawn back', options: ['As they are', 'Sharpened'], get: () => (sharp ? 1 : 0), set: (i) => { sharp = i === 1; } });
  stage.buttons([['Start again', fresh]]);
  const sweep = (n) => { for (let k = 0; k < n && seen.size < BINS; k += 1) go(angle + 2); };
  const pull = async (film, by) => { const from = angle; for (let k = 1; k <= 3; k++) { const [a, b] = [from + by * (k - 1) / 3, from + by * k / 3], [p, q] = [spot(a, RING), spot(b, RING)]; await film.move(p, q, 0.9, (x, y) => { go(Math.atan2(y - CY, x - CX) * 360 / TAU); stage.update(); }); } };
  return {
    checks: { some: () => !stage.held && seen.size >= 30, half: () => !stage.held && seen.size === BINS, sharp: () => !stage.held && seen.size === BINS && sharp },
    solve: { some: () => { sweep(40 - seen.size); stage.update(); }, half: () => { sweep(200); stage.update(); }, sharp: () => { sweep(200); sharp = true; stage.update(); } },
    film: { some: (film) => pull(film, 80), half: (film) => pull(film, 112) },
  };
});
