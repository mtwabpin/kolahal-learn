// A square plate that has settled, each edge at 0° or 100°. The colors and the level lines are the exact solution of Laplace's equation. The finger carries a ring over it:
// at each place, the mean of the temperatures around the ring is the temperature at its center.
visual('engineering-math-heat-plate', (stage) => {
  const W = 360, H = 306, L = 65, T = 38, S = 230, N = 92, HOT = [true, false, false, false], MARKS = 24; // edges: top, right, bottom, left
  let x0 = 0.3, y0 = 0.5, r = 0.16; // in sides of the plate, y upward

  // ---- The numbers ----
  const TERMS = Array.from({ length: 200 }, (_, k) => 2 * k + 1);
  /** The temperature in the plate with only the top edge hot, as its series. [x] along that edge, [y] 1 at it. */
  function one(x, y) {
    if (y >= 1) return 100;
    let s = 0;
    for (const n of TERMS) {
      const e = Math.exp(-n * Math.PI * (1 - y));
      if (e < 1e-7) break;
      s += Math.sin(n * Math.PI * x) / n * (e - Math.exp(-n * Math.PI * (1 + y))) / (1 - Math.exp(-2 * n * Math.PI));
    }
    return 400 / Math.PI * s;
  }
  /** The heat of several edges adds up, as the equation is linear. */
  const temp = (x, y) => (HOT[0] ? one(x, y) : 0) + (HOT[1] ? one(y, x) : 0) + (HOT[2] ? one(x, 1 - y) : 0) + (HOT[3] ? one(y, 1 - x) : 0);
  const around = () => Array.from({ length: MARKS }, (_, k) => { const a = k / MARKS * TAU; return [x0 + r * Math.cos(a), y0 + r * Math.sin(a)]; });
  function put(x, y, finger) {
    if (finger && Math.hypot(x - 0.5, y - 0.5) < 0.035) [x, y] = [0.5, 0.5];
    [x0, y0] = [x, y].map((v) => limit(v, r + 0.005, 1 - r - 0.005));
  }
  // The same temperatures at the corners of a grid, worked out once for one edge. The other edges are this one turned.
  let base = null;
  const grid = () => {
    base ??= Array.from({ length: N + 1 }, (_, j) => Float64Array.from({ length: N + 1 }, (_, i) => one(i / N, j / N)));
    return Array.from({ length: N + 1 }, (_, j) => Float64Array.from({ length: N + 1 }, (_, i) => (HOT[0] ? base[j][i] : 0) + (HOT[1] ? base[i][j] : 0) + (HOT[2] ? base[N - j][i] : 0) + (HOT[3] ? base[N - i][j] : 0)));
  };
  /** The level line of [v] as short pieces, cell by cell. */
  function level(g, v) {
    let d = '';
    const P = (i, j) => `${(L + i / N * S).toFixed(1)} ${(T + S - j / N * S).toFixed(1)}`;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const c = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], w = c.map(([a, b]) => g[b][a]), hit = [];
      for (let k = 0; k < 4; k++) { const m = (k + 1) % 4; if (w[k] < v !== w[m] < v) { const s = (v - w[k]) / (w[m] - w[k]); hit.push(P(c[k][0] + (c[m][0] - c[k][0]) * s, c[k][1] + (c[m][1] - c[k][1]) * s)); } }
      for (let k = 0; k + 1 < hit.length; k += 2) d += `M${hit[k]}L${hit[k + 1]}`;
    }
    return d;
  }

  // ---- The drawing ----
  const X = (x) => L + x * S, Y = (y) => T + S - y * S, svg = stage.svg(W, H, 'A square plate in colors from cold to hot with lines of equal temperature, and a ring on it');
  const picture = svg.add('image', { x: L, y: T, width: S, height: S, preserveAspectRatio: 'none' });
  const levels = [10, 20, 30, 40, 50, 60, 70, 80, 90].map((v) => [v, svg.add('path', { style: `stroke:var(--text);stroke-opacity:${v === 50 ? 0.95 : 0.35};stroke-width:${v === 50 ? 2.5 : 1}` })]);
  const EDGES = [[L, T - 12, S, 10], [L + S + 2, T, 10, S], [L, T + S + 2, S, 10], [L - 12, T, 10, S]].map(([x, y, width, height]) => svg.add('rect', { x, y, width, height, rx: 4 }));
  const names = [[L + S / 2, T - 19, 'middle'], [L + S + 17, T + S / 2 + 5, ''], [L + S / 2, T + S + 29, 'middle'], [L - 17, T + S / 2 + 5, 'end']].map(([x, y, c]) => svg.add('text', { x, y, class: `strong ${c}` }));
  const ring = svg.add('circle', { style: 'stroke:var(--text);stroke-width:2;fill:none' }), dots = Array.from({ length: 12 }, () => svg.add('circle', { r: 5.5, style: 'stroke:var(--text);stroke-width:1.5' }));
  const halo = svg.add('circle', { r: 14, style: 'stroke:var(--text);stroke-opacity:.6;fill:none' }), grip = svg.add('circle', { r: 9, style: 'stroke:var(--text);stroke-width:3' });
  const pen = make('canvas').getContext('2d', { willReadFrequently: true }), still = make('canvas'), g2 = still.getContext('2d');
  still.width = still.height = N;
  let cold = [0, 0, 0], warm = [0, 0, 0], page = [0, 0, 0], before = '';
  const rgb = (name) => { pen.fillStyle = stage.color(name); pen.fillRect(0, 0, 1, 1); return [...pen.getImageData(0, 0, 1, 1).data].slice(0, 3); };
  /** Blue at 0°, the page's own color at 50°, red at 100°. */
  const tint = (v) => { const k = limit(v / 50 - 1, -1, 1), c = k < 0 ? cold : warm; return c.map((q, i) => Math.round(page[i] + (q - page[i]) * Math.abs(k) * 0.85)); };
  const css = (v) => `rgb(${tint(v).join()})`;
  stage.drawn(() => {
    const now = [...HOT, stage.color('a'), stage.color('card')].join();
    if (now !== before) {
      before = now;
      [cold, warm, page] = ['a', 'c', 'card'].map(rgb);
      const g = grid(), all = g2.createImageData(N, N);
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const q = N - 1 - j; all.data.set([...tint((g[q][i] + g[q][i + 1] + g[q + 1][i] + g[q + 1][i + 1]) / 4), 255], (j * N + i) * 4); }
      g2.putImageData(all, 0, 0);
      svg.set(picture, { href: still.toDataURL() });
      const same = HOT.every((v) => v === HOT[0]);
      for (const [v, e] of levels) svg.set(e, { d: same ? '' : level(g, v) });
      EDGES.forEach((e, i) => { svg.set(e, { style: `fill:${css(HOT[i] ? 100 : 0)};stroke:none` }); svg.set(names[i], {}, HOT[i] ? '100°' : '0°'); });
    }
    svg.set(ring, { cx: X(x0), cy: Y(y0), r: r * S });
    around().filter((_, k) => k % 2 === 0).forEach(([x, y], k) => svg.set(dots[k], { cx: X(x), cy: Y(y), style: `fill:${css(temp(x, y))};stroke:var(--text);stroke-width:1.5` }));
    svg.show(halo, r > 0.09);
    svg.set(halo, { cx: X(x0), cy: Y(y0) });
    svg.set(grip, { cx: X(x0), cy: Y(y0), style: `fill:${css(temp(x0, y0))};stroke:var(--text);stroke-width:3` });
  });
  stage.numbers(() => { const list = around().map(([x, y]) => temp(x, y)), deg = (v) => `${v.toFixed(1)}°`; return `**center ${deg(temp(x0, y0))}** | **mean around ${deg(list.reduce((a, b) => a + b) / MARKS)}** | from ${deg(Math.min(...list))} to ${deg(Math.max(...list))}`; });
  stage.handle({
    at: () => [X(x0), Y(y0)], to: (x, y) => put((x - L) / S, (T + S - y) / S, true),
    axes: [
      { label: 'Ring, sideways', min: 0, max: 1, step: 0.01, get: () => x0, set: (v) => put(v, y0), say: () => `${round(temp(x0, y0), 1)} degrees at its center` },
      { label: 'Ring, up and down', min: 0, max: 1, step: 0.01, get: () => y0, set: (v) => put(x0, v), say: () => `${round(temp(x0, y0), 1)} degrees at its center` },
    ],
  });
  stage.slider({ label: 'size of the ring', min: 5, max: 45, step: 1, get: () => r * 100, set: (v) => { r = v / 100; put(x0, y0); }, say: (v) => `${say(2 * v)}% of the plate` });
  stage.buttons(['Top', 'Right', 'Bottom', 'Left'].map((name, i) => [name, () => { HOT[i] = !HOT[i]; }]));
  const is = (...v) => v.every((w, i) => w === HOT[i]), count = () => HOT.filter(Boolean).length, edges = (...v) => v.forEach((w, i) => { HOT[i] = w; });
  const middle = () => Math.hypot(x0 - 0.5, y0 - 0.5) < 0.03;
  return {
    checks: {
      half: () => !stage.held && is(true, false, false, false) && Math.abs(temp(x0, y0) - 50) <= 1.5,
      three: () => !stage.held && count() === 3 && middle(),
      saddle: () => !stage.held && count() === 2 && HOT[0] === HOT[2] && middle(),
    },
    solve: {
      half: () => { put(0.5, 0.7227); stage.update(); },
      three: () => { edges(true, true, false, true); put(0.5, 0.5); stage.update(); },
      saddle: () => { edges(true, false, true, false); put(0.5, 0.5); stage.update(); },
    },
    film: {
      three: async (film) => { await film.press('Right'); await film.press('Left'); await film.set(0, 0.5, 0.5); await film.wait(0.4); },
      saddle: async (film) => { await film.press('Right'); await film.press('Left'); await film.press('Bottom'); await film.wait(0.6); },
    },
  };
});
