// A room with one lamp spot that a finger moves over the walls. Light goes on from wall to wall, and the picture shows as many of these bounces as are chosen.
visual('programming-light-bounces', (stage) => {
  const W = 360, H = 262, WIDE = 1.4, TALL = 1, DEEP = 1.1, EYE = [0.7, 0.5, -1.35], N = 7, PW = 180, PH = 131, ROUNDS = [0, 1, 2, 5, Infinity], FEW = 9;
  let count = 0, white = 0.8, spot = [0.5, 1, 0.5]; // the lamp shines on this place. At first it is on the ceiling

  // ---- The room: each wall is a corner, two edges and a way in. The sixth, behind the eye, is there and is left out of the picture ----
  const WALLS = [
    { o: [0, 0, DEEP], u: [WIDE, 0, 0], v: [0, TALL, 0], n: [0, 0, -1] }, { o: [0, 0, 0], u: [0, 0, DEEP], v: [0, TALL, 0], n: [1, 0, 0], red: true }, { o: [WIDE, 0, 0], u: [0, 0, DEEP], v: [0, TALL, 0], n: [-1, 0, 0] },
    { o: [0, 0, 0], u: [WIDE, 0, 0], v: [0, 0, DEEP], n: [0, 1, 0] }, { o: [0, TALL, 0], u: [WIDE, 0, 0], v: [0, 0, DEEP], n: [0, -1, 0] }, { o: [0, 0, 0], u: [WIDE, 0, 0], v: [0, TALL, 0], n: [0, 0, 1] },
  ];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], on = (w, s, t) => [0, 1, 2].map((i) => w.o[i] + w.u[i] * s + w.v[i] * t);
  const patches = WALLS.flatMap((w, k) => Array.from({ length: N * N }, (_, i) => ({ k, p: on(w, (i % N + 0.5) / N, (Math.floor(i / N) + 0.5) / N), n: w.n, area: Math.hypot(...w.u) * Math.hypot(...w.v) / N / N }))), M = patches.length;
  // Which share of the light from patch j lands on patch i. All shares of one patch together are 1: in a closed room nothing gets lost on the way.
  const go = new Float32Array(M * M);
  patches.forEach((a, j) => {
    let sum = 0;
    patches.forEach((b, i) => { const d = b.p.map((v, q) => v - a.p[q]), rr = dot(d, d), c = dot(d, a.n) * -dot(d, b.n); if (c > 0) sum += go[i * M + j] = c * b.area / (Math.PI * rr * rr); });
    for (let i = 0; i < M; i++) go[i * M + j] /= sum;
  });
  const color = (k) => (WALLS[k].red ? [white, white * 0.2, white * 0.16] : [white, white, white]);
  const SPOT = 0.16, glow = (p, n) => { const d2 = (p[0] - spot[0]) ** 2 + (p[1] - spot[1]) ** 2 + (p[2] - spot[2]) ** 2; return Math.abs((p[0] - spot[0]) * n[0] + (p[1] - spot[1]) * n[1] + (p[2] - spot[2]) * n[2]) < 1e-6 ? Math.exp(-((d2 / SPOT / SPOT) ** 2)) : 0; };
  let light = [], total = 1, direct = 1, done = ''; // light: what lands on each patch after the lamp itself, for three colors
  function work() {
    const key = [count, white, ...spot].join();
    if (key === done) return;
    done = key;
    const first = patches.map((q) => glow(q.p, q.n) * q.area), sum = first.reduce((a, b) => a + b);
    direct = 1 / sum; // the lamp gives 1 in all, wherever it shines
    total = 0; light = [0, 1, 2].map(() => new Float32Array(M));
    for (let c = 0; c < 3; c++) {
      let now = Float32Array.from(first, (v) => v / sum), all = 1;
      const shade = patches.map((q) => color(q.k)[c]);
      for (let b = 0; b < Math.min(ROUNDS[count], FEW); b++) {
        const next = new Float32Array(M), sent = now.map((v, j) => v * shade[j]);
        for (let i = 0; i < M; i++) { let t = 0; for (let j = 0, at = i * M; j < M; j++) t += go[at + j] * sent[j]; next[i] = t; light[c][i] += t; all += t; }
        // By now each bounce is the one before, made smaller by the same factor. So the rest of them, without end, is one sum.
        if (b === FEW - 1) { const k = next.reduce((x, y) => x + y) / now.reduce((x, y) => x + y), rest = k / (1 - k); for (let i = 0; i < M; i++) { light[c][i] += next[i] * rest; all += next[i] * rest; } }
        now = next;
      }
      total += all / 3;
    }
  }

  // ---- The picture: one ray for each pixel, which meets one of the five walls ----
  const pixels = [];
  function meets(x, y) {
    const d = [(x / W - 0.5) * 2 * 0.78, (0.5 - y / H) * 2 * 0.78 * H / W, 1.35]; // the front edge of the room fills the picture
    let best = Infinity, hit = null;
    WALLS.slice(0, 5).forEach((w, k) => {
      const q = dot(d, w.n);
      if (q >= -1e-9) return;
      const t = (dot(w.o, w.n) - dot(EYE, w.n)) / q;
      if (t > 0 && t < best) { best = t; const p = EYE.map((v, i) => v + d[i] * t), r = p.map((v, i) => v - w.o[i]); hit = { k, p, s: dot(r, w.u) / dot(w.u, w.u), t: dot(r, w.v) / dot(w.v, w.v) }; }
    });
    return hit;
  }
  for (let j = 0; j < PH; j++) for (let i = 0; i < PW; i++) {
    const h = meets((i + 0.5) * W / PW, (j + 0.5) * H / PH), a = limit(h.s * N - 0.5, 0, N - 1), b = limit(h.t * N - 0.5, 0, N - 1), i0 = Math.min(N - 2, Math.floor(a)), j0 = Math.min(N - 2, Math.floor(b)), at = h.k * N * N + j0 * N + i0;
    pixels.push({ k: h.k, p: h.p, n: WALLS[h.k].n, at, fx: a - i0, fy: b - j0, area: patches[h.k * N * N].area });
  }
  const place = (p) => { const z = (p[2] - EYE[2]) / 1.35; return [W * (0.5 + (p[0] - EYE[0]) / z / 1.56), H * (0.5 - (p[1] - EYE[1]) / z / 1.56 * W / H)]; };

  // How bright light looks on the screen, as a table: a finger pulls the spot, and working it out 70 000 times for each picture is slow on a phone.
  const SHINE = Uint8ClampedArray.from({ length: 4096 }, (_, i) => 255 * (1 - Math.exp(-1.5 * (i + 0.5) / 1024)) ** (1 / 2.2));

  const svg = stage.svg(W, H, 'A room with a red wall on the left, and a round spot of light from a lamp');
  const picture = svg.add('image', { x: 0, y: 0, width: W, height: H, preserveAspectRatio: 'none' }), still = make('canvas'), pen = still.getContext('2d');
  [still.width, still.height] = [PW, PH];
  const cells = pen.createImageData(PW, PH), corners = [[0, 0, DEEP], [WIDE, 0, DEEP], [WIDE, TALL, DEEP], [0, TALL, DEEP]], outer = [[0, H], [W, H], [W, 0], [0, 0]];
  // The edges of the room, so that it is seen in the dark too.
  svg.add('path', { d: `M${corners.map((p) => place(p).map((v) => v.toFixed(1)).join(' ')).join('L')}Z${corners.map((p, i) => `M${place(p).map((v) => v.toFixed(1)).join(' ')}L${outer[i].join(' ')}`).join('')}`, style: 'stroke:#8a86a0;stroke-opacity:.5;stroke-width:1;fill:none' });
  const halo = svg.add('circle', { r: 15, style: 'stroke:#1f1d2e;stroke-width:2;fill:none;stroke-opacity:.75' }), grip = svg.add('circle', { r: 8, style: 'fill:#fff;stroke:#1f1d2e;stroke-width:3' });
  let painted = '';
  stage.drawn(() => {
    work();
    if (painted !== done) {
      painted = done;
      for (let i = 0; i < pixels.length; i++) {
        const q = pixels[i], lamp = glow(q.p, q.n) * direct, paint = color(q.k);
        for (let c = 0; c < 3; c++) {
          const l = light[c], a = q.at, e = ((l[a] * (1 - q.fx) + l[a + 1] * q.fx) * (1 - q.fy) + (l[a + N] * (1 - q.fx) + l[a + N + 1] * q.fx) * q.fy) / q.area;
          cells.data[i * 4 + c] = SHINE[Math.min(4095, (lamp + e) * paint[c] * 1024 | 0)];
        }
        cells.data[i * 4 + 3] = 255;
      }
      pen.putImageData(cells, 0, 0);
      svg.set(picture, { href: still.toDataURL() });
    }
    const [x, y] = place(spot);
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
  });
  const aim = (x, y) => { const h = meets(limit(x, 16, W - 16), limit(y, 16, H - 16)); spot = WALLS[h.k].n.map((v, i) => (v ? WALLS[h.k].o[i] : limit(h.p[i], 0.05, [WIDE, TALL, DEEP][i] - 0.05))); };
  stage.handle({
    at: () => place(spot), to: aim,
    axes: [{ label: 'The spot of light, left to right', min: 16, max: W - 16, step: 4, get: () => place(spot)[0], set: (v) => aim(v, place(spot)[1]), say: (v) => `${Math.round(v / W * 100)}%` }, { label: 'The spot of light, down to up', min: 16, max: H - 16, step: 4, get: () => H - place(spot)[1], set: (v) => aim(place(spot)[0], H - v), say: (v) => `${Math.round(v / H * 100)}%` }],
  });
  stage.choice({ label: 'How many bounces are shown', options: ['0', '1', '2', '5', 'All'], get: () => count, set: (v) => { count = v; } });
  stage.slider({ label: 'The walls throw back', min: 0.5, max: 0.9, step: 0.05, get: () => white, set: (v) => { white = v; }, say: (v) => `${Math.round(v * 100)}%` });
  stage.numbers(() => `Bounces: **${['none', '1', '2', '5', 'all'][count]}** | Light on all walls: **${round(total, 1)} times** the lamp's`);
  const red = () => spot[0] < 1e-6;
  return {
    checks: { one: () => !stage.held && count === 1, red: () => !stage.held && count === 4 && red(), bright: () => !stage.held && count === 4 && !red() && white >= 0.895 },
    solve: { one: () => { count = 1; stage.update(); }, red: () => { count = 4; spot = [0, 0.5, 0.55]; stage.update(); }, bright: () => { count = 4; white = 0.9; if (red()) spot = [0.7, 1, 0.5]; stage.update(); } },
  };
});
