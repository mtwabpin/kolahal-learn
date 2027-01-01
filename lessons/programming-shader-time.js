// Time makes it move: a ball whose place comes from sin or fract of the time, and under it the trail of where it was.
visual('programming-shader-time', (stage) => {
  const W = 360, BALL = 60, LOW = 200, H = 304, R = 20, MOST = 30, BACK = 4; // the trail shows the last BACK seconds
  let now = 6.7, speed = 0.5, middle = 180, far = 60, kind = 0;
  const wave = (t) => (kind ? t * speed - Math.floor(t * speed) : Math.sin(t * speed)), x = (t) => middle + far * wave(t);

  const svg = stage.svg(W, H, 'A ball that moves from side to side, under it a line of where it was in the last seconds, and the code');
  const back = svg.group(), trail = svg.add('path', { class: 'b bold' }), names = svg.group(), drop = svg.add('line', { y1: BALL / 2 + R, y2: BALL + 8, class: 'b dashed' });
  const clip = svg.add('clipPath', { id: 'shader-time-cut' });
  clip.append(svg.add('rect', { x: 0, y: 0, width: W, height: LOW }));
  svg.set(trail, { 'clip-path': 'url(#shader-time-cut)' });
  const T = (ago) => BALL + 8 + ago / BACK * (LOW - BALL - 14);
  for (let s = 1; s <= BACK; s++) {
    back.add('line', { x1: 0, x2: W, y1: T(s), y2: T(s), class: 'grid' });
    names.add('text', { x: W - 2, y: T(s) - 4, class: 'end' }, s === 1 ? '1 s ago' : `${s} s`);
  }
  const { number, write, glsl, pull } = stage.code(svg);
  const S = number('speed', 'How fast', 'e', [0.5, 4, 0.5, 20], () => speed, (v) => { speed = v; });
  const M = number('start', 'Where it starts from', 'a', [0, 360, 20, 9], () => middle, (v) => { middle = v; });
  const F = number('far', 'How far it goes', 'c', [0, 360, 20, 9], () => far, (v) => { far = v; });
  const rows = () => [[`float s = ${kind ? 'fract' : 'sin'}(time * `, S, ');'], ['float x = ', M, ' + ', F, ' * s;']];
  const source = () => `vec3 color(vec2 p) {\n${glsl(rows())}\nfloat d = distance(p, vec2(x, ${BALL / 2}.)) - ${R}.;\nvec3 under = mix(card, a, .22);\nreturn mix(b / max(b.r, max(b.g, b.b)), under, smoothstep(-px, px, d)); }`;
  let shown = source();
  const paint = stage.shader({ height: BALL, values: { time: now, speed, start: middle, far, a: 'a', b: 'b', card: 'card' }, code: shown });

  function draw() {
    const next = source();
    if (next !== shown) paint.code(shown = next);
    paint.set({ time: now, speed, start: middle, far });
    let d = '', pen = 'M';
    for (let k = 0, last = null; k <= 160; k++) {
      const t = now - k / 160 * BACK, at = x(t);
      if (t < 0) break;
      if (kind && last !== null && at > last + far / 3) pen = 'M'; // where it starts again the line has a gap
      d += `${pen}${at.toFixed(1)} ${T(now - t).toFixed(1)}`;
      [pen, last] = ['L', at];
    }
    svg.set(trail, { d });
    svg.set(drop, { x1: x(now), x2: x(now) });
    write(221, rows(), 58);
  }
  stage.drawn(draw);
  stage.numbers(() => `time = ${now.toFixed(1)} | s ${is(wave(now))} | **x ${is(x(now), 0)}**`);
  const motion = stage.motion((dt) => { now = (now + dt) % MOST; stage.update(); });
  stage.slider({ label: 'time', color: 'b', min: 0, max: MOST, step: 0.1, get: () => Math.min(MOST, now), set: (v) => { now = v; motion.rest(); }, say: (v) => `${v.toFixed(1)} s` });
  stage.choice({ label: 'What is done with the time', options: ['sin', 'fract'], get: () => kind, set: (i) => { kind = i; } });
  stage.buttons([[() => (motion.on ? 'Stop the time' : 'Let the time run'), () => { if (motion.on) motion.rest(); else motion.go(); }]]);
  return {
    checks: {
      edges: () => kind === 0 && middle === 180 && far >= 160 && far <= 180,
      quick: () => kind === 0 && speed === 1,
      again: () => kind === 1 && middle === 0 && far === 360,
    },
    solve: {
      edges: () => { kind = 0; middle = 180; far = 160; stage.update(); },
      quick: () => { kind = 0; far = Math.max(far, 160); speed = 1; stage.update(); },
      again: () => { kind = 1; middle = 0; far = 360; stage.update(); },
    },
    film: {
      edges: async (film) => { await pull(film, F, 160); },
      quick: async (film) => { await pull(film, S, 1); await film.wait(0.6); },
      again: async (film) => { await film.press('fract', 0.2); await pull(film, M, 0); await pull(film, F, 360); },
    },
  };
});
