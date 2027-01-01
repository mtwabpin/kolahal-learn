// One picture for many: rows of boxes stand for apples. A finger pulls one row longer, and a choice says how many apples one box stands for.
visual('primary-charts-picture', (stage) => {
  const KEYS = [2, 5, 10], NAMES = ['Ana', 'Ben', 'Chi'], COLORS = ['a', 'b', 'c'], LEFT = 58, EDGE = 350, WIDE = 29, TOP = [66, 126, 186], MOST = 50;
  const has = [40, 25, 6];
  let key = 2;
  const svg = stage.svg(360, 240, 'Three rows of boxes, one for each child. Each box stands for some apples');
  svg.add('rect', { x: 3, y: 48, width: EDGE - 3, height: 186, rx: 6, class: 'f' });
  const clip = svg.add('clipPath', { id: 'primary-charts-picture' });
  clip.append(svg.add('rect', { x: 3, y: 48, width: EDGE - 3, height: 186 }));
  const legend = svg.group(), inside = svg.group({ 'clip-path': 'url(#primary-charts-picture)' }), over = svg.group();
  const counts = NAMES.map((name, i) => {
    svg.add('text', { x: 11, y: TOP[i] + 11, class: `${COLORS[i]} strong` }, name);
    return svg.add('text', { x: 11, y: TOP[i] + 28, style: 'font-size:15px' });
  });
  /** Where the dots of a full box are: five lie as on a die, and ten are two fives, so that half a box is five. */
  const five = (x, w) => [[0.27, 0.25], [0.27, 0.75], [0.5, 0.5], [0.73, 0.25], [0.73, 0.75]].map(([a, b]) => [x + a * w, b * 26]);
  const dots = () => (key === 2 ? [[7, 13], [19, 13]] : key === 5 ? five(0, 26) : [...five(0, 13), ...five(13, 13)]);
  /** A box at x, y with n of its apples. One that isn't full is cut off, and open at the cut. */
  function box(into, x, y, n, color) {
    const w = 26 * n / key;
    into.add('rect', { x, y, width: w, height: 26, class: `${color} area plain` });
    into.add('path', { d: n < key ? `M${x + w} ${y}H${x}v26H${x + w}` : `M${x} ${y}h26v26h-26z`, class: `${color} bold` });
    for (const [a, b] of dots().slice(0, n)) into.add('circle', { cx: x + a, cy: y + b, r: key === 10 ? 2.1 : 3.2, class: `${color} solid plain` });
  }
  const end = () => [Math.min(LEFT + has[2] / key * WIDE + 14, EDGE - 10), TOP[2] + 13];
  const grip = svg.group();
  grip.add('circle', { r: 14, class: 'c halo' });
  grip.add('circle', { r: 8, class: 'c grip' });
  stage.drawn(() => {
    for (const g of [legend, inside, over]) g.clear();
    legend.add('text', { x: 64, y: 27, class: 'strong' }, 'One');
    box(legend, 100, 9, key, 'f');
    legend.add('text', { x: 134, y: 27, class: 'strong' }, `stands for ${key} apples`);
    has.forEach((n, i) => {
      svg.set(counts[i], {}, n);
      for (let k = 0; k * key < n && k < 12; k++) box(inside, LEFT + k * WIDE, TOP[i], Math.min(key, n - k * key), COLORS[i]);
      // It goes on after the edge of the paper.
      if (LEFT + n / key * WIDE > EDGE) {
        over.add('path', { d: `M${EDGE} ${TOP[i] - 6}v52`, class: 'e heavy' });
        over.add('text', { x: EDGE - 4, y: TOP[i] + 41, class: 'e strong end' }, 'too long →');
      }
    });
    svg.set(grip.root, { transform: `translate(${end().join(' ')})` });
  });
  stage.numbers(() => {
    const full = Math.floor(has[2] / key), rest = has[2] % key;
    return `[c:Chi]: ${full} × ${key}${rest ? ` + ${rest}` : ''} = **${has[2]} apples**`;
  });
  stage.handle({
    at: end, way: 'sideways',
    to: (x) => {
      // A row that goes on after the edge has its end out there: it comes back only when the finger pulls it in.
      if (x > EDGE - 14 && end()[0] === EDGE - 10) return;
      const step = key === 2 ? 2 : 5; has[2] = limit(Math.round((x - 14 - LEFT) / WIDE * key / step) * step, 0, MOST);
    },
    axes: [{ label: 'Chi\'s apples', min: 0, max: MOST, step: 1, get: () => has[2], set: (v) => { has[2] = v; } }],
  });
  stage.choice({ label: 'One box stands for', options: ['2', '5', '10'], get: () => KEYS.indexOf(key), set: (i) => { key = KEYS[i]; } });
  const set = (k, n) => () => { key = k; has[2] = n; stage.update(); };
  return {
    checks: { twelve: () => key === 2 && has[2] === 12, fits: () => key > 2, half: () => key === 10 && has[2] === 35 },
    solve: { twelve: set(2, 12), fits: () => { key = 5; stage.update(); }, half: set(10, 35) },
  };
});
