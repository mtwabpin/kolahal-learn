// Functions in Nix: numbers are pulled into x: y: x - y one by one, and after the first there is still a function. Or a set is filled and given as the one argument.
visual('programming-nix-functions', (stage) => {
  const W = 360, H = 258, INK = 'stroke:none;fill:var(--text)';
  const MONO = 'font-family:var(--mono);font-variant-ligatures:none;stroke:none;fill:var(--text);white-space:pre;font-size:';
  const NUMBERS = [9, 4, 2], BALL = [70, 180, 290], REST = 222, ROW = [32, 90, 148], MOUTH = 312;
  const ENTRIES = ['price = 5;', 'count = 3;', 'color = 1;', '...'], PLACE = [80, 168, 256, 328], UP = [112, 112, 112, 30];
  let mode = 0, fed = [], has = [false, false, false, false], pull = null; // fed: the numbers given so far. has: the entries of the set, and the dots in the head of the function
  const svg = stage.svg(W, H, 'A function, what is given to it, and what comes out');
  const g = svg.group();
  const text = (x, y, words, c = '', style = INK) => g.add('text', { x, y, class: c, style }, words);
  const row = (y, c, h = 46, dashed = '') => g.add('rect', { x: 5, y: y - h / 2, width: 350, height: h, rx: 12, class: `${c} area ${dashed}`, style: 'fill-opacity:.16' });
  function feed(v) { if (fed.length === 2) fed = []; fed.push(v); }
  /** What the call with the set gives: a value, or the error of Nix in two lines. */
  function called() {
    // Nix looks for what is missing first, and then for what is too much.
    if (!has[0]) return { error: 'called without required argument', name: "'price'" };
    if (has[2] && !has[3]) return { error: 'called with unexpected argument', name: "'color'" };
    return { value: 5 * (has[1] ? 3 : 1) };
  }
  function one() {
    const waits = fed.length < 2 ? fed.length : -1;
    ['x: y: x - y', `y: ${fed[0]} - y`].forEach((code, k) => {
      if (k > fed.length) return;
      row(ROW[k], k ? 'b' : 'e');
      text(16, ROW[k] + 6, code, '', `${MONO}17px`);
      text(262, ROW[k] + 5, k ? 'y' : 'x', 'end', `${MONO}15px;fill:var(--muted)`);
      g.add('circle', { cx: MOUTH, cy: ROW[k], r: 18, class: waits === k ? 'a bold dashed' : 'a area' });
      if (fed.length > k) text(MOUTH, ROW[k] + 6, fed[k], 'middle', `${INK};font-size:17px;font-weight:600`);
      if (fed.length > k) g.add('path', { d: `M180 ${ROW[k] + 25}v8m-5 -5l5 5l5 -5`, class: 'f bold' });
    });
    if (fed.length === 2) { row(ROW[2], 'd'); text(180, ROW[2] + 8, fed[0] - fed[1], 'middle', `${INK};font-size:24px;font-weight:700`); }
    NUMBERS.forEach((v, i) => {
      const [x, y] = pull?.i === i ? pull.at : [BALL[i], REST];
      if (pull?.i === i) g.add('circle', { cx: BALL[i], cy: REST, r: 20, class: 'f dashed' });
      g.add('circle', { cx: x, cy: y, r: 20, style: 'fill:var(--card);stroke:none' });
      g.add('circle', { cx: x, cy: y, r: 20, class: 'a area bold' });
      text(x, y + 6, v, 'middle', `${INK};font-size:18px;font-weight:600`);
    });
  }
  function set() {
    const out = called();
    g.add('rect', { x: 5, y: 6, width: 350, height: 56, rx: 12, class: 'e area', style: 'fill-opacity:.16' });
    text(14, 28, `{ price, count ? 1${has[3] ? ', ...' : ''} }:`, '', `${MONO}14px`);
    text(30, 50, 'price * count', '', `${MONO}14px`);
    text(8, 117, 'f {', '', `${MONO}15px`);
    text(302, 117, '}', '', `${MONO}15px`);
    g.add('rect', { x: 36, y: 86, width: 263, height: 52, rx: 12, class: 'b dashed' });
    row(168, out.error ? 'c' : 'd', 42);
    if (out.error) { text(180, 164, `error: function 'f' ${out.error}`, 'middle'); text(180, 182, out.name, 'middle', `${INK};font-weight:700`); } else text(180, 176, out.value, 'middle', `${INK};font-size:22px;font-weight:700`);
    ENTRIES.forEach((words, i) => {
      const home = [PLACE[i], has[i] ? UP[i] : REST], [x, y] = pull?.i === i ? pull.at : home, w = i === 3 ? 42 : 82;
      if (has[i] || pull?.i === i) g.add('rect', { x: PLACE[i] - w / 2, y: REST - 17, width: w, height: 34, rx: 9, class: 'f dashed' });
      g.add('rect', { x: x - w / 2, y: y - 17, width: w, height: 34, rx: 9, style: 'fill:var(--card);stroke:none' });
      g.add('rect', { x: x - w / 2, y: y - 17, width: w, height: 34, rx: 9, class: `${i === 3 ? 'e' : 'b'} area bold` });
      text(x, y + 5, words, 'middle', `${MONO}13px`);
    });
  }
  function draw() {
    if (pull && !stage.held) {
      const { i, at: [, y] } = pull;
      pull = null;
      if (!mode) { if (y < 180) feed(NUMBERS[i]); } else has[i] = y < (UP[i] + REST) / 2;
    }
    g.clear();
    if (mode) set(); else one();
  }
  stage.drawn(draw);
  const to = (i) => (x, y) => { pull = { i, at: [limit(x, 24, W - 24), limit(y, 22, H - 22)] }; };
  const balls = NUMBERS.map((v, i) => stage.handle({
    at: () => (pull?.i === i ? pull.at : [BALL[i], REST]), to: to(i),
    axes: [{ label: `Give the number ${v}: 1`, min: 0, max: 1, step: 1, get: () => 0, set: (k) => { if (k) feed(v); } }],
  }));
  const chips = ENTRIES.map((words, i) => stage.handle({
    at: () => (pull?.i === i ? pull.at : [PLACE[i], has[i] ? UP[i] : REST]), to: to(i),
    axes: [{ label: i === 3 ? 'The dots in the head of the function' : `The entry ${words}`, min: 0, max: 1, step: 1, get: () => Number(has[i]), set: (k) => { has[i] = k === 1; }, say: (k) => (k ? 'in' : 'out') }],
  }));
  const show = () => { balls.forEach((b) => b.show(!mode)); chips.forEach((c) => c.show(!!mode)); };
  stage.again.push(show);
  show();
  stage.choice({ label: 'What is given', options: ['One by one', 'A set'], get: () => mode, set: (v) => { [mode, pull] = [v, null]; } });
  stage.buttons([['Start again', () => { [fed, has, pull] = [[], [false, false, false, false], null]; }]]);
  const go = (m, f, h) => () => { [mode, fed, has, pull] = [m, [...f], h.map(Boolean), null]; stage.update(); };
  const give = (film, i, k) => film.move([BALL[i], REST], [MOUTH, ROW[k]], 0.9), put = (film, i) => film.move([PLACE[i], REST], [PLACE[i], UP[i]], 0.6);
  return {
    checks: {
      seven: () => !mode && fed.length === 2 && fed[0] - fed[1] === 7,
      fallback: () => !pull && mode === 1 && has[0] && !has[1] && !has[2],
      more: () => !pull && mode === 1 && has.every(Boolean),
    },
    solve: { seven: go(0, [9, 2], [0, 0, 0, 0]), fallback: go(1, [9, 2], [1, 0, 0, 0]), more: go(1, [9, 2], [1, 1, 1, 1]) },
    film: {
      seven: async (film) => { await give(film, 0, 0); await film.wait(0.3); await give(film, 2, 1); },
      fallback: async (film) => { await film.press('A set', 0.5); await put(film, 0); },
      more: async (film) => { await put(film, 1); await put(film, 2); await film.wait(0.3); await put(film, 3); },
    },
  };
});
