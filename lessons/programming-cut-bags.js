// Cut what can't win: you choose a bag, then the other side gives you the smallest card in it. One low card is enough to leave a bag (alpha-beta, two moves deep).
visual('programming-cut-bags', (stage) => {
  const W = 360, H = 296, WIDE = 82, TALL = 52, TOP = 54, LETTERS = 'ABCD', CARDS = [[12, 7, 9, 15], [14, 11, 3, 8], [13, 18, 10, 16], [19, 17, 5, 6]];
  const X = (i) => 7 + i * 88, Y = (k) => TOP + k * 59;
  let seen = CARDS.map(() => [0, 0, 0, 0]);
  const low = (i) => Math.min(Infinity, ...CARDS[i].filter((_, k) => seen[i][k])), all = (i) => seen[i].every(Boolean), count = () => seen.flat().reduce((a, b) => a + b, 0);
  /** What is certain so far: the best among the bags that are open to the last card. */
  const sure = () => Math.max(-Infinity, ...LETTERS.split('').map((_, i) => (all(i) ? low(i) : -Infinity)));
  const out = (i) => low(i) < sure(), winner = () => { const s = sure(), i = CARDS.findIndex((_, k) => all(k) && low(k) === s); return i >= 0 && CARDS.every((_, k) => k === i || out(k)) ? i : -1; };
  const svg = stage.svg(W, H, 'Four bags with four closed cards each'), shapes = svg.group(), INK = 'stroke:none;fill:var(--text);font-weight:600';
  stage.drawn(() => {
    shapes.clear();
    const s = sure();
    CARDS.forEach((cards, i) => {
      const gone = out(i), best = all(i) && low(i) === s, kind = gone ? 'c' : best ? 'd' : 'f';
      shapes.add('rect', { x: X(i) - 3, y: 2, width: WIDE + 6, height: H - 6, rx: 12, class: `${kind} area ${best ? 'heavy' : ''}`, style: 'fill-opacity:.12' });
      shapes.add('text', { x: X(i) + WIDE / 2, y: 20, class: `${gone || best ? kind : ''} middle strong` }, LETTERS[i]);
      const words = !Number.isFinite(low(i)) ? 'gives ?' : all(i) ? `gives ${low(i)}` : `gives ≤ ${low(i)}`;
      shapes.add('text', { x: X(i) + WIDE / 2, y: 41, class: 'middle', style: INK }, words);
      cards.forEach((v, k) => {
        const on = seen[i][k], least = on && v === low(i), x = X(i) + 3, y = Y(k);
        shapes.add('rect', { x, y, width: WIDE - 6, height: TALL, rx: 8, style: 'fill:var(--card);stroke:none' });
        shapes.add('rect', { x, y, width: WIDE - 6, height: TALL, rx: 8, class: on ? (least ? `${gone ? 'c' : best ? 'd' : 'b'} area bold` : 'f') : gone ? 'f dashed' : 'e area' });
        if (on) shapes.add('text', { x: X(i) + WIDE / 2, y: y + 32, class: 'middle', style: `${INK};font-size:17px` }, v);
      });
    });
  });
  const names = [];
  CARDS.forEach((cards, i) => cards.forEach((v, k) => {
    const b = Object.assign(make('button'), { type: 'button' });
    b.style.cssText = `position:absolute;padding:0;margin:0;min-height:0;min-width:0;border:0;background:none;border-radius:10px;left:${X(i) / W * 100}%;top:${(Y(k) - 3.5) / H * 100}%;width:${WIDE / W * 100}%;height:${59 / H * 100}%`;
    b.setAttribute('aria-label', `Bag ${LETTERS[i]}, card ${k + 1}`);
    press(b, () => { seen[i][k] = 1; stage.update(); });
    stage.box.append(b);
    names.push([b, i, k]);
  }));
  stage.again.push(() => { for (const [b, i, k] of names) b.setAttribute('aria-pressed', !!seen[i][k]); });
  stage.numbers(() => `${count()} of 16 cards opened | ${winner() >= 0 ? `[d:${LETTERS[winner()]} is best for certain: ${sure()}]` : Number.isFinite(sure()) ? `certain so far: ${sure()}` : 'nothing is certain yet'}`);
  stage.buttons([['Close all cards', () => { seen = CARDS.map(() => [0, 0, 0, 0]); }]]);
  const GOAL = { cut: [[1, 1, 1, 1], [0, 0, 1, 0], [0, 0, 0, 0], [0, 0, 0, 0]], sure: [[1, 1, 1, 1], [0, 0, 1, 0], [1, 1, 1, 1], [0, 0, 1, 0]], seven: [[0, 1, 0, 0], [0, 0, 1, 0], [1, 1, 1, 1], [0, 0, 1, 0]] };
  const set = (name) => () => { seen = GOAL[name].map((r) => [...r]); stage.update(); };
  const film = (name) => async (film) => {
    if (name === 'seven') await film.press('Close all cards');
    for (const i of name === 'seven' ? [2, 0, 1, 3] : [0, 1, 2, 3]) for (const k of [0, 1, 2, 3]) if (GOAL[name][i][k] && !seen[i][k]) await film.press(`Bag ${LETTERS[i]}, card ${k + 1}`, 0.15);
  };
  return {
    checks: { cut: () => all(0) && low(1) < low(0), sure: () => winner() >= 0, seven: () => winner() >= 0 && count() <= 7 },
    solve: { cut: set('cut'), sure: set('sure'), seven: set('seven') },
    film: { cut: film('cut'), sure: film('sure'), seven: film('seven') },
  };
});
