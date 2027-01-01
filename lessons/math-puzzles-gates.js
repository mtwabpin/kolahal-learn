// A way through three gates. At each, half of the apples are taken and then one more. A finger pulls the walker back from the end, and each step is undone.
visual('math-puzzles-gates', (stage) => {
  const W = 360, H = 246, ROAD = 152, FROM = 26, TO = 334, GATES = 3;
  const LINES = [62, 104, 162, 204, 262, 304]; // where each step happens: half, one, half, one, half, one
  let left = 1, x = TO, far = LINES.length; // apples at the end; the place of the walker; how far back he has been since the last change

  /** How many apples he has after the first n of the six steps, worked out from the end: the last step is undone first. */
  function apples(n, end = left) {
    let a = end;
    for (let k = LINES.length - 1; k >= n; k--) a = k % 2 ? a + 1 : a * 2;
    return a;
  }
  const passed = (at = x) => LINES.filter((l) => at > l).length;

  const svg = stage.svg(W, H, 'A walker with apples on a road through three gates');
  const pile = Array.from({ length: 50 }, () => svg.add('circle', { r: 6.5 }));
  const count = svg.add('text', { x: 14, y: 24, class: 'strong', style: 'font-size:20px' });
  const what = svg.add('text', { x: 14, y: 44 });
  svg.add('path', { d: `M8 ${ROAD}H${W - 8}`, class: 'f', style: 'stroke-width:16;stroke-opacity:.25;stroke-linecap:round' });
  for (let g = 0; g < GATES; g++) {
    const [a, b] = LINES.slice(g * 2, g * 2 + 2);
    svg.add('rect', { x: a - 20, y: ROAD - 58, width: b - a + 40, height: 84, rx: 10, class: 'f area plain', style: 'fill-opacity:.12' });
    svg.add('path', { d: `M${a} ${ROAD - 32}V${ROAD + 12}M${b} ${ROAD - 32}V${ROAD + 12}`, class: 'f bold' });
    svg.add('text', { x: a, y: ROAD - 40, class: 'middle c strong' }, '÷ 2');
    svg.add('text', { x: b, y: ROAD - 40, class: 'middle c strong' }, '− 1');
  }
  const back = LINES.map((l, k) => svg.add('text', { x: l, y: ROAD + 62, class: 'middle d strong' }, k % 2 ? '+ 1' : '· 2'));
  const undo = svg.add('text', { x: W / 2, y: ROAD + 84, class: 'middle d' }, 'on the way back');
  const middles = [...LINES, TO + 14].map((l, k) => (k ? (LINES[k - 1] + l) / 2 : FROM));
  const known = middles.map((m) => svg.add('text', { x: m, y: ROAD + 40, class: 'middle' }));
  const man = svg.group();
  man.add('circle', { r: 15, class: 'e halo' });
  man.add('circle', { r: 9, class: 'e grip' });

  stage.drawn(() => {
    const n = passed(), a = apples(n), before = n < LINES.length ? apples(n + 1) : a;
    pile.forEach((c, i) => {
      svg.show(c, i < a);
      // What has come back at the last step is drawn in its color.
      svg.set(c, { cx: 128 + (i % 14) * 16.5, cy: 18 + Math.floor(i / 14) * 17, class: i < before ? 'b solid' : 'd solid' });
    });
    svg.set(count, {}, a);
    svg.set(what, {}, a === 1 ? 'apple' : 'apples');
    known.forEach((t, k) => svg.set(t, { class: `middle${k === n ? ' e strong' : ''}` }, k >= far ? apples(k) : '?'));
    back.forEach((t, k) => svg.show(t, k >= far));
    svg.show(undo, far < LINES.length);
    svg.set(man.root, { transform: `translate(${round(x, 1)} ${ROAD})` });
  });
  const walk = (to) => { x = limit(to, FROM, TO); far = Math.min(far, passed()); };
  const places = [FROM, ...LINES.slice(0, -1).map((l, k) => (l + LINES[k + 1]) / 2), TO];
  stage.handle({
    at: () => [x, ROAD], way: 'sideways', to: walk,
    axes: [{ label: 'The walker', min: 0, max: 6, step: 1, get: () => passed(), set: (n) => walk(places[Math.round(n)]), say: (n) => `${apples(Math.round(n))} apples, after ${Math.round(n)} of 6 steps` }],
  });
  stage.stepper({ label: 'Left at the end', min: 0, max: 3, get: () => left, set: (n) => { left = n; x = TO; far = LINES.length; } });
  const put = (n, e = left) => () => { left = e; far = 6; walk(places[n]); stage.update(); };
  return {
    checks: { gate: () => !stage.held && left === 1 && passed() === 4, start: () => !stage.held && left === 1 && passed() === 0, three: () => !stage.held && left === 3 && passed() === 0 },
    solve: { gate: put(4, 1), start: put(0, 1), three: put(0, 3) },
  };
});
