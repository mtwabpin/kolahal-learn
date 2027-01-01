// Towels side by side on a line. The line they need doubles with them, the pegs grow but don't double, and the drying time stays.
visual('math-proportion-towels', (stage) => {
  const X0 = 30, W = 34, LINE = 42, LONG = 62, MOST = 8, BAR = 74, PART = 24, ROWS = [158, 194, 230];
  let n = 2;
  const pegs = (k = n) => k + 1, meters = (k = n) => k / 2, hours = () => 2, setN = (v) => { n = limit(Math.round(v), 1, MOST); };

  const svg = stage.svg(360, 252, 'Towels on a clothesline, and below it three bars: the length of line they need, the pegs, and the time they take to dry');
  svg.add('path', { d: `M12 ${LINE - 14}V${LINE + LONG + 14}M348 ${LINE - 14}V${LINE + LONG + 14}`, class: 'heavy' });
  svg.add('path', { d: `M12 ${LINE}H348`, class: 'bold' });
  const towels = svg.group(), grip = svg.group();
  grip.add('circle', { r: 14, class: 'e halo' });
  grip.add('circle', { r: 8, class: 'e grip' });
  const same = svg.add('path', { class: 'e dashed' }), times = svg.add('text', { y: 138, class: 'e strong middle' });
  const rows = [['Line', 'a', () => meters() / meters(2), () => `${say(meters())} m`], ['Pegs', 'b', () => pegs() / pegs(2), pegs], ['Time', 'd', () => 1, () => `${hours()} h`]].map(([name, color, size, text], i) => {
    svg.add('text', { x: 12, y: ROWS[i] + 5, class: `${color} strong` }, name);
    return { bar: svg.add('rect', { x: BAR, y: ROWS[i] - 9, height: 18, rx: 3, class: `${color} area bold` }), out: svg.add('text', { x: 348, y: ROWS[i] + 5, class: `${color} strong end` }), size, text };
  });
  stage.drawn(() => {
    towels.clear();
    for (let i = 0; i < n; i++) {
      towels.add('path', { d: `M${X0 + i * W + 2} ${LINE}v${LONG}h${W - 4}v${-LONG}z`, class: 'a area' });
      towels.add('path', { d: `M${X0 + i * W + 2} ${LINE + LONG - 12}h${W - 4}`, class: 'a' });
    }
    for (let i = 0; i < pegs(); i++) towels.add('rect', { x: X0 + i * W - 3, y: LINE - 9, width: 6, height: 19, rx: 2, class: 'b solid plain' });
    svg.set(grip.root, { transform: `translate(${X0 + n * W} ${LINE + LONG / 2 + 6})` });
    // Where all three bars would end if they grew like the number of towels. They are equally long for 2.
    const x = BAR + n * PART;
    svg.set(same, { d: `M${x} 144V${ROWS[2] + 14}` });
    svg.set(times, { x }, `× ${say(n / 2)}`);
    for (const r of rows) { svg.set(r.bar, { width: r.size() * 2 * PART }); svg.set(r.out, null, r.text()); }
  });
  stage.numbers(() => `**${n}** ${n === 1 ? 'towel' : 'towels'}: | [e:× ${say(n / 2)}] compared with the start`);
  stage.handle({ at: () => [X0 + n * W, LINE + LONG / 2 + 6], to: (x) => setN((x - X0) / W), way: 'sideways',
    axes: [{ label: 'Towels on the line', min: 1, max: MOST, step: 1, get: () => n, set: setN, say: (v) => `${v}: ${say(meters(v))} meters of line, ${pegs(v)} pegs, ${hours()} hours` }] });
  const set = (v) => () => { n = v; stage.update(); };
  return {
    checks: { four: () => !stage.held && n === 4, six: () => !stage.held && pegs() === 6, one: () => !stage.held && n === 1 },
    solve: { four: set(4), six: set(5), one: set(1) },
  };
});
