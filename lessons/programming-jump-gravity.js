// A jump in two lines: the speed is added to the height in each frame, and gravity takes a little from the speed. A frog hops from pad to pad.
visual('programming-jump-gravity', (stage) => {
  const W = 360, H = 314, WATER = 192, AHEAD = 10, PADS = [35, 135, 285], WIDE = 22, SLOWEST = 3, FASTEST = 18;
  let speed = 5, gravity = 2, pad = 0, clock = 0;
  let jump = null, last = null; // jump: the one that is going on, { path, at }. last: how the last one ended, { from, to }, to is -1 for the water

  /** The height after each frame, from the first to the one in which it is down again. */
  function heights(v, g) {
    const out = [0];
    let h = 0;
    do { h += v; v -= g; out.push(Math.max(0, h)); } while (h > 0);
    return out;
  }
  const lands = (from, path) => PADS.findIndex((x) => Math.abs(PADS[from] + (path.length - 1) * AHEAD - x) <= WIDE);
  function end() {
    const to = lands(pad, jump.path);
    last = { from: pad, to };
    if (to >= 0) pad = to;
    jump = null;
    run.rest();
  }

  const svg = stage.svg(W, H, 'A frog on a lily pad, with the way of its next jump as dots, and below it the lines of code for the jump');
  const cut = svg.add('clipPath', { id: 'jump-gravity-cut' });
  cut.append(svg.add('rect', { x: 0, y: 0, width: W, height: WATER + 18, rx: 12 }));
  const pond = svg.group({ 'clip-path': 'url(#jump-gravity-cut)' }), code = svg.group();
  pond.add('rect', { x: 0, y: 0, width: W, height: WATER + 18, class: 'a plain', style: 'fill:var(--c);fill-opacity:.08' });
  pond.add('rect', { x: 0, y: WATER, width: W, height: 20, class: 'a area plain' });
  for (const x of PADS) pond.add('ellipse', { cx: x, cy: WATER + 3, rx: WIDE + 6, ry: 6, class: 'd dot' });
  const dots = pond.group(), splash = pond.add('path', { class: 'a bold' }), arrow = pond.arrow('e bold');
  const frog = pond.group();
  const legs = frog.add('path', { class: 'd heavy' });
  frog.add('ellipse', { cx: 0, cy: -9, rx: 15, ry: 9, class: 'd dot' });
  for (const x of [4, 12]) { frog.add('circle', { cx: x, cy: -18, r: 5, class: 'd dot' }); frog.add('circle', { cx: x + 1, cy: -18, r: 2, class: 'plain', style: 'fill:var(--card)' }); }
  const halo = pond.add('circle', { r: 14, class: 'e halo' }), grip = pond.add('circle', { r: 8, class: 'e grip' });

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
  const V = { label: 'Speed at the jump', color: 'e', min: SLOWEST, max: FASTEST, step: 1, px: 9, get: () => speed, set: (v) => { speed = v; last = null; } };
  const G = { label: 'Gravity', color: 'c', min: 1, max: 4, px: 18, get: () => gravity, set: (v) => { gravity = v; last = null; } };
  line(232, 'speed = ', V);
  line(268, 'height = height + speed');
  line(300, 'speed = speed - ', G);
  code.add('text', { x: W - 6, y: 237, class: 'end' }, 'at the jump');
  code.add('path', { d: `M${W - 98} 258q7 0 7 7v11q0 7 7 7q-7 0 -7 7v11q0 7 -7 7`, class: 'f' });
  code.add('text', { x: W - 6, y: 280, class: 'end' }, 'in each');
  code.add('text', { x: W - 6, y: 296, class: 'end' }, 'frame');

  const tip = () => [PADS[pad], WATER - 26 - speed * 6];
  function draw() {
    if (!stage.held) pulled = null;
    for (const write of written) write();
    const path = jump?.path ?? heights(speed, gravity), at = jump?.at ?? 0;
    // From the last pad a jump would go out of the picture, so there the dots of the one before stay until a number is changed.
    const from = !jump && pad === PADS.length - 1 && last?.to === pad ? last.from : pad;
    const X = (k) => PADS[from] + k * AHEAD, Y = (k) => WATER - path[k];
    dots.clear();
    for (let k = 1; k < path.length; k++) dots.add('circle', { cx: X(k), cy: Y(k), r: k === path.length - 1 ? 5 : 3, class: `${k === path.length - 1 ? 'b' : 'f'} solid plain` });
    svg.set(frog.root, { transform: `translate(${PADS[pad] + at * AHEAD} ${Y(at)})` });
    const down = at > 0 && at < path.length;
    svg.set(legs, { d: down ? 'M-10 -7L-20 0L-26 7M8 -4L15 4' : 'M-8 -6L-17 -10L-14 0H-20M8 -5L12 0' });
    for (const s of [halo, grip]) { svg.show(s, !jump); svg.set(s, { cx: tip()[0], cy: tip()[1] }); }
    if (jump) arrow.show(false); else arrow.to(PADS[pad], WATER - 24, tip()[0], tip()[1] + 9);
    const wet = !jump && last?.to === -1, sx = Math.min(W - 24, X(path.length - 1));
    svg.show(splash, wet);
    svg.set(splash, { d: `M${sx - 10} ${WATER - 4}q-6 -14 -16 -16M${sx - 3} ${WATER - 6}q-1 -16 -7 -24M${sx + 3} ${WATER - 6}q1 -16 7 -24M${sx + 10} ${WATER - 4}q6 -14 16 -16` });
  }
  const run = stage.motion((s) => {
    clock += s;
    if (clock < 1 / 20 || !jump) return;
    clock = 0;
    if (jump.at < jump.path.length - 1) jump.at++; else end();
    stage.update();
  }, { go: false });
  stage.drawn(draw);
  stage.handle({
    at: tip, way: 'upright', to: (x, y) => { if (!jump) V.set(limit(Math.round((WATER - 26 - y) / 6), SLOWEST, FASTEST)); }, axes: [V],
  });
  stage.numbers(() => {
    if (!jump && last?.to === -1) return 'Splash. The frog swims back';
    const path = jump?.path ?? heights(speed, gravity);
    return `${path.length - 1} frames in the air | highest at ${Math.max(...path)}`;
  });
  const start = () => { if (jump) return; last = null; jump = { path: heights(speed, gravity), at: 0 }; clock = 0; if (stage.calm) end(); else run.go(); };
  const back = () => { jump = null; last = null; pad = 0; run.rest(); };
  stage.buttons([['Jump', start], ['To the first pad', back]]);
  const leap = (from, v, g) => () => { back(); [pad, speed, gravity] = [from, v, g]; jump = { path: heights(v, g), at: 0 }; end(); stage.update(); };
  const did = (from, to) => !jump && last?.from === from && last.to === to;
  return {
    checks: { next: () => did(0, 1), far: () => did(1, 2), over: () => did(0, 2) },
    solve: { next: leap(0, 9, 2), far: leap(1, 14, 2), over: leap(0, 12, 1) },
    film: {
      next: async (film) => { await pull(film, V, 9); await film.press('Jump', 1); },
      far: async (film) => { await pull(film, V, 14); await film.press('Jump', 1.2); },
      over: async (film) => { await film.press('To the first pad', 0.2); await pull(film, G, 1); await pull(film, V, 12); await film.press('Jump', 1.6); },
    },
  };
});
