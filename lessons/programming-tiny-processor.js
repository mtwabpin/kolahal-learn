// A small processor: a memory with instructions and numbers, one register, and a counter. Each instruction is fetched, done, and then the next one.
visual('programming-tiny-processor', (stage) => {
  const PROGRAMS = [
    { name: 'Two numbers', cells: ['LOAD 5', 'ADD 6', 'STORE 7', 'STOP', '', 5, 3, 0] },
    { name: 'A loop', cells: ['LOAD 7', 'ADD 6', 'STORE 7', 'JUMP 0', '', '', 2, 0] },
  ];
  const PHASES = ['Fetch', 'Do', 'Next'], BEAT = 0.55, OUT = 7;
  let program = 0, cells = [...PROGRAMS[0].cells], counter = 0, order = '', register = 0, phase = 0, stopped = false, moved = null, goes = 0;
  // moved: what went between memory and processor in the last step: { cell, into }.
  const parts = (text) => { const [word, to] = text.split(' '); return { word, to: Number(to) }; };
  function restart() {
    [counter, order, register, phase, stopped, moved] = [0, '', 0, 0, false, null];
    cells[OUT] = 0;
  }
  /** One of the three steps. */
  function step() {
    if (stopped) return;
    moved = null;
    if (phase === 0) { order = cells[counter]; moved = { cell: counter, into: true, what: 'order' }; phase = 1; return; }
    const { word, to } = parts(order);
    if (phase === 1) {
      if (word === 'LOAD') register = cells[to];
      if (word === 'ADD') register += cells[to];
      if (word === 'SUB') register -= cells[to];
      if (word === 'STORE') cells[to] = register;
      if (word === 'STOP') stopped = true;
      if (/LOAD|ADD|SUB|STORE/.test(word)) moved = { cell: to, into: word !== 'STORE', what: 'number' };
      phase = 2;
      return;
    }
    counter = word === 'JUMP' ? to : counter + 1;
    phase = 0;
  }

  const W = 360, H = 306, TALL = 34, LEFT = 214, WIDE = 142, Y = (i) => 24 + i * TALL + TALL / 2;
  const svg = stage.svg(W, H, 'A processor on the left, and a memory with eight numbered cells on the right');
  stage.view.root.setAttribute('role', 'group'); // some of the cells are buttons
  svg.add('text', { x: LEFT + WIDE / 2 + 10, y: 14, class: 'middle strong' }, 'Memory');
  svg.add('text', { x: 80, y: 14, class: 'middle strong' }, 'Processor');
  svg.add('rect', { x: 4, y: 24, width: 152, height: TALL * 8, rx: 14, class: 'f area', style: 'fill-opacity:.08' });
  const shapes = svg.group(), arrow = svg.arrow('b heavy');
  /** What a tap on a cell changes: the two numbers, and ADD to SUB and back. */
  const taps = (i) => typeof cells[i] === 'number' && i !== OUT || /^(ADD|SUB)/.test(cells[i]);
  function tapped(i) {
    if (!taps(i)) return;
    if (typeof cells[i] === 'number') cells[i] = cells[i] % 9 + 1;
    else cells[i] = cells[i].startsWith('ADD') ? cells[i].replace('ADD', 'SUB') : cells[i].replace('SUB', 'ADD');
    motion.rest();
    restart();
  }
  const keys = cells.map((_, i) => {
    const e = svg.add('rect', { x: LEFT, y: Y(i) - TALL / 2, width: WIDE, height: TALL, rx: 8, class: 'plain', role: 'button', tabindex: 0, style: 'pointer-events:all;cursor:pointer' });
    e.addEventListener('keydown', (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); tapped(i); stage.update(); } });
    return e;
  });
  // A cell is lower than a finger, so a tap a little beside one that can be changed counts too.
  stage.tap((x, y) => {
    const far = (i) => Math.abs(Y(i) - y), i = cells.map((_, k) => k).filter(taps).sort((a, b) => far(a) - far(b))[0];
    if (x > LEFT - 10 && far(i) < 27) { tapped(i); stage.update(); }
  });
  const MONO = 'font-family:var(--mono);font-size:15px;stroke:none';
  function draw() {
    shapes.clear();
    cells.forEach((value, i) => {
      const y = Y(i), now = i === counter, hit = moved?.cell === i;
      shapes.add('rect', { x: LEFT + 22, y: y - TALL / 2 + 2, width: WIDE - 22, height: TALL - 4, rx: 8, class: hit ? 'b bold' : taps(i) ? 'e' : 'grid', style: now ? 'fill:var(--c,var(--muted));fill-opacity:.18' : '' });
      shapes.add('text', { x: LEFT + 12, y: y + 5, class: 'middle' }, i);
      const number = typeof value === 'number';
      shapes.add('text', { x: LEFT + 22 + (WIDE - 22) / 2, y: y + 5, class: `middle strong ${number ? 'd' : 'a'}`, style: MONO }, number ? say(value) : value);
      svg.show(keys[i], taps(i));
      svg.set(keys[i], { 'aria-label': `Cell ${i}: ${value}. Change it` });
    });
    shapes.add('path', { d: `M${LEFT - 14} ${Y(counter) - 7}L${LEFT - 2} ${Y(counter)}L${LEFT - 14} ${Y(counter) + 7}Z`, class: 'e solid' });
    const fields = [['Next cell', counter, 'e', 62], ['Instruction', order || '…', 'a', 134], ['Register', say(register), 'd', 206]];
    for (const [name, value, color, y] of fields) {
      shapes.add('text', { x: 80, y: y - 16, class: 'middle' }, name);
      shapes.add('rect', { x: 20, y: y - 9, width: 120, height: 34, rx: 8, class: `${color} area`, style: 'fill-opacity:.12' });
      shapes.add('text', { x: 80, y: y + 13, class: `middle strong ${color}`, style: MONO }, value);
    }
    PHASES.forEach((name, i) => {
      const last = !stopped && (phase + 2) % 3 === i && order, x = 32 + i * 48;
      shapes.add('text', { x, y: 272, class: `middle ${last ? 'b strong' : ''}` }, name);
    });
    arrow.show(false);
    if (moved) {
      const y = moved.what === 'order' ? 142 : 214, m = Y(moved.cell);
      if (moved.into) arrow.to(LEFT - 18, m, 142, y); else arrow.to(142, y, LEFT - 18, m);
    }
  }
  const motion = stage.motion((s) => {
    goes += s;
    if (goes < BEAT) return;
    goes = 0;
    step();
    if (stopped) motion.rest();
    stage.update();
  }, { go: false });
  stage.drawn(draw);
  const SAYS = {
    LOAD: (n) => `Put the number of cell ${n} into the register`, ADD: (n) => `Add the number of cell ${n} to the register`, SUB: (n) => `Take the number of cell ${n} from the register`,
    STORE: (n) => `Copy the register into cell ${n}`, JUMP: (n) => `Go on at cell ${n}`, STOP: () => 'Stop here',
  };
  stage.numbers(() => {
    if (!order) return 'Fetch brings the first instruction';
    if (phase === 0) return `Next is cell ${counter}`;
    const { word, to } = parts(order);
    return SAYS[word](to);
  });
  stage.buttons([
    [() => (stopped ? 'Start again' : PHASES[phase]), () => { motion.rest(); if (stopped) restart(); else step(); }],
    [() => (motion.on ? 'Pause' : 'Run'), () => {
      if (motion.on) { motion.rest(); return; }
      if (stopped) restart();
      if (stage.calm) for (let k = 0; k < 12 && !stopped; k++) step(); else { goes = BEAT; motion.go(); }
    }],
  ]);
  // A name that stays, as the words on the button change.
  stage.parts.at(-1).all[1].setAttribute('aria-label', 'Run or pause');
  stage.choice({ label: 'Program', options: PROGRAMS.map((p) => p.name), get: () => program, set: (i) => { program = i; cells = [...PROGRAMS[i].cells]; motion.rest(); restart(); } });
  const until = (i, change, done) => () => {
    motion.rest();
    program = i;
    cells = [...PROGRAMS[i].cells];
    change?.();
    restart();
    for (let k = 0; k < 60 && !done(); k++) step();
    stage.update();
  };
  const checks = {
    add: () => program === 0 && stopped && cells[1].startsWith('ADD') && cells[OUT] === cells[5] + cells[6],
    subtract: () => program === 0 && stopped && cells[1].startsWith('SUB') && cells[OUT] === cells[5] - cells[6],
    loop: () => program === 1 && cells[1].startsWith('ADD') && counter === 0 && cells[OUT] >= 3 * cells[6],
  };
  /** For the film: the rest of a program goes quicker, as three times around the loop take 20 seconds. */
  const quick = async (film, done) => {
    motion.rest();
    for (let k = 0; k < 40 && !done(); k++) { step(); stage.update(); await film.wait(0.1); }
  };
  return {
    checks,
    solve: { add: until(0, null, checks.add), subtract: until(0, () => { cells[1] = 'SUB 6'; }, checks.subtract), loop: until(1, null, checks.loop) },
    film: {
      subtract: async (film) => { await film.tap(LEFT + 82, Y(1)); await film.press('Run or pause', BEAT * 5); await quick(film, checks.subtract); },
      loop: async (film) => {
        await film.press('A loop');
        await film.press('Run or pause', BEAT * 5);
        await quick(film, checks.loop);
      },
    },
  };
});
