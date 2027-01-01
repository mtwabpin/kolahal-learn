// Weekdays through a year: on which weekday each month begins. A finger pulls January to another weekday, and all months come along.
visual('earth-calendar-weekday', (stage) => {
  const W = 360, H = 318, LEFT = 74, COL = 40.5, TOP = 32, ROW = 21.6, LENGTHS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31], SUNDAY = 6;
  const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], FULL = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan'];
  let first = 1, leap = false; // first: the weekday of 1 January, 0 is Monday
  const length = (m) => LENGTHS[m] + (m === 1 && leap ? 1 : 0);
  /** The weekday on which each month begins, and the January after it. */
  const begins = () => LENGTHS.reduce((list, _, m) => [...list, (list[m] + length(m)) % 7], [first]);
  const fridays = () => begins().slice(0, 12).filter((d) => d === SUNDAY).length;
  const X = (c) => LEFT + (c + 0.5) * COL, Y = (m) => TOP + (m + 0.5) * ROW;

  const svg = stage.svg(W, H, 'A table of weekdays and months, with a mark on the weekday on which each month begins');
  DAYS.forEach((d, c) => {
    svg.add('rect', { x: LEFT + c * COL + 1, y: 4, width: COL - 2, height: H - 8, rx: 8, class: `${c === SUNDAY ? 'c' : 'f'} area plain`, style: `fill-opacity:${c === SUNDAY ? 0.2 : 0.09}` });
    svg.add('text', { x: X(c), y: 22, class: `${c === SUNDAY ? 'c ' : ''}middle strong`, style: 'font-size:13px' }, d);
  });
  const names = MONTHS.map((n, m) => { svg.add('text', { x: 4, y: Y(m) + 5, style: 'fill:var(--text)' }, n); return svg.add('text', { x: LEFT - 10, y: Y(m) + 5, class: 'end' }); });
  const way = svg.add('path', { class: 'f' });
  const chips = MONTHS.map((_, m) => { const g = svg.group(); return { ...g, box: g.add('rect', { x: -16, y: -8.5, width: 32, height: 17, rx: 8 }), word: g.add('text', { y: 4.5, class: 'middle', style: 'stroke:none;font-weight:600;fill:var(--card)' }, '1') }; });
  const halo = svg.add('rect', { width: 42, height: 27, rx: 13, class: 'e halo' });

  function draw() {
    const all = begins();
    let d = '';
    all.forEach((c, m) => {
      svg.set(chips[m].root, { transform: `translate(${X(c)} ${round(Y(m))})` });
      svg.set(chips[m].box, { class: `${m === 0 || m === 12 ? 'e' : c === SUNDAY ? 'c' : 'a'} solid`, style: m === 12 ? 'fill-opacity:.6;stroke:none' : 'stroke:none' });
      svg.set(names[m], {}, m < 12 ? length(m) : '');
      if (!m) return;
      // Over Sunday it goes out on the right, and comes in on the left.
      const b = all[m - 1], y1 = Y(m - 1), y2 = Y(m), on = (m === 2 && !leap ? 0 : ((c - b) + 7) % 7), edge = LEFT + 7 * COL - 1;
      if (c >= b) d += `M${X(b)} ${round(y1, 1)}L${X(c)} ${round(y2, 1)}`;
      else { const at = y1 + (edge - X(b)) / (on * COL) * (y2 - y1); d += `M${X(b)} ${round(y1, 1)}L${edge} ${round(at, 1)}M${LEFT + 1} ${round(at, 1)}L${X(c)} ${round(y2, 1)}`; }
    });
    svg.set(way, { d });
    svg.set(halo, { x: X(first) - 21, y: Y(0) - 13.5 });
  }
  stage.drawn(draw);
  stage.numbers(() => `[e:1 January] is a ${FULL[first]} | [c:Friday the 13th] ${['never', 'once', 'twice', 'three times', 'four times'][fridays()]}`);
  stage.handle({
    at: () => [X(first), Y(0)], to: (x) => { first = limit(Math.floor((x - LEFT) / COL), 0, 6); }, way: 'sideways',
    axes: [{ label: 'The weekday of 1 January', min: 0, max: 6, step: 1, get: () => first, set: (v) => { first = v; }, say: (v) => FULL[v] }],
  });
  stage.choice({ label: 'The length of February', options: ['February has 28', 'February has 29'], get: () => (leap ? 1 : 0), set: (i) => { leap = i === 1; } });
  const go = (f, l) => () => { [first, leap] = [f, l]; stage.update(); };
  return {
    checks: { now: () => first === 4 && !leap, three: () => fridays() === 3, leap: () => leap && first === 5 },
    solve: { now: go(4, false), three: go(3, false), leap: go(5, true) },
  };
});
