// A part is missing: three bars of a story, the whole one on top and its two parts below. Any of them can be pulled to the top, and the
// bar with the question mark takes the length that is left for it. So its place says whether to add or to subtract.
visual('primary-bars-missing-part', (stage) => {
  // Each: the lines of the story, the names of the bars with their numbers (null is the one asked for), and which is on top at first: never the right one.
  const STORIES = [
    { name: 'Birds', lines: ['12 birds sit in a tree.', '5 are brown. The others are gray.'], bars: [['birds', 12], ['brown', 5], ['gray', null]], first: 2 },
    { name: 'Nuts', lines: ['Ben has some nuts. He eats 5.', 'Now 8 nuts are left.'], bars: [['at first', null], ['eaten', 5], ['left', 8]], first: 2 },
    { name: 'Shells', lines: ['Ada has 9 shells. She finds some more.', 'Now she has 14 shells.'], bars: [['at first', 9], ['found', null], ['now', 14]], first: 1 },
  ];
  const X = 24, WIDE = 312, TOP = 62, LOW = 118, HIGH = 46, INK = 'stroke:none;fill:var(--text)';
  let which = 0, top = STORIES[0].first, before = 0;
  const story = () => STORIES[which], known = () => story().bars.map((b) => b[1]).filter((n) => n !== null);
  const below = () => [0, 1, 2].filter((i) => i !== top);
  /** The number of the bar with the question mark: both parts together when it is on top, what is left of the whole when it isn't. */
  const missing = () => {
    if (story().bars[top][1] === null) return known()[0] + known()[1];
    return story().bars[top][1] - story().bars[below().find((i) => story().bars[i][1] !== null)][1];
  };
  const number = (i) => story().bars[i][1] ?? missing();
  /** One length for a thing in the whole story, so that the bars with a number never change theirs. */
  const unit = () => Math.min(20, WIDE / (known()[0] + known()[1]));
  const color = (i) => (story().bars[i][1] === null ? 'e' : i === story().bars.findIndex((b) => b[1] !== null) ? 'a' : 'b');
  const length = (i) => Math.max(number(i), 0) * unit();
  /** Where a bar lies: [left, top, width]. */
  const place = (i) => {
    if (i === top) return [X, TOP, length(i)];
    const first = known().length && story().bars[below()[0]][1] !== null ? below()[0] : below()[1]; // the one with a number lies first
    return i === first ? [X, LOW, length(i)] : [X + length(first), LOW, length(i)];
  };
  const middle = (i) => { const [x, y, w] = place(i); return [x + Math.max(w, 30) / 2, y + HIGH / 2]; };

  const svg = stage.svg(360, 206, 'A story, and three bars: the whole on top, two parts below');
  const shapes = svg.group(), touch = [];
  function draw() {
    shapes.clear();
    story().lines.forEach((l, i) => shapes.add('text', { x: X, y: 18 + i * 21, style: `${INK};font-size:15px` }, l));
    const fits = missing() > 0;
    [0, 1, 2].forEach((i) => {
      const [x, y, w] = place(i), asked = story().bars[i][1] === null, [cx] = middle(i);
      if (asked && !fits) {
        shapes.add('rect', { x: x + 2, y, width: 28, height: HIGH, rx: 8, class: 'c dashed bold' });
        shapes.add('text', { x: cx + 1, y: y + 29, class: 'middle c', style: 'stroke:none;font-size:18px;font-weight:700' }, '?');
      } else {
        shapes.add('rect', { x: x + 1, y, width: w - 2, height: HIGH, rx: 8, class: `${color(i)} area bold${asked ? ' dashed' : ''}` });
        shapes.add('text', { x: cx, y: y + 21, class: 'middle', style: `${INK};font-size:18px;font-weight:700` }, asked ? '?' : number(i));
        shapes.add('text', { x: cx, y: y + 38, class: 'middle', style: INK }, story().bars[i][0]);
      }
      if (i !== top) shapes.add('path', { d: `M${x + 10} ${y + 15}l6 -6l6 6`, class: `${color(i)} bold` }); // it can go up
      if (touch[i]) Object.assign(touch[i].style, { width: `max(48px, ${w / 3.6}%)`, margin: '0', transform: 'translate(-50%, -50%)', borderRadius: '12px' });
    });
    // What the bars say, for holding it against the story.
    const line = shapes.add('text', { x: X, y: 196, style: INK });
    if (fits) {
      line.append('The bars say: ');
      for (const i of [0, 1, 2]) line.append(shapes.add('tspan', { style: story().bars[i][1] === null ? 'fill:var(--accent);font-weight:700' : null }, `${number(i)} ${story().bars[i][0]}${i < 2 ? ', ' : '.'}`));
    } else line.textContent = 'The bars don\'t fit: a part is longer than the whole.';
  }
  const lift = (i) => { if (top !== i) { before = top; top = i; } };
  stage.drawn(draw);
  [0, 1, 2].forEach((i) => {
    stage.handle({
      at: () => middle(i), way: 'upright',
      to: (x, y) => { if (y < (TOP + LOW + HIGH) / 2) lift(i); else if (top === i) lift(before === i ? below()[0] : before); },
      axes: [{ label: `Bar ${i + 1} on top`, min: 0, max: 1, step: 1, get: () => Number(top === i), set: (v) => { if (v > 0.5) lift(i); }, say: (v) => `${story().bars[i][0]}: ${v ? 'on top' : 'below'}` }],
    });
    touch.push(stage.parts.at(-1).box);
  });
  draw();
  stage.numbers(() => {
    if (story().bars[top][1] === null) return `$\\e{?} = ${known()[0]} + ${known()[1]}$`;
    return missing() > 0 ? `$\\e{?} = ${story().bars[top][1]} - ${known().find((n) => n !== story().bars[top][1])}$` : 'No room for the question mark';
  });
  const open = (s) => { which = s; top = STORIES[s].first; before = [0, 1, 2].find((i) => i !== top); };
  open(0);
  stage.choice({ label: 'Story', options: STORIES.map((s) => s.name), get: () => which, set: (s) => { if (s !== which) open(s); } });
  stage.update();
  const set = (s, t) => () => { if (which !== s) open(s); lift(t); stage.update(); };
  const show = (s, t) => async (film) => {
    if (which !== s) await film.press(STORIES[s].name, 0.6);
    const [x, y] = middle(t);
    await film.move([x, y], [x, TOP + HIGH / 2], 1);
  };
  return {
    checks: { birds: () => which === 0 && top === 0, nuts: () => which === 1 && top === 0, shells: () => which === 2 && top === 2 },
    solve: { birds: set(0, 0), nuts: set(1, 0), shells: set(2, 2) },
    film: { birds: show(0, 0), nuts: show(1, 0), shells: show(2, 2) },
  };
});
