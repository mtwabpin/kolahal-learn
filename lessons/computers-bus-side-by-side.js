// Eight wires side by side, each with its own delay, and below them one wire alone. A finger makes the bits shorter on both: the eight need a moment at which all of them show the same byte.
visual('computers-bus-side-by-side', (stage) => {
  const LAG = [0.3, 1.1, 0, 0.7, 1.6, 2, 0.5, 1.3], NEED = 0.5, MOST = 5, LEAST = 0.2; // ns: how late each wire is, and how long the receiver has to see all eight
  const spread = Math.max(...LAG);
  let many = 4, one = 2; // how long a bit lasts, in ns
  const common = () => round(many - spread, 6), readable = () => common() >= NEED - 1e-9, rate = () => 8 / many;

  const W = 360, H = 318, X0 = 30, NS = 40, TOP = 34, ROW = 16, END = X0 + 8 * NS, X = (t) => X0 + t * NS, GRIP = 192, LOW = 244, GRIP1 = 296;
  const svg = stage.svg(W, H, 'Bits on eight wires over time, each wire a little late, and bits on one wire');
  svg.add('text', { x: X0, y: 16, class: 'strong' }, 'Eight wires side by side');
  const g = svg.group();
  const grip = (x, y, from, c) => {
    g.add('path', { d: `M${x} ${from}V${y}`, class: `${c} bold` });
    g.add('circle', { cx: x, cy: y, r: 14, class: `${c} halo` });
    g.add('circle', { cx: x, cy: y, r: 8, class: `${c} grip` });
  };
  stage.drawn(() => {
    g.clear();
    // A green band wherever all eight wires show a bit of the same byte.
    LAG.forEach((late, i) => {
      for (let n = -1; late + n * many < 8; n++) {
        const a = Math.max(X0, X(late + n * many)), b = Math.min(END, X(late + (n + 1) * many));
        if (b - a > 0.8) g.add('rect', { x: a + 0.5, y: TOP + i * ROW + 1, width: b - a - 1, height: ROW - 2, rx: 2, class: `${n % 2 ? 'b' : 'a'} area plain` });
      }
      g.add('text', { x: X0 - 8, y: TOP + i * ROW + 13, class: 'end' }, i + 1);
    });
    for (let n = 0; readable() && n * many + spread < 8; n++) g.add('rect', { x: X(n * many + spread), y: TOP - 4, width: Math.min(END, X((n + 1) * many)) - X(n * many + spread), height: 8 * ROW + 8, rx: 4, class: 'd area bold' });
    grip(X(many), GRIP, TOP + 8 * ROW + 2, 'e');
    const right = X(many) < 190;
    g.add('text', { x: X(many) + (right ? 22 : -22), y: GRIP + 5, class: right ? '' : 'end' }, `one bit: ${say(many, 1)} ns`);
    g.add('text', { x: X0, y: LOW - 12, class: 'strong' }, 'One wire');
    for (let n = 0; n * one < 8 - 1e-9; n++) {
      const a = X(n * one), b = Math.min(END, X((n + 1) * one));
      if (b - a > 0.8) g.add('rect', { x: a + 0.5, y: LOW, width: b - a - 1, height: 22, rx: 2, class: `${Math.floor(n / 8) % 2 ? 'b' : 'a'} ${n % 2 ? 'area' : 'solid'} plain` });
    }
    grip(X(one), GRIP1, LOW + 23, 'e');
    const side = X(one) < 190;
    g.add('text', { x: X(one) + (side ? 22 : -22), y: GRIP1 + 5, class: side ? '' : 'end' }, `one bit: ${say(one, 1)} ns`);
  });
  stage.numbers(() => `Eight wires: ${readable() ? `**${say(rate(), 1)}** Gbit/s` : '[c:not readable]'} | One wire: **${say(1 / one, 1)}** Gbit/s`);
  const setMany = (v) => { many = limit(snap(v, 0.1), 1, MOST); }, setOne = (v) => { one = limit(snap(v, 0.1), LEAST, MOST); }, ns = (v) => `${say(v, 1)} ns`;
  stage.handle({ at: () => [X(many), GRIP], to: (x) => setMany((x - X0) / NS), way: 'sideways', axes: [{ label: 'Length of a bit on the eight wires', min: 1, max: MOST, step: 0.1, get: () => many, set: setMany, say: ns }] });
  stage.handle({ at: () => [X(one), GRIP1], to: (x) => setOne((x - X0) / NS), way: 'sideways', axes: [{ label: 'Length of a bit on the one wire', min: LEAST, max: MOST, step: 0.1, get: () => one, set: setOne, say: ns }] });
  const go = (m, o) => () => { if (m) many = m; if (o) one = o; stage.update(); };
  return {
    checks: { closed: () => !stage.held && !readable(), best: () => !stage.held && readable() && many < 2.75, beat: () => !stage.held && readable() && 1 / one > rate() },
    solve: { closed: go(1.8), best: go(2.5), beat: go(2.5, 0.2) },
  };
});
