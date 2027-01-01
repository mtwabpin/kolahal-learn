// Why the Moon is full of craters: time goes on, stones fall, and the finger floods a part of the ground with lava. What is young has few craters, so craters tell the age.
// How many fell when is the rate that was measured with stones from the Moon (Neukum's curve): very many in the first 700 million years, few since then.
visual('earth-crater-age', (stage) => {
  const OLD = 4.2, W = 360, H = 236, SMALL = 5, TODAY = OLD; // billions of years; one unit of the drawing is one kilometer
  let time = 0.1, edge = 0, when = 0, wet = 0; // billions of years since the start, how far the lava reached and when, and whether there is rain
  /** How many craters of 1 km or more a square kilometer got in the last [t] billion years. */
  const rate = (t) => 5.44e-14 * (Math.exp(6.93 * t) - 1) + 8.38e-4 * t;
  const all = Math.round(rate(OLD) * SMALL ** -2.5 * W * H);
  const back = (n) => { let [a, b] = [0, OLD]; for (let k = 0; k < 40; k++) { const m = (a + b) / 2; if (rate(m) < n) a = m; else b = m; } return a; };
  let seed = 7;
  const chance = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const CRATERS = Array.from({ length: all }, (_, k) => ({ born: OLD - back(rate(OLD) * (1 - (k + 0.5) / all)), x: chance() * W, y: chance() * H, d: Math.min(70, SMALL * Math.max(chance(), 1e-3) ** -0.4) }));
  /** With rain, rivers, ice and plants a crater is gone after a while: a rough guess, 10 million years for each kilometer of its width. */
  const lasts = (c) => (wet ? c.d * 0.01 : Infinity);
  const shore = (y) => edge + (edge > 4 ? 9 * Math.sin(y / 17) + 5 * Math.sin(y / 7 + 1) : 0), flooded = () => edge > 4 && when <= time + 1e-9 && !(wet && time - when > 0.25); // with rain, soil and plants soon cover it
  const there = (c) => c.born <= time && time - c.born < lasts(c) && !(flooded() && c.born <= when && c.x < shore(c.y));

  const g = stage.canvas(W, H, 'Ground from above, with craters, and lava that flows in from the left');
  const LOOKS = [{ ground: '#a9a7a3', lava: '#5d5c63', dark: '#55535a', light: '#dddbd6' }, { ground: '#7fa36a', lava: '#5d5a52', dark: '#4f6b45', light: '#b4cf9c' }];
  /** A bowl in the ground, with the light from the upper left: that wall lies in shadow, and the far one shines. */
  function bowl(c, look) {
    const r = c.d / 2, f = g.createLinearGradient(c.x - r * 0.75, c.y - r * 0.75, c.x + r * 0.75, c.y + r * 0.75), circle = (k) => { g.beginPath(); g.arc(c.x, c.y, r * k, 0, TAU); g.fill(); };
    g.fillStyle = look.light; // the rim, a little above the ground
    g.globalAlpha = 0.55;
    circle(1.13);
    g.globalAlpha = 1;
    f.addColorStop(0, look.dark); f.addColorStop(0.5, look.ground); f.addColorStop(1, look.light);
    g.fillStyle = f;
    circle(1);
    if (r < 6) return;
    g.globalAlpha = 0.9; // the flat floor of a large one
    g.fillStyle = look.ground;
    circle(0.58);
    g.globalAlpha = 1;
  }
  function flood(look) {
    g.fillStyle = look.lava;
    g.beginPath(); g.moveTo(0, 0);
    for (let y = 0; y <= H; y += 4) g.lineTo(shore(y), y);
    g.lineTo(0, H); g.fill();
  }
  function draw() {
    const look = LOOKS[wet], text = (t, x, y, side = 'left') => { g.font = '600 13px system-ui, sans-serif'; g.textAlign = side; const w = g.measureText(t).width + 14; g.fillStyle = 'rgb(20 22 38 / .82)'; g.beginPath(); g.roundRect(side === 'left' ? x : x - w, y, w, 22, 8); g.fill(); g.fillStyle = '#fff'; g.fillText(t, side === 'left' ? x + 7 : x - 7, y + 15.5); };
    g.clear();
    g.save();
    g.beginPath(); g.roundRect(0, 0, W, H, 12); g.clip();
    g.fillStyle = look.ground;
    g.fillRect(0, 0, W, H);
    if (wet) { // two rivers
      g.strokeStyle = '#4f8fd0'; g.lineWidth = 3; g.lineCap = 'round';
      for (const [x, y, k] of [[60, 0, 1], [300, 0, -1]]) { g.beginPath(); g.moveTo(x, y); for (let t = 0; t <= H; t += 6) g.lineTo(x + k * t * 0.35 + 14 * Math.sin(t / 19), t); g.stroke(); }
    }
    const seen = CRATERS.filter(there);
    for (const c of seen) if (!flooded() || c.born <= when) bowl(c, look);
    if (flooded()) { flood(look); for (const c of seen) if (c.born > when) bowl(c, c.x < shore(c.y) ? { ...look, ground: look.lava, dark: '#37363d', light: '#8d8b92' } : look); }
    const years = OLD - time;
    text(years < 0.05 ? 'today' : `${say(years, 1)} billion years ago`, 8, 8);
    text('50 km', W - 8, H - 42, 'right');
    g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.moveTo(W - 58, H - 12); g.lineTo(W - 8, H - 12); g.stroke();
    g.restore();
    // The handle at the edge of the lava.
    const [x, y] = hold();
    g.fillStyle = '#ff8a3c'; g.strokeStyle = '#fff'; g.lineWidth = 3;
    g.beginPath(); g.arc(x, y, 9, 0, TAU); g.fill(); g.stroke();
    g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, 15, 0, TAU); g.stroke();
  }
  const hold = () => [Math.max(20, edge), H / 2];
  stage.drawn(draw);
  const count = () => { const seen = CRATERS.filter(there), young = flooded() ? seen.filter((c) => c.x < shore(c.y)) : []; return [young.length, seen.length - young.length]; };
  stage.numbers(() => { const [young, old] = count(); return flooded() ? `craters on the lava: ${young} | on the old ground: ${old}` : `craters in the picture: ${old}`; });
  const setEdge = (v) => { edge = v <= 20 ? 0 : Math.round(limit(v, 0, 330)); when = time; };
  stage.handle({
    at: hold, way: 'sideways', to: (x) => setEdge(x),
    axes: [{ label: 'How far the lava flows', min: 0, max: 330, step: 10, get: () => edge, set: setEdge, say: (v) => `${v} kilometers` }],
  });
  stage.slider({ label: 'Time', color: 'e', min: 0, max: TODAY, step: 0.1, get: () => time, set: (v) => { time = round(v, 1); }, say: (v) => (v >= TODAY - 0.05 ? 'today' : `${say(OLD - v, 1)} billion years ago`) });
  stage.choice({ label: 'The ground', options: ['Without rain', 'With rain'], get: () => wet, set: (i) => { wet = i; } });
  const now = () => time > TODAY - 0.05;
  return {
    checks: { today: () => now() && !wet, lava: () => !stage.held && now() && !wet && flooded() && edge >= 120 && edge <= 260 && when >= 0.55 && when <= 1.05, rain: () => now() && !!wet },
    solve: { today: () => { time = TODAY; stage.update(); }, lava: () => { wet = 0; time = 0.7; setEdge(180); time = TODAY; stage.update(); }, rain: () => { time = TODAY; wet = 1; stage.update(); } },
    film: { lava: async (film) => { await film.set(2, 0); await film.set(1, 0.7); await film.set(0, 180); await film.set(1, TODAY); } },
  };
});
