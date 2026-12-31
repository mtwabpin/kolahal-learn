// Finding a bug: three short programs with a wrong result. Stepping writes beside each line what it did; a tap says which line is wrong.
visual('programming-bug-hunt', (stage) => {
  const W = 360, H = 320, TOP = 2, ROW = 46, MONO = 'font-family:var(--mono);font-variant-ligatures:none;stroke:none;fill:var(--text);font-size:15px;white-space:pre';
  /** lines: [indent, code, what is said when it is tapped though it is right]. trace: [line, what it did] in the order they run. */
  const PROGRAMS = [
    {
      lines: [[0, 'width = 3', 'The garden is 3 m wide. This line is right.'], [0, 'length = 5', 'The garden is 5 m long. This line is right.'],
        [0, 'half = width + length', '3 + 5 is 8, half of the way round. Right.'], [0, 'fence = half + 2'], [0, 'print(fence)', 'It shows fence, which was wrong before.']],
      trace: [[0, 'width is 3'], [1, 'length is 5'], [2, 'half is 8'], [3, 'fence is 10'], [4, 'shows 10']],
      wrong: 3, fixed: 'fence = half * 2', shows: 10, should: 16, found: 'Line 4: two halves are `half * 2`',
    },
    {
      lines: [[0, 'total = 0', 'Nothing is counted yet, so 0 is right.'], [0, 'for i in range(3):', 'Three parcels, three times. This line is right.'],
        [1, 'total = 5'], [0, 'print(total)', 'It shows total, which was wrong before.']],
      trace: [[0, 'total is 0'], [1, 'time 1'], [2, 'total is 5'], [1, 'time 2'], [2, 'total is 5, 5'], [1, 'time 3'], [2, 'total is 5, 5, 5'], [3, 'shows 5']],
      wrong: 2, fixed: 'total = total + 5', shows: 5, should: 15, found: 'Line 3: it must add 5 to what is there',
    },
    {
      lines: [[0, 'age = 12', 'The visitor is 12. This line is right.'], [0, 'if age <= 12:'], [1, 'price = 4', '4 is the right price for under 12.'],
        [0, 'else:', 'All others come here. This line is right.'], [1, 'price = 9', '9 is the right price from 12 on.'], [0, 'print(price)', 'It shows price, which was wrong before.']],
      trace: [[0, 'age is 12'], [1, '12 <= 12: True'], [2, 'price is 4'], [5, 'shows 4']],
      wrong: 1, fixed: 'if age < 12:', shows: 4, should: 9, found: 'Line 2: under 12 is `<`, not `<=`',
    },
  ];
  const found = PROGRAMS.map(() => false);
  let which = 0, ran = 0, tapped = -1;
  const program = () => PROGRAMS[which];

  const svg = stage.svg(W, H, 'A short program with a mistake in one line');
  // What can be tapped are shapes, so the drawing is a group of buttons and not one picture.
  stage.view.root.setAttribute('role', 'group');
  const under = svg.group(), buttons = svg.group(), over = svg.group();
  const pick = (i) => {
    if (i < 0 || i >= program().lines.length || found[which]) return;
    tapped = i;
    if (i === program().wrong) { found[which] = true; ran = 0; }
    stage.update();
  };
  stage.tap((x, y) => pick(Math.floor((y - TOP) / ROW)));
  /** A place for each line that a keyboard and a screen reader reach. Made anew only when the program changes, to keep the focus. */
  function places() {
    buttons.clear();
    program().lines.forEach(([, code], i) => {
      const b = buttons.add('rect', { x: 2, y: TOP + i * ROW + 1, width: W - 4, height: ROW - 2, rx: 8, class: 'plain', role: 'button', tabindex: 0, 'aria-label': `Line ${i + 1}: ${code}`, style: 'pointer-events:all;cursor:pointer' });
      b.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(i); } });
    });
  }
  function draw() {
    const { lines, trace, wrong, fixed, shows, should } = program(), good = found[which];
    under.clear();
    over.clear();
    const lit = ran ? trace[ran - 1][0] : -1, notes = {};
    for (const [line, note] of trace.slice(0, ran)) notes[line] = note;
    lines.forEach(([deep, code], i) => {
      const y = TOP + i * ROW, right = good && i === wrong, no = !good && i === tapped;
      under.add('rect', { x: 2, y: y + 2, width: W - 4, height: ROW - 4, rx: 8, class: right ? 'd area bold' : no ? 'c bold' : i === lit ? 'e area bold' : 'f area', style: right || no || i === lit ? '' : 'fill-opacity:.1;stroke:none' });
      over.add('text', { x: 20, y: y + ROW / 2 + 5, class: 'middle', style: 'stroke:none' }, i + 1);
      over.add('text', { x: 36 + deep * 24, y: y + ROW / 2 + 5, style: MONO }, right ? fixed : code);
      if (right) over.add('text', { x: W - 12, y: y + ROW / 2 + 5, class: 'd end', style: 'stroke:none;font-weight:600' }, 'put right');
      else if (notes[i] && !good) over.add('text', { x: W - 12, y: y + ROW / 2 + 5, class: 'end', style: `stroke:none;${i === lit ? 'fill:var(--text)' : ''}` }, notes[i]);
    });
    const y = TOP + 6 * ROW + 8;
    over.add('text', { x: 8, y: y + 21, class: 'strong' }, 'It shows');
    over.add('rect', { x: 78, y, width: 56, height: 32, rx: 8, class: good ? 'd area' : 'c area' });
    over.add('text', { x: 106, y: y + 22, class: 'middle', style: 'stroke:none;fill:var(--text);font-size:18px;font-weight:600' }, good ? should : shows);
    over.add('text', { x: 172, y: y + 21, class: 'strong' }, 'It should show');
    over.add('rect', { x: 290, y, width: 56, height: 32, rx: 8, class: 'd area' });
    over.add('text', { x: 318, y: y + 22, class: 'middle', style: 'stroke:none;fill:var(--text);font-size:18px;font-weight:600' }, should);
  }
  places();
  stage.drawn(draw);
  stage.numbers(() => {
    if (found[which]) return program().found;
    if (tapped >= 0) return program().lines[tapped][2];
    return ran ? `Line ${program().trace[ran - 1][0] + 1} has run` : 'Not stepped through yet';
  });
  const open = (i) => { [which, ran, tapped] = [i, 0, -1]; places(); };
  stage.choice({ label: 'Which program', options: ['Program 1', 'Program 2', 'Program 3'], get: () => which, set: open });
  // Narrow enough for three side by side.
  for (const b of stage.controls.lastElementChild.children) b.style.cssText = 'flex:1;padding:0 2px';
  stage.buttons([
    ['Step', () => { if (found[which]) return; tapped = -1; ran = ran >= program().trace.length ? 0 : ran + 1; }],
    ['Start again', () => { [found[which], ran, tapped] = [false, 0, -1]; }],
  ]);
  const solve = (i) => () => { open(i); found[i] = false; pick(PROGRAMS[i].wrong); };
  /** For the film: opens a program, steps through some of it and taps the wrong line. */
  const hunt = async (film, i, steps) => {
    if (which !== i) await film.press(`Program ${i + 1}`, 0);
    for (let n = 0; n < steps; n++) await film.press('Step', 0.15);
    await film.tap(150, TOP + (PROGRAMS[i].wrong + 0.5) * ROW);
  };
  return {
    checks: { fence: () => found[0], parcels: () => found[1], ticket: () => found[2] },
    solve: { fence: solve(0), parcels: solve(1), ticket: solve(2) },
    film: {
      fence: (film) => hunt(film, 0, 4),
      parcels: (film) => hunt(film, 1, 3),
      ticket: (film) => hunt(film, 2, 3),
    },
  };
});
