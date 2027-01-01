// Water as a row of columns. In each step every column looks at its two neighbors only. A finger pushes a duck under and lets go. If a wave has to get farther than one column
// in a step, the calculation blows up.
visual('programming-simulate-water', (stage) => {
  const W = 360, H = 250, POOL = 3.6, WAVE = 2, FLAT = 130, BED = 240, R = 19, EDGE = 0.9999; // the pool is 3.6 m wide, and its waves go 2 m in a second
  let fine = 0, dt = 30, h = [], v = [], burst = false, duck = [90, FLAT], pushed = false, ran = 0, wait = 0;
  const cols = () => (fine ? 48 : 24), share = (ms = dt, n = cols()) => WAVE * ms / 1000 / (POOL / n); // how many columns a wave goes in a step
  const calmWater = () => { h = Array(cols()).fill(0); v = Array(cols()).fill(0); burst = false; ran = 0; pushed = false; wait = 0; };
  /** One step: each column is pulled toward the mean of its two neighbors. At the ends stands a wall, which is like a neighbor as high as the column itself. */
  function step() {
    const k = share() ** 2, n = h.length, slow = (stage.held ? 0.985 : EDGE) ** dt; // under a held duck the water comes to rest quickly, so that no shaking piles it up
    for (let i = 0; i < n; i++) v[i] = (v[i] + k * ((h[i - 1] ?? h[i]) + (h[i + 1] ?? h[i]) - 2 * h[i])) * slow;
    for (let i = 0; i < n; i++) { h[i] += v[i]; if (Math.abs(h[i]) > 260) burst = true; }
  }
  const at = (x) => limit(Math.floor(x / W * cols()), 0, cols() - 1);
  /** The duck presses the columns under it down. The water that it pushes away goes to all columns alike, so none is lost. */
  function press() { h.forEach((_, i) => { const x = (i + 0.5) / cols() * W, d = Math.abs(x - duck[0]); if (d < R + 6) { const low = FLAT - duck[1] - Math.sqrt(Math.max(0, (R + 6) ** 2 - d * d)) * 0.5 + 9; if (h[i] > low) { h[i] = low; v[i] = 0; } } }); const mean = (a) => a.reduce((s, q) => s + q, 0) / a.length, [m, n] = [mean(h), mean(v)]; h = h.map((q) => q - m); v = v.map((q) => q - n); }
  const big = () => Math.max(...h.map(Math.abs));
  function forward(ms) { for (wait += ms; wait >= dt && !burst; wait -= dt) { if (stage.held) press(); step(); } if (pushed && !stage.held && !burst) ran += ms; }

  const svg = stage.svg(W, H, 'A pool of water made of columns, with a duck on it');
  svg.add('rect', { x: 0, y: 8, width: W, height: BED - 8, rx: 10, class: 'a area plain', style: 'fill-opacity:.07' });
  const water = svg.group(), duckling = svg.group(), word = svg.add('text', { x: W / 2, y: 36, class: 'c strong middle' }, 'The calculation blew up');
  duckling.add('path', { d: 'M-17 -4C-17 8 15 9 15 -6C9 -3 5 -5 2 -7C-4 -6 -11 -8 -19 -13Z', class: 'b solid plain' });
  duckling.add('circle', { cx: 9, cy: -14, r: 8, class: 'b solid plain' });
  duckling.add('path', { d: 'M16 -15L24 -12L16 -10Z', class: 'c solid plain' });
  duckling.add('circle', { cx: 11, cy: -16, r: 1.8, style: 'fill:var(--card);stroke:none' });
  const halo = svg.add('circle', { r: 24, class: 'e halo', style: 'fill:none' });
  let bars = [];
  function draw() {
    const n = cols(), wide = W / n;
    if (bars.length !== n) { water.clear(); bars = h.map((_, i) => water.add('rect', { x: i * wide + 0.75, width: wide - 1.5, rx: Math.min(3, wide / 4), class: 'a solid plain' })); }
    bars.forEach((b, i) => { const y = limit(FLAT - h[i], 10, BED - 3); svg.set(b, { y, height: BED - y, style: `fill-opacity:${burst ? 0.5 : 0.8}` }); });
    if (!stage.held) duck[1] = limit(FLAT - h[at(duck[0])], burst ? 72 : 26, BED - 20); // below the words when it blew up
    duckling.root.setAttribute('transform', `translate(${round(duck[0], 1)} ${round(duck[1], 1)})`);
    svg.set(halo, { cx: duck[0], cy: duck[1] - 5 });
    svg.show(word, burst);
  }
  calmWater();
  const run = stage.motion((s) => { forward(s * 1000); stage.update(); if (burst || (!stage.held && ran > 3000 && big() < 0.4)) run.rest(); }, { go: false, held: false });
  stage.drawn(draw);
  let was = false;
  /** When the finger lets go the wave starts. Without animations it is worked out at once. */
  const let_go = () => { if (was && !stage.held) { was = false; if (pushed) { ran = 0; if (stage.calm) forward(2200); else run.go(); } } };
  function push(x, y) {
    if (burst) calmWater();
    duck = [limit(x, 24, W - 24), limit(y, 60, 205)];
    if (duck[1] > FLAT + 18) pushed = true;
    was = true;
    press();
    if (!stage.calm) run.go();
  }
  stage.handle({ at: () => [duck[0], duck[1] - 5], to: (x, y) => push(x, y + 5), axes: [
    { label: 'Duck, from left to right', min: 24, max: W - 24, step: 12, get: () => duck[0], set: (x) => push(x, duck[1]) },
    { label: 'Duck, pushed down', min: 60, max: 205, step: 15, get: () => duck[1], set: (y) => push(duck[0], y) }] });
  stage.numbers(() => { let_go(); return `in one step a wave has to go **${say(share(), 2)}** columns`; });
  stage.slider({ label: 'Length of a step', color: 'c', min: 10, max: 100, step: 5, get: () => dt, set: (x) => { if (x !== dt) { dt = x; calmWater(); } }, say: (x) => `${x} ms` });
  stage.choice({ label: 'How fine the water is', options: ['24 columns', '48 columns'], get: () => fine, set: (x) => { if (x !== fine) { fine = x; calmWater(); draw(); } } });
  stage.buttons([['Push the duck', () => { if (burst) calmWater(); duck[1] = 185; press(); pushed = true; ran = 0; if (stage.calm) forward(2200); else run.go(); }], ['Calm water', () => { run.rest(); calmWater(); }]]);
  const splash = (ms, f) => () => { run.rest(); dt = ms; fine = f; calmWater(); duck = [90, 185]; press(); pushed = true; was = false; forward(2200); stage.update(); };
  const good = () => !stage.held && pushed && !burst && ran >= 2000;
  return {
    checks: { wave: () => good() && !fine && share() <= 1, burst: () => burst && !fine, fine: () => good() && fine === 1 && share() <= 1 },
    solve: { wave: splash(30, 0), burst: splash(90, 0), fine: splash(30, 1) },
    film: {
      wave: async (f) => { await f.press('Push the duck', 2.4); },
      burst: async (f) => { await f.set(1, 90); await f.press('Push the duck', 2); },
      fine: async (f) => { await f.set(2, 1); await f.set(1, 30); await f.press('Push the duck', 2.3); },
    },
    test: { share, splash, press, hold: (x, y) => { duck = [x, y]; pushed = true; }, put: (ms, f) => { dt = ms; fine = f; calmWater(); }, state: () => ({ burst, ran, big: big(), h }), steps: (ms) => forward(ms) },
  };
});
