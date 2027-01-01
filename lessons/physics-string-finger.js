// The tones of a string: a finger presses it down, so that a shorter piece swings, or only touches it, so that it swings in equal parts.
visual('physics-string-finger', (stage) => {
  const LONG = 60, OPEN = 220, SPEED = 2 * 0.6 * OPEN; // cm, Hz, m/s
  const NOTES = ['A', 'A♯', 'B', 'C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯'];
  let at = 10, touch = false, age = 0; // cm from the left end, and seconds since it was plucked
  /** In how many parts the string swings when it is touched at [p]: the fewest that have a node there. 0 when nothing fits. */
  const parts = (p = at) => [2, 3, 4, 5].find((n) => Math.abs(p * n / LONG - Math.round(p * n / LONG)) < 1e-6) ?? 0;
  /** The piece that swings, [from, to] in cm, and in how many parts. */
  const swing = () => (at === 0 ? [0, LONG, 1] : touch ? [0, LONG, parts()] : [at, LONG, 1]);
  const pitch = () => { const [from, to, n] = swing(); return n ? SPEED * n / (2 * (to - from) / 100) : 0; };
  const half = () => Math.round(12 * Math.log2(pitch() / OPEN));

  const W = 360, H = 228, L = 24, CM = 5.2, Y = 50, X = (cm) => L + cm * CM, KEYS = 132, KEY = 22, LEFT = 15, WHITE = [0, 2, 3, 5, 7, 8, 10];
  const svg = stage.svg(W, H, 'A string held at both ends, with a finger on it. Below it a piano keyboard with the key of the same tone');
  for (const x of [X(0) - 8, X(LONG) + 2]) svg.add('rect', { x, y: Y - 16, width: 6, height: 32, rx: 2, class: 'f solid plain' });
  const quiet = svg.add('path', { class: 'f bold' }), body = svg.add('path', { class: 'e area plain' }), now = svg.add('path', { class: 'e heavy' });
  const ruler = svg.add('path', { class: 'a bold' }), long = svg.add('text', { y: Y + 62, class: 'a strong middle' });
  // Two octaves from the A of the open string, the black keys over the white ones.
  const keys = [];
  for (const black of [false, true]) for (let n = 0, w = 0; n <= 24; n++) {
    const white = WHITE.includes(n % 12);
    if (white !== black) { const x = LEFT + w * KEY - (white ? 0 : 7), wide = white ? KEY : 14; keys[n] = { white, mid: x + wide / 2, e: svg.add('rect', { x, y: KEYS, width: wide, height: white ? 88 : 52, rx: 3 }) }; }
    if (white) w++;
  }
  const label = svg.add('text', { y: KEYS + 78, class: 'on middle' });
  const halo = svg.add('circle', { cy: Y, r: 14, class: 'c halo' }), grip = svg.add('circle', { cy: Y, r: 8, class: 'c grip' });
  function string() {
    const [from, to, n] = swing(), wide = n === 1 ? 24 : n ? 20 : 2, count = Math.max(n, 1), one = (to - from) / count, fade = stage.calm ? 1 : Math.exp(-age / 3);
    const line = (size) => {
      let d = `M${round(X(from), 1)} ${Y}`;
      // Each part is one smooth arch.
      for (let k = 0; k < count; k++) { const a = X(from + k * one), b = X(from + (k + 1) * one), h = round(Y - (k % 2 ? -1 : 1) * size * 4 / 3, 1); d += `C${round(a + (b - a) * 0.36, 1)} ${h} ${round(b - (b - a) * 0.36, 1)} ${h} ${round(b, 1)} ${Y}`; }
      return d;
    };
    svg.set(body, { d: line(wide) + line(-wide) });
    svg.set(now, { d: line(wide * fade * Math.cos(age * (5 + n * 3))) });
  }
  function draw() {
    const [from, to, n] = swing(), one = (to - from) / Math.max(n, 1), key = n ? half() : -1, [a, b] = [X(to - one) + 2, X(to) - 2];
    svg.set(quiet, { d: `M${X(0)} ${Y}H${X(from)}` });
    svg.show(ruler, n > 0);
    svg.set(ruler, { d: `M${round(a, 1)} ${Y + 42}H${round(b, 1)}m-5 -4l5 4l-5 4M${round(a + 5, 1)} ${Y + 38}l-5 4l5 4` });
    svg.set(long, { x: X(to - one / 2) }, n ? `${say(one, 1)} cm` : '');
    keys.forEach(({ e, white }, k) => svg.set(e, k === key ? { class: 'e solid', style: 'stroke:var(--card)' } : { class: '', style: `fill:${white ? '#f7f5f0' : '#26232f'};stroke:#8b8794` }));
    svg.show(label, Boolean(keys[key]?.white));
    svg.set(label, { x: keys[key]?.mid ?? 0 }, n ? NOTES[key % 12] : '');
    for (const e of [halo, grip]) svg.set(e, { cx: X(at) });
    string();
  }
  const motion = stage.motion((s) => { age += s; if (age > 7) motion.rest(); string(); }, { go: false, held: false });
  const pluck = () => { age = 0; if (!stage.calm) motion.go(); };
  stage.drawn(draw);
  stage.numbers(() => {
    const n = swing()[2];
    if (!n) return 'No clear tone: the finger stops the swing';
    return `${n === 1 ? 'Swings in one piece' : `Swings in ${n} parts`} | **${say(pitch(), 0)} Hz** | near ${NOTES[half() % 12]} | ${is(pitch() / OPEN)} × 220 Hz`;
  });
  const put = (v) => {
    v = snap(limit(v, 0, 45), 0.5);
    // Where it can swing in equal parts, the last bit goes by itself.
    const near = touch ? [12, 15, 20, 24, 30, 36, 40, 45].find((p) => Math.abs(p - v) <= 1) ?? v : v;
    if (near === at) return;
    at = near;
    pluck();
  };
  stage.handle({
    at: () => [X(at), Y], way: 'sideways', to: (x) => put((x - L) / CM),
    axes: [{ label: 'Place of the finger', min: 0, max: 45, step: 2.5, get: () => at, set: put, say: (v) => `${say(v)} centimeters from the end` }],
  });
  stage.choice({ label: 'What the finger does', options: ['Press it down', 'Only touch it'], get: () => Number(touch), set: (i) => { touch = i === 1; put(at); pluck(); } });
  pluck();
  const set = (p, t) => () => { [at, touch] = [p, t]; pluck(); stage.update(); };
  return {
    checks: { octave: () => !touch && at === 30, fifth: () => !touch && at === 20, three: () => touch && parts() === 3 },
    solve: { octave: set(30, false), fifth: set(20, false), three: set(20, true) },
  };
});
