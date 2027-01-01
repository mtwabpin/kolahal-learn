// Three numbers fix a curve, and two more are read off it. Any two of the five can get lost. With three gone, the curve swings through the two that are left.
visual('programming-repair-curve', (stage) => {
  const W = 360, H = 290, GROUND = 222, U = 19, TRAY = 262, N = 5, X = (x) => 30 + (x - 1) * 59, Y = (v) => GROUND - v * U, INK = 'stroke:none;fill:var(--text);font-weight:600;font-size:16px';
  const curve = (x) => x * x - 7 * x + 15; // 9, 5, 3, 3, 5, and 9 at the end
  let there = Array(N).fill(true), swing = 0, pull = null; // swing: how far the end of the curve is moved, in units
  const left = () => there.map((on, i) => (on ? i + 1 : 0)).filter(Boolean);
  /** The curve through the points that are left. With fewer than three, its end at 6 says which one of many. */
  function now(x) {
    const have = left();
    if (have.length > 2) return curve(x);
    const way = (q) => have.reduce((p, v) => p * (q - v), 1);
    return curve(x) + swing * way(x) / way(6);
  }
  const rest = (i) => (there[i] ? Y(curve(i + 1)) : TRAY), middle = (i) => (Y(curve(i + 1)) + TRAY) / 2;
  function set(i, on) { there[i] = on; if (left().length > 2) swing = 0; }
  const svg = stage.svg(W, H, 'A curve through five points. Lost points lie below'), base = svg.group(), g = svg.group();
  for (let v = 0; v <= 10; v += 2) base.add('line', { x1: 10, x2: W - 6, y1: Y(v), y2: Y(v), class: v ? 'grid' : 'axis' });
  const clip = base.add('clipPath', { id: 'repair-curve-clip' });
  clip.append(base.add('rect', { x: 2, y: 4, width: W - 4, height: GROUND + 18 }));
  const halo = 'paint-order:stroke;stroke:var(--card);stroke-width:5px;stroke-linejoin:round;';
  stage.drawn(() => {
    if (pull && !stage.held) { const { i, y } = pull; pull = null; set(i, y < middle(i)); }
    g.clear();
    const sure = left().length > 2, d = Array.from({ length: 61 }, (_, k) => { const x = 0.6 + k * 0.095; return `${round(X(x), 1)} ${round(limit(Y(now(x)), -60, 400), 1)}`; }).join('L');
    for (let i = 0; i < N; i++) g.add('line', { x1: X(i + 1), x2: X(i + 1), y1: GROUND, y2: limit(Y(now(i + 1)), 6, GROUND + 14), class: there[i] ? (i < 3 ? 'a bold' : 'b bold') : 'f dashed' });
    g.add('path', { d: `M${d}`, class: sure ? 'd heavy' : 'c heavy dashed', style: 'fill:none', 'clip-path': 'url(#repair-curve-clip)' });
    g.add('rect', { x: 4, y: TRAY - 20, width: 290, height: 40, rx: 14, class: 'f dashed' });
    if (there.every(Boolean) && !pull) g.add('text', { x: 149, y: TRAY + 5, class: 'middle' }, 'lost');
    for (let i = 0; i < N; i++) {
      const x = X(i + 1), y = pull?.i === i ? pull.y : rest(i), c = i < 3 ? 'a' : 'b', v = now(i + 1), on = there[i] || pull?.i === i;
      if (!there[i] && v > -0.9 && v < 10.6) {
        g.add('circle', { cx: x, cy: Y(v), r: 9, class: `${sure ? 'd' : 'c'} bold`, style: 'fill:var(--card)' });
        g.add('text', { x: x + 13, y: Y(v) - 10, class: sure ? 'd strong' : 'c strong', style: halo }, sure ? say(v) : `${exact(v, 1) ? '' : '≈ '}${say(v, 1)}?`);
      }
      g.add('circle', { cx: x, cy: y, r: 14, class: `${c} halo` });
      g.add('circle', { cx: x, cy: y, r: 9, class: on ? `${c} grip` : `${c} bold`, style: on ? null : 'fill:var(--card)' });
      if (there[i] && pull?.i !== i) g.add('text', { x: x + (i < 3 ? 12 : -12), y: y - 11, class: i < 3 ? '' : 'end', style: `${INK};${halo.replace('stroke:', 'stroke:')}` }, curve(i + 1));
    }
    if (!sure) { g.add('circle', { cx: X(6), cy: Y(now(6)), r: 14, class: 'e halo' }); g.add('circle', { cx: X(6), cy: Y(now(6)), r: 8, class: 'e grip' }); }
  });
  for (let i = 0; i < N; i++) stage.handle({
    at: () => [X(i + 1), pull?.i === i ? pull.y : rest(i)], way: 'upright', to: (x, y) => { pull = { i, y: limit(y, 14, TRAY) }; },
    axes: [{ label: `Point ${i + 1}: 0 is lost, 1 is there`, min: 0, max: 1, step: 1, get: () => Number(there[i]), set: (v) => set(i, v === 1) }],
  });
  const end = stage.handle({
    at: () => [X(6), Y(now(6))], way: 'upright', to: (x, y) => { swing = limit((GROUND - y) / U, 0, 10.5) - 9; },
    axes: [{ label: 'The end of the curve', min: 0, max: 10.5, step: 0.5, get: () => 9 + swing, set: (v) => { swing = v - 9; } }],
  });
  stage.numbers(() => {
    const have = left().length;
    end.show(have < 3);
    return `points left: **${have}** | ${have > 2 ? '[d:one curve fits]' : '[c:many curves fit]'}`;
  });
  stage.buttons([['Bring all back', () => { there.fill(true); swing = 0; }]]);
  const go = (list, s) => () => { there = there.map((_, i) => !list.includes(i)); swing = s; stage.update(); };
  const drop = async (film, list) => { for (const i of list) if (there[i]) await film.move([X(i + 1), rest(i)], [X(i + 1), TRAY], 0.8); };
  return {
    checks: {
      two: () => !stage.held && left().length === 3,
      swing: () => !stage.held && left().length === 2 && Math.abs(swing) >= 2,
      extra: () => !stage.held && left().length === 3 && there[3] && there[4],
    },
    solve: { two: go([1, 3], 0), swing: go([1, 3, 4], -6), extra: go([0, 2], 0) },
    film: {
      two: (film) => drop(film, [1, 3]),
      swing: async (film) => { await drop(film, [1, 3, 4]); await film.move([X(6), Y(now(6))], [X(6), Y(3)], 1.3); },
      extra: async (film) => { if (!there.every(Boolean)) await film.press('Bring all back', 0.3); await drop(film, [0, 2]); },
    },
  };
});
