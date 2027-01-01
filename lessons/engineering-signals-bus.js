// Three chips on one data line. A resistor pulls it up, and each chip can only pull it down. The time is drawn through a whole message, and above it is seen who pulls.
visual('engineering-signals-bus', (stage) => {
  const CHIPS = [['Controller', '', 'a'], ['Sensor', '48', 'd'], ['Display', '3C', 'c']];
  const bits = (n, count) => Array.from({ length: count }, (_, i) => (n >> (count - 1 - i)) & 1);
  // What is asked for: address, 1 to read or 0 to write, and the byte that follows.
  const CALLS = [[0x48, 1, 25], [0x3c, 0, 0x55], [0x49, 1, 0]];
  let call = 0, time = 3;
  /** The message in slots: each has a name, the value of the clock in its middle, and for each chip whether it pulls the line down. */
  function message(k) {
    const [address, read, byte] = CALLS[k], answers = CHIPS.findIndex(([, a]) => a && parseInt(a, 16) === address), talks = read ? answers : 0, hears = read ? 0 : answers;
    const slot = (name, who, low, more) => ({ name, who, pulls: [0, 1, 2].map((c) => c === who && !!low), ...more });
    const list = [slot('start', 0, 1)];
    bits(address * 2 + read, 8).forEach((b, i) => list.push(slot(i < 7 ? 'address' : read ? 'read' : 'write', 0, !b)));
    list.push(slot('answer', answers, answers > 0));
    if (answers > 0) { bits(byte, 8).forEach((b) => list.push(slot('data', talks, !b))); list.push(slot('end', hears, !read)); }
    list.push(slot('stop', 0, 0));
    while (list.length < 20) list.push(slot('free', -1, 0));
    return list;
  }
  const line = (s) => (s.pulls.some(Boolean) ? 0 : 1);

  const W = 360, H = 322, X = (i) => 36 + i * 16, svg = stage.svg(W, H, 'A data line with a resistor and three chips, and below it the clock and the data over time');
  const BUS = 40, chip = (i) => 96 + i * 104;
  svg.add('path', { d: `M24 8V${BUS}`, class: 'f bold' });
  svg.add('rect', { x: 17, y: 12, width: 14, height: 20, rx: 2, class: 'f bold', style: 'fill:var(--card)' });
  svg.add('text', { x: 38, y: 15 }, '3.3 V');
  const wire = svg.add('path', { d: `M24 ${BUS}H352` }), level = svg.add('text', { x: 352, y: 30, class: 'b strong end' });
  const chips = CHIPS.map(([name, address, c], i) => {
    const x = chip(i);
    svg.add('path', { d: `M${x} ${BUS}V54`, class: 'f bold' });
    const arm = svg.add('path'), foot = svg.add('path', { d: `M${x} 78V88M${x - 9} 88H${x + 9}M${x - 5} 92H${x + 5}`, class: 'f bold' });
    const box = svg.add('rect', { x: x - 46, y: 100, width: 92, height: 42, rx: 10 });
    svg.add('text', { x, y: address ? 118 : 126, class: `middle strong ${c}` }, name);
    if (address) svg.add('text', { x, y: 135, class: 'middle' }, `address ${address}`);
    return { x, arm, foot, box, c };
  });
  const waves = svg.group(), cursor = svg.add('path', { class: 'e bold' }), knob = [svg.add('circle', { cy: 304, r: 14, class: 'e halo' }), svg.add('circle', { cy: 304, r: 8, class: 'e grip' })];
  const CLOCK = 190, DATA = 236, HIGH = 24, here = () => X(time + 0.55);
  svg.add('text', { x: 30, y: CLOCK - 7, class: 'end' }, 'SCL');
  svg.add('text', { x: 30, y: DATA - 7, class: 'end strong' }, 'SDA');
  let drawn = -1;
  function diagram() {
    if (drawn === call) return;
    drawn = call;
    waves.clear();
    const list = message(call), quiet = (s) => ['start', 'stop', 'free'].includes(s.name);
    let c = `M${X(0)} ${CLOCK - HIGH}`;
    list.forEach((s, i) => { if (s.name === 'start') c += `H${X(i + 0.85)}V${CLOCK}`; else if (s.name === 'stop') c += `H${X(i + 0.3)}V${CLOCK - HIGH}`; else if (s.name === 'free') c += `H${X(i + 1)}`; else c += `H${X(i + 0.3)}V${CLOCK - HIGH}H${X(i + 0.8)}V${CLOCK}H${X(i + 1)}`; });
    waves.add('path', { d: `${c}H${X(20)}`, class: 'f' });
    let before = 1;
    list.forEach((s, i) => {
      const v = line(s), y = DATA - v * HIGH, from = DATA - before * HIGH, color = s.who < 0 ? 'f' : CHIPS[s.who][2];
      // Start and stop are the only times at which the data changes while the clock is high.
      const at = s.name === 'start' ? 0.5 : s.name === 'stop' ? 0.5 : 0.05, first = s.name === 'stop' ? `M${X(i)} ${from}V${DATA}H${X(i + at)}V${y}` : `M${X(i)} ${from}H${X(i + at)}V${y}`;
      waves.add('path', { d: `${first}H${X(i + 1)}`, class: `${color} bold`, style: 'stroke-width:3' });
      before = v;
      if (!quiet(s)) waves.add('text', { x: X(i + 0.55), y: DATA + 17, class: `middle ${color}` }, v);
    });
    const group = (from, to, text, color) => { waves.add('path', { d: `M${X(from) + 3} ${DATA + 24}H${X(to) - 2}`, class: color }); waves.add('text', { x: X((from + to) / 2), y: DATA + 39, class: `middle ${color}` }, text); };
    const who = list[9].who, c2 = who > 0 ? CHIPS[who][2] : 'f';
    group(1, 8, 'address', 'a');
    group(9, 10, 'ACK', c2);
    if (who > 0) group(10, 18, 'data', CHIPS[list[10].who][2]);
  }
  stage.drawn(() => {
    diagram();
    const s = message(call)[time], v = line(s);
    svg.set(wire, { class: v ? 'b heavy' : 'f heavy' });
    svg.set(level, {}, `SDA = ${v}`);
    chips.forEach(({ x, arm, box, c }, i) => {
      const on = s.pulls[i];
      svg.set(arm, { d: on ? `M${x} 54V78` : `M${x} 54L${x + 14} 74`, class: on ? `${c} heavy` : 'f heavy' });
      svg.set(box, { class: on ? `${c} area bold` : `${c}` });
    });
    svg.set(cursor, { d: `M${here()} 158V240M${here()} 281V318` });
    for (const k of knob) svg.set(k, { cx: here() });
  });
  const NAMES = ['the controller', 'the sensor', 'the display'];
  stage.numbers(() => {
    const s = message(call)[time], who = s.pulls.indexOf(true), clock = ['start', 'stop', 'free'].includes(s.name) ? s.name.replace(/^./, (c) => c.toUpperCase()) : `Clock ${time}`;
    return `${clock} | line at ${line(s)}, ${who < 0 ? 'nobody pulls' : `pulled down by [${CHIPS[who][2]}:${NAMES[who]}]`}`;
  });
  const set = (v) => { time = limit(Math.round(v), 0, 19); };
  stage.handle({ at: () => [here(), 304], to: (x) => set((x - 36) / 16 - 0.55), way: 'sideways', axes: [{ label: 'Time, in clocks', min: 0, max: 19, step: 1, get: () => time, set }] });
  stage.choice({ label: 'The address that is called', options: ['Read 48', 'Write 3C', 'Read 49'], get: () => call, set: (i) => { if (i !== call) time = 0; call = i; } });
  const solve = (c, t) => () => { [call, time] = [c, t]; stage.update(); }, is_ = (c, t) => () => !stage.held && call === c && time === t;
  return { checks: { answer: is_(0, 9), value: () => !stage.held && call === 0 && time >= 17, nobody: is_(2, 9) }, solve: { answer: solve(0, 9), value: solve(0, 17), nobody: solve(2, 9) } };
});
