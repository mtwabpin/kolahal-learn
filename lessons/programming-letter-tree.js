// A tree of letters: words that begin alike share their first circles. A finger leads a point down the tree, and all words below it light up.
visual('programming-letter-tree', (stage) => {
  const W = 360, H = 276, TOP = 20, STEP = 52, R = 13;
  const FIRST = ['car', 'card', 'care', 'cart', 'cat', 'do', 'dog', 'dot'], MORE = ['dots', 'cow', 'bee'];
  let added = [], at = ''; // at: the letters on the way from the top to the point
  const words = () => [...FIRST, ...added].sort();
  /** Every beginning of a word is a circle, in the order of the alphabet. The empty one is the top. */
  const circles = (list = words()) => [...new Set(list.flatMap((w) => Array.from({ length: w.length + 1 }, (_, n) => w.slice(0, n))))].sort();
  const below = (p) => words().filter((w) => w.startsWith(p));
  /** A place for each circle: those with nothing under them side by side, the rest over the middle of theirs. */
  function places() {
    const all = circles(), under = (p) => all.filter((q) => q.length === p.length + 1 && q.startsWith(p)), tips = all.filter((p) => !under(p).length), wide = Math.min(54, (W - 40) / (tips.length - 1)), out = {};
    for (const p of [...all].sort((a, b) => b.length - a.length)) {
      const i = tips.indexOf(p), xs = under(p).map((q) => out[q][0]);
      out[p] = [i >= 0 ? W / 2 + (i - (tips.length - 1) / 2) * wide : (Math.min(...xs) + Math.max(...xs)) / 2, TOP + p.length * STEP];
    }
    return out;
  }
  const svg = stage.svg(W, H, 'A tree with a letter in each circle. Each way down from the top spells the beginning of a word');
  const shapes = svg.group();
  function draw() {
    shapes.clear();
    const where = places(), all = circles(), on = (p) => at.startsWith(p), lit = (p) => at && p.startsWith(at), list = words();
    for (const p of all.slice(1)) {
      const [x1, y1] = where[p.slice(0, -1)], [x2, y2] = where[p];
      shapes.add('line', { x1, y1, x2, y2, class: on(p) ? 'e heavy' : lit(p) ? 'a bold' : 'f' });
    }
    for (const p of all) {
      const [x, y] = where[p], c = on(p) ? 'e' : lit(p) ? 'a' : 'f';
      if (p === at) shapes.add('circle', { cx: x, cy: y, r: R + 8, class: 'e halo' });
      if (!p) { shapes.add('circle', { cx: x, cy: y, r: 7, class: 'e solid' }); continue; }
      // The end of a word has a second ring.
      if (list.includes(p)) shapes.add('circle', { cx: x, cy: y, r: R + 3.5, class: c, style: 'fill:var(--card)' });
      shapes.add('circle', { cx: x, cy: y, r: R, class: 'plain', style: 'fill:var(--card)' });
      shapes.add('circle', { cx: x, cy: y, r: R, class: `${c} ${c === 'f' ? '' : 'area'} bold` });
      shapes.add('text', { x, y: y + 5, class: 'middle', style: 'stroke:none;fill:var(--text);font-size:16px;font-weight:600' }, p.at(-1));
    }
    shapes.add('text', { x: W / 2, y: H - 6, class: 'middle' }, `${list.length} words with ${list.join('').length} letters, in ${all.length - 1} circles`);
  }
  stage.drawn(draw);
  stage.handle({
    at: () => places()[at],
    to: (x, y) => { const where = places(), far = (p) => Math.hypot(where[p][0] - x, where[p][1] - y); at = circles().sort((p, q) => far(p) - far(q))[0]; },
    axes: [{ label: 'Where the point is in the tree', min: 0, max: circles([...FIRST, ...MORE]).length - 1, step: 1, get: () => circles().indexOf(at), set: (v) => { at = circles()[limit(v, 0, circles().length - 1)]; }, say: () => at || 'top' }],
  });
  stage.numbers(() => `${at ? `Begins with **${at}**` : 'All words'}: | ${below(at).join(', ')}`);
  const toggle = (w) => {
    added = added.includes(w) ? added.filter((v) => v !== w) : [...added, w];
    while (!circles().includes(at)) at = at.slice(0, -1);
  };
  stage.buttons(MORE.map((w) => [() => `${added.includes(w) ? '−' : '+'} ${w}`, () => toggle(w)]));
  const set = (p, list = []) => () => { [at, added] = [p, list]; stage.update(); };
  const walk = (p) => async (film) => { const where = places(); await film.move(where[at], where[p], 1.2); await film.wait(0.5); };
  return {
    checks: {
      ca: () => at === 'ca' && !stage.held,
      both: () => words().includes(at) && below(at).length > 1 && !stage.held,
      add: () => added.length === 1 && added[0] === 'dots',
    },
    solve: { ca: set('ca'), both: set('car'), add: set('car', ['dots']) },
    film: { ca: walk('ca'), both: walk('car'), add: async (film) => { await film.press('+ dots', 0.8); } },
  };
});
