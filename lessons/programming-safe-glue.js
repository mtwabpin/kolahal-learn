// A question to a database with a name in it, read letter by letter. Glued in, the apostrophe of a name ends the text too soon. Handed over apart, it is only a letter.
visual('programming-safe-glue', (stage) => {
  const W = 360, H = 318, CELL = 15, TAPE = 60, LEFT = 15, NAMES = ['Mara', 'O\'Brien'], ROWS = [['Mara', '7A'], ['O\'Brien', '8B'], ['Sam', '7A']];
  let who = 0, apart = false, read = 0;
  const tape = () => (apart ? 'WHERE name = ?' : `WHERE name = '${NAMES[who]}'`);
  /** What each letter is for the database: 'a' a command, 'b' text between two quotes, 'c' what it can't make sense of. */
  function kinds() {
    let text = false, closed = false;
    return [...tape()].map((ch) => {
      if (ch === '\'') { const before = text; if (!closed) { text = !text; closed = before; return 'b'; } return 'c'; }
      return text ? 'b' : closed ? 'c' : 'a';
    });
  }
  /** As far as it can be read: it stops at the end of the first word that makes no sense. */
  const stop = () => { const k = kinds(), i = k.indexOf('c'); return i < 0 ? k.length : i + 5; };
  const broken = () => !apart && read >= stop() && kinds().includes('c'), full = () => !broken() && read === tape().length;
  const svg = stage.svg(W, H, 'A question to a database on a strip of letters, what the database takes it for, and a table with three pupils');
  const shapes = svg.group(), X = (n) => LEFT + n * CELL;
  const mono = (size = 14) => `font-family:var(--mono);font-size:${size}px;stroke:none;fill:var(--text)`;
  function draw() {
    shapes.clear();
    const all = [...tape()], k = kinds();
    shapes.add('text', { x: LEFT, y: 22, style: mono() }, 'SELECT class FROM pupils');
    all.forEach((ch, i) => {
      const on = i < read, x = X(i);
      shapes.add('rect', { x: x + 0.5, y: TAPE - 24, width: CELL - 1, height: 34, rx: 3, class: `${on ? k[i] : 'f'} area plain`, style: on ? '' : 'fill-opacity:.12' });
      shapes.add('text', { x: x + CELL / 2, y: TAPE - 2, class: 'middle', style: mono(ch === '\'' ? 18 : 14) }, ch);
    });
    if (apart) {
      // The name has a box of its own, and comes to the place of the question mark as one piece.
      shapes.add('rect', { x: 246, y: TAPE - 24, width: 104, height: 34, rx: 10, class: `b area ${full() ? 'bold' : ''}` });
      shapes.add('text', { x: 298, y: TAPE - 2, class: 'middle', style: mono() }, NAMES[who]);
      shapes.add('text', { x: 350, y: 22, class: 'end' }, 'the name, apart');
    }
    const x = X(read);
    shapes.add('line', { x1: x, x2: x, y1: TAPE - 28, y2: TAPE + 26, class: 'e heavy' });
    shapes.add('circle', { cx: x, cy: TAPE + 38, r: 14, class: 'e halo' });
    shapes.add('circle', { cx: x, cy: TAPE + 38, r: 8, class: 'e grip' });
    // What was understood so far.
    shapes.add('rect', { x: 6, y: 124, width: W - 12, height: 80, rx: 14, class: broken() ? 'c area' : 'f', style: broken() ? '' : 'fill:none' });
    const part = (c) => all.filter((_, i) => i < read && k[i] === c).join('');
    const text = apart ? full() ? NAMES[who] : '' : part('b').replace(/^'|'$/g, '');
    shapes.add('text', { x: 18, y: 148, class: 'a', style: 'stroke:none' }, 'command');
    shapes.add('text', { x: 92, y: 148, style: mono() }, `SELECT … ${part('a')}`);
    shapes.add('text', { x: 18, y: 170, class: 'b', style: 'stroke:none' }, 'text');
    shapes.add('text', { x: 92, y: 170, style: mono() }, text);
    const said = broken() ? ['c', 'near "Brien": syntax error'] : full() ? ['d', `looks for the name ${NAMES[who]}`] : ['', 'reads on …'];
    shapes.add('text', { x: 18, y: 193, class: `strong ${said[0]}`, style: 'stroke:none' }, read ? said[1] : 'pull to read');
    // The table.
    ROWS.forEach(([name, room], i) => {
      const y = 222 + i * 31, hit = full() && name === NAMES[who];
      shapes.add('rect', { x: 6, y, width: W - 12, height: 28, rx: 8, class: `${hit ? 'd area bold' : 'f area plain'}`, style: hit ? '' : 'fill-opacity:.12' });
      shapes.add('text', { x: 18, y: y + 19, style: 'fill:var(--text);stroke:none' }, name);
      shapes.add('text', { x: 150, y: y + 19, class: hit ? 'strong' : '', style: 'fill:var(--text);stroke:none' }, room);
      if (hit) shapes.add('text', { x: W - 18, y: y + 19, class: 'end d', style: 'stroke:none' }, 'found');
    });
  }
  stage.drawn(draw);
  const put = (v) => { read = limit(Math.round(v), 0, stop()); };
  stage.handle({ at: () => [X(read), TAPE + 38], way: 'sideways', to: (x) => put((x - LEFT) / CELL),
    axes: [{ label: 'Read as far as letter', min: 0, max: 22, step: 1, get: () => read, set: put }] });
  stage.choice({ label: 'The name', options: NAMES, get: () => who, set: (i) => { who = i; read = 0; } });
  stage.choice({ label: 'How the name gets in', options: ['Glued in', 'Apart'], get: () => Number(apart), set: (i) => { apart = i === 1; read = 0; } });
  const set = (w, a) => () => { [who, apart] = [w, a]; read = stop(); stage.update(); };
  const rest = () => !stage.held;
  return {
    checks: { mara: () => rest() && who === 0 && !apart && full(), brien: () => rest() && broken(), cure: () => rest() && apart && who === 1 && full() },
    solve: { mara: set(0, false), brien: set(1, false), cure: set(1, true) },
  };
});
