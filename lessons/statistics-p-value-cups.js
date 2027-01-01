// A world in which nothing happens: eight cups of tea, four of which had the milk first. Somebody who can't taste it picks four by guessing.
// Below are all 70 possible guesses, sorted by how many are right, so that one sees how rare each result is without any skill.
visual('statistics-p-value-cups', (stage) => {
  const W = 360, H = 312, CUPS = 8, TAKE = 4, MILK = [1, 2, 4, 7], TOP = 148, TILE = 13;
  let picks = [], known = false; // known: the answer is shown from the first full guess on
  const right = (list) => list.filter((i) => MILK.includes(i)).length;
  /** Every way to pick four of the eight cups, in heaps by the number that is right. */
  const guesses = [[], [], [], [], []];
  for (let bits = 0; bits < 2 ** CUPS; bits++) {
    const list = Array.from({ length: CUPS }, (_, i) => i).filter((i) => bits >> i & 1);
    if (list.length === TAKE) guesses[right(list)].push(list);
  }
  const ways = guesses.map((g) => g.length), all = ways.reduce((s, v) => s + v, 0), full = () => picks.length === TAKE, orMore = (k) => ways.slice(k).reduce((s, v) => s + v, 0);
  const tap = (i) => { picks = picks.includes(i) ? picks.filter((p) => p !== i) : [...picks.slice(full() ? 1 : 0), i]; if (full()) known = true; };

  const svg = stage.svg(W, H, 'Eight cups of tea to pick from, and below them all 70 possible guesses in five heaps');
  const place = (i) => [48 + 88 * (i % 4), 34 + 62 * Math.floor(i / 4)];
  const cups = Array.from({ length: CUPS }, (_, i) => {
    const [x, y] = place(i), g = svg.group();
    const back = g.add('rect', { x: x - 38, y: y - 28, width: 76, height: 56, rx: 12 });
    g.add('path', { d: `M${x + 18} ${y - 9}c13 -3 13 15 -2 14`, class: 'f bold' });
    const body = g.add('path', { d: `M${x - 25} ${y - 16}H${x + 19}C${x + 19} ${y + 7} ${x + 11} ${y + 14} ${x + 3} ${y + 14}H${x - 9}C${x - 17} ${y + 14} ${x - 25} ${y + 7} ${x - 25} ${y - 16}Z`, class: 'f bold area' });
    g.add('path', { d: `M${x - 24} ${y + 20}H${x + 18}`, class: 'f bold' });
    const word = g.add('text', { x: x - 3, y: y + 1, class: 'middle', style: 'stroke:none;font-weight:600' });
    return { back, body, word };
  });
  // A button over each cup, for a finger and a keyboard.
  const buttons = cups.map((_, i) => {
    const b = Object.assign(make('button'), { type: 'button' }), [x, y] = place(i);
    b.style.cssText = `position:absolute;padding:0;margin:0;min-height:0;border:0;background:none;border-radius:12px;left:${(x - 41) / W * 100}%;top:${(y - 31) / H * 100}%;width:${82 / W * 100}%;height:${62 / H * 100}%`;
    press(b, () => { tap(i); stage.update(); });
    stage.box.append(b);
    return b;
  });
  const COLUMN = (k) => 40 + 70 * k, tiles = guesses.map((list, k) => list.map((g, n) => ({ g, k, e: svg.add('rect', { x: COLUMN(k) + (Math.min(4, list.length) / -2 + n % 4) * TILE + 1, y: TOP + (8 - Math.floor(n / 4)) * TILE + 1, width: TILE - 2, height: TILE - 2, rx: 2.5 }) }))).flat();
  svg.add('line', { x1: 8, x2: 352, y1: TOP + 9 * TILE + 2, y2: TOP + 9 * TILE + 2, class: 'axis' });
  const names = ways.map((n, k) => [svg.add('text', { x: COLUMN(k), y: TOP + 9 * TILE + 19 }, `${k} right`), svg.add('text', { x: COLUMN(k), y: TOP + 9 * TILE + 37 }, n)]);

  function draw() {
    const k = full() ? right(picks) : null;
    cups.forEach((c, i) => {
      const on = picks.includes(i), milk = MILK.includes(i);
      svg.set(c.back, { class: on ? 'b bold area' : 'plain', style: on ? 'fill-opacity:.18' : 'fill:transparent' });
      svg.set(c.body, { class: known && milk ? 'd bold area' : 'f bold area', style: known && milk ? 'fill-opacity:.45' : 'fill-opacity:.12' });
      svg.set(c.word, { style: 'stroke:none;font-weight:600;fill:var(--text)' }, known ? (milk ? 'milk' : 'tea') : '?');
      buttons[i].setAttribute('aria-label', `Cup ${i + 1}${known ? (milk ? ', milk first' : ', tea first') : ''}`);
      buttons[i].setAttribute('aria-pressed', on);
    });
    for (const t of tiles) {
      const mine = k !== null && picks.every((p) => t.g.includes(p)), open = k === null && picks.length && picks.every((p) => t.g.includes(p));
      svg.set(t.e, { class: mine ? 'b solid' : open ? 'b area' : k !== null && t.k >= k ? 'c area' : 'f area', style: mine ? 'stroke:var(--text);stroke-width:2' : k === null && !open ? 'fill-opacity:.12;stroke-opacity:.5' : null });
    }
    names.forEach((pair, i) => pair.forEach((t, n) => svg.set(t, { class: `middle${n ? ' strong' : ''}${k !== null && i >= k ? ' c' : ''}` })));
  }
  stage.drawn(draw);
  stage.numbers(() => {
    const k = right(picks);
    if (!full()) return `Picked [b:${picks.length}] of ${TAKE} | guesses that still fit: [b:${tiles.filter((t) => picks.every((p) => t.g.includes(p))).length}] of ${all}`;
    return `[b:${k} right] | ${k} or more: [c:${orMore(k)} of ${all}] ${is(orMore(k) / all * 100, 1)}%`;
  });
  const go = (list) => () => { picks = list; known = true; stage.update(); };
  const show = (list) => async (film) => { for (const i of picks.filter((p) => !list.includes(p))) await film.tap(...place(i)); for (const i of list.filter((p) => !picks.includes(p))) await film.tap(...place(i)); await film.wait(0.5); };
  return {
    checks: { guess: () => full(), three: () => full() && right(picks) === 3, all: () => full() && right(picks) === 4 },
    solve: { guess: go([0, 1, 4, 6]), three: go([1, 4, 2, 6]), all: go([1, 2, 4, 7]) },
    film: { guess: show([0, 1, 4, 6]), three: show([1, 4, 2, 6]), all: show([1, 2, 4, 7]) },
  };
});
