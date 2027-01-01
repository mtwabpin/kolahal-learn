// A tank, a pipe and an outlet. A finger lifts and lowers the pipe's middle, and three heights stacked on each other always reach the level of the tank.
visual('engineering-flow-heads', (stage) => {
  // Meters above the outlet, and cm². No friction: this is Bernoulli's equation along the pipe, each part divided by the weight of the water.
  const LEVEL = 5, EXIT = 10, G = 9.81;
  let high = 1, area = 20;
  const fast = (a) => LEVEL * (EXIT / a) ** 2; // v²/2g where the cross section is a: the outlet has all of the level's height as speed
  const speed = (a) => Math.sqrt(2 * G * fast(a));
  const pressure = (z, a) => LEVEL - z - fast(a); // p/ρg, against the air outside

  const W = 360, H = 304, M = 30, Y = (z) => 262 - z * M, WALL = 62, END = 342, FROM = 96, TO = 260, GRIP = 247;
  const svg = stage.svg(W, H, 'A tank with a pipe whose middle can be lifted. Three arrows on each other show height, pressure and speed of the water there');
  const ease = (q) => (1 - Math.cos(Math.PI * limit(q, 0, 1))) / 2;
  const level = (x) => (x < FROM ? 0.9 + (high - 0.9) * ease((x - WALL) / (FROM - WALL)) : x > TO ? high * (1 - ease((x - TO) / (END - 12 - TO))) : high);
  const size = (x) => (x < FROM ? 30 + (area - 30) * ease((x - WALL) / (FROM - WALL)) : x > TO ? area + (EXIT - area) * ease((x - TO) / (END - 12 - TO)) : area);
  const half = (x) => 7 * Math.sqrt(size(x) / 10);
  svg.add('path', { d: `M14 ${Y(LEVEL)}H${WALL}V${Y(-0.3)}H14Z`, class: 'a area plain' });
  const water = svg.add('path', { class: 'a area plain' }), walls = svg.add('path', { class: 'f heavy' }), tank = svg.add('path', { class: 'f heavy' });
  svg.add('path', { d: `M14 ${Y(LEVEL)}H${W - 6}`, class: 'e dashed' });
  svg.add('text', { x: 36, y: Y(LEVEL) - 32, class: 'e middle' }, 'tank, 5 m');
  svg.add('path', { d: `M${WALL + 6} ${Y(0)}H${W - 6}`, class: 'grid' });
  svg.add('text', { x: W - 6, y: Y(0) + 28, class: 'end' }, 'outlet, 0 m');
  const grade = svg.add('path', { class: 'c bold dashed' }), dots = Array.from({ length: 22 }, () => svg.add('circle', { r: 2.5, class: 'a solid plain' }));
  const AT = [108, 138, 190], parts = [['d', 'z'], ['c', 'p/ρg'], ['a', 'v²/2g']].map(([c, t], i) => ({ arrow: svg.arrow(`${c} heavy`), name: svg.add('text', { x: AT[i] + 7, class: `${c} strong` }, t) }));
  const halo = svg.add('circle', { cx: GRIP, r: 14, class: 'd halo' }), grip = svg.add('circle', { cx: GRIP, r: 8, class: 'd grip' });
  let phase = 0;
  function draw() {
    const up = [], low = [], line = [], list = [];
    for (let x = WALL; x <= END; x += 4) {
      const z = Y(level(x)), s = (Y(level(x + 1)) - Y(level(x - 1))) / 2, n = Math.hypot(s, 1), h = half(x);
      list.push([x, z]);
      up.push(`${round(Math.max(WALL, x + s / n * h), 1)} ${round(z - h / n, 1)}`);
      low.push(`${round(Math.max(WALL, x - s / n * h), 1)} ${round(z + h / n, 1)}`);
      line.push(`${x} ${round(Y(LEVEL - fast(size(x))), 1)}`);
    }
    svg.set(water, { d: `M${up.join('L')}L${[...low].reverse().join('L')}Z` });
    svg.set(walls, { d: `M${up.join('L')}M${low.join('L')}` });
    svg.set(tank, { d: `M14 ${Y(LEVEL) - 24}V${Y(-0.3)}H${WALL}V${low[0].split(' ')[1]}M${WALL} ${up[0].split(' ')[1]}V${Y(LEVEL) - 24}` });
    svg.set(grade, { d: `M${line.join('L')}` });
    // Dots that were let go at equal times: far apart where the water is fast.
    const time = [0];
    for (let i = 1; i < list.length; i++) time.push(time[i - 1] + Math.hypot(list[i][0] - list[i - 1][0], list[i][1] - list[i - 1][1]) / speed(size(list[i][0])));
    dots.forEach((dot, k) => {
      const t = (k + phase) * 4.2, i = time.findIndex((q) => q > t);
      svg.show(dot, i > 0);
      if (i > 0) { const q = (t - time[i - 1]) / (time[i] - time[i - 1]); svg.set(dot, { cx: list[i - 1][0] + 4 * q, cy: list[i - 1][1] + (list[i][1] - list[i - 1][1]) * q }); }
    });
    const line1 = high + pressure(high, area), ends = [[0, high], [high, line1], [line1, LEVEL]];
    parts.forEach((p, i) => {
      const [a, b] = ends[i].map(Y), on = Math.abs(a - b) > 3;
      if (on) p.arrow.to(AT[i], a, AT[i], b, 10); else p.arrow.show(false);
      svg.show(p.name, Math.abs(a - b) > 18);
      svg.set(p.name, { y: (a + b) / 2 + 5 });
    });
    for (const e of [halo, grip]) svg.set(e, { cy: Y(high) });
  }
  stage.motion((s) => { phase = (phase + s * 2.2) % 1; draw(); }, { held: false });
  stage.drawn(draw);
  stage.numbers(() => `[d:z] ${say(high)} m | [c:p/ρg] ${is(pressure(high, area))} m | [a:v²/2g] ${is(fast(area))} m`);
  const lift = (z) => { high = limit(snap(z, 0.05), 0, 6); };
  stage.handle({ at: () => [GRIP, Y(high)], way: 'upright', to: (x, y) => lift((262 - y) / M), axes: [{ label: 'Height of the pipe in the middle', min: 0, max: 6, step: 0.05, get: () => high, set: lift, say: (z) => `${say(z)} meters above the outlet` }] });
  let sliding = false;
  stage.controls.addEventListener('pointerdown', () => { sliding = true; });
  for (const e of ['pointerup', 'pointercancel']) stage.controls.addEventListener(e, () => { sliding = false; stage.update(); });
  stage.slider({ label: 'Cross section in the middle', letter: 'A', color: 'a', min: 9, max: 30, step: 0.5, get: () => area, set: (a) => { area = a; }, say: (a) => `${say(a)} cm²` });
  const go = (z, a) => () => { high = z; area = a; stage.update(); }, free = () => !stage.held && !sliding;
  return {
    checks: {
      air: () => free() && Math.abs(pressure(high, area)) <= 0.051,
      siphon: () => free() && high >= 5.2,
      suck: () => free() && high <= 1.1 && pressure(high, area) < -0.05,
    },
    solve: { air: go(3.75, 20), siphon: go(5.7, 20), suck: go(1, 9.5) },
  };
});
