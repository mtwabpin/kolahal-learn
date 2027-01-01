// A morning that ends at 8:00. What has to be done before stands like stairs, and is stretched to the left: so one gets up earlier.
visual('primary-time-stairs', (stage) => {
  const END = 480, FIRST = 390, X0 = 20, UNIT = 320 / (END - FIRST), ROW = 64, TALL = 34, AXIS = 220;
  const PARTS = [{ name: 'Get dressed', color: 'a', long: 10 }, { name: 'Breakfast', color: 'b', long: 10 }, { name: 'Walk', color: 'd', long: 15 }];
  const X = (t) => X0 + (t - FIRST) * UNIT, clock = (t) => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
  const begin = (i) => END - PARTS.slice(i).reduce((s, p) => s + p.long, 0), ends = (i) => begin(i) + PARTS[i].long;
  /** Each takes 10 minutes at least, and all together not more than there is room for. */
  const put = (i, long) => { const others = END - begin(0) - PARTS[i].long; PARTS[i].long = limit(snap(long, 5), 10, Math.min(40, END - FIRST - others)); };

  const svg = stage.svg(360, 284, 'Getting dressed, breakfast and the walk to school on a line of time that ends at 8:00');
  let marks = '';
  for (let t = FIRST; t <= END; t += 5) marks += `M${round(X(t), 1)} ${AXIS}v${t % 30 ? 5 : 11}`;
  svg.add('path', { d: `M${X0 - 8} ${AXIS}H${X(END) + 8}${marks}`, class: 'axis' });
  for (let t = FIRST; t <= END; t += 30) svg.add('text', { x: X(t), y: AXIS + 27, class: 'middle' }, clock(t));
  svg.add('path', { d: `M${X(END)} 14V${AXIS + 8}`, style: 'stroke:var(--text);stroke-width:3' });
  svg.add('text', { x: X(END) + 10, y: 268, class: 'strong end', style: 'font-size:17px' }, 'School 8:00');
  const fall = PARTS.map((p) => svg.add('path', { class: 'f dashed' })), up = svg.add('path', { class: 'e bold' });
  const boxes = PARTS.map((p, i) => ({
    box: svg.add('rect', { y: 24 + i * ROW, height: TALL, rx: 5, class: `${p.color} area bold` }),
    word: svg.add('text', { y: 17 + i * ROW, class: `${p.color} strong` }),
    grip: svg.add('path', { class: `${p.color} heavy` }), arrow: svg.add('path', { class: `${p.color} bold` }),
  }));
  const wake = svg.add('text', { y: 268, class: 'e strong', style: 'font-size:17px' });
  stage.drawn(() => {
    PARTS.forEach((p, i) => {
      const x = X(begin(i)), y = 24 + i * ROW, { box, word, grip, arrow } = boxes[i], words = `${p.name} ${p.long} min`;
      svg.set(box, { x, width: p.long * UNIT });
      svg.set(word, { x: Math.min(x, 334 - words.length * 7.2) }, words);
      svg.set(grip, { d: `M${x} ${y}V${y + TALL}`, style: 'stroke-width:7' });
      svg.set(arrow, { d: `M${x - 9} ${y + TALL / 2 - 5}l-5 5l5 5M${x + 9} ${y + TALL / 2 - 5}l5 5l-5 5` });
      svg.set(fall[i], { d: i < 2 ? `M${X(ends(i))} ${y + TALL}V${y + ROW}` : '' });
    });
    const x = X(begin(0));
    svg.set(up, { d: `M${x} ${24 + TALL}V${AXIS + 8}` });
    svg.set(wake, { x: Math.max(12, Math.min(x - 52, 146)) }, `Get up ${clock(begin(0))}`);
  });
  stage.numbers(() => `8:00 − [d:${PARTS[2].long}] − [b:${PARTS[1].long}] − [a:${PARTS[0].long}] min = **${clock(begin(0))}**`);
  PARTS.forEach((p, i) => stage.handle({
    at: () => [X(begin(i)), 24 + i * ROW + TALL / 2], to: (x) => put(i, ends(i) - FIRST - (x - X0) / UNIT), way: 'sideways',
    axes: [{ label: `${p.name}, in minutes`, min: 10, max: 40, step: 5, get: () => p.long, set: (v) => put(i, v), say: (v) => `${v} minutes, get up at ${clock(begin(0))}` }],
  }));
  const set = (...list) => () => { list.forEach((v, i) => { PARTS[i].long = v; }); stage.update(); };
  return {
    checks: { eat: () => !stage.held && PARTS[1].long === 20, walk: () => !stage.held && PARTS[2].long === 25, sleep: () => !stage.held && begin(0) === 435 },
    solve: { eat: set(10, 20, 15), walk: set(10, 20, 25), sleep: set(10, 10, 25) },
  };
});
