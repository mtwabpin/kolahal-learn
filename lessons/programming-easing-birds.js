// How a picture moves: two birds fly to their nests, frame by frame. One goes the same step each time, the other a part of the way that is left.
visual('programming-easing-birds', (stage) => {
  const W = 360, H = 252, LEFT = 22, FAR = 300, MOST = 60, A_AT = 40, B_AT = 164;
  let step = 6, part = 4, frame = 8, clock = 0;

  /** Where the birds are after [n] frames. */
  const placeA = (n) => Math.min(FAR, n * step);
  const placeB = (n) => { let b = 0; for (let i = 0; i < n; i++) b += (FAR - b) / part; return b; };
  /** The first frame in which A is ahead of B. */
  const passes = () => { for (let n = 1; n <= MOST; n++) if (placeA(n) > placeB(n) + 1e-9) return n; return -1; };

  const svg = stage.svg(W, H, 'Two birds on their way to a nest, with a mark for each frame, and the line of code that moves each');
  const marks = svg.group(), code = svg.group(), birds = [];
  for (const [y, c, name] of [[A_AT, 'a', 'a'], [B_AT, 'b', 'b']]) {
    svg.add('line', { x1: LEFT, x2: LEFT + FAR, y1: y + 20, y2: y + 20, class: 'grid' });
    svg.add('path', { d: `M${LEFT + FAR - 17} ${y + 9}q17 18 34 0q-3 15 -17 15t-17 -15Z`, class: 'f area' });
    svg.add('text', { x: LEFT, y: y + 40, class: 'middle' }, 0);
    svg.add('text', { x: LEFT + FAR, y: y + 40, class: 'middle' }, FAR);
    const bird = svg.group();
    bird.add('path', { d: 'M-9 -1L-20 -7L-18 4Z', class: `${c} solid plain` });
    bird.add('circle', { cx: 0, cy: 0, r: 11, class: `${c} dot` });
    bird.add('path', { d: 'M10 -3L18 0L10 3Z', class: 'c solid plain' });
    bird.add('circle', { cx: 5, cy: -4, r: 1.8, class: 'plain', style: 'fill:var(--card)' });
    const wing = bird.add('path', { class: `${c} plain`, style: 'fill:color-mix(in srgb, var(--c), var(--card) 45%)' });
    birds.push({ bird, wing, y, c, name });
  }

  const MONO = 'font-family:var(--mono);font-variant-ligatures:none;stroke:none;fill:var(--text);font-size:15px;white-space:pre';
  const ruler = code.add('text', { style: MONO }, 'mmmmmmmmmm'), CHAR = ruler.getComputedTextLength() / 10 || 9; // each theme has a mono font of its own
  ruler.remove();
  const written = []; // what puts each number of the code anew
  let pulled = null; // what the number under a finger was before
  /** A line of code at [y]. A part is a text, or a number to pull sideways: { color, label, min, max, step, px, get, set }, a step for each px. */
  function line(y, ...parts) {
    let x = 10;
    for (const part of parts) {
      if (typeof part === 'string') {
        const blank = part.length - part.trimStart().length;
        code.add('text', { x: x + blank * CHAR, y: y + 5, style: MONO }, part.trim());
        x += part.length * CHAR;
        continue;
      }
      const at = part.at = [x + 26, y], { min, max, step = 1, px = 8, get, set } = part;
      code.add('rect', { x: x + 2, y: y - 15, width: 48, height: 30, rx: 10, class: `${part.color} area` });
      code.add('path', { d: `M${x + 9} ${y - 3}l-3 3l3 3M${x + 43} ${y - 3}l3 3l-3 3`, class: part.color });
      const text = code.add('text', { x: x + 26, y: y + 5, class: 'middle', style: `${MONO};font-weight:700` });
      written.push(() => svg.set(text, {}, get()));
      stage.handle({
        at: () => at, way: 'sideways',
        to: (to) => { pulled ??= get(); set(limit(pulled + Math.round((to - at[0]) / px) * step, min, max)); },
        axes: [{ label: part.label, min, max, step, get, set }],
      });
      x += 52;
    }
  }
  /** For the film: a finger pulls a number of the code to [goal]. */
  const pull = (film, { at: [x, y], step = 1, px = 8, get }, goal) => film.move([x, y], [x + (goal - get()) / step * px, y], 1);
  const S = { label: 'Step of a in each frame', color: 'a', min: 3, max: 25, px: 7, get: () => step, set: (v) => { step = v; } };
  const D = { label: 'b goes the rest divided by this', color: 'b', min: 1, max: 20, px: 7, get: () => part, set: (v) => { part = v; } };
  line(102, 'a = a + ', S);
  line(226, `b = b + (${FAR} - b) / `, D);

  function draw() {
    if (!stage.held) pulled = null;
    for (const write of written) write();
    marks.clear();
    birds.forEach(({ bird, wing, y, c }, k) => {
      const place = k ? placeB : placeA;
      // A mark for each frame there will be, and stronger ones for those that have been.
      for (let n = 0; n <= MOST; n++) {
        const x = place(n);
        if (n && x - place(n - 1) < 0.4) break;
        marks.add('line', { x1: LEFT + x, x2: LEFT + x, y1: y + 14, y2: y + 26, class: c, style: `stroke-width:2;stroke-opacity:${n <= frame ? 1 : 0.35}` });
      }
      svg.set(bird.root, { transform: `translate(${round(LEFT + place(frame), 1)} ${y - 5}) scale(1.35)` });
      const up = frame % 2 && place(frame) < FAR - 1;
      svg.set(wing, { d: up ? 'M1 0Q-3 -13 -14 -15Q-13 -4 -5 2Z' : 'M1 0Q-1 8 -13 9Q-12 1 -5 -2Z' });
    });
  }
  const run = stage.motion((s) => {
    clock += s;
    if (clock < 1 / 15) return;
    clock -= 1 / 15;
    if (frame >= MOST) run.rest(); else { frame++; stage.update(); }
  }, { go: false });
  stage.drawn(draw);
  stage.numbers(() => `[a:a ${is(placeA(frame), 1)}] | [b:b ${is(placeB(frame), 1)}]`);
  stage.slider({ label: 'Frame', min: 0, max: MOST, get: () => frame, set: (v) => { run.rest(); frame = v; } });
  stage.buttons([['Play', () => { frame = 0; clock = 0; run.go(); }]]);
  const solve = (more) => () => { run.rest(); more(); stage.update(); };
  return {
    checks: {
      twenty: () => step === 15,
      half: () => part === 2,
      pass: () => !run.on && part === 10 && step === 15 && frame === passes(),
    },
    solve: { twenty: solve(() => { step = 15; }), half: solve(() => { part = 2; }), pass: solve(() => { [step, part] = [15, 10]; frame = passes(); }) },
    film: {
      twenty: async (film) => { await pull(film, S, 15); await film.press('Play', 1.5); },
      half: async (film) => { await pull(film, D, 2); await film.press('Play', 1); },
      pass: async (film) => { await pull(film, D, 10); await film.set(stage.parts.findIndex((p) => p.kind === 'slider'), 17); },
    },
  };
});
