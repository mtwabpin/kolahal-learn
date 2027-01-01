// A program that calls a part of itself, which calls another part twice. A finger pulls the clock through the run. How each part finds its way back can be chosen: a fixed jump, one note, or a pile of notes.
visual('computers-small-way-back', (stage) => {
  const FIXED = 0, ONE = 1, PILE = 2, LAST = 16, COLUMN = (i) => (i < 4 ? 0 : i < 7 ? 1 : 2), ROW = (i) => i - [0, 4, 7][COLUMN(i)];
  let mode = FIXED, t = 0;
  const lines = () => ['LOAD 15', 'CALL 4', 'STORE 14', 'STOP', 'CALL 7', 'CALL 7', mode ? 'RETURN' : 'JUMP 2', 'STORE 13', 'ADD 13', mode ? 'RETURN' : 'JUMP 5'];
  /** What is so after each step: the next line, A, the notes (cells 10 and 11), the result, and what was done. */
  function run() {
    const program = lines().map((l) => l.split(' ')), cells = { 13: 0, 14: 0, 15: 5 }, all = [{ at: 0, a: 0, notes: [], result: 0, did: null, from: null }];
    let at = 0, a = 0, notes = [], stopped = false;
    while (all.length <= LAST) {
      if (stopped) { all.push({ ...all.at(-1), from: null }); continue; }
      const [word, to] = program[at], from = at;
      let did = `line ${at}: ${program[at].join(' ')}`;
      at++;
      if (word === 'LOAD') a = cells[to];
      if (word === 'ADD') a = (a + cells[to]) & 255;
      if (word === 'STORE') cells[to] = a;
      if (word === 'JUMP') at = Number(to);
      if (word === 'CALL') { if (mode) { notes = mode === PILE ? [...notes, at] : [at]; did += `, and note **${at}**`; } at = Number(to); }
      if (word === 'RETURN') { at = notes.at(-1); if (mode === PILE) notes = notes.slice(0, -1); did += `, to **${at}**`; }
      if (word === 'STOP') { stopped = true; at = from; }
      all.push({ at, a, notes: [...notes], result: cells[14], did, from, jump: /CALL|RETURN|JUMP/.test(word), stopped });
    }
    return all;
  }
  let states = run();
  const W = 360, H = 306, WIDE = 102, LEFT = [4, 129, 254], TALL = 27, TOP = 26, Y = (i) => TOP + ROW(i) * TALL + TALL / 2, BAR = 284, X = (n) => 22 + n / LAST * 316, MONO = 'font-family:var(--mono);font-size:14px;stroke:none', INK = 'stroke:none;fill:var(--text)';
  const svg = stage.svg(W, H, 'Three parts of a program side by side, the register, the notes for the way back, and a clock'), shapes = svg.group(), jump = svg.arrow('e heavy'), top = svg.group();
  ['main', 'times 4', 'times 2'].forEach((n, k) => svg.add('text', { x: LEFT[k] + WIDE / 2, y: 16, class: 'middle strong', style: INK }, n));
  stage.drawn(() => {
    shapes.clear();
    top.clear();
    const s = states[t];
    lines().forEach((line, i) => {
      const x = LEFT[COLUMN(i)], y = Y(i), now = i === s.at, back = /RETURN|JUMP/.test(line), c = now ? (s.stopped ? 'd' : 'e') : back ? 'b' : '';
      shapes.add('rect', { x, y: y - 12, width: WIDE, height: 24, rx: 7, class: now ? `${c} area` : 'grid', style: now ? '' : 'fill:none' });
      shapes.add('text', { x: x + 8, y: y + 5, class: `${c} ${now ? 'strong' : ''}`, style: `${MONO}${c ? '' : ';fill:var(--text)'}` }, `${i} ${line}`);
    });
    const [a, b] = [s.from, s.at];
    if (s.jump && COLUMN(a) !== COLUMN(b)) { const right = COLUMN(b) > COLUMN(a); jump.to(LEFT[COLUMN(a)] + (right ? WIDE : 0), Y(a), LEFT[COLUMN(b)] + (right ? 0 : WIDE), Y(b), 9); } else jump.show(false);
    // The register, the result, and the notes.
    shapes.add('text', { x: 55, y: 162, class: 'middle' }, 'A');
    shapes.add('text', { x: 55, y: 187, class: 'middle strong d', style: 'font-size:22px' }, s.a);
    shapes.add('text', { x: 55, y: 212, class: 'middle' }, 'result, cell 14');
    shapes.add('text', { x: 55, y: 237, class: 'middle strong d', style: 'font-size:22px' }, s.result || '…');
    shapes.add('text', { x: 242, y: 162, class: 'middle' }, mode ? 'notes: where to go on' : 'no notes');
    const slots = mode === PILE ? 2 : mode;
    for (let k = 0; k < slots; k++) {
      const y = 214 - k * 40, has = s.notes[k] !== undefined;
      shapes.add('rect', { x: 200, y, width: 84, height: 34, rx: 8, class: has ? 'b area' : 'grid', style: has ? '' : 'fill:none' });
      if (has) shapes.add('text', { x: 242, y: y + 24, class: 'middle strong b', style: 'font-size:20px' }, s.notes[k]);
      shapes.add('text', { x: 292, y: y + 22 }, `cell ${10 + k}`);
    }
    shapes.add('path', { d: `M${X(0)} ${BAR}H${X(LAST)}`, class: 'axis' });
    shapes.add('path', { d: Array.from({ length: LAST + 1 }, (_, n) => `M${X(n)} ${BAR - 4}v8`).join(''), class: 'axis' });
    shapes.add('path', { d: `M${X(0)} ${BAR}H${X(t)}`, class: 'e heavy' });
    top.add('circle', { cx: X(t), cy: BAR, r: 14, class: 'e halo' });
    top.add('circle', { cx: X(t), cy: BAR, r: 8, class: 'e grip' });
  });
  const set = (v) => { t = limit(Math.round(v), 0, LAST); };
  stage.handle({ at: () => [X(t), BAR], to: (x) => set((x - 22) / 316 * LAST), way: 'sideways', axes: [{ label: 'Steps of the clock', min: 0, max: LAST, step: 1, get: () => t, set }] });
  stage.numbers(() => { const s = states[t]; return `${t} ${t === 1 ? 'tick' : 'ticks'} | ${s.stopped ? 'it has **stopped**' : s.did ?? 'the program begins in line 0'}`; });
  stage.choice({ label: 'How a part finds its way back', options: ['Fixed jump', 'One note', 'A pile'], get: () => mode, set: (m) => { if (m !== mode) { mode = m; t = 0; states = run(); } } });
  const end = (m) => () => !stage.held && mode === m && t === LAST, go = (m) => () => { [mode, t] = [m, LAST]; states = run(); stage.update(); };
  const slow = (m, v) => async (film) => { await film.set(1, m); for (const n of v) await film.set(0, n); };
  return {
    checks: { fixed: end(FIXED), one: end(ONE), pile: () => !stage.held && mode === PILE && states[t].stopped },
    solve: { fixed: go(FIXED), one: go(ONE), pile: go(PILE) },
    film: { fixed: slow(FIXED, [6, LAST]), one: slow(ONE, [3, 11, LAST]), pile: slow(PILE, [3, 7, 11, 13]) },
  };
});
