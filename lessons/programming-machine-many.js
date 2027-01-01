// A machine with a choice: at a b it can stay or go on. A point stands at every place it could be, letter by letter, and a finger pulls the reader through the text.
visual('programming-machine-many', (stage) => {
  const W = 360, H = 300, X0 = 92, STEP = 36, ROWS = [84, 138, 192, 246], R = 17, END = 3, MONO = 'font-family:var(--mono);font-variant-ligatures:none;stroke:none;fill:var(--text);font-weight:600';
  let text = [...'abaabab'], read = 1;
  /** The places that one place leads to with a letter. The pattern: anything, then b, then two letters more. */
  const next = (s, c) => (s === 0 ? (c === 'b' ? [0, 1] : [0]) : s < END ? [s + 1] : []);
  /** For each letter read, the places with a point, and the steps that led there. */
  function run() {
    const lit = [[0]], steps = [];
    for (const c of text) {
      const made = lit.at(-1).flatMap((s) => next(s, c).map((to) => [s, to]));
      steps.push(made);
      lit.push([...new Set(made.map(([, to]) => to))].sort());
    }
    return { lit, steps };
  }
  const col = (i) => X0 + i * STEP, fits = () => run().lit.at(-1).includes(END);
  const svg = stage.svg(W, H, 'A machine with four places from top to bottom, and for each letter of a text the places where it can be');
  const g = svg.group();
  function draw() {
    g.clear();
    const { lit, steps } = run(), x = 34, c = text[read - 1];
    // The machine, from top to bottom.
    const down = (i, words, hot) => {
      g.add('path', { d: `M${x} ${ROWS[i] + R}V${ROWS[i + 1] - R - 8}`, class: hot ? 'e bold' : 'f' });
      g.add('path', { d: `M${x} ${ROWS[i + 1] - R - 1}l-5 -10h10Z`, class: `${hot ? 'e' : 'f'} solid` });
      g.add('text', { x: x + 9, y: (ROWS[i] + ROWS[i + 1]) / 2 + 4, style: `${MONO};font-size:13px` }, words);
    };
    down(0, 'b', c === 'b');
    down(1, 'a, b', steps[read - 1]?.some(([s]) => s === 1));
    down(2, 'a, b', steps[read - 1]?.some(([s]) => s === 2));
    g.add('path', { d: `M${x - 9} ${ROWS[0] - R + 2}C${x - 26} ${ROWS[0] - 48} ${x + 26} ${ROWS[0] - 48} ${x + 10} ${ROWS[0] - R - 2}`, class: read ? 'e bold' : 'f' });
    g.add('path', { d: `M${x + 8} ${ROWS[0] - R + 1}l-1 -11l9 5Z`, class: `${read ? 'e' : 'f'} solid` });
    g.add('text', { x, y: 30, class: 'middle', style: `${MONO};font-size:13px` }, 'a, b');
    ROWS.forEach((y, i) => {
      g.add('line', { x1: x + R + 4, x2: W - 8, y1: y, y2: y, class: 'grid' });
      g.add('circle', { cx: x, cy: y, r: R, class: i === END ? 'd bold' : 'f bold', style: 'fill:var(--card)' });
      if (i === END) g.add('circle', { cx: x, cy: y, r: R - 4, class: 'd' });
      if (lit[read].includes(i)) g.add('circle', { cx: x, cy: y, r: 7, class: `${i === END ? 'd' : 'e'} solid` });
    });
    g.add('text', { x, y: ROWS[END] + 33, class: 'd middle' }, 'end');
    // The text, and the way of every point so far.
    g.add('rect', { x: col(read) - 15, y: 34, width: 30, height: ROWS[END] - 14, rx: 10, class: 'e area plain', style: 'fill-opacity:.16' });
    steps.slice(0, read).forEach((made, i) => made.forEach(([s, to]) => g.add('line', { x1: col(i), y1: ROWS[s], x2: col(i + 1), y2: ROWS[to], class: to === END ? 'd bold' : 'e bold' })));
    lit.slice(0, read + 1).forEach((list, i) => list.forEach((s) => g.add('circle', { cx: col(i), cy: ROWS[s], r: i === read ? 7 : 4, class: `${s === END ? 'd' : 'e'} solid` })));
    text.forEach((letter, i) => {
      g.add('rect', { x: col(i + 1) - 14, y: 38, width: 28, height: 28, rx: 7, class: i < read ? (letter === 'b' ? 'b area' : 'a area') : 'grid' });
      g.add('text', { x: col(i + 1), y: 58, class: 'middle', style: `${MONO};font-size:16px` }, letter);
    });
    g.add('text', { x: col(0), y: 57, class: 'middle' }, 'start');
    g.add('circle', { cx: col(read), cy: H - 22, r: 14, class: 'e halo' });
    g.add('circle', { cx: col(read), cy: H - 22, r: 8, class: 'e grip' });
  }
  stage.drawn(draw);
  stage.handle({
    at: () => [col(read), H - 22], way: 'sideways', to: (x) => { read = limit(Math.round((x - X0) / STEP), 0, text.length); },
    axes: [{ label: 'Letters read', min: 0, max: text.length, step: 1, get: () => read, set: (v) => { read = Math.round(v); } }],
  });
  stage.numbers(() => {
    const n = run().lit[read].length, done = read === text.length;
    return `Points: **${n}**${done ? (fits() ? ' | [d:the text fits]' : ' | [c:no point at the end]') : ` | letters read: ${read}`}`;
  });
  const turn = () => { if (read) text[read - 1] = text[read - 1] === 'a' ? 'b' : 'a'; };
  stage.buttons([[() => (read ? `Change letter ${read} to ${text[read - 1] === 'a' ? 'b' : 'a'}` : 'Read a letter first'), turn]]);
  const spell = (words) => () => { text = [...words]; read = text.length; stage.update(); };
  const film = (words) => async (f) => {
    for (let i = 0; i < text.length; i++) if (text[i] !== words[i]) { await f.set(0, i + 1); await f.press(`Change letter ${i + 1} to ${words[i]}`, 0.2); }
    await f.set(0, text.length);
    await f.wait(0.5);
  };
  const end = () => !stage.held && read === text.length;
  return {
    checks: { read: () => end() && fits(), four: () => !stage.held && run().lit[read].length === 4, none: () => end() && !fits() },
    solve: { read: spell('abaabab'), four: spell('abaabbb'), none: spell('abaaabb') },
    film: { read: film('abaabab'), four: film('abaabbb'), none: film('abaaabb') },
  };
});
