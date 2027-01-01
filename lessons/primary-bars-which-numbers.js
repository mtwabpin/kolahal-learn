// Which numbers are needed: a story with four of them and three questions about it. A tap takes a number out or puts it back. The bar takes
// those that fit the question, and the others lie beside it with what they count.
visual('primary-bars-which-numbers', (stage) => {
  // Each: the number, what it counts, the words before and after it.
  const STORY = [[32, 'children', '', 'children go on a trip.'], [2, 'buses', 'They ride in', 'buses.'], [45, 'minutes', 'The ride takes', 'minutes.'], [20, 'hats', '', 'children wear a hat.']];
  // Each: the button, the question, and the places of the numbers that it needs.
  const ASKED = [['No hat', 'How many children have no hat?', [0, 3]], ['In each bus', 'The same number in each bus: how many?', [0, 1]], ['The driver', 'How old is the driver?', []]];
  const X = 24, WIDE = 312, LINE = 44, BAR = 208, HIGH = 34, INK = 'stroke:none;fill:var(--text)';
  const CHIP = [X, X + 88, X + 106, X], W = 44;
  let asked = 0, inside = [true, true, true, true];
  const needs = () => ASKED[asked][2], right = () => inside.every((on, i) => on === needs().includes(i)), chip = (i) => [CHIP[i] + W / 2, 22 + i * LINE];

  const svg = stage.svg(360, 320, 'A story with four numbers, a question, and a bar for it');
  const shapes = svg.group();
  function bar(x, y, wide, text, color, dashed) {
    shapes.add('rect', { x: x + 1, y, width: wide - 2, height: HIGH, rx: 8, class: `${color} ${dashed ? 'dashed' : 'area'} bold` });
    shapes.add('text', { x: x + wide / 2, y: y + 22, class: 'middle', style: `${INK};font-size:15px;font-weight:600` }, text);
  }
  function draw() {
    shapes.clear();
    STORY.forEach(([n, , head, tail], i) => {
      const [cx, cy] = chip(i), on = inside[i];
      if (head) shapes.add('text', { x: X, y: cy + 5, style: `${INK};font-size:15px` }, head);
      shapes.add('rect', { x: cx - W / 2, y: cy - 14, width: W, height: 28, rx: 14, class: on ? 'e area bold' : 'f dashed' });
      shapes.add('text', { x: cx, y: cy + 6, class: 'middle', style: on ? `${INK};font-size:17px;font-weight:700` : 'stroke:none;font-size:17px' }, n);
      if (!on) shapes.add('line', { x1: cx - 15, x2: cx + 15, y1: cy, y2: cy, class: 'f bold' });
      shapes.add('text', { x: cx + W / 2 + 7, y: cy + 5, style: `${INK};font-size:15px` }, tail);
    });
    shapes.add('text', { x: X, y: BAR - 13, class: 'e strong' }, ASKED[asked][1]);
    const low = BAR + HIGH + 5;
    if (asked < 2) {
      bar(X, BAR, WIDE, inside[0] ? '32 children' : 'a number is missing', inside[0] ? 'a' : 'c', !inside[0]);
      if (asked === 0) {
        const part = WIDE * 20 / 32;
        bar(X, low, part, inside[3] ? '20 with a hat' : 'a number is missing', inside[3] ? 'b' : 'c', !inside[3]);
        bar(X + part, low, WIDE - part, '? no hat', 'e', true);
      } else if (inside[1]) for (const k of [0, 1]) bar(X + k * WIDE / 2, low, WIDE / 2, `bus ${k + 1}: ?`, 'e', true);
      else bar(X, low, WIDE, 'how many buses?', 'c', true);
    } else {
      bar(X, BAR, WIDE, '? years', 'e', true);
      if (right()) shapes.add('text', { x: X + WIDE / 2, y: low + 22, class: 'middle' }, 'The story doesn\'t say it.');
    }
    // What has no place in the bar.
    const spare = STORY.map((_, i) => i).filter((i) => inside[i] && !needs().includes(i));
    if (!spare.length) return;
    const y = 305, room = spare.length > 3 ? 76 : 92, from = spare.length > 3 ? X + 10 : X + 62;
    if (spare.length < 4) shapes.add('text', { x: X, y: y + 5, class: 'c strong' }, 'Left over:');
    spare.forEach((i, k) => shapes.add('text', { x: from + (spare.length > 3 ? 0 : 18) + k * room, y: y + 5, class: 'c' }, `${STORY[i][0]} ${STORY[i][1]}`));
  }
  stage.drawn(draw);
  stage.tap((_, y) => {
    const near = STORY.map((_, i) => i).find((i) => Math.abs(chip(i)[1] - y) <= LINE / 2); // the whole line, for a thumb
    if (near === undefined) return;
    inside[near] = !inside[near];
    stage.update();
  });
  // For a keyboard and a screen reader. A finger goes through to the tap above.
  STORY.forEach(([n, unit], i) => {
    stage.handle({ at: () => chip(i), to: () => {}, axes: [{ label: `${n} ${unit}`, min: 0, max: 1, step: 1, get: () => Number(inside[i]), set: (v) => { inside[i] = v > 0.5; }, say: (v) => (v ? 'used' : 'left out') }] });
    stage.box.lastElementChild.style.pointerEvents = 'none';
  });
  stage.numbers(() => {
    if (!right()) return needs().some((i) => !inside[i]) ? 'A number is missing' : 'Too many numbers';
    return ['$32 - 20 = \\e{12}$ | children have no hat', '$32 \\div 2 = \\e{16}$ | children in each bus', 'No number helps here'][asked];
  });
  stage.choice({ label: 'Question', options: ASKED.map((a) => a[0]), get: () => asked, set: (i) => { asked = i; } });
  const set = (q) => () => { asked = q; inside = STORY.map((_, i) => needs().includes(i)); stage.update(); };
  const show = (q) => async (film) => {
    if (asked !== q) await film.press(ASKED[q][0], 0.5);
    for (const i of [0, 1, 2, 3]) if (inside[i] !== needs().includes(i)) await film.tap(...chip(i));
  };
  return {
    checks: { hat: () => asked === 0 && right(), bus: () => asked === 1 && right(), driver: () => asked === 2 && right() },
    solve: { hat: set(0), bus: set(1), driver: set(2) },
    film: { hat: show(0), bus: show(1), driver: show(2) },
  };
});
