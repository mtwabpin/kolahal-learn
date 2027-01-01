// A copper rod, 10 cm long, whose ends lie in ice. The finger draws its temperature, and time runs when it lets go. The bars below are how much of each sine shape is in
// the curve. Shape n fades n² times as fast as shape 1, so fine teeth are gone at once.
visual('engineering-math-heat-drawn', (stage) => {
  const W = 360, H = 320, L = 36, R = 350, T = 14, B = 164, N = 120, BARS = 12, BL = 222, TAU1 = 100 / (Math.PI ** 2 * 1.11); // 1.11 cm²/s: copper at 25 °C. Shape 1 falls to 1/e in 9.1 s
  const LAST = 20;
  const SIN = Array.from({ length: 2 * N }, (_, k) => Math.sin(k * Math.PI / N));
  let start = Array.from({ length: N + 1 }, (_, i) => 70 * Math.sin(Math.PI * i / N) + 12 * Math.sin(2 * Math.PI * i / N)), b = [], pos = 0; // pos: the slider, 0 to 100. Time goes with its square, as most happens early

  // ---- The numbers ----
  const time = () => LAST * (pos / 100) ** 2;
  /** How much of each shape is in the start. With all N - 1 of them their sum is the drawn curve exactly, at each of its points. */
  function take() {
    b = Array.from({ length: N }, (_, n) => { if (!n) return 0; let s = 0; for (let i = 1; i < N; i++) s += start[i] * SIN[n * i % (2 * N)]; return 2 * s / N; });
  }
  const size = (n, t = time()) => b[n] * Math.exp(-n * n * t / TAU1);
  function curve(t) {
    const c = b.map((_, n) => size(n, t)), last = c.findLastIndex((v) => Math.abs(v) > 1e-3);
    return start.map((_, i) => { let s = 0; for (let n = 1; n <= last; n++) s += c[n] * SIN[n * i % (2 * N)]; return s; });
  }
  take();

  // ---- The drawing ----
  const X = (i) => L + i / N * (R - L), Y = (v) => B - v / 100 * (B - T), svg = stage.svg(W, H, 'The temperature along a rod with cold ends, and below it how much of each sine shape is in it');
  svg.add('rect', { x: L, y: T, width: R - L, height: B - T, class: 'f area plain', style: 'fill-opacity:.08' });
  for (const v of [0, 50, 100]) { svg.add('path', { d: `M${L} ${Y(v)}H${R}`, class: v ? 'grid' : 'axis' }); svg.add('text', { x: L - 6, y: Y(v) + 5, class: 'end' }, v || '0°'); }
  const was = svg.add('path', { class: 'f dashed' }), area = svg.add('path', { class: 'a area plain' }), first = svg.add('path', { class: 'b bold dashed' }), line = svg.add('path', { class: 'a heavy', style: 'stroke-linejoin:round' });
  svg.add('rect', { x: L - 2, y: B + 2, width: R - L + 4, height: 9, rx: 3, class: 'f area' });
  for (const x of [L - 8, R - 4]) svg.add('rect', { x, y: B - 3, width: 12, height: 18, rx: 3, class: 'e area' });
  svg.add('text', { x: L + 10, y: B + 28 }, 'ends in ice, 0°');
  const clock = svg.add('text', { x: R, y: B + 28, class: 'end strong' });
  const BX = (n) => L + (n - 0.5) / BARS * (R - L), BY = (v) => 264 - v * 0.5;
  svg.add('path', { d: `M${L} ${BY(0)}H${R}`, class: 'axis' });
  const bars = Array.from({ length: BARS }, (_, k) => svg.add('rect', { x: BX(k + 1) - 9, width: 18, class: 'b solid', style: `fill-opacity:${k ? 0.65 : 1}` }));
  for (let n = 1; n <= BARS; n++) svg.add('text', { x: BX(n), y: 313, class: 'middle' }, n);
  svg.add('text', { x: R, y: 214, class: 'end' }, 'how much of each shape');
  const path = (list) => list.map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join('');
  let drawing = false;
  const run = stage.motion((s) => { pos = Math.min(12, pos + s * 5); if (pos >= 12) { run.rest(); stage.update(); } else { draw(); for (const a of stage.again) a(); } }, { go: false });
  function draw() {
    const t = time(), now = curve(t), d = path(now);
    svg.set(line, { d });
    svg.set(area, { d: `${d}L${R} ${B}L${L} ${B}Z` });
    svg.set(was, { d: t ? path(start) : '' });
    const one = size(1);
    svg.set(first, { d: path(start.map((_, i) => one * SIN[i])) });
    svg.set(clock, {}, `t = ${t.toFixed(t < 1 ? 2 : 1)} s`);
    bars.forEach((e, k) => { const v = size(k + 1), h = Math.max(0.4, Math.abs(limit(v, -70, 130)) * 0.5); svg.set(e, { y: v >= 0 ? BY(0) - h : BY(0), height: h }); });
  }
  stage.drawn(draw);
  stage.numbers(() => `[b:shape 1:] ${is(size(1), 1)}° | 2: ${is(size(2), 1)}° | 3: ${is(size(3), 1)}° | 8: ${is(size(8), 1)}°`);
  stage.slider({ letter: 't', label: 'time', color: 'a', min: 0, max: 100, step: 0.5, get: () => pos, set: (v) => { run.rest(); pos = v; }, say: () => `${say(time(), 2)} s` });
  const use = (f) => () => { run.rest(); start = start.map((_, i) => (i % N ? f(i / N) : 0)); pos = 0; take(); };
  /** Five teeth, as a finger would draw them. */
  const teeth = (x) => 20 + 65 * (1 - Math.abs(((x * 5) % 1) * 2 - 1));
  stage.buttons([['Teeth', use(teeth)], ['Warm end', use((x) => (x < 0.3 ? 90 : 10))], ['Smooth', use((x) => 70 * Math.sin(Math.PI * x))]]);

  // The finger draws on a pad over the rod.
  const pad = make('div');
  pad.style.cssText = `position:absolute;touch-action:none;cursor:crosshair;border-radius:4px;left:${L / W * 100}%;top:${(T - 8) / H * 100}%;width:${(R - L) / W * 100}%;height:${(B - T + 8) / H * 100}%`;
  stage.box.append(pad);
  let finger = null, last = null;
  /** Everything between the place before and this one gets its temperature, so a quick finger leaves no gaps. */
  function stroke(px, py) {
    const i = limit(Math.round((px - L) / (R - L) * N), 1, N - 1), v = limit((B - py) / (B - T) * 100, 0, 100), [j, w] = last ?? [i, v], n = Math.abs(i - j);
    for (let k = 0; k <= n; k++) start[j + Math.sign(i - j) * k] = n ? w + (v - w) * k / n : v;
    last = [i, v];
    take();
  }
  function down() { run.rest(); start = curve(time()); start[0] = start[N] = 0; pos = 0; last = null; drawing = true; stage.held = true; take(); }
  function up() { drawing = false; stage.held = false; if (!stage.calm) run.go(); }
  pad.addEventListener('pointerdown', (e) => { if (finger !== null) return; finger = e.pointerId; try { pad.setPointerCapture(finger); } catch { /* a finger that is gone already */ } down(); stroke(...stage.place(e)); stage.update(); });
  pad.addEventListener('pointermove', (e) => { if (e.pointerId === finger) { stroke(...stage.place(e)); stage.update(); } });
  for (const end of ['pointerup', 'pointercancel']) pad.addEventListener(end, (e) => { if (e.pointerId === finger) { finger = null; up(); stage.update(); } });

  const fine = (t) => Math.max(...b.slice(5).map((_, k) => Math.abs(size(k + 5, t))));
  const go = (p) => () => { run.rest(); pos = p; stage.update(); };
  return {
    checks: {
      teeth: () => !drawing && fine(0) >= 7,
      gone: () => !drawing && fine(0) >= 4 && fine() < 1 && size(1) > b[1] / 2 * 1.02,
      half: () => !drawing && !run.on && Math.abs(size(1) / b[1] - 0.5) < 0.02,
    },
    solve: { teeth: () => { use(teeth)(); stage.update(); }, gone: go(40), half: go(56) },
    film: {
      teeth: async (film) => {
        const points = [[L + 3, B - 6]];
        for (let k = 0; k < 5; k++) points.push([X((k + 0.5) / 5 * N), Y(84)], [X(Math.min(N - 2, (k + 1) / 5 * N)), Y(20)]);
        down();
        for (let k = 1; k < points.length; k++) await film.move(points[k - 1], points[k], 0.35, (x, y) => { stroke(x, y); stage.update(); });
        drawing = stage.held = false;
        stage.update();
        await film.wait(0.4);
      },
    },
  };
});
