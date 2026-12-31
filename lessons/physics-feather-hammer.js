// Falling with and without air: a hammer and a feather are let go from the same height. A mark each tenth of a second.
visual('physics-feather-hammer', (stage) => {
  const PLACES = [['Earth', 9.8, true], ['Earth, no air', 9.8, false], ['Moon', 1.6, false]], TOP = 2, BEAT = 0.1;
  // The speed at which the air pushes as hard as the weight pulls, in m/s.
  const THINGS = [{ name: 'Hammer', most: 40, x: 128 }, { name: 'Feather', most: 1, x: 238 }];
  let place = 0, height = 1, t = 0, falls = false;
  // The push of the air grows with the square of the speed: that gives these two.
  const speed = ({ most }, s) => { const [, g, air] = PLACES[place]; return air ? most * Math.tanh(g * s / most) : g * s; };
  const way = ({ most }, s) => { const [, g, air] = PLACES[place]; return air ? most * most / g * Math.log(Math.cosh(g * s / most)) : g * s * s / 2; };
  const lands = ({ most }) => { const [, g, air] = PLACES[place]; return air ? most / g * Math.acosh(Math.exp(height * g / most / most)) : Math.sqrt(2 * height / g); };
  /** The push of the air as a part of the weight. */
  const push = (thing, s) => (PLACES[place][2] ? (speed(thing, s) / thing.most) ** 2 : 0);
  const end = () => Math.max(...THINGS.map(lands)), ended = () => falls && t >= end() - 1e-9;

  const W = 360, H = 318, FLOOR = 276, M = 118, Y = (m) => FLOOR - m * M, LONG = 34;
  const svg = stage.svg(W, H, 'A hammer and a feather held at the same height over the ground');
  svg.add('rect', { x: 1, y: FLOOR, width: W - 2, height: 6, rx: 3, class: 'f area plain' });
  svg.add('line', { x1: 40, x2: 40, y1: Y(TOP), y2: FLOOR, class: 'axis' });
  for (let m = 0; m <= TOP; m += 0.5) {
    svg.add('line', { x1: 34, x2: 40, y1: Y(m), y2: Y(m), class: 'axis' });
    svg.add('text', { x: 30, y: Y(m) + 4, class: 'end' }, m === TOP ? '2 m' : say(m));
  }
  const bar = svg.add('path', { class: 'f heavy' });
  const grip = svg.add('circle', { cx: 318, r: 8, class: 'e grip' }), halo = svg.add('circle', { cx: 318, r: 14, class: 'e halo' });
  const shapes = THINGS.map(({ name, x }, i) => {
    const marks = svg.group(), g = svg.group();
    // Drawn with the lowest point at 0, 0.
    if (i) {
      g.add('path', { d: 'M0 0C-12 -8 -13 -24 0 -38C13 -24 12 -8 0 0Z', class: 'e area' });
      g.add('path', { d: 'M0 0V-34M0 -10l-7 -5M0 -10l7 -5M0 -18l-8 -5M0 -18l8 -5', class: 'e' });
    } else {
      g.add('rect', { x: -3, y: -38, width: 6, height: 27, rx: 2, class: 'e area' });
      g.add('rect', { x: -14, y: -13, width: 28, height: 13, rx: 3, class: 'e solid' });
    }
    return { marks, g, down: svg.add('path', { class: 'b heavy' }), up: svg.add('path', { class: 'a heavy' }), air: svg.add('text', { x: x + 32, class: 'a' }, 'air'), title: svg.add('text', { x, y: 16, class: 'strong middle' }, name) };
  });
  const arrow = (x, y, to) => {
    const l = Math.abs(to - y), h = Math.min(9, l * 0.6), s = Math.sign(to - y);
    return l < 1.5 ? '' : `M${x} ${y}V${to}M${x - h * 0.6} ${to - s * h}L${x} ${to}L${x + h * 0.6} ${to - s * h}`;
  };

  function draw() {
    const held = Y(height);
    svg.set(bar, { d: `M100 ${held - 42}H318V${held}` });
    svg.show(bar, !falls);
    for (const e of [grip, halo]) { svg.set(e, { cy: held }); svg.show(e, !falls); }
    THINGS.forEach((thing, i) => {
      const s = shapes[i], at = falls ? Math.min(t, lands(thing)) : 0, y = Y(height - Math.min(height, way(thing, at)));
      svg.set(s.g.root, { transform: `translate(${thing.x} ${round(y)})` });
      s.marks.clear();
      if (falls) for (let k = 0; k * BEAT <= at + 1e-9; k++) {
        const m = Y(height - way(thing, k * BEAT));
        s.marks.add('line', { x1: thing.x - 34, x2: thing.x - 22, y1: m, y2: m, class: 'e bold' });
      }
      // The forces in its last moment in the air stay in the picture when it is down.
      const part = push(thing, at);
      svg.set(s.down, { d: arrow(thing.x + 24, y - 12, y - 12 + LONG) });
      svg.set(s.up, { d: arrow(thing.x + 24, y - 12, y - 12 - part * LONG) });
      svg.set(s.air, { y: y - 24 });
      svg.show(s.air, part > 0.3);
    });
  }
  const motion = stage.motion((s) => {
    t = Math.min(t + s, end());
    if (ended()) motion.rest();
    stage.update();
  }, { go: false });
  let lift;
  const back = () => { motion.rest(); [falls, t] = [false, 0]; lift?.show(true); };
  function drop() {
    [falls, t] = [true, 0];
    lift.show(false);
    if (stage.calm) t = end(); else motion.go();
  }
  stage.drawn(draw);
  stage.numbers(() => {
    if (!falls) return `Height: ${say(height)} m | The [b:weight] pulls down`;
    return THINGS.map((thing) => (t >= lands(thing) - 1e-9 ? `${thing.name}: down after ${say(lands(thing))} s` : `${thing.name}: ${say(speed(thing, t), 1)} m/s`)).join(' | ');
  });
  const raise = (m) => { height = snap(limit(m, 0.2, TOP), 0.1); };
  lift = stage.handle({
    at: () => [318, Y(height)], way: 'upright', to: (x, y) => raise((FLOOR - y) / M),
    axes: [{ label: 'Height', min: 0.2, max: TOP, step: 0.1, get: () => height, set: raise, say: (m) => `${say(m)} m` }],
  });
  stage.choice({ label: 'Where', options: PLACES.map(([name]) => name), get: () => place, set: (i) => { place = i; back(); } });
  stage.buttons([[() => (falls ? 'Lift them again' : 'Let go'), () => (falls ? back() : drop())]]);
  const set = (where, m) => () => { [place, height] = [where, m]; drop(); motion.rest(); t = end(); stage.update(); };
  return {
    checks: {
      earth: () => ended() && place === 0,
      together: () => ended() && Math.abs(lands(THINGS[0]) - lands(THINGS[1])) < 0.01,
      late: () => ended() && lands(THINGS[1]) - lands(THINGS[0]) > 1.2,
    },
    solve: { earth: set(0, 1), together: set(2, 1.6), late: set(0, 2) },
  };
});
