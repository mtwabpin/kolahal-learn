// Guessing at the fork: a finger pulls sixteen numbers over or under a line, and a counter with four states guesses each time which way the program goes.
visual('computers-fast-branch', (stage) => {
  const W = 360, H = 284, N = 16, LEFT = 82, U = 17, TOP = 10, FOOT = 138, MARKS = 160, STATE = 192, HIGH = 22, COST = 15, INK = 'stroke:none;fill:var(--text)';
  const STATES = ['strong yes', 'weak yes', 'weak no', 'strong no']; // from the top: 3 to 0
  const VALUES = [6, 12, 18, 24, 29, 35, 40, 45, 56, 61, 66, 72, 78, 84, 90, 96];

  // ---- The guesses ----

  const big = (v) => v > 50;
  /** For each number the state before it, the guess and whether it was right. The counter goes up by one after a yes and down after a no, from 0 to 3. */
  function guesses(list) {
    let state = 1;
    return list.map((v) => { const before = state, guess = before > 1, yes = big(v); state = limit(state + (yes ? 1 : -1), 0, 3); return { before, guess, yes, right: guess === yes }; });
  }
  const wrong = (list = numbers) => guesses(list).filter((x) => !x.right).length;
  let seed = 11;
  const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; };
  /** The numbers in an order by chance. One with 6 to 10 wrong guesses is taken, as about three of four such orders have (said in the lesson). */
  function mixed() {
    for (;;) {
      const list = [...VALUES];
      for (let i = N - 1; i > 0; i--) { const k = Math.floor(random() * (i + 1)); [list[i], list[k]] = [list[k], list[i]]; }
      if (wrong(list) >= 6 && wrong(list) <= 10) return list;
    }
  }
  let numbers = mixed(), pulled = false, keyAt = 0; // pulled: a finger has changed the numbers since the last button

  // ---- The picture ----

  const X = (i) => LEFT + i * U, Y = (v) => FOOT - v / 100 * (FOOT - TOP), S = (state) => STATE + (3 - state) * HIGH;
  const svg = stage.svg(W, H, 'Sixteen bars and a line at 50, a mark below each for a right or a wrong guess, and the state of the counter from bar to bar');
  const g = svg.group();
  const pad = make('div');
  pad.tabIndex = 0;
  pad.setAttribute('role', 'slider');
  pad.setAttribute('aria-valuemin', 0);
  pad.setAttribute('aria-valuemax', 100);
  pad.style.cssText = `position:absolute;touch-action:none;cursor:pointer;border-radius:8px;left:${LEFT / W * 100}%;top:0;width:${N * U / W * 100}%;height:${(FOOT + 4) / H * 100}%`;
  stage.box.append(pad);
  let finger = null, last = null;
  const put = (i, v) => { numbers[i] = limit(Math.round(v), 2, 100); if (numbers[i] === 50) numbers[i] = 51; pulled = true; keyAt = i; };
  /** A finger sets the bar under it. One that is quick leaves no bar out, and one that goes a little askew stays with its bar. */
  function stroke(e) {
    const [x, y] = stage.place(e), i = last && Math.abs(x - LEFT - (last[0] + 0.5) * U) < 0.9 * U ? last[0] : limit(Math.floor((x - LEFT) / U), 0, N - 1), v = (FOOT - y) / (FOOT - TOP) * 100, [from, was] = last ?? [i, v], n = Math.abs(i - from);
    for (let k = n ? 1 : 0; k <= n; k++) put(from + Math.sign(i - from) * k, n ? was + (v - was) * k / n : v);
    last = [i, v];
    stage.update();
  }
  pad.addEventListener('pointerdown', (e) => {
    if (finger !== null) return;
    finger = e.pointerId;
    try { pad.setPointerCapture(finger); } catch { /* a finger that is gone already */ }
    stage.held = true;
    last = null;
    stroke(e);
  });
  pad.addEventListener('pointermove', (e) => { if (e.pointerId === finger) stroke(e); });
  for (const end of ['pointerup', 'pointercancel']) pad.addEventListener(end, (e) => { if (e.pointerId === finger) { finger = null; stage.held = false; stage.update(); } });
  pad.addEventListener('keydown', (e) => {
    const side = { ArrowLeft: -1, ArrowRight: 1 }[e.key], up = { ArrowUp: 1, ArrowDown: -1 }[e.key];
    if (side) keyAt = limit(keyAt + side, 0, N - 1);
    else if (up) put(keyAt, numbers[keyAt] + up * 10);
    else return;
    e.preventDefault();
    stage.update();
  });
  for (const e of ['focus', 'blur']) pad.addEventListener(e, () => stage.draw());

  stage.drawn(() => {
    g.clear();
    pad.setAttribute('aria-label', `Number ${keyAt + 1} of 16. Left and right choose one, up and down change it`);
    pad.setAttribute('aria-valuenow', numbers[keyAt]);
    const all = guesses(numbers);
    g.add('text', { x: LEFT - 8, y: Y(75) + 5, class: 'a end' }, 'yes');
    g.add('text', { x: LEFT - 8, y: Y(25) + 5, class: 'f end' }, 'no');
    g.add('text', { x: LEFT - 8, y: MARKS + 5, class: 'end' }, 'guess');
    STATES.forEach((words, k) => {
      g.add('path', { d: `M${LEFT} ${S(3 - k)}H${X(N)}`, class: 'grid' });
      g.add('text', { x: LEFT - 8, y: S(3 - k) + 5, class: 'end' }, words);
    });
    numbers.forEach((v, i) => {
      const { yes, right, before } = all[i];
      g.add('rect', { x: X(i) + 1.5, y: Y(v), width: U - 3, height: FOOT - Y(v), rx: 3, class: `${yes ? 'a' : 'f'} solid plain`, style: `fill-opacity:${yes ? 0.85 : 0.5}` });
      const x = X(i) + U / 2;
      if (right) g.add('circle', { cx: x, cy: MARKS, r: 3, class: 'd solid plain' });
      else g.add('path', { d: `M${x - 5} ${MARKS - 5}l10 10m0 -10l-10 10`, class: 'c bold' });
      g.add('circle', { cx: x, cy: S(before), r: 4, class: `${before > 1 ? 'a' : 'f'} solid plain` });
    });
    g.add('path', { d: all.map(({ before }, i) => `${i ? 'L' : 'M'}${X(i) + U / 2} ${S(before)}`).join(''), class: 'e' });
    g.add('path', { d: `M${LEFT - 4} ${Y(50)}H${X(N)}`, class: 'bold dashed', style: 'stroke:var(--text)' });
    g.add('path', { d: `M${LEFT} ${FOOT}H${X(N)}`, class: 'axis' });
    if (pad.matches(':focus-visible')) g.add('rect', { x: X(keyAt), y: TOP - 6, width: U, height: FOOT - TOP + 6, rx: 4, class: 'bold', style: 'stroke:var(--text)' });
  });
  stage.numbers(() => `**${wrong()} of 16** guesses wrong | ${wrong()} · ${COST} = ${wrong() * COST} cycles lost`);
  const own = (list) => () => { numbers = list(); pulled = false; };
  const sorted = () => [...numbers].sort((a, b) => a - b);
  stage.buttons([['Sort them', own(sorted)], ['Mix them', own(mixed)]]);
  /** One small number among large ones: the counter was sure, and still says yes for the one after it. */
  const exception = () => { const all = guesses(numbers); return all.some((x, i) => x.before === 3 && !x.yes && all[i + 1]?.yes); };
  const SORTED = [...VALUES], ONE = SORTED.map((v, i) => (i === 13 ? 20 : v)), WORST = SORTED.map((_, i) => (i % 2 ? 25 : 75));
  const go = (list, p) => () => { numbers = [...list]; pulled = p; stage.update(); };
  const spot = (i, v) => [X(i) + U / 2, Y(v)];
  return {
    checks: { sorted: () => !stage.held && !pulled && wrong() <= 2, one: () => !stage.held && pulled && exception(), worst: () => !stage.held && wrong() >= 13 },
    solve: { sorted: go(SORTED, false), one: go(ONE, true), worst: go(WORST, true) },
    film: {
      sorted: async (film) => { await film.press('Sort them', 0.8); },
      one: async (film) => { await film.move(spot(13, 84), spot(13, 20), 0.9); await film.wait(0.5); },
      worst: async (film) => { for (let i = 0; i < N; i++) { const v = numbers[i], to = WORST[i]; if (big(v) !== big(to)) await film.tap(...spot(i, to)); } await film.wait(0.6); },
    },
  };
});
