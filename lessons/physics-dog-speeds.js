// Speed is the slope: a dog's run as a graph. A point on it is moved, and a dial shows the speed now and the average so far.
visual('physics-dog-speeds', (stage) => {
  const END = 20, LEGS = [[0, 2], [5, 0], [10, 6], [15, -2]]; // from which second, and how fast in m/s
  let t = 3;
  /** The speed at a time. The dog takes a second to change from one to the next. */
  function speed(u) {
    let v = LEGS[0][1];
    for (let i = 1; i < LEGS.length; i++) v += (LEGS[i][1] - LEGS[i - 1][1]) * limit(u - LEGS[i][0] + 0.5, 0, 1);
    return v;
  }
  /** Where the dog is: all changes of the speed, each for the time since it. */
  function place(u) {
    let s = LEGS[0][1] * u;
    for (let i = 1; i < LEGS.length; i++) {
      const k = u - LEGS[i][0] + 0.5, by = LEGS[i][1] - LEGS[i - 1][1];
      if (k > 0) s += by * (k < 1 ? k * k / 2 : k - 0.5);
    }
    return s;
  }
  const average = () => place(t) / t;

  const W = 360, H = 306, ROAD = 32;
  const svg = stage.svg(W, H, 'A dog on a path, below it the graph of its position over time, and a dial with its speed');
  const plot = stage.plot({ svg, x: [0, END], y: [0, 50], box: [34, 58, 346, 282], xStep: 5, yStep: 10, xName: 'time in s', yName: 'position in m' });
  const along = (m) => 34 + m * 6.24;
  svg.add('line', { x1: 34, x2: 346, y1: ROAD, y2: ROAD, class: 'axis' });
  for (let m = 0; m <= 50; m += 10) svg.add('line', { x1: along(m), x2: along(m), y1: ROAD, y2: ROAD + 6, class: 'axis' });
  const dog = svg.group();
  dog.add('path', { d: 'M-10 -8L-12 0M-6 -8L-4 0M5 -8L3 0M8 -8L11 0M-10 -12Q-16 -14 -16 -20', class: 'f bold' });
  dog.add('path', { d: 'M-11 -7V-14H7L10 -20L13 -23L14 -19H20V-14H14L10 -7Z', class: 'f solid' });

  plot.curve(place, 'f bold');
  const so = plot.points([], 'e bold dashed'), now = plot.points([], 'a heavy');
  const halo = svg.add('circle', { r: 14, class: 'a halo' }), grip = svg.add('circle', { r: 8, class: 'a grip' });
  // The dial, from −3 to 7 m/s.
  const CX = 112, CY = 142, R = 40, turn = (v) => (-210 + (v + 3) * 24) / 360 * TAU, dial = svg.group();
  dial.add('circle', { cx: CX, cy: CY, r: R + 20, style: 'fill:var(--card)' });
  for (let v = -2; v <= 6; v++) {
    const [c, s] = [Math.cos(turn(v)), Math.sin(turn(v))];
    dial.add('line', { x1: CX + c * (R - 3), y1: CY + s * (R - 3), x2: CX + c * (R + 3), y2: CY + s * (R + 3), class: v % 2 ? 'axis' : 'axis bold' });
    if (v % 2 === 0) dial.add('text', { x: CX + c * (R + 11), y: CY + s * (R + 11) + 4.5, class: 'middle' }, say(v));
  }
  dial.add('text', { x: CX, y: CY + 33, class: 'middle' }, 'm/s');
  const slow = dial.add('line', { x1: CX, y1: CY, class: 'e bold dashed' }), fast = dial.add('line', { x1: CX, y1: CY, class: 'a heavy' });
  dial.add('circle', { cx: CX, cy: CY, r: 5, class: 'a dot' });
  const needle = (e, v, l) => svg.set(e, { x2: CX + Math.cos(turn(v)) * l, y2: CY + Math.sin(turn(v)) * l });

  function draw() {
    const s = place(t), v = speed(t);
    svg.set(dog.root, { transform: `translate(${along(s)} ${ROAD - 1})${v < 0 ? ' scale(-1 1)' : ''}` });
    so.redo([[0, 0], [t, s]]);
    now.redo([[t - 2.2, s - 2.2 * v], [t + 2.2, s + 2.2 * v]]);
    for (const e of [halo, grip]) svg.set(e, { cx: plot.X(t), cy: plot.Y(s) });
    needle(slow, average(), R - 6);
    needle(fast, v, R - 6);
  }
  stage.drawn(draw);
  stage.numbers(() => `[a:Speed now] ${is(speed(t), 1)} m/s | [e:Average so far] ${is(average(), 1)} m/s`);
  const set = (u) => { t = limit(snap(u, 0.5), 1, END); };
  stage.handle({
    at: () => [plot.X(t), plot.Y(place(t))], way: 'sideways', to: (x) => set(plot.xAt(x)),
    axes: [{ label: 'Moment', min: 1, max: END, step: 0.5, get: () => t, set, say: (v) => `${say(v)} s` }],
  });
  const put = (u) => () => { t = u; stage.update(); };
  return {
    checks: { still: () => speed(t) === 0 && t > 5, again: () => t > 10 && Math.abs(average() - 2) < 0.01, back: () => speed(t) === -2 },
    solve: { still: put(8), again: put(12.5), back: put(18) },
  };
});
