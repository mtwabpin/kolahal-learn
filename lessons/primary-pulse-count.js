// One minute of heartbeats in four rows of 15 seconds, with the breaths behind them. A finger pulls how long one counts.
visual('primary-pulse-count', (stage) => {
  const W = 360, H = 318, LEFT = 20, RIGHT = 340, TOP = 96, ROW = 54, SECONDS = 15;
  const mix = (name, part, on = 'var(--card)') => `color-mix(in srgb, var(--${name}) ${part}%, ${on})`;
  // Beats and breaths in a minute, for a child of about nine.
  const DOES = [['Rest', 80, 20], ['Walk', 120, 28], ['Run', 160, 40]];
  let does = 0, t = 3, time = 0;
  const beats = () => DOES[does][1], breaths = () => DOES[does][2];
  const counted = (each, v = t) => Math.floor(v * each / 60 + 1e-9);
  const row = () => limit(Math.ceil(t / SECONDS) - 1, 0, 3);
  const X = (v) => LEFT + v / SECONDS * (RIGHT - LEFT);

  const svg = stage.svg(W, H, 'A heart and two lungs, and below them one minute of heartbeats in four rows of 15 seconds');
  // The heart and the lungs, with what was counted.
  const heart = svg.add('path', { d: 'M0 19C-26 1 -21 -18 -10 -18Q-2 -18 0 -9Q2 -18 10 -18C21 -18 26 1 0 19Z', class: 'c solid', style: 'stroke:none' });
  const lungs = svg.add('path', { d: 'M-4 -16Q-22 -16 -24 12Q-24 21 -14 17Q-4 14 -4 8ZM4 -16Q22 -16 24 12Q24 21 14 17Q4 14 4 8ZM0 -24V-8M0 -12L-5 -6M0 -12L5 -6', class: 'a area bold' });
  const SAYS = [[82, 'c'], [254, 'a']].map(([x, c]) => [svg.add('text', { x, y: 42, class: c, style: 'font-size:26px;font-weight:700' }), svg.add('text', { x, y: 62, class: `${c} strong` })]);
  const rows = svg.group(), over = svg.group();
  let last = '';
  function lines() {
    const key = `${does} ${t}`;
    if (key === last) return;
    last = key;
    rows.clear(); over.clear();
    for (let r = 0; r < 4; r++) {
      const y = TOP + r * ROW, from = r * SECONDS, part = limit((t - from) / SECONDS, 0, 1);
      rows.add('rect', { x: LEFT, y, width: RIGHT - LEFT, height: 40, rx: 8, style: `fill:${mix('text', 7)};stroke:none` });
      if (part) rows.add('rect', { x: LEFT, y, width: part * (RIGHT - LEFT), height: 40, rx: 8, style: `fill:${mix('bad', 20)};stroke:none` });
      // A breath goes up when air comes in.
      let d = '';
      for (let k = 0; k <= 160; k++) { const v = k / 160 * SECONDS; d += `${k ? 'L' : 'M'}${round(X(v), 1)} ${round(y + 27 + 9 * Math.cos((v + from) * breaths() / 60 * TAU), 1)}`; }
      rows.add('path', { d, class: 'a', style: 'stroke-width:2;stroke-opacity:.75' });
      for (let k = 0; k < counted(beats(), SECONDS); k++) {
        const v = (k + 0.5) * 60 / beats(), on = v + from < t;
        rows.add('path', { d: `M${X(v)} ${y + 6}v15`, class: on ? 'c' : 'f', style: `stroke-width:${on ? 3.4 : 2.4}${on ? '' : ';stroke-opacity:.6'}` });
      }
    }
    const y = TOP + row() * ROW, x = X(t - row() * SECONDS);
    over.add('path', { d: `M${x} ${y - 5}v50`, class: 'b bold' });
    over.add('circle', { cx: x, cy: y + 20, r: 14, class: 'b halo' });
    over.add('circle', { cx: x, cy: y + 20, r: 8, class: 'b grip' });
  }
  function draw() {
    const b = (time * beats() / 60) % 1, a = (time * breaths() / 60) % 1;
    svg.set(heart, { transform: `translate(48 44) scale(${round(1.15 - 0.16 * Math.exp(-(((b - 0.25) / 0.12) ** 2)), 3)})` });
    svg.set(lungs, { transform: `translate(218 46) scale(${round(1.05 - 0.1 * Math.cos(a * TAU), 3)} ${round(1.03 - 0.06 * Math.cos(a * TAU), 3)})` });
    for (const [i, each] of [beats(), breaths()].entries()) {
      const n = counted(each);
      svg.set(SAYS[i][0], {}, n);
      svg.set(SAYS[i][1], {}, ['heartbeat', 'breath'][i] + (n === 1 ? '' : 's'));
    }
    lines();
  }
  stage.drawn(draw);
  stage.numbers(() => `Counted for **${say(t)} ${t === 1 ? 'second' : 'seconds'}**`);
  stage.handle({
    at: () => [X(t - row() * SECONDS), TOP + row() * ROW + 20],
    to: (x, y) => {
      const r = limit(Math.floor((y - TOP + 7) / ROW), 0, 3), v = limit(Math.round((x - LEFT) / (RIGHT - LEFT) * SECONDS), r ? 1 : 0, SECONDS);
      t = r * SECONDS + v;
    },
    axes: [{ label: 'How long you count', min: 0, max: 60, step: 1, get: () => t, set: (v) => { t = Math.round(v); }, say: (v) => `${v} seconds` }],
  });
  stage.choice({ label: 'What the child does', options: DOES.map((d) => d[0]), get: () => does, set: (i) => { does = i; } });
  stage.motion((s) => { time += s; draw(); });
  const set = (d, v) => () => { does = d; t = v; stage.update(); };
  const through = (v) => async (film) => {
    // Row by row, as a finger goes.
    for (let r = row(); r < v / SECONDS; r++) await film.set(0, (r + 1) * SECONDS);
  };
  return {
    checks: { quarter: () => does === 0 && t === 15, minute: () => does === 0 && t === 60, run: () => does === 2 && t === 15 },
    solve: { quarter: set(0, 15), minute: set(0, 60), run: set(2, 15) },
    film: { quarter: through(15), minute: through(60), run: async (film) => { await film.set(1, 2); await film.set(0, 15); } },
  };
});
