// Running, ready, waiting: three programs are pulled to the waiting place and back, and a strip of time shows who gets the processor then.
visual('programming-process-states', (stage) => {
  const W = 360, H = 284, LEFT = 12, CELL = 14, SHOWN = 24, AFTER = 12, STRIP = 236, INK = 'stroke:none;fill:var(--text)';
  const PROGRAMS = [['Music', 'a', 'for a timer'], ['Browser', 'b', 'for the network'], ['Photos', 'd', 'for a key']];
  const READY = 60, RUNS = 180, WAITS = 300, Y = (i) => 46 + i * 49;
  let waits = [false, false, false], past = [], on = -1, left = 0, pull = null, since = 0; // on: who has the processor, −1 for nobody. left: turns until the picture rests

  // ---- The turns ----

  /** The next program that is ready gets the processor for one turn. */
  function next() {
    const k = [1, 2, 3].map((d) => (on + d + 3) % 3).find((i) => !waits[i]);
    on = k ?? -1;
    past.push(on);
    past = past.slice(-SHOWN);
  }
  for (let i = 0; i < SHOWN; i++) next();
  const share = (i) => (waits[i] ? 0 : Math.round(100 / waits.filter((w) => !w).length));

  // ---- The picture ----

  const svg = stage.svg(W, H, 'Three places for programs: ready, on the processor, and waiting. Below, a strip of time with the turns');
  const g = svg.group(), back = svg.arrow('f');
  const place = (i) => (pull?.i === i ? [pull.x, pull.y] : [waits[i] ? WAITS : on === i ? RUNS : READY, Y(i)]);
  stage.drawn(() => {
    g.clear();
    [['Ready', READY], ['Processor', RUNS], ['Waiting', WAITS]].forEach(([name, x]) => {
      const cpu = x === RUNS;
      g.add('text', { x, y: 14, class: `strong middle ${cpu ? 'e' : ''}` }, name);
      g.add('rect', { x: x - 55, y: 22, width: 110, height: 158, rx: 12, class: cpu ? 'e bold' : 'f' });
      if (cpu) g.add('rect', { x: x - 55, y: 22, width: 110, height: 158, rx: 12, class: 'e area plain', style: 'fill-opacity:.12' });
    });
    if (on < 0) g.add('text', { x: RUNS, y: Y(1) + 5, class: 'middle e' }, 'rests');
    PROGRAMS.forEach(([name, c, what], i) => {
      const [x, y] = place(i);
      g.add('rect', { x: x - 46, y: y - 15, width: 92, height: 30, rx: 15, style: 'fill:var(--card);stroke:none' });
      g.add('rect', { x: x - 46, y: y - 15, width: 92, height: 30, rx: 15, class: `${c} area${waits[i] ? ' dashed' : ' bold'}` });
      g.add('text', { x, y: y + 5, class: 'strong middle', style: INK }, name);
      if (waits[i] && pull?.i !== i) g.add('text', { x, y: y + 29, class: 'middle' }, what);
    });
    g.add('text', { x: 180, y: 205, class: 'middle' }, 'it has what it waited for');
    g.add('path', { d: 'M300 184V201H264', class: 'f' });
    g.add('path', { d: 'M96 201H60', class: 'f' });
    back.to(60, 201, 60, 183, 9);
    g.add('text', { x: LEFT, y: 230 }, 'Time');
    for (let k = 0; k < SHOWN; k++) {
      const who = past[k - (SHOWN - past.length)], c = PROGRAMS[who]?.[1];
      g.add('rect', { x: LEFT + k * CELL + 0.75, y: STRIP, width: CELL - 1.5, height: 28, rx: 2, class: c ? `${c} solid plain` : 'f', style: c ? 'fill-opacity:.75' : 'stroke-opacity:.5' });
    }
    g.add('text', { x: W - LEFT, y: 280, class: 'end' }, 'now');
  });
  const motion = stage.motion((seconds) => {
    since += seconds;
    if (since < 0.22) return;
    since = 0;
    next();
    if (--left <= 0) motion.rest();
    stage.draw();
  }, { go: false });
  const change = (i, w) => {
    if (waits[i] === w) return;
    waits[i] = w;
    if (waits[on] || on < 0) { on = -1; next(); } // the turn of one that waits is over at once, and a free processor is given away
    if (stage.calm) for (let k = 0; k < AFTER; k++) next(); else { left = AFTER; motion.go(); }
  };
  PROGRAMS.forEach(([name], i) => stage.handle({
    at: () => place(i),
    to: (x, y) => { pull = { i, x: limit(x, 48, W - 48), y: limit(y, 30, 172) }; },
    axes: [{ label: `${name}: 0 ready, 1 waiting`, min: 0, max: 1, step: 1, get: () => (waits[i] ? 1 : 0), set: (v) => change(i, v > 0.5) }],
  }));
  // A finger that lifts lets the program go where it is: over the right half of the processor it is meant for the waiting place.
  const { draw } = stage;
  stage.draw = () => {
    if (pull && !stage.held) { const { i, x } = pull; pull = null; change(i, x > 200); }
    draw();
  };
  stage.numbers(() => PROGRAMS.map(([name], i) => `${name} **${share(i)}%**`).join(' | '));
  const go = (...list) => () => { list.forEach((w, i) => change(i, w)); stage.update(); };
  const is = (...list) => () => !pull && list.every((w, i) => waits[i] === w);
  const drag = (film, i, x) => film.move(film.stage.parts[i].at(), [x, Y(i)], 0.9);
  return {
    checks: { key: is(false, false, true), all: is(true, true, true), one: is(true, true, false) },
    solve: { key: go(false, false, true), all: go(true, true, true), one: go(true, true, false) },
    film: {
      key: async (film) => { await drag(film, 2, WAITS); await film.wait(1.6); },
      all: async (film) => { await drag(film, 0, WAITS); await drag(film, 1, WAITS); await film.wait(1.4); },
      one: async (film) => { await drag(film, 2, READY); await film.wait(1.6); },
    },
  };
});
