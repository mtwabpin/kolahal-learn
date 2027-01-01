// Split by the neighbors: each hydrogen next door is a small magnet that points up or down. Every way they can stand puts the line somewhere, and all ways together make the pattern.
visual('chemistry-spectra-neighbors', (stage) => {
  const MOST = 3, Y = 66, LONG = 27, STEP = 62, MIDDLE = 180, BASE = 292, BLOCK = 25;
  let n = 1, up = [true, true, true], found = new Set();
  const X = (k) => 130 + k * 72, ways = () => Array.from({ length: 2 ** n }, (_, w) => Array.from({ length: n }, (_, k) => !(w >> k & 1)));
  const key = (w) => w.map((u) => (u ? '↑' : '↓')).join(''), ups = (w) => w.filter(Boolean).length, now = () => up.slice(0, n);
  /** With the field (up) the neighbors add to it, and the line is farther to the left. */
  const place = (u) => MIDDLE - (u - n / 2) * STEP;

  const svg = stage.svg(360, 306, 'A hydrogen, its neighbors as small magnets, and the lines of its signal');
  const picture = svg.group();
  const arrow = (x, on, c) => {
    const d = on ? -1 : 1, y = Y + d * LONG;
    picture.add('line', { x1: x, x2: x, y1: Y - d * LONG, y2: y - d * 9, class: `${c} heavy` });
    picture.add('path', { d: `M${x} ${y - d * -2}L${x - 8} ${y - d * 13}H${x + 8}Z`, class: `${c} solid` });
    return [x, y];
  };
  function draw() {
    if (!stage.held) found.add(key(now()));
    picture.clear();
    // The large magnet of the instrument, all over the place.
    for (const x of [14, 346]) { picture.add('line', { x1: x, x2: x, y1: 112, y2: 28, class: 'f', style: 'stroke-opacity:.7' }); picture.add('path', { d: `M${x} 20l-5 11h10Z`, class: 'f solid', style: 'fill-opacity:.7' }); }
    picture.add('circle', { cx: 56, cy: Y, r: 20, class: 'a dot' });
    picture.add('text', { x: 56, y: Y + 5, class: 'middle on' }, 'H');
    picture.add('text', { x: 56, y: 116, class: 'a middle' }, 'seen');
    for (let k = 0; k < n; k++) {
      const c = up[k] ? 'b' : 'd';
      picture.add('circle', { cx: X(k), cy: Y, r: 14, class: 'f area plain' });
      const [x, y] = arrow(X(k), up[k], c);
      picture.add('circle', { cx: x, cy: y, r: 17, class: `${c} halo` });
    }
    picture.add('text', { x: X((n - 1) / 2), y: 122, class: 'middle' }, n === 1 ? 'its neighbor' : 'its neighbors');
    const columns = Array.from({ length: n + 1 }, (_, u) => ways().filter((w) => ups(w) === u)), high = (u) => columns[u].filter((w) => found.has(key(w))).length;
    // The signal, as high as the ways found so far.
    let d = '';
    for (let x = 20; x <= 340; x += 1) { let h = 0; for (let u = 0; u <= n; u++) h += high(u) * 15 * Math.exp(-(((x - place(u)) / 5) ** 2)); d += `${d ? 'L' : 'M'}${x} ${(192 - h).toFixed(1)}`; }
    picture.add('path', { d, class: 'a bold', style: 'fill:none' });
    columns.forEach((list, u) => list.forEach((w, i) => {
      const x = place(u), y = BASE - (i + 1) * BLOCK, has = found.has(key(w)), is = key(w) === key(now());
      picture.add('rect', { x: x - 26, y, width: 52, height: BLOCK - 3, rx: 6, class: has ? 'a area' : 'f dashed', style: has ? (is ? 'stroke-width:3' : null) : 'fill:none;stroke-opacity:.6' });
      if (has) picture.add('text', { x, y: y + 16, class: 'strong middle' }, key(w));
    }));
  }
  stage.drawn(draw);
  const handles = up.map((_, k) => stage.handle({
    at: () => [X(k), Y + (up[k] ? -LONG : LONG)], way: 'upright', to: (x, y) => { up[k] = y < Y; },
    axes: [{ label: `Neighbor ${k + 1}`, min: 0, max: 1, step: 1, get: () => Number(up[k]), set: (v) => { up[k] = v >= 0.5; }, say: (v) => (v ? 'up' : 'down') }],
  }));
  const shown = () => handles.forEach((h, k) => h.show(k < n));
  stage.again.push(shown);
  shown();
  stage.numbers(() => `ways found: **${found.size}** of ${2 ** n}`);
  const choose = (v) => { if (v !== n) { n = v; up = [true, true, true]; found = new Set(); } };
  stage.stepper({ label: 'Neighbors', min: 1, max: MOST, get: () => n, set: choose });
  const all = (k) => () => { choose(k); for (const w of ways()) found.add(key(w)); up = [false, false, false]; stage.update(); };
  const walk = (k, list) => async (film) => { if (n !== k) await film.set(MOST, k); for (const i of list) await film.set(i, up[i] ? 0 : 1); };
  const three = () => ways().filter((w) => ups(w) === 2).every((w) => found.has(key(w)));
  return {
    checks: { one: () => !stage.held && n === 1 && found.size === 2, two: () => !stage.held && n === 2 && found.size === 4, three: () => !stage.held && n === 3 && three() },
    solve: { one: all(1), two: all(2), three: () => { choose(3); for (const w of ways()) if (ups(w) >= 2) found.add(key(w)); up = [true, true, false]; stage.update(); } },
    film: { one: walk(1, [0]), two: walk(2, [0, 1, 0]), three: walk(3, [0, 1, 0, 2, 1]) },
  };
});
