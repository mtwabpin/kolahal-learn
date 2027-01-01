// A turning disk from above. The block that is wanted is pulled to another place, and the time until the head can read it is worked out: the arm's way, then the wait for the disk.
visual('computers-disk-turn', (stage) => {
  const W = 360, H = 330, CX = 146, CY = 146, IN = 50, OUT = 130, HOME = 90, TURN = 60000 / 7200, [PX, PY] = [322, 262], ARM = 192, SLOW = 4, INK = 'stroke:none;fill:var(--text)', DEG = Math.PI / 180;
  let track = 122, angle = 200, now = 0; // where the block is when the request comes: its distance from the middle, and degrees against the clock. now: ms since then

  // ---- How long it takes ----

  /** The arm's way in ms: short ways cost more than their share, as it has to start and stop. About 8.5 ms for a third of the whole way. */
  const seek = (r) => { const way = Math.abs(r - HOME) / (OUT - IN); return way ? 0.8 + 13.3 * Math.sqrt(way) : 0; };
  /** Where the arm holds the head over a track: where the circle around its pivot meets the track. In degrees against the clock. */
  function head(r) {
    const dx = PX - CX, dy = PY - CY, d = Math.hypot(dx, dy), a = Math.acos((r * r + d * d - ARM * ARM) / (2 * r * d));
    return -(Math.atan2(dy, dx) - a) / DEG;
  }
  const mod = (v, n) => ((v % n) + n) % n;
  /** What the disk still has to turn, in ms, when the arm is there. */
  const wait = (r = track, a = angle) => { const w = mod(head(r) - a - seek(r) / TURN * 360, 360) / 360 * TURN; return w > TURN - 1e-6 ? 0 : w; };
  const total = () => seek(track) + wait();

  // ---- The picture ----

  const at = (r, a) => [CX + r * Math.cos(a * DEG), CY - r * Math.sin(a * DEG)];
  const arc = (r, from, to) => { let d = ''; const n = Math.max(2, Math.ceil(Math.abs(to - from) / 12)); for (let k = 0; k <= n; k++) { const [x, y] = at(r, from + (to - from) * k / n); d += `${k ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`; } return d; };
  const svg = stage.svg(W, H, 'A hard disk from above with its arm, the block that is wanted, and the time until it can be read'), g = svg.group();
  stage.drawn(() => {
    g.clear();
    const t = Math.min(now, total()), turned = t / TURN * 360, s = seek(track), k = s ? limit(t / s, 0, 1) : 1, r = HOME + (track - HOME) * k;
    g.add('circle', { cx: CX, cy: CY, r: OUT + 8, class: 'f area' });
    for (let q = IN; q <= OUT; q += 20) g.add('circle', { cx: CX, cy: CY, r: q, class: 'f', style: 'stroke-opacity:.45' });
    g.add('circle', { cx: CX, cy: CY, r: track, class: 'f' });
    for (let a = 0; a < 360; a += 45) { const [p, q] = [at(IN, a + turned), at(OUT, a + turned)]; g.add('path', { d: `M${p[0].toFixed(1)} ${p[1].toFixed(1)}L${q[0].toFixed(1)} ${q[1].toFixed(1)}`, class: 'f', style: 'stroke-opacity:.3' }); }
    g.add('circle', { cx: CX, cy: CY, r: 20, class: 'f solid', style: 'fill-opacity:.35' });
    // Blocks on this line have just gone by when the arm gets to them.
    for (const side of [1, -1]) {
      let d = '';
      for (let n = 0; n <= 40; n++) { const q = HOME + side * (1 + (OUT - HOME - 1) * n / 40), [x, y] = at(q, head(q) - seek(q) / TURN * 360); d += `${n ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`; }
      g.add('path', { d, class: 'c dashed', style: 'stroke-opacity:.8' });
    }
    g.add('path', { d: arc(track, angle, angle + Math.min(s / TURN * 360, 359.9)), class: 'a bold' });
    if (wait()) g.add('path', { d: arc(track, head(track) - wait() / TURN * 360, head(track)), class: 'b heavy' });
    const [hx, hy] = at(r, head(r)), len = Math.hypot(hx - PX, hy - PY), nx = -(hy - PY) / len, ny = (hx - PX) / len;
    g.add('path', { d: `M${PX + nx * 11} ${PY + ny * 11}L${hx + nx * 4} ${hy + ny * 4}L${hx - nx * 4} ${hy - ny * 4}L${PX - nx * 11} ${PY - ny * 11}Z`, style: 'fill:var(--card);stroke:var(--text);stroke-width:1.5' });
    g.add('circle', { cx: PX, cy: PY, r: 15, style: 'fill:var(--card);stroke:var(--text);stroke-width:1.5' });
    g.add('circle', { cx: hx, cy: hy, r: 5, style: 'fill:var(--text);stroke:none' });
    if (now > 0) { const [x, y] = at(track, angle + turned); g.add('circle', { cx: x, cy: y, r: 7, class: 'd solid plain' }); }
    const [x, y] = at(track, angle);
    g.add('circle', { cx: x, cy: y, r: 14, class: 'd halo' });
    g.add('circle', { cx: x, cy: y, r: 8, class: 'd grip' });
    g.add('text', { x: 346, y: 18, class: 'strong end' }, 'Time');
    [['a', `arm ${s.toFixed(1)}`], ['b', `turn ${wait().toFixed(1)}`]].forEach(([c, words], i) => g.add('text', { x: 346, y: 38 + i * 19, class: `${c} end` }, words));
    g.add('text', { x: 346, y: 80, class: 'strong end' }, `${total().toFixed(1)} ms`);
    const T = (W - 28) / 20;
    g.add('rect', { x: 14, y: 300, width: W - 28, height: 18, rx: 4, class: 'f dashed', style: 'stroke-opacity:.6' });
    if (s) g.add('rect', { x: 14, y: 300, width: s * T, height: 18, rx: 3, class: 'a area' });
    if (wait()) g.add('rect', { x: 14 + s * T, y: 300, width: wait() * T, height: 18, rx: 3, class: 'b area' });
    if (now > 0) g.add('path', { d: `M${14 + t * T} 296V322`, class: 'd heavy' });
  });

  // ---- What can be moved ----

  const motion = stage.motion((seconds) => {
    now += seconds * SLOW;
    if (now > total() + SLOW) { now = 0; motion.rest(); } // it stays there for a second, then all is as it was
    stage.draw();
  }, { go: false });
  const moved = () => { now = 0; if (!stage.calm) motion.go(); };
  const setTrack = (v) => { const r = limit(Math.round(v), IN, OUT); track = Math.abs(r - HOME) < 5 ? HOME : r; moved(); };
  const setAngle = (v) => { angle = mod(Math.round(v / 2) * 2, 360); moved(); };
  stage.handle({
    at: () => at(track, angle),
    to: (x, y) => { setTrack(Math.hypot(x - CX, y - CY)); if (Math.hypot(x - CX, y - CY) > 12) setAngle(Math.atan2(CY - y, x - CX) / DEG); },
    axes: [
      { label: 'Track of the block, from the middle outward', min: IN, max: OUT, step: 5, get: () => track, set: setTrack },
      { label: 'Place of the block around the disk, in degrees', min: 0, max: 358, step: 2, get: () => angle, set: setAngle },
    ],
  });
  const near = (r, ms) => mod(Math.round((head(r) - (seek(r) + ms) / TURN * 360) / 2) * 2, 360), still = () => !stage.held;
  const go = (r, ms) => () => { track = r; angle = near(r, ms); now = 0; stage.update(); };
  return {
    checks: {
      missed: () => still() && track !== HOME && wait() > TURN - 1.2,
      intime: () => still() && track !== HOME && wait() < 1,
      same: () => still() && track === HOME && total() < 1.5,
    },
    solve: { missed: go(120, TURN - 0.4), intime: go(120, 0.4), same: go(HOME, 0.8) },
    film: { missed: async (film) => { await film.set(0, 120, near(120, TURN - 0.4)); await film.wait(5); }, intime: async (film) => { await film.set(0, 120, near(120, 0.4)); await film.wait(3); }, same: async (film) => { await film.set(0, HOME, near(HOME, 0.8)); await film.wait(1.5); } },
  };
});
