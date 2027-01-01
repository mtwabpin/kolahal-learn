// A probe on the skin sends short pulses of ultrasound down and listens. The time of each echo gives the depth, and column by column a picture is put together.
visual('physics-inside-echo', (stage) => {
  const W = 360, H = 276, L = 16, TOP = 42, S = 20, WIDE = 11, DEEP = 10.5, TX = 262, TR = 352, COL = 0.1, V = 0.154; // S: units for each cm. V: cm in a microsecond
  const SOFT = 1.63, FLUID = 1.5, BONE = 7.8, AIR = 0.0004, CYST = { x: 3.3, y: 4.9, r: 1.9 }, RIB = { x: 8.3, y: 3.1, rx: 1.5, ry: 0.7 }; // how hard each is for sound to move, in millions of Pa·s/m
  let at = 5.9, gel = true, clock = 0;
  const bounce = (a, b) => ((b - a) / (b + a)) ** 2; // the share of the sound that comes back from a border
  const grain = (i, k) => { const s = Math.sin(i * 91.7 + k * 47.3) * 43758.5453; return s - Math.floor(s); };
  const rear = (x) => 9.3 + 0.35 * Math.sin(x * 0.7);
  /** All echoes of one column: [depth in cm, share of the sound]. Small grains in the tissue send back a little everywhere, a fluid nothing. */
  function echoes(x) {
    if (!gel) return [[0, bounce(SOFT, AIR)]];
    const out = [], d = Math.abs(x - CYST.x), e = Math.abs(x - RIB.x) / RIB.rx;
    let left = 1, front = null, back = null, stop = DEEP;
    if (d < CYST.r) { const h = Math.sqrt(CYST.r ** 2 - d * d); [front, back] = [CYST.y - h, CYST.y + h]; out.push([front, bounce(SOFT, FLUID)], [back, bounce(FLUID, SOFT)]); }
    if (e < 1) { stop = RIB.y - RIB.ry * Math.sqrt(1 - e * e); out.push([stop, bounce(SOFT, BONE)]); left = 0; }
    if (left) out.push([rear(x), bounce(SOFT, AIR)]);
    for (let k = 1, i = Math.round(x / COL); k < DEEP / 0.1; k++) { const y = k * 0.1; if (y < stop && y < rear(x) && !(front !== null && y > front && y < back)) out.push([y, 10 ** (-3.6 - 1.4 * grain(i, k))]); }
    return out;
  }
  const loud = (share) => limit(1 + Math.log10(share) / 5.2, 0, 1); // from faint to strong, as the ear and these machines weigh it
  const first = () => { const all = echoes(at).filter(([, s]) => s > 1e-3).map(([y]) => y); return Math.min(...all); };
  const seen = new Set(), key = (x) => limit(Math.round(x / COL), 0, WIDE / COL);
  function move(x) { const to = limit(x, 0, WIDE), [a, b] = [key(at), key(to)]; at = round(to, 2); if (gel) for (let i = Math.min(a, b); i <= Math.max(a, b); i++) seen.add(i); }
  seen.add(key(at));

  const g = stage.canvas(W, H, 'A probe on the skin, below it the picture made from echoes, and beside it a graph of the echoes over time');
  const X = (x) => L + x * S, Y = (y) => TOP + y * S;
  const text = (t, x, y, align = 'left', color = 'muted') => { g.fillStyle = stage.color(color); g.font = `13px ${getComputedStyle(document.body).fontFamily}`; g.textAlign = align; g.fillText(t, x, y); };
  const paint = make('canvas'), pen = paint.getContext('2d'), painted = new Set();
  [paint.width, paint.height] = [WIDE / COL + 1, DEEP / 0.1];
  stage.drawn(() => {
    g.clear();
    for (const i of seen) if (!painted.has(i)) { painted.add(i); for (const [y, s] of echoes(i * COL)) { pen.fillStyle = `rgba(255,255,255,${loud(s)})`; pen.fillRect(i, Math.round(y / 0.1), 1, s > 1e-3 ? 2 : 1); } }
    g.fillStyle = stage.color('muted'); g.globalAlpha = 0.15; g.fillRect(X(0), Y(0), WIDE * S, DEEP * S); g.globalAlpha = 1;
    if (gel) {
      g.fillStyle = '#000';
      for (const i of seen) g.fillRect(X(i * COL) - 1.3, Y(0), 2.6, DEEP * S);
      g.drawImage(paint, X(0) - 1, Y(0), paint.width * 2, DEEP * S);
    } else { g.fillStyle = '#000'; g.fillRect(X(at) - 12, Y(0), 24, DEEP * S); g.fillStyle = '#fff'; g.fillRect(X(at) - 12, Y(0), 24, 3); }
    // The probe, and the gel under it.
    const px = X(at);
    g.fillStyle = stage.color('a'); g.globalAlpha = gel ? 0.55 : 0; g.fillRect(px - 15, TOP - 7, 30, 7); g.globalAlpha = 1;
    g.fillStyle = stage.color('accent'); g.beginPath(); g.roundRect(px - 14, TOP - 34, 28, 27, [8, 8, 2, 2]); g.fill();
    g.fillStyle = stage.color('card'); for (const k of [-5, 0, 5]) g.fillRect(px + k - 1, TOP - 26, 2, 11);
    g.strokeStyle = stage.color('text'); g.lineWidth = 1.5; g.beginPath(); g.moveTo(X(0), TOP); g.lineTo(X(WIDE), TOP); g.stroke();
    g.strokeStyle = stage.color('accent'); g.lineWidth = 1; g.setLineDash([2, 4]); g.beginPath(); g.moveTo(px, TOP); g.lineTo(px, Y(DEEP)); g.stroke(); g.setLineDash([]);
    // The echoes over time. The axis is as long as the depth beside it.
    g.strokeStyle = stage.color('muted'); g.lineWidth = 1; g.beginPath(); g.moveTo(TX, TOP); g.lineTo(TX, Y(DEEP)); g.stroke();
    for (const t of [0, 50, 100]) { const y = Y(t * V / 2); g.beginPath(); g.moveTo(TX - 4, y); g.lineTo(TX, y); g.stroke(); text(`${t} µs`, TR, y + (t ? 4 : 14), 'right'); }
    text('echoes', TX, TOP - 24); text('over time', TX, TOP - 9);
    g.strokeStyle = stage.color('b'); g.lineWidth = 2; g.beginPath(); g.moveTo(TX, TOP);
    for (const [y, s] of echoes(at).sort((a, b) => a[0] - b[0])) { const w = loud(s) ** 2 * 62; g.lineTo(TX, Y(y) - 1.5); g.lineTo(TX + w, Y(y)); g.lineTo(TX, Y(y) + 1.5); }
    g.lineTo(TX, Y(DEEP)); g.stroke();
    // The pulse on its way down, and the echo of the first strong border on its way up.
    if (!stage.calm) {
      const f = first(), down = clock * V, y = gel ? down : 0;
      g.strokeStyle = stage.color('a'); g.lineWidth = 2.5;
      const arc = (v, way) => { if (v < 0.1 || v > DEEP) return; g.beginPath(); g.arc(px, Y(v) - way * 14, 16, way > 0 ? 0.25 * Math.PI : 1.25 * Math.PI, way > 0 ? 0.75 * Math.PI : 1.75 * Math.PI); g.stroke(); };
      if (gel && (y < f || echoes(at).some(([v, s]) => v > f && s > 1e-3 && y < v))) arc(y, 1);
      if (gel && y > f && 2 * f - y > 0) arc(2 * f - y, -1);
      const now = Y(Math.min(DEEP, clock * V / 2)); g.fillStyle = stage.color('a'); g.beginPath(); g.arc(TX, now, 4, 0, TAU); g.fill();
    }
  });
  stage.numbers(() => { const y = first(); return gel ? `first strong echo after **${Math.round(2 * y / V)} µs** | so it is **${y.toFixed(1)} cm** deep` : `back at once: **${(bounce(SOFT, AIR) * 100).toFixed(1)}%** of the sound`; });
  stage.handle({ at: () => [X(at), TOP - 20], to: (x) => move((x - L) / S), way: 'sideways', axes: [{ label: 'Place of the probe in cm', min: 0, max: WIDE, step: 0.1, get: () => at, set: move }] });
  stage.choice({ label: 'Between the probe and the skin', options: ['With gel', 'With air'], get: () => (gel ? 0 : 1), set: (i) => { gel = i === 0; } });
  stage.motion((s) => { clock = (clock + s * 55) % 160; stage.draw(); });
  const NEAREST = RIB.y - RIB.ry, all = () => seen.size > WIDE / COL;
  return {
    checks: { near: () => !stage.held && gel && first() < NEAREST + 0.06, all: () => !stage.held && gel && all(), air: () => !gel },
    solve: { near: () => { move(RIB.x); stage.update(); }, all: () => { move(WIDE); move(0); stage.update(); }, air: () => { gel = false; stage.update(); } },
    film: { all: async (film) => { await film.set(0, WIDE); await film.set(0, 0); } },
  };
});
