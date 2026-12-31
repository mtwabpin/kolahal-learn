// Position over time: a finger moves a walker up and down a street, and beside it the graph is drawn while the seconds go by.
visual('physics-walk-graph', (stage) => {
  const END = 10, FAR = 8, LINE = [[0, 2], [3, 7], [5.5, 7], [8, 2], [END, 2]];
  // The walk: where the walker is now, the time, and [time, position] of each moment.
  let at = 5, t = END, trail = [[0, 1], [4, 3], [6, 3], [END, 5]], follow = 0, free = true, pace = 1; // pace: the film goes through the seconds faster
  /** The position that the dashed line asks for at a time. */
  const asked = (time) => { const i = Math.max(1, LINE.findIndex(([u]) => u >= time)), [[u, a], [w, b]] = [LINE[i - 1], LINE[i]]; return a + (b - a) * (time - u) / (w - u); };
  /** How far the walk was from the dashed line, on average over the time. */
  function off() {
    let sum = 0;
    for (let i = 1; i < trail.length; i++) sum += Math.abs(trail[i][1] - asked(trail[i][0])) * (trail[i][0] - trail[i - 1][0]);
    return sum / (t || 1);
  }
  /** Whether the walker has stood far away for the last two seconds. */
  const stood = () => t > 2 && at >= 5.9 && Math.abs(trail.findLast(([u]) => u <= t - 2)[1] - at) < 0.3 && trail.every(([u, p]) => u < t - 2 || Math.abs(p - at) < 0.3);

  const W = 360, H = 292, ROAD = 34;
  const svg = stage.svg(W, H, 'A street from above with a walker on it, and beside it a graph of the position over time');
  const plot = stage.plot({ svg, x: [0, END], y: [0, FAR], box: [92, 18, 348, 264], xStep: 2, yStep: 2, xName: 'time in s', yName: 'position in m' });
  svg.add('rect', { x: ROAD - 22, y: 8, width: 44, height: plot.bottom - 8, rx: 6, class: 'f area plain', style: 'fill-opacity:.16' });
  svg.add('line', { x1: ROAD, x2: ROAD, y1: 16, y2: plot.bottom - 6, style: 'stroke:var(--muted);stroke-dasharray:9 11;stroke-opacity:.6' });
  svg.add('path', { d: `M${ROAD - 22} ${plot.bottom + 1}H${ROAD + 22}`, class: 'd heavy' });
  svg.add('text', { x: ROAD, y: plot.bottom + 28, class: 'd strong middle' }, 'home');
  const wish = plot.points(LINE, 'b heavy dashed'), line = plot.points(trail, 'a heavy');
  const link = svg.add('line', { x1: ROAD + 16, class: 'a dashed' }), pen = svg.add('circle', { r: 5, class: 'a dot' });
  // The walker from above: shoulders and a head.
  const walker = svg.group();
  walker.add('circle', { r: 17, class: 'a halo' });
  walker.add('ellipse', { rx: 13, ry: 6, class: 'a solid plain' });
  walker.add('circle', { r: 7, class: 'a grip' });

  function draw() {
    if (!stage.held) free = true;
    const y = plot.Y(at), x = plot.X(t);
    svg.show(wish.e, follow === 1);
    line.redo(trail);
    svg.set(walker.root, { transform: `translate(${ROAD} ${y})` });
    svg.set(link, { x2: x, y1: y, y2: y });
    svg.set(pen, { cx: x, cy: y });
  }
  const clock = stage.motion((s) => {
    t = Math.min(t + s * pace, END);
    trail.push([t, at]);
    if (t === END) clock.rest();
    stage.update();
  }, { go: false, held: false });
  /** The first move starts the clock. When it has run out, the walker stays, and the next touch begins a walk from there. */
  function walk(to) {
    if (t >= END) { if (!free) return; t = 0; trail = [[0, at]]; }
    free = false;
    at = limit(to, 0, FAR);
    if (t < END && !clock.on) clock.go();
  }
  stage.drawn(draw);
  stage.numbers(() => (follow && t === END ? `${say(off(), 1)} m beside the [b:dashed line] on average` : `After ${say(t, 1)} s: [a:${say(at, 1)} m] from home`));
  stage.handle({
    at: () => [ROAD, plot.Y(at)], way: 'upright', to: (x, y) => walk(plot.yAt(y)),
    axes: [{ label: 'Position of the walker', min: 0, max: FAR, step: 0.5, get: () => at, set: walk, say: (v) => `${say(v, 1)} m` }],
  });
  stage.choice({
    label: 'What to walk', options: ['Walk freely', 'Walk the dashed line'], get: () => follow,
    set: (i) => { follow = i; clock.rest(); if (i) [t, at, trail] = [0, 2, [[0, 2]]]; else [t, trail] = [END, [[0, at], [END, at]]]; },
  });
  const set = (mode, list) => () => { clock.rest(); [follow, trail, t] = [mode, list, END]; at = list.at(-1)[1]; stage.update(); };
  return {
    checks: {
      stand: () => !follow && trail.some(([, p]) => Math.abs(p - at) > 0.3) && stood(),
      home: () => !follow && at <= 0.5 && trail.some(([, p]) => p >= 4),
      line: () => follow === 1 && t === END && off() < 0.95,
    },
    solve: { stand: set(0, [[0, 1], [4, 6], [7, 6], [8, 6], [END, 6]]), home: set(0, [[0, 6], [3, 6], [8, 0], [END, 0]]), line: set(1, LINE) },
    film: {
      line: async (film) => {
        const go = (x, y) => walk(plot.yAt(y)), [low, high] = [[ROAD, plot.Y(2)], [ROAD, plot.Y(7)]];
        await film.set(1, 1);
        pace = 3.7;
        await film.move(low, high, 1, go);
        await film.move(high, low, 0.8, go);
        await film.wait(0.9);
        pace = 1;
      },
    },
  };
});
