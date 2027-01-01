// A B-tree that grows: a number is dropped into the page where it belongs. A page that is too full splits, and the split goes up, to a new root in the end.
visual('programming-inside-btree', (stage) => {
  const W = 360, H = 266, INK = 'stroke:none;fill:var(--text)', MOST = 3, WIDE = 62, TALL = 30, HOME = [180, 26], LEAF = 212, LEVEL = 68, NEXT = [55, 25, 70, 35, 15, 95];
  let root, turn, said, fresh, aim, pull = null; // a page: { keys, kids }, and a leaf has no kids. fresh: pages made or changed by the last number. aim: the leaf that the keyboard is at
  function start() {
    root = { keys: [40, 60], kids: [{ keys: [10, 20, 30] }, { keys: [45, 50] }, { keys: [65, 80, 90] }] };
    [turn, said, fresh, aim] = [0, '', new Set(), 0];
  }
  start();
  const leaves = (p = root) => (p.kids ? p.kids.flatMap((k) => leaves(k)) : [p]), pages = (p = root) => 1 + (p.kids ?? []).reduce((n, k) => n + pages(k), 0);
  const levels = (p = root) => (p.kids ? 1 + levels(p.kids[0]) : 1);
  const down = (p, n) => p.keys.filter((k) => k <= n).length, home = (n) => { let p = root; while (p.kids) p = p.kids[down(p, n)]; return p; };
  /** Puts [n] under page [p]. A page with too many numbers gives back what goes up: { key, page }, the new page on its right. */
  function put(p, n) {
    if (!p.kids) { p.keys = [...p.keys, n].sort((a, b) => a - b); fresh.add(p); } else {
      const i = down(p, n), up = put(p.kids[i], n);
      if (!up) return null;
      p.keys.splice(i, 0, up.key);
      p.kids.splice(i + 1, 0, up.page);
      fresh.add(p);
    }
    if (p.keys.length <= MOST) return null;
    const page = { keys: p.keys.splice(2) };
    if (p.kids) page.kids = p.kids.splice(3);
    fresh.add(page);
    return { key: p.kids ? page.keys.shift() : page.keys[0], page }; // a leaf keeps the number too, a page above gives it away
  }
  function drop(i) {
    const n = NEXT[turn];
    if (n === undefined) return;
    if (leaves()[i] !== home(n)) { said = `${n} doesn't belong there`; return; }
    const before = pages(), tall = levels();
    fresh = new Set();
    const up = put(root, n);
    if (up) { root = { keys: [up.key], kids: [root, up.page] }; fresh.add(root); }
    said = levels() > tall ? 'The root was split too' : pages() > before ? 'The page was full and was split' : 'There was room';
    turn++;
    aim = 0;
  }
  const svg = stage.svg(W, H, 'A tree of pages with numbers in them, and the next number that waits to be put in');
  const g = svg.group();
  const X = (i) => { const n = leaves().length; return 180 + (i - (n - 1) / 2) * Math.min(100, (W - 12 - WIDE) / (n - 1)); };
  const near = (x) => leaves().reduce((best, _, i) => (Math.abs(X(i) - x) < Math.abs(X(best) - x) ? i : best), 0);
  const chip = () => (pull && stage.held ? [pull.x, pull.y] : HOME);
  stage.drawn(() => {
    if (pull && !stage.held) { const { x, y } = pull; pull = null; if (y > 170) drop(near(x)); }
    g.clear();
    const all = leaves(), deep = levels(), over = pull && pull.y > 170 ? near(pull.x) : aim - 1;
    /** Draws a page and all under it, and gives its middle. */
    const page = (p, level) => {
      const y = LEAF - LEVEL * (deep - 1 - level), w = p.kids ? p.keys.length * 24 + 12 : WIDE;
      const kids = (p.kids ?? []).map((k) => page(k, level + 1)), x = p.kids ? kids.reduce((a, b) => a + b, 0) / kids.length : X(all.indexOf(p)), on = fresh.has(p);
      const gap = (i) => x + (i - p.keys.length / 2) * 24;
      kids.forEach((k, i) => g.add('line', { x1: gap(i), y1: y + TALL, x2: k, y2: y + LEVEL - 1, class: 'f' }));
      const hit = !p.kids && all.indexOf(p) === over;
      g.add('rect', { x: x - w / 2, y, width: w, height: TALL, rx: 6, style: 'fill:var(--card)' });
      g.add('rect', { x: x - w / 2, y, width: w, height: TALL, rx: 6, class: `${on ? 'd' : p.kids ? 'e' : 'a'} area ${on || hit ? 'bold' : ''}` });
      if (hit) g.add('rect', { x: x - w / 2 - 4, y: y - 4, width: w + 8, height: TALL + 8, rx: 9, class: 'b bold' });
      p.keys.forEach((k, i) => g.add('text', { x: p.kids ? gap(i + 0.5) : x - 20 + i * 20, y: y + 20, class: 'middle', style: INK }, k));
      return x;
    };
    page(root, 0);
    g.add('text', { x: 10, y: LEAF + TALL + 20 }, 'A page holds 3 numbers at most');
    const n = NEXT[turn], [x, y] = chip();
    if (n !== undefined) {
      if (!pull) g.add('text', { x: 154, y: 31, class: 'end' }, 'Next');
      g.add('rect', { x: x - 18, y: y - 15, width: 36, height: 30, rx: 8, style: 'fill:var(--card)' });
      g.add('rect', { x: x - 18, y: y - 15, width: 36, height: 30, rx: 8, class: 'b area bold' });
      g.add('text', { x, y: y + 5, class: 'strong middle', style: INK }, n);
    } else g.add('text', { x: 180, y: 30, class: 'middle' }, 'All numbers are in');
  });
  const grip = stage.handle({
    at: chip, to: (x, y) => { pull = { x: limit(x, 20, 340), y: limit(y, 20, 236) }; },
    axes: [{ label: 'Page for the next number', min: 0, max: 5, step: 1, get: () => aim, set: (v) => { aim = Math.min(Math.round(v), leaves().length); if (aim) drop(aim - 1); }, say: (v) => (v ? `page ${v}` : 'none yet') }],
  });
  const show = () => grip.show(turn < NEXT.length);
  stage.again.push(show);
  show();
  stage.numbers(() => `Levels: **${levels()}** | pages: **${pages()}**${said ? ` | ${said}` : ''}`);
  stage.buttons([['Start again', start]]);
  const fill = (n) => { start(); pull = null; while (turn < n) drop(leaves().indexOf(home(NEXT[turn]))); }, go = (n) => () => { fill(n); stage.update(); };
  const film = (n) => async (f) => { while (turn < n) await f.move(HOME, [X(leaves().indexOf(home(NEXT[turn]))), LEAF + 14], 1.3); };
  return {
    checks: { room: () => turn === 1, split: () => turn === 2, root: () => levels() === 3 },
    solve: { room: go(1), split: go(2), root: go(3) },
    film: { room: film(1), split: film(2), root: film(3) },
  };
});
