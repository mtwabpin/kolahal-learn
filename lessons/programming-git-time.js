// Six commits of a small program. The label HEAD is pulled to one of them, and the folder shows the file as it was then. What it prints was tried with Node.
visual('programming-git-time', (stage) => {
  const INK = 'stroke:none;fill:var(--text)', MONO = `${INK};font-family:var(--mono);font-size:12px`;
  /** A commit: a circle with its short name under it, or over it with [up]. link() is the arrow to the one before it. */
  function commit(g, x, y, name, c, seen = 1, up = false) {
    const d = g.group({ style: `opacity:${seen}` });
    d.add('circle', { cx: x, cy: y, r: 11, style: 'fill:var(--card);stroke:none' });
    d.add('circle', { cx: x, cy: y, r: 11, class: `${c} area bold` });
    d.add('text', { x, y: up ? y - 18 : y + 26, class: 'middle', style: MONO }, name.slice(0, 7));
  }
  function link(g, [x1, y1], [x2, y2], c = 'f bold') {
    const l = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / l, uy = (y2 - y1) / l;
    g.arrow(c).to(x1 + ux * 13, y1 + uy * 13, x2 - ux * 14, y2 - uy * 14, 9);
  }
  /** A label in a pill, with its middle at x, y. */
  function tag(g, x, y, words, c) {
    const w = words.length * 7.3 + 16;
    g.add('rect', { x: x - w / 2, y: y - 12, width: w, height: 24, rx: 12, style: 'fill:var(--card);stroke:none' });
    g.add('rect', { x: x - w / 2, y: y - 12, width: w, height: 24, rx: 12, class: c === 'e' ? 'e solid' : `${c} area bold` });
    g.add('text', { x, y: y + 4.5, class: c === 'e' ? 'middle on' : 'middle', style: c === 'e' ? 'font-family:var(--mono);font-size:12px' : MONO }, words);
  }
  const A = 'let price = 8', B = 'let price = 8, count = 3', S = 'let sum = price * count', BAD = 'if (sum > 20) sum += 3';
  const ALL = [
    ['3765243', 'Price of a book', [A, 'console.log(price)'], '8'],
    ['92f1c41', 'Several books', [B, S, 'console.log(sum)'], '24'],
    ['ecfc757', 'Shipping below 20', [B, S, 'if (sum < 20) sum += 3', 'console.log(sum)'], '24'],
    ['2937d0c', 'Tidy up', [B, S, BAD, 'console.log(sum)'], '27'],
    ['2b4ee4a', 'Name the currency', [B, S, BAD, 'console.log(`${sum} euros`)'], '27 euros'],
    ['0073c60', 'Say what it is', [B, S, BAD, 'console.log(`Sum: ${sum} euros`)'], 'Sum: 27 euros'],
  ];
  const X = (k) => 32 + 59 * k, Y = 92, LAST = 5, UP = 18, UNDER = 140;
  let head = LAST + 1, pull = null; // head: a commit, or 6 for main, which leads to the last one
  const at = () => Math.min(head, LAST), place = () => pull ?? [X(at()), head > LAST ? UP : UNDER];
  const svg = stage.svg(360, 316, 'A chain of six commits with the labels main and HEAD, and under it the file in the folder with what it prints'), g = svg.group();
  stage.drawn(() => {
    if (pull && !stage.held) pull = null;
    g.clear();
    ALL.forEach(([name], k) => { if (k) link(g, [X(k), Y], [X(k - 1), Y]); commit(g, X(k), Y, name, k === at() ? 'e' : 'a'); });
    const [x, y] = place();
    if (head > LAST) g.arrow('e bold').to(x, y + 12, X(LAST), 42, 8); else g.arrow('e bold').to(x, y - 12, X(head), Y + 30, 8);
    g.arrow('a bold').to(X(LAST), 66, X(LAST), Y - 13, 8);
    tag(g, X(LAST), 54, 'main', 'a');
    g.add('rect', { x: x - 30, y: y - 17, width: 60, height: 34, rx: 17, class: 'e halo' });
    tag(g, x, y, 'HEAD', 'e');
    const [, , lines, out] = ALL[at()];
    g.add('rect', { x: 4, y: 166, width: 352, height: 146, rx: 14, class: 'f area plain', style: 'fill-opacity:.12' });
    g.add('text', { x: 18, y: 187, style: 'stroke:none' }, 'price.js in the folder');
    lines.forEach((l, i) => g.add('text', { x: 18, y: 209 + 19 * i, style: MONO }, l));
    g.add('text', { x: 18, y: 297, style: 'stroke:none' }, 'It prints');
    g.add('text', { x: 78, y: 297, class: 'strong', style: `${INK};font-family:var(--mono)` }, out);
  });
  stage.handle({
    at: place,
    to: (x, y) => { pull = [limit(x, 30, 330), limit(y, UP, UNDER)]; head = y < 66 && x > X(4) ? LAST + 1 : limit(Math.round((x - 32) / 59), 0, LAST); },
    axes: [{ label: 'HEAD', min: 0, max: 6, step: 1, get: () => head, set: (v) => { head = v; }, say: (v) => (v > LAST ? 'at main' : ALL[v][1]) }],
  });
  stage.numbers(() => `\`${ALL[at()][0]}\` **${ALL[at()][1]}**`);
  const go = (k) => () => { pull = null; head = k; stage.update(); };
  const spot = (k) => [X(Math.min(k, LAST)), k > LAST ? UP : UNDER], to = (k, s = 1.5) => (film) => film.move(place(), spot(k), s);
  return {
    checks: { first: () => !stage.held && head === 0, wrong: () => !stage.held && head === 3, back: () => !stage.held && head > LAST },
    solve: { first: go(0), wrong: go(3), back: go(6) },
    film: { first: to(0), wrong: async (film) => { await to(2, 1)(film); await to(3, 0.8)(film); }, back: to(6) },
  };
});
