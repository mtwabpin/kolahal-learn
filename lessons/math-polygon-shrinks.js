// The turns at the corners of a shape: when the shape shrinks to a point, they fill one full turn around it.
visual('math-polygon-shrinks', (stage) => {
  const X = 180, Y = 145, LEAST = 30, ROUND = 92, DEG = 180 / Math.PI; // no turn is smaller than LEAST
  const SHAPES = {
    3: [[180, 52], [288, 222], [84, 210]],
    4: [[96, 82], [250, 56], [284, 204], [112, 228]],
    5: [[92, 112], [176, 48], [284, 104], [250, 222], [112, 226]],
    6: [[98, 100], [182, 48], [270, 82], [290, 174], [206, 238], [92, 204]],
  };
  const equal = (n) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU - Math.PI / 2 - Math.PI / n * (n % 2 ? 0 : 1); return [X + ROUND * Math.cos(a), Y + ROUND * Math.sin(a)]; });
  let corners = SHAPES[5].map((p) => [...p]), size = 1, regular = false;
  /** For each corner the direction you come from and how far you turn there, in degrees, clockwise as the walk goes. */
  function turns(list = corners) {
    const n = list.length, way = list.map((p, i) => { const q = list[(i + 1) % n]; return Math.atan2(q[1] - p[1], q[0] - p[0]) * DEG; });
    return way.map((to, i) => { const from = way[(i + n - 1) % n]; return { from, by: ((to - from) % 360 + 540) % 360 - 180 }; });
  }
  /** Whole degrees that still add up to 360. */
  function whole() {
    const exactly = turns().map((t) => t.by), out = exactly.map(Math.floor), rest = exactly.map((v, i) => [v - out[i], i]).sort((a, b) => b[0] - a[0]);
    for (let k = 360 - out.reduce((a, b) => a + b, 0), i = 0; i < k; i++) out[rest[i % rest.length][1]]++;
    return out;
  }
  const COLORS = ['a', 'b', 'c', 'd', 'e', 'f'], handles = [];
  const svg = stage.svg(360, 290, 'A shape with straight sides. At each corner, a colored piece shows how far you turn there');
  const body = svg.add('path', { class: 'bold', style: 'stroke:var(--text)' });
  const parts = COLORS.map((c) => ({ on: svg.add('line', { class: `${c} dashed` }), piece: svg.add('path', { class: `${c} area bold` }) }));
  const grips = COLORS.map((c) => { const g = svg.group(); g.add('circle', { r: 14, class: `${c} halo` }); g.add('circle', { r: 8, class: `${c} grip` }); return g; });
  const words = COLORS.map((c) => svg.add('text', { class: `${c} strong middle` }));
  stage.drawn(() => {
    const now = corners.map(([x, y]) => [X + (x - X) * size, Y + (y - Y) * size]), all = turns(), shown = whole(), r = 28 + (1 - size) * 60, far = 46 + (1 - size) * 16;
    svg.set(body, { d: size ? `M${now.map((p) => p.map((v) => round(v, 1)).join(' ')).join('L')}Z` : '' });
    COLORS.forEach((_, i) => {
      const on = i < now.length, { on: line, piece } = parts[i];
      for (const e of [line, piece, words[i]]) svg.show(e, on);
      svg.show(grips[i], on && size === 1);
      handles[i]?.show(on && size === 1);
      if (!on) return;
      const [x, y] = now[i], { from, by } = all[i], at = (d, k) => [x + k * Math.cos(d / DEG), y + k * Math.sin(d / DEG)], n = (p) => p.map((v) => round(v, 1)).join(' ');
      const ahead = at(from, r + 12), label = at(from + by / 2, far);
      svg.set(line, { x1: x, y1: y, x2: ahead[0], y2: ahead[1] });
      svg.show(line, size > 0);
      svg.set(piece, { d: `M${n([x, y])}L${n(at(from, r))}A${r} ${r} 0 0 1 ${n(at(from + by, r))}Z` });
      svg.set(words[i], { x: label[0], y: label[1] + 5 }, `${shown[i]}°`);
      svg.set(grips[i].root, { transform: `translate(${n([x, y])})` });
    });
  });
  stage.numbers(() => `${whole().map((v, i) => `[${COLORS[i]}:${v}°]`).join(' + ')} = **360°**`);
  /** A corner goes where the finger is, as long as the shape has no dent and its corners stay apart. */
  function setCorner(i, x, y) {
    if (i >= corners.length || size < 1) return;
    const list = corners.map((p, k) => (k === i ? [limit(x, 66, 294), limit(y, 48, 242)] : p));
    if (turns(list).every((t) => t.by >= LEAST && t.by <= 150) && list.every((p, k) => k === i || Math.hypot(p[0] - list[i][0], p[1] - list[i][1]) >= 52)) [corners, regular] = [list, false];
  }
  COLORS.forEach((_, i) => {
    const place = () => corners[i] ?? [X, Y];
    handles.push(stage.handle({ at: place, to: (x, y) => setCorner(i, x, y),
      axes: [
        { label: `Corner ${i + 1}, from left to right`, min: 66, max: 294, step: 4, get: () => place()[0], set: (v) => setCorner(i, v, place()[1]), say: () => `turn of ${whole()[i] ?? 0} degrees` },
        { label: `Corner ${i + 1}, from top to bottom`, min: 48, max: 242, step: 4, get: () => place()[1], set: (v) => setCorner(i, place()[0], v), say: () => `turn of ${whole()[i] ?? 0} degrees` },
      ] }));
  });
  stage.draw();
  // A new shape is seen in full first.
  const choose = (n) => { [corners, regular, size] = [SHAPES[n].map((p) => [...p]), false, 1]; };
  stage.slider({ label: 'Size of the shape', color: 'e', min: 0, max: 1, step: 0.05, get: () => size, set: (v) => { size = v; }, say: (v) => `${Math.round(v * 100)}%` });
  stage.choice({ label: 'Number of corners', options: ['3', '4', '5', '6'], get: () => corners.length - 3, set: (i) => choose(i + 3) });
  const even = () => { [corners, regular] = [equal(corners.length), true]; };
  stage.buttons([['Make all corners equal', even]]);
  return {
    checks: { point: () => size === 0 && corners.length === 5, other: () => size === 0 && corners.length !== 5, equal: () => size === 1 && corners.length === 6 && regular },
    solve: {
      point: () => { size = 0; stage.update(); },
      other: () => { choose(3); size = 0; stage.update(); },
      equal: () => { choose(6); size = 1; even(); stage.update(); },
    },
    film: {
      other: async (film) => { await film.set(7, 0); await film.set(6, 0); },
      equal: async (film) => { await film.set(6, 1); await film.set(7, 3); await film.press('Make all corners equal', 0.8); },
    },
  };
});
