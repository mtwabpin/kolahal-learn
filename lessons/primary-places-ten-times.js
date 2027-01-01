// Ten times as much: a strip with the number 23 is pulled over the places. Over each digit stands what it is worth, in blocks of one scale:
// a cube, a rod of ten, a plate of a hundred, a large cube of a thousand.
visual('primary-places-ten-times', (stage) => {
  const WIDE = 86, MIDDLE = [51, 137, 223, 309], BASE = 188, STRIP = 200, U = 5.7, S = U * 10, DEEP = 0.34;
  const NAMES = ['thousands', 'hundreds', 'tens', 'ones'], COLORS = ['e', 'd', 'a', 'b'], DIGITS = [2, 3];
  let moved = 0; // how many places to the left, 0 to 2
  const places = () => Math.round(moved), value = () => 23 * 10 ** places();

  const svg = stage.svg(360, 290, 'A strip with the digits 2 and 3 under four places, and blocks that show what each digit is worth');
  MIDDLE.forEach((x, i) => {
    svg.add('rect', { x: x - WIDE / 2 + 2, y: 2, width: WIDE - 4, height: 284, rx: 12, class: `${COLORS[i]} area plain`, style: 'fill-opacity:.1' });
    svg.add('text', { x, y: 20, class: `${COLORS[i]} middle` }, NAMES[i]);
  });
  const heaps = svg.group(), zeros = svg.group(), strip = svg.group();
  strip.add('rect', { x: MIDDLE[2] - WIDE / 2 + 5, y: STRIP, width: 2 * WIDE - 10, height: 52, rx: 14, class: 'f', style: 'fill:var(--card);stroke-width:2.5' });
  DIGITS.forEach((d, i) => strip.add('text', { x: MIDDLE[i + 2], y: STRIP + 38, class: 'middle', style: 'font-size:34px;font-weight:600;fill:var(--text);stroke:none' }, String(d)));
  const GRIP = (MIDDLE[2] + MIDDLE[3]) / 2;
  strip.add('circle', { cx: GRIP, cy: STRIP + 26, r: 9, class: 'e grip' });
  strip.add('circle', { cx: GRIP, cy: STRIP + 26, r: 15, class: 'e halo' });
  const sums = MIDDLE.map((x) => svg.add('text', { x, y: STRIP + 74, class: 'strong middle' }));

  /** A box seen a little from the right and above: [w], [h] and [d] in cubes, its front corner at the bottom left at x, y. */
  function box(x, y, w, h, d, color) {
    const [W, H, D] = [w * U, h * U, d * U * DEEP], p = (...list) => list.map(([a, b], i) => `${i ? 'L' : 'M'}${round(a, 1)} ${round(b, 1)}`).join('');
    const top = [[x, y - H], [x + D, y - H - D], [x + W + D, y - H - D], [x + W, y - H]], side = [[x + W, y], [x + W + D, y - D], [x + W + D, y - H - D], [x + W, y - H]];
    const g = heaps.group();
    for (const [face, part] of [[[[x, y], [x + W, y], [x + W, y - H], [x, y - H]], 38], [top, 20], [side, 58]]) g.add('path', { d: `${p(...face)}Z`, class: color, style: `fill:color-mix(in srgb, var(--c) ${part}%, var(--card));stroke-width:1` });
    let lines = '';
    for (let k = 1; k < w; k++) lines += `M${round(x + k * U, 1)} ${y}v${-H}l${D} ${-D}`;
    for (let k = 1; k < h; k++) lines += `M${x} ${round(y - k * U, 1)}h${W}l${D} ${-D}`;
    for (let k = 1; k < d; k++) { const q = k * U * DEEP; lines += `M${round(x + q, 1)} ${round(y - H - q, 1)}h${W}v${H}`; }
    g.add('path', { d: lines, class: color, style: 'stroke-width:.6;stroke-opacity:.6' });
  }
  /** [count] blocks of a place: 0 is thousands. */
  function heap(place, count) {
    const x = MIDDLE[place], color = COLORS[place];
    if (place === 0) for (let k = 0; k < count; k++) box(x - S * (1 + DEEP) / 2, BASE - k * (S + 1), 10, 10, 10, color);
    else if (place === 1) for (let k = count - 1; k >= 0; k--) box(x - S / 2 - 9 + k * 10 - (count - 2) * 3, BASE - k * 12, 10, 10, 1, color);
    else {
      const gap = 18, h = place === 2 ? 10 : 1;
      for (let k = 0; k < count; k++) box(x + (k - (count - 1) / 2) * gap - U / 2, BASE, 1, h, 1, color);
    }
  }
  stage.drawn(() => {
    if (!stage.held) moved = places();
    const by = places();
    heaps.clear();
    zeros.clear();
    DIGITS.forEach((d, i) => heap(i + 2 - by, d));
    for (let place = 4 - by; place < 4; place++) zeros.add('text', { x: MIDDLE[place], y: STRIP + 38, class: 'c middle', style: 'font-size:34px;font-weight:600;stroke:none' }, '0');
    svg.set(strip.root, { transform: `translate(${round(-moved * WIDE, 1)} 0)` });
    sums.forEach((t, place) => {
      const d = DIGITS[place - 2 + by];
      svg.set(t, { class: `${COLORS[place]} strong middle` }, d ? String(d * 10 ** (3 - place)) : '');
    });
  });
  stage.numbers(() => ['**23**', '23 × 10 = **230**', '23 × 100 = **2300**'][places()]);
  const at = (m = moved) => [GRIP - m * WIDE, STRIP + 26];
  stage.handle({
    at: () => at(), way: 'sideways', to: (x) => { moved = limit((GRIP - x) / WIDE, 0, 2); },
    axes: [{ label: 'Places to the left', min: 0, max: 2, step: 1, get: places, set: (v) => { moved = Math.round(v); }, say: () => String(value()) }],
  });
  const there = (v) => () => !stage.held && places() === v, set = (v) => () => { moved = v; stage.update(); }, film = (v) => async (f) => { await f.move(at(), at(v), 1.4); await f.wait(0.4); };
  return { checks: { ten: there(1), hundred: there(2), back: there(1) }, solve: { ten: set(1), hundred: set(2), back: set(1) }, film: { ten: film(1), hundred: film(2), back: film(1) } };
});
