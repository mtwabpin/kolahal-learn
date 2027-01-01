// The tenth of a chain and the tenth of a row: a finger pulls a knob from box to box. In the chain it goes only where an arrow leads, in the row anywhere at once.
visual('programming-chain-walk', (stage) => {
  const W = 360, H = 262, COLS = 5, N = 15, VALUES = [31, 8, 54, 17, 42, 9, 63, 25, 70, 12, 48, 5, 36, 81, 20];
  const INK = 'stroke:none;fill:var(--text);font-size:15px;font-weight:600';
  let row = 0, at = 0, looks = 1, seen, been, near, last, pull = null, stuck = false; // seen: boxes that are open. been: whether the tenth was reached. near: whether the ninth was reached again after it. last: the two boxes opened last in the row
  const fresh = () => { [at, looks, seen, been, near, last, pull, stuck] = [0, 1, new Set([0]), false, false, [0], null, false]; };
  const again = () => { at = 0; looks++; seen = new Set([0]); stuck = false; };
  fresh();
  // The chain winds down the drawing; the row is read line by line.
  const X = (i) => { const c = i % COLS; return 44 + (row || Math.floor(i / COLS) % 2 === 0 ? c : COLS - 1 - c) * 68; }, Y = (i) => 38 + Math.floor(i / COLS) * 90;
  const KNOB = 34;
  function step() { at++; looks++; seen.add(at); if (at === 8 && been) near = true; if (at === 9) been = true; }
  function open(i) { at = i; looks++; seen = new Set([i]); last = [last.at(-1), i]; }
  const nearest = (x, y) => Array.from({ length: N }, (_, i) => i).sort((a, b) => Math.hypot(X(a) - x, Y(a) + KNOB - y) - Math.hypot(X(b) - x, Y(b) + KNOB - y))[0];
  const svg = stage.svg(W, H, 'Fifteen closed boxes. In the chain an arrow leads from each to the next, in the row they stand side by side with numbers from 0 to 14');
  const shapes = svg.group();
  stage.drawn(() => {
    if (pull && !stage.held) { if (row) { const i = nearest(...pull); if (i !== at) open(i); } pull = null; }
    if (!stage.held && !row && stuck === 'held') stuck = true;
    shapes.clear();
    const aim = row && pull ? nearest(...pull) : -1;
    for (let i = 0; i < N; i++) {
      const x = X(i), y = Y(i), on = seen.has(i), now = i === at;
      if (!row && i < N - 1) {
        const hot = i < at, a = shapes.arrow(`${hot ? 'b' : 'f'} bold`), [u, v] = [X(i + 1), Y(i + 1)];
        if (v === y) a.to(x + Math.sign(u - x) * 23, y, u - Math.sign(u - x) * 25, y, 9); else a.to(x, y + 21, u, v - 21, 10);
      }
      shapes.add('rect', { x: x - 21, y: y - 18, width: 42, height: 36, rx: 8, class: `${now || aim === i ? 'e' : on ? 'b' : 'f'} area ${now || aim === i ? 'bold' : ''}`, style: on ? '' : 'fill-opacity:.12' });
      if (on) shapes.add('text', { x, y: y + 5, class: 'middle', style: INK }, VALUES[i]);
      if (row && !(pull ? aim === i : now)) shapes.add('text', { x, y: y + 34, class: 'middle' }, i);
    }
    if (row) for (let k = 0; k < 3; k++) shapes.add('path', { d: `M${X(k * 5) - 25} ${Y(k * 5) - 22}H${X(k * 5 + 4) + 25}`, class: 'f', style: 'stroke-opacity:.6' });
    const [x, y] = pull ?? [X(at), Y(at) + KNOB];
    shapes.add('circle', { cx: x, cy: y, r: 14, class: 'e halo' });
    shapes.add('circle', { cx: x, cy: y, r: 8, class: 'e grip' });
  });
  stage.handle({
    at: () => pull ?? [X(at), Y(at) + KNOB],
    to: (x, y) => {
      if (row) { pull = [limit(x, 14, W - 14), limit(y, 30, H - 16)]; return; }
      const far = (i) => Math.hypot(X(i) - x, Y(i) + KNOB - y);
      while (at < N - 1 && far(at + 1) < far(at)) { step(); stuck = false; }
      if (at && far(at - 1) < far(at)) stuck = true;
    },
    axes: [{ label: 'The box that is open, from 0', min: 0, max: N - 1, step: 1, get: () => at, set: (v) => { if (row) { if (v !== at) open(v); } else if (v < at) { again(); while (at < v) step(); } else while (at < v) step(); } }],
  });
  stage.numbers(() => `looks: [b:${looks}] | ${row ? `open: index **${at}**` : stuck ? 'No arrow leads back' : `open: **number ${at + 1}** from the start`}`);
  stage.buttons([['Back to the first', () => { if (row) open(0); else if (at) again(); }]]);
  stage.choice({ label: 'What holds the numbers', options: ['Chain', 'Row'], get: () => row, set: (i) => { row = i; fresh(); } });
  const walk = (i) => { while (at < i) step(); };
  return {
    checks: { tenth: () => !stage.held && !row && been, ninth: () => !stage.held && !row && near, row: () => !stage.held && row === 1 && last[0] === 9 && last[1] === 8 },
    solve: {
      tenth: () => { row = 0; fresh(); walk(9); stage.update(); },
      ninth: () => { row = 0; fresh(); walk(9); again(); walk(8); stage.update(); },
      row: () => { row = 1; fresh(); open(9); open(8); stage.update(); },
    },
    film: {
      tenth: (film) => film.set(0, 9),
      ninth: async (film) => { await film.press('Back to the first'); await film.set(0, 8); },
      row: async (film) => { await film.press('Row'); for (const i of [9, 8]) { await film.move([X(at), Y(at) + KNOB], [X(i), Y(i) + KNOB], 0.9); await film.wait(0.4); } },
    },
  };
});
