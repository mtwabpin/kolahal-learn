// A road with four stops, and beside each stop its row of the timetable. Pull the time, and the buses drive: the table says where each one is, and when.
visual('primary-time-buses', (stage) => {
  const STOPS = ['School', 'Park', 'Pool', 'Station'], TIMES = [5, 10, 20, 30], BUSES = [['Bus 1', 'a', 480], ['Bus 2', 'b', 500], ['Bus 3', 'd', 520]]; // minutes after the start, and the starts
  const ROAD = 84, Y = (row) => 62 + row * 46, COL = (i) => 156 + i * 76, LINE = 262, FROM = 480, TO = 550, X = (t) => 26 + (t - FROM) * 308 / (TO - FROM);
  const clock = (t) => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
  let now = 481;
  /** Where a bus is, in rows from the first stop: between two stops it drives evenly. null before the first and after the last. */
  function where(bus, t) {
    const m = t - BUSES[bus][2];
    if (m < TIMES[0] || m > TIMES.at(-1)) return null;
    const i = Math.min(TIMES.findLastIndex((v) => v <= m), TIMES.length - 2);
    return i + (m - TIMES[i]) / (TIMES[i + 1] - TIMES[i]);
  }
  const put = (t) => { const near = Math.round(t / 5) * 5; now = limit(Math.abs(t - near) < 1.6 ? near : Math.round(t), FROM, TO); };

  const svg = stage.svg(360, 306, 'A road with four stops and three buses, and their timetable');
  for (let i = 0; i < 4; i++) svg.add('rect', { x: 6, y: Y(i) - 20, width: 348, height: 40, rx: 10, class: 'f area plain', style: 'fill-opacity:.12' });
  svg.add('path', { d: `M${ROAD} 30V220`, class: 'f', style: 'stroke-width:30;stroke-opacity:.45;stroke-linecap:butt' });
  svg.add('path', { d: `M${ROAD} 34V220`, style: 'stroke:var(--card);stroke-width:2;stroke-dasharray:7 8' });
  STOPS.forEach((s, i) => {
    svg.add('text', { x: 12, y: Y(i) + 5, class: 'strong' }, s);
    svg.add('circle', { cx: ROAD + 24, cy: Y(i), r: 5, class: 'dot' });
  });
  const cells = BUSES.map(([name, color], b) => {
    svg.add('text', { x: COL(b), y: 22, class: `${color} strong middle` }, name);
    return TIMES.map((m, i) => ({ back: svg.add('rect', { x: COL(b) - 27, y: Y(i) - 15, width: 54, height: 30, rx: 8, class: `${color} solid plain` }), word: svg.add('text', { x: COL(b), y: Y(i) + 5 }, clock(BUSES[b][2] + m)) }));
  });
  const buses = BUSES.map(([, color], b) => {
    const g = svg.group();
    g.add('rect', { x: -14, y: -17, width: 28, height: 34, rx: 6, class: `${color} solid`, style: 'stroke:var(--card);stroke-width:2' });
    g.add('path', { d: 'M-9 11H9', style: 'stroke:var(--card);stroke-width:4' });
    g.add('text', { y: 3, class: 'middle on' }, b + 1);
    return g;
  });
  let marks = '';
  for (let t = FROM; t <= TO; t += 5) marks += `M${round(X(t), 1)} ${LINE}v${t % 30 ? 6 : 12}`;
  svg.add('path', { d: `M${X(FROM)} ${LINE}H${X(TO)}${marks}`, class: 'axis' });
  for (let t = FROM; t <= TO; t += 30) svg.add('text', { x: X(t), y: LINE + 30, class: 'middle' }, clock(t));
  const grip = svg.group();
  grip.add('circle', { r: 16, class: 'e halo', style: 'fill:var(--card)' });
  grip.add('circle', { r: 12, class: 'e grip' });
  const time = svg.add('text', { y: LINE - 19, class: 'e strong middle', style: 'font-size:17px' });
  stage.drawn(() => {
    BUSES.forEach(([, , start], b) => {
      const row = where(b, now);
      svg.show(buses[b], row !== null);
      if (row !== null) svg.set(buses[b].root, { transform: `translate(${ROAD} ${round(Y(row), 1)})` });
      TIMES.forEach((m, i) => {
        const { back, word } = cells[b][i], here = start + m === now, gone = start + m < now;
        svg.show(back, here);
        svg.set(word, { class: here ? 'middle on' : 'middle strong', style: here ? 'font-size:15px' : `opacity:${gone ? 0.45 : 1}` });
      });
    });
    svg.set(grip.root, { transform: `translate(${round(X(now), 1)} ${LINE})` });
    svg.set(time, { x: X(now) }, clock(now));
  });
  stage.handle({
    at: () => [X(now), LINE], to: (x) => put(FROM + (x - 26) * (TO - FROM) / 308), way: 'sideways',
    axes: [{ label: 'The time', min: FROM, max: TO, step: 1, get: () => now, set: (t) => { now = limit(Math.round(t), FROM, TO); }, say: clock }],
  });
  const set = (t) => () => { now = t; stage.update(); };
  return { checks: { park: () => !stage.held && now === 490, next: () => !stage.held && now === 510, station: () => !stage.held && now === 530 }, solve: { park: set(490), next: set(510), station: set(530) } };
});
