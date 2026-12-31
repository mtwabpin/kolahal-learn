// A program is steps in order: a list of blocks that a finger adds, moves and takes out, and a robot that does them on a grid.
visual('programming-robot-steps', (stage) => {
  const CELL = 44, COLUMNS = 5, ROWS = 7, SLOTS = 7, SLOT = 46, LEFT = 2, TOP = 2, SIDE = 230, WIDE = 128, W = 360, H = 326;
  const WORDS = { F: 'forward()', L: 'left()', R: 'right()' }, AHEAD = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  const PLACES = { A: [2, 4], B: [4, 6], C: [2, 3] }, WALLS = [[0, 3], [2, 5], [3, 4]], START = [0, 6];
  const MONO = 'font-family:var(--mono);font-variant-ligatures:none;stroke:none;fill:var(--text);font-size:15px';
  let program = ['F', 'F'], at = 0, held = null, chosen = -1, clock = 0;

  /** Where the robot is after the first [count] lines, and the line that ran into a wall, if one did. turned counts quarter turns. */
  function follow(lines, count) {
    let [x, y] = START, turned = 0;
    const path = [[x, y]];
    for (let i = 0; i < Math.min(count, lines.length); i++) {
      if (lines[i] !== 'F') { turned += lines[i] === 'R' ? 1 : -1; continue; }
      const [dx, dy] = AHEAD[((turned % 4) + 4) % 4], [u, v] = [x + dx, y + dy];
      if (u < 0 || v < 0 || u >= COLUMNS || v >= ROWS || WALLS.some(([a, b]) => a === u && b === v)) return { x, y, turned, path, wall: i };
      [x, y] = [u, v];
      path.push([x, y]);
    }
    return { x, y, turned, path, wall: -1 };
  }
  const now = () => follow(program, at);
  const over = () => program.length > 0 && (at >= program.length || now().wall >= 0);
  const isAt = (name) => { const r = now(); return over() && r.wall < 0 && r.x === PLACES[name][0] && r.y === PLACES[name][1]; };
  const changed = () => { at = 0; run.rest(); };

  const svg = stage.svg(W, H, 'A robot on a grid of squares, and beside it the program: a list of commands');
  const DOWN = (H - ROWS * CELL) / 2; // the grid, in the middle beside the list
  const X = (x) => LEFT + (x + 0.5) * CELL, Y = (y) => DOWN + (y + 0.5) * CELL;
  for (let x = 0; x < COLUMNS; x++) for (let y = 0; y < ROWS; y++) {
    const wall = WALLS.some(([a, b]) => a === x && b === y);
    svg.add('rect', { x: LEFT + x * CELL + 1.5, y: DOWN + y * CELL + 1.5, width: CELL - 3, height: CELL - 3, rx: 6, class: wall ? 'f solid plain' : 'grid' });
  }
  for (const [name, [x, y]] of Object.entries(PLACES)) {
    svg.add('circle', { cx: X(x), cy: Y(y), r: 15, class: 'd area' });
    svg.add('text', { x: X(x), y: Y(y) + 5, class: 'strong middle', style: 'stroke:none' }, name);
  }
  const trail = svg.add('polyline', { class: 'e heavy', style: 'stroke-opacity:.55' });
  const robot = svg.group();
  robot.add('rect', { x: -12, y: -10, width: 24, height: 22, rx: 6, class: 'e dot' });
  robot.add('path', { d: 'M-7 -12L0 -19L7 -12Z', class: 'e solid' });
  robot.add('circle', { cx: -5, cy: -3, r: 2.5, class: 'plain', style: 'fill:var(--card)' });
  robot.add('circle', { cx: 5, cy: -3, r: 2.5, class: 'plain', style: 'fill:var(--card)' });
  const list = svg.group();

  function block(i, word, { x = SIDE, y = TOP + i * SLOT, lit, faint, ring } = {}) {
    list.add('rect', { x, y: y + 2, width: WIDE, height: SLOT - 4, rx: 8, class: lit ? 'e area bold' : 'f area', style: `${lit ? '' : 'fill-opacity:.14;stroke:none;'}opacity:${faint ? 0.4 : 1}` });
    if (ring) list.add('rect', { x: x - 1, y: y + 1, width: WIDE + 2, height: SLOT - 2, rx: 9, style: 'stroke:var(--text)' });
    list.add('text', { x: x + 20, y: y + SLOT / 2 + 5, class: 'end', style: 'stroke:none' }, i + 1);
    list.add('text', { x: x + 32, y: y + SLOT / 2 + 5, style: `${MONO};opacity:${faint ? 0.4 : 1}` }, WORDS[word]);
  }
  function draw() {
    const r = now();
    robot.root.style.cssText = `transition:transform .3s;transform:translate(${X(r.x)}px,${Y(r.y)}px) rotate(${r.turned * 90}deg)`;
    svg.set(trail, { points: r.path.map(([x, y]) => `${X(x)},${Y(y)}`).join(' ') });
    list.clear();
    for (let i = program.length; i < SLOTS; i++) {
      list.add('rect', { x: SIDE + 1, y: TOP + i * SLOT + 3, width: WIDE - 2, height: SLOT - 6, rx: 8, class: 'grid dashed' });
    }
    const lit = r.wall >= 0 ? r.wall : at - 1;
    program.forEach((word, i) => { if (i !== held?.i) block(i, word, { lit: i === lit, ring: i === chosen }); });
    if (held) block(held.i, program[held.i], { x: SIDE + held.dx, y: limit(held.y - SLOT / 2, 0, H - SLOT), lit: true, faint: held.out });
  }
  const step = () => { if (over()) at = 0; else at++; };
  const run = stage.motion((s) => {
    clock += s;
    if (clock < 0.55) return;
    clock = 0;
    if (over() || !program.length) run.rest(); else { step(); stage.update(); }
  }, { go: false });
  stage.drawn(draw);

  // The list takes the finger itself: a tap takes a block out, a drag moves it, and a drag to the side takes it out too.
  const pad = make('div');
  pad.tabIndex = 0;
  pad.setAttribute('role', 'group');
  pad.style.cssText = `position:absolute;touch-action:none;border-radius:8px;left:${SIDE / W * 100}%;top:0;width:${WIDE / W * 100}%;height:100%`;
  const take = (i) => { program.splice(i, 1); changed(); };
  const move = (i, j) => { program.splice(j, 0, ...program.splice(i, 1)); changed(); };
  pad.addEventListener('pointerdown', (e) => {
    const [x, y] = stage.place(e), i = Math.floor((y - TOP) / SLOT);
    if (held || i < 0 || i >= program.length) return;
    try { pad.setPointerCapture(e.pointerId); } catch { /* a finger that is gone already */ }
    [held, chosen] = [{ i, x, y, from: y, dx: 0, moved: false, out: false, finger: e.pointerId }, -1];
    stage.held = true;
    stage.update();
  });
  pad.addEventListener('pointermove', (e) => {
    if (held?.finger !== e.pointerId) return;
    const [x, y] = stage.place(e), to = limit(Math.floor((y - TOP) / SLOT), 0, program.length - 1);
    if (!held.moved && Math.hypot(x - held.x, y - held.from) < 7) return;
    Object.assign(held, { moved: true, y, dx: limit(x - held.x, -90, 4), out: Math.abs(x - held.x) > 60 });
    if (to !== held.i && !held.out) { move(held.i, to); held.i = to; }
    stage.update();
  });
  for (const end of ['pointerup', 'pointercancel']) pad.addEventListener(end, (e) => {
    if (held?.finger !== e.pointerId) return;
    const { i, moved, out } = held;
    held = null;
    stage.held = false;
    if (end === 'pointerup' && (!moved || out)) take(i);
    stage.update();
  });
  pad.addEventListener('keydown', (e) => {
    const by = { ArrowUp: -1, ArrowDown: 1 }[e.key], last = program.length - 1;
    if (by && last >= 0) {
      const to = limit(chosen + by, 0, last);
      if (e.shiftKey && chosen >= 0 && to !== chosen) move(chosen, to);
      chosen = to;
    } else if ((e.key === 'Delete' || e.key === 'Backspace') && program[chosen]) { take(chosen); chosen = Math.min(chosen, last - 1); }
    else return;
    e.preventDefault();
    stage.update();
  });
  pad.addEventListener('blur', () => { chosen = -1; stage.update(); });
  stage.box.append(pad);
  const spoken = () => pad.setAttribute('aria-label', `The program: ${program.map((w, i) => `${i + 1} ${WORDS[w]}`).join(', ') || 'empty'}. Arrow keys choose a line, Shift and an arrow key move it, Delete takes it out.`);
  stage.again.push(spoken);
  spoken();

  stage.numbers(() => {
    const r = now();
    if (!program.length) return 'The program is empty';
    if (r.wall >= 0) return `Line ${r.wall + 1}: the way is blocked, so it stops`;
    if (!at) return `${program.length} ${program.length === 1 ? 'line' : 'lines'}, not run yet`;
    return over() ? 'All lines have run' : `Line ${at} has run`;
  });
  const add = (word) => () => { if (program.length < SLOTS) program.push(word); changed(); };
  stage.buttons(Object.entries(WORDS).map(([key, word]) => [`+ ${word}`, add(key)]));
  // Three words of code side by side need a narrower letter and less room at the sides.
  for (const b of stage.controls.lastElementChild.children) b.style.cssText = 'font-family:var(--mono);font-size:13px;padding:0 2px';
  stage.buttons([['Run', () => { at = 0; clock = 0.4; run.go(); }], ['Step', () => { run.rest(); step(); }], ['Clear', () => { program = []; changed(); }]]);

  /** For the film: adds the lines that are missing for [lines], and starts anew if the program begins another way. */
  const written = async (film, lines) => {
    if (!lines.startsWith(program.join(''))) await film.press('Clear', 0);
    for (const key of lines.slice(program.length)) await film.press(`+ ${WORDS[key]}`, 0);
  };
  /** For the film: presses Run and waits until the last line has run. */
  const ran = async (film) => {
    await film.press('Run', 0);
    for (let n = 0; n < 12 && !over(); n++) await film.wait(0.51);
  };
  const solve = (lines) => () => { run.rest(); program = [...lines]; at = program.length; stage.update(); };
  return {
    checks: {
      a: () => isAt('A'),
      b: () => isAt('B') && [...program].sort().join('') === 'FFFFR',
      c: () => isAt('C'),
    },
    solve: { a: solve('FFRFF'), b: solve('RFFFF'), c: solve('FFRFFLF') },
    film: {
      a: async (film) => {
        for (const word of ['right()', 'forward()', 'forward()']) await film.press(`+ ${word}`, 0);
        await ran(film);
      },
      // The line with right() is dragged to the top.
      b: async (film) => {
        if (program.join('') === 'FFRFF') await film.move([SIDE + WIDE / 2, TOP + 2.5 * SLOT], [SIDE + WIDE / 2, TOP + SLOT / 2], 0.8);
        else await written(film, 'RFFFF');
        await ran(film);
      },
      // After b, right() is dragged down to line 3. Then the lines that are missing are added, and the end of the run goes quicker.
      c: async (film) => {
        if (program.join('') === 'RFFFF') await film.move([SIDE + WIDE / 2, TOP + SLOT / 2], [SIDE + WIDE / 2, TOP + 2.5 * SLOT], 0.4);
        await written(film, 'FFRFFLF');
        await film.press('Run', 0.7);
        run.rest();
        for (let n = 0; n < SLOTS && !over(); n++) { step(); stage.update(); await film.wait(0.18); }
        await film.wait(0.4);
      },
    },
  };
});
