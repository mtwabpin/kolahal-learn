// When averages don't settle: a lamp turns by chance and throws a spot on a wall. On a wall that ends, the average of the spots comes to
// rest. It takes far longer if the lamp keeps its direction for many flashes, and on an endless wall it never does.
visual('statistics-averages-lamp', (stage) => {
  // Draws with a fixed start, so that a task and its words fit what is seen.
  const draws = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
  const W = 360, H = 322, FAR = 2, END = 5, M = 30, WALL = 34, LAMP = [180, WALL + FAR * M], ALL = 1000, LAMPS = 5, KEEP = 100, TURN = Math.PI / 180;
  const ends = () => mode < 2, last = () => (ends() ? Math.atan(END / FAR) / TURN : 89.5);
  let mode = 0, angle = 30, shown = 0, turn = 0, runs = null;
  const hit = (degrees) => FAR * Math.tan(degrees * TURN);
  /** 1000 flashes for each of five lamps, and the average after each flash. Every direction that the wall allows has the same chance. */
  function flash() {
    const random = draws(1558 + 37 * mode + ++turn), edge = ends() ? Math.atan(END / FAR) : Math.PI / 2;
    runs = Array.from({ length: LAMPS }, () => {
      const spots = [], means = [];
      let total = 0;
      for (let k = 0; k < ALL; k++) {
        spots.push(mode === 1 && k % KEEP ? spots[k - 1] : FAR * Math.tan((2 * random() - 1) * edge));
        means.push((total += spots[k]) / (k + 1));
      }
      return { spots, means };
    });
    shown = stage.calm ? ALL : 0;
  }

  const svg = stage.svg(W, H, 'A lamp in front of a wall with the spot it throws, and below the average place of the spots after each flash');
  const wall = svg.add('line', { y1: WALL, y2: WALL, class: 'heavy f' }), spots = svg.add('path', { class: 'e', style: 'stroke-width:2;stroke-opacity:.5' });
  for (const v of [-4, -2, 0, 2, 4]) svg.add('text', { x: 180 + v * M, y: 13, class: 'middle' }, v === 4 ? '4 m' : say(v));
  const beam = svg.arrow('b bold'), spot = svg.add('circle', { cy: WALL, r: 6, class: 'b dot' });
  svg.add('circle', { cx: LAMP[0], cy: LAMP[1], r: 9, class: 'b solid' });
  const halo = svg.add('circle', { r: 14, class: 'b halo' }), grip = svg.add('circle', { r: 8, class: 'b grip' }), away = svg.add('text', { y: 66, class: 'b strong' });
  const plot = stage.plot({ svg, x: [0, ALL], y: [-6, 6], box: [34, 142, 344, 290], xStep: 200, yStep: 3, xSay: () => '' });
  for (let n = 200; n <= ALL; n += 200) svg.add('text', { x: plot.X(n), y: 307, class: 'middle' }, n);
  svg.add('text', { x: 34, y: 132 }, 'average so far, in m');
  svg.add('text', { x: 8, y: 307 }, 'flashes');
  const lines = Array.from({ length: LAMPS }, (_, i) => plot.inside.add('path', { class: i ? 'f' : 'e bold', style: i ? 'stroke-width:1.6' : null }));

  const AT = 44; // how far the point for the finger is from the lamp
  function draw() {
    const x = hit(angle), px = 180 + x * M, a = angle * TURN, [hx, hy] = [LAMP[0] + AT * Math.sin(a), LAMP[1] - AT * Math.cos(a)], out = Math.abs(x) > 5.8;
    svg.set(wall, { x1: ends() ? 180 - END * M : 4, x2: ends() ? 180 + END * M : 356 });
    // A spot that is out of the picture: the ray goes to the edge, and the distance stands there.
    const k = out ? (x > 0 ? 172 : -172) / (Math.sin(a) || 1) : 0;
    beam.to(...LAMP, ...(out ? [LAMP[0] + k * Math.sin(a), LAMP[1] - k * Math.cos(a)] : [px, WALL]));
    beam.head.style.display = out ? '' : 'none';
    svg.show(spot, !out);
    svg.set(spot, { cx: px });
    for (const c of [halo, grip]) svg.set(c, { cx: hx, cy: hy });
    svg.set(away, { x: x > 0 ? 352 : 8, class: `b strong${x > 0 ? ' end' : ''}` }, `${say(x, 1)} m`);
    const n = Math.floor(shown);
    svg.set(spots, { d: runs ? runs[0].spots.slice(0, n).filter((v) => Math.abs(v) < 5.8).map((v) => `M${round(180 + v * M, 1)} ${WALL - 13}v7`).join('') : '' });
    lines.forEach((l, i) => {
      if (!runs) return svg.set(l, { d: '' });
      const { means } = runs[i], list = [];
      for (let k = 0; k < n; k++) if (k < 40 || k % 5 === 0 || Math.abs(means[k] - means[k - 1]) > 0.15) list.push(`${list.length ? 'L' : 'M'}${round(plot.X(k + 1), 1)} ${round(plot.Y(limit(means[k], -20, 20)), 1)}`);
      svg.set(l, { d: list.join('') });
    });
  }
  stage.drawn(draw);
  const final = () => runs.map((r) => r.means[ALL - 1]);
  stage.numbers(() => (runs && shown >= ALL ? `At the end: ${final().map((v, i) => (i ? say(v, 1) : `[e:${say(v, 1)}]`)).join(', ')} m` : `Lamp at ${say(angle, 1)}° | spot at [b:${say(hit(angle), 1)} m]`));
  const set = (v) => { angle = limit(snap(v, 0.5), -Math.floor(last() * 2) / 2, Math.floor(last() * 2) / 2); };
  stage.handle({
    at: () => [LAMP[0] + AT * Math.sin(angle * TURN), LAMP[1] - AT * Math.cos(angle * TURN)],
    to: (x, y) => set(Math.atan2(x - LAMP[0], Math.max(LAMP[1] - y, 0)) / TURN),
    axes: [{ label: 'Direction of the lamp', min: -89.5, max: 89.5, step: 0.5, get: () => angle, set, say: (v) => `${say(v, 1)} degrees` }],
  });
  const setMode = (v) => { if (v === mode) return; mode = v; runs = null; shown = 0; set(angle); };
  stage.choice({ label: 'The wall and the lamp', options: ['10 m wall', 'Lamp sticks', 'Endless wall'], get: () => mode, set: setMode });
  const play = stage.motion((seconds) => {
    shown = Math.min(ALL, shown + seconds * ALL / 2.4);
    if (shown >= ALL) play.rest();
    stage.update();
  }, { go: false, held: false });
  stage.buttons([[`Flash ${ALL} times`, () => { flash(); if (!stage.calm) play.go(); }]]);
  const over = (m) => () => mode === m && !!runs && shown >= ALL, done = (m) => () => { setMode(m); flash(); shown = ALL; stage.update(); };
  const show = (name) => async (film) => { if (name) await film.press(name, 0.3); await film.press(`Flash ${ALL} times`, 3); };
  return {
    checks: { far: () => mode === 2 && Math.abs(hit(angle)) > 50, settle: over(0), sticks: over(1), jumps: over(2) },
    solve: { far: () => { setMode(2); angle = 88.5; stage.update(); }, settle: done(0), sticks: done(1), jumps: done(2) },
    film: { settle: show('10 m wall'), sticks: show('Lamp sticks'), jumps: show('Endless wall') },
  };
});
