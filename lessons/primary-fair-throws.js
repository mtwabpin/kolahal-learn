// Measure again: a paper plane lands somewhere else each time. A finger pulls a flag to the middle of five marks, and then the farthest mark far away:
// the middle stays.
visual('primary-fair-throws', (stage) => {
  // Meters for each of the five throws: three days.
  const DAYS = [[7, 4, 9, 6, 5], [8, 5, 7, 10, 6], [3, 6, 4, 8, 5]], MOST = 12, LAWN = 176, LOW = 246, HAND = [26, 118], X = (m) => 36 + m * 25.5;
  let day = 0, marks = [DAYS[0][0]], flag = 2, fly = 1; // fly: how much of the last flight is over, 0 to 1
  const count = () => marks.length - (fly < 1 ? 1 : 0), best = () => marks.indexOf(Math.max(...marks));
  const left = () => marks.slice(0, count()).filter((m) => m < flag).length, right = () => marks.slice(0, count()).filter((m) => m > flag).length;
  /** The farthest one stays the farthest. */
  const second = () => Math.max(...marks.filter((_, i) => i !== best()));

  const svg = stage.svg(360, 270, 'A lawn with a scale in meters, and a mark for each place where a paper plane landed');
  svg.add('rect', { x: 2, y: LAWN, width: 356, height: 20, rx: 6, class: 'd area plain' });
  for (let m = 0; m <= MOST; m++) {
    svg.add('line', { x1: X(m), x2: X(m), y1: LAWN + 12, y2: LAWN + 20, class: 'd' });
    if (m % 2 === 0) svg.add('text', { x: m === MOST ? 358 : X(m), y: LAWN + 36, class: m === MOST ? 'end' : 'middle' }, m === MOST ? '12 m' : m);
  }
  // Who throws: a head, a body and an arm.
  svg.add('circle', { cx: 14, cy: 112, r: 9, class: 'f solid plain' });
  svg.add('path', { d: 'M14 124V150M14 150L8 174M14 150L20 174M14 130L26 118', class: 'f', style: 'stroke-width:6' });
  const pole = svg.add('path', { class: 'e bold' }), cloth = svg.add('path', { class: 'e solid' }), sides = [svg.add('text', { y: 62, class: 'strong end' }), svg.add('text', { y: 62, class: 'strong' })];
  const planes = svg.group(), flying = svg.group(), path = flying.add('path', { class: 'a dashed' }), plane = flying.group();
  const shape = (g) => { g.add('path', { d: 'M14 0L-12 -9L-6 0Z', class: 'a solid', style: 'stroke-width:1' }); g.add('path', { d: 'M14 0L-6 0L-10 7Z', class: 'a area', style: 'stroke-width:1' }); };
  shape(plane);
  const halo = svg.add('circle', { cy: LOW, r: 14, class: 'e halo' }), grip = svg.add('circle', { cy: LOW, r: 8, class: 'e grip' });
  const ring = svg.add('circle', { cy: LAWN - 10, r: 19, class: 'a halo' });
  /** The flight to [m] meters: up a little, then down to the lawn. */
  const at = (m, p) => [HAND[0] + (X(m) - HAND[0]) * p, HAND[1] + (LAWN - 8 - HAND[1]) * p * p - 90 * p * (1 - p)];
  function draw() {
    planes.clear();
    marks.slice(0, count()).forEach((m) => {
      const g = planes.group({ transform: `translate(${X(m)} ${LAWN - 10}) rotate(38)` });
      shape(g);
    });
    svg.show(flying, fly < 1);
    if (fly < 1) {
      const m = marks.at(-1), [x, y] = at(m, fly), [u, v] = at(m, Math.min(fly + 0.02, 1.02));
      svg.set(plane.root, { transform: `translate(${round(x, 1)} ${round(y, 1)}) rotate(${round(Math.atan2(v - y, u - x) * 360 / TAU, 1)})` });
      svg.set(path, { d: Array.from({ length: 13 }, (_, i) => `${i ? 'L' : 'M'}${at(m, fly * i / 12).map((c) => round(c, 1)).join(' ')}`).join('') });
    }
    const x = X(flag), all = count() === 5;
    svg.set(pole, { d: `M${x} ${LOW}V48` });
    svg.set(cloth, { d: `M${x} 48v-28l22 9l-22 9` });
    svg.set(sides[0], { x: Math.max(x - 10, 52) }, `${left()} nearer`);
    svg.set(sides[1], { x: Math.min(x + 10, 298) }, `${right()} farther`);
    svg.show(sides[0], flag >= 2);
    svg.show(sides[1], flag <= 10);
    for (const e of [halo, grip]) svg.set(e, { cx: x });
    svg.show(ring, all);
    svg.set(ring, { cx: X(marks[best()]) });
  }
  const moving = stage.motion((s) => {
    if (fly < 1) { fly = Math.min(fly + s / 0.9, 1); if (fly === 1) { moving.rest(); stage.update(); } else draw(); } else moving.rest();
  }, { go: false, held: false });
  stage.drawn(draw);
  stage.handle({
    at: () => [X(flag), LOW], way: 'sideways', to: (x) => { flag = limit(Math.round((x - 36) / 25.5), 0, MOST); },
    axes: [{ label: 'Flag', min: 0, max: MOST, step: 1, get: () => flag, set: (v) => { flag = v; }, say: (v) => `${v} m` }],
  });
  const far = stage.handle({
    at: () => [X(marks[best()]), LAWN - 10], way: 'sideways', to: (x) => { marks[best()] = limit(Math.round((x - 36) / 25.5), second() + 1, MOST); },
    axes: [{ label: 'The farthest plane', min: 1, max: MOST, step: 1, get: () => marks[best()], set: (v) => { marks[best()] = Math.max(v, second() + 1); }, say: (v) => `${v} m` }],
  });
  stage.again.push(() => far.show(count() === 5));
  far.show(false);
  stage.numbers(() => `Throws: **${count()}**${count() ? ` | The last one: **${marks[count() - 1]} m**` : ''}`);
  function throws() {
    if (marks.length === 5 && fly === 1) { day = (day + 1) % DAYS.length; [marks, flag] = [[], 2]; }
    if (marks.length < 5) { marks.push(DAYS[day][marks.length]); fly = stage.calm ? 1 : 0; moving.go(); }
  }
  stage.buttons([[() => (marks.length === 5 ? 'Start again' : 'Throw again'), throws]]);
  const middle = () => count() === 5 && left() === 2 && right() === 2 && !stage.held;
  const all = () => { if (marks.length < 5) marks = [...DAYS[day]]; fly = 1; };
  return {
    checks: { five: () => count() === 5, middle, gust: () => middle() && Math.max(...marks) === MOST },
    solve: {
      five: () => { all(); stage.update(); },
      middle: () => { all(); flag = [...marks].sort((a, b) => a - b)[2]; stage.update(); },
      gust: () => { all(); flag = [...marks].sort((a, b) => a - b)[2]; marks[best()] = MOST; stage.update(); },
    },
    film: {
      five: async (film) => { for (let i = 0; i < 4; i++) await film.press('Throw again', i < 3 ? 0.8 : 1.1); },
    },
  };
});
