// The ground under a bridge, lit by a gray sky. A place sends out rays in directions of chance, and the share that gets to the sky is its light.
visual('programming-light-rays', (stage) => {
  const W = 360, H = 284, L = 14, CELLS = 83, CELL = 4, GROUND = 190, BRIDGE = [120, 236, 104, 120], COUNTS = [1, 16, 256, 4096], MOST = 64;
  let cell = 12, count = 1;
  const X = (i) => L + (i + 0.5) * CELL;

  // ---- The numbers. A flat model: what matters is how far a direction leans, as the sine of its angle from straight up ----
  const lean = (x, px, py) => (px - x) / Math.hypot(px - x, GROUND - py);
  /** From which to which lean the bridge is in the way. */
  const hidden = (x) => { const all = [BRIDGE[0], BRIDGE[1]].flatMap((px) => [BRIDGE[2], BRIDGE[3]].map((py) => lean(x, px, py))); return [Math.min(...all), Math.max(...all)]; };
  const exact = Array.from({ length: CELLS }, (_, i) => { const [a, b] = hidden(X(i)); return 1 - (b - a) / 2; });
  /** Chance that is the same each time: every place on the ground has its own. */
  const dice = (i) => { let s = (i + 1) * 7919 + 17; return () => { s = (s * 1664525 + 1013904223) % 4294967296; let t = s ^ (s >>> 15); t = Math.imul(t, 2246822519); t ^= t >>> 13; return (t >>> 0) / 4294967296; }; };
  const shoot = (i, n) => { const next = dice(i), [a, b] = hidden(X(i)), out = []; let free = 0; for (let k = 0; k < n; k++) { const s = next() * 2 - 1, on = s < a || s > b; if (on) free++; if (k < MOST) out.push([s, on]); } return { free, out }; };
  const rows = COUNTS.map((n) => exact.map((_, i) => shoot(i, n).free / n)), wrong = rows.map((r) => r.reduce((t, v, i) => t + Math.abs(v - exact[i]), 0) / CELLS);

  const svg = stage.svg(W, H, 'A bridge over flat ground from the side. Rays go from a place on the ground to the sky or to the bridge');
  svg.add('rect', { x: 8, y: 2, width: 344, height: 24, rx: 6, class: 'f area', style: 'stroke:none' });
  svg.add('text', { x: 180, y: 19, class: 'middle' }, 'gray sky');
  const free = svg.add('path', { class: 'b' }), blocked = svg.add('path', { class: 'f' }), ends = svg.add('path', { class: 'f solid', style: 'stroke:none' });
  const [bl, br, bt, bb] = BRIDGE;
  svg.add('rect', { x: bl, y: bt, width: br - bl, height: bb - bt, class: 'f solid', style: 'stroke:none' });
  svg.add('text', { x: (bl + br) / 2, y: bb - 3.5, class: 'middle on' }, 'bridge');
  svg.add('line', { x1: L, x2: L + CELLS * CELL, y1: GROUND, y2: GROUND, style: 'stroke:var(--text);stroke-width:2' });
  const halo = svg.add('circle', { cy: GROUND, r: 14, class: 'e halo' }), grip = svg.add('circle', { cy: GROUND, r: 8, class: 'e grip' });
  // Two strips: the ground as a picture with so many rays, and as it is.
  const gray = (v) => { const g = Math.round(255 * v ** (1 / 2.2)); return `rgb(${g},${g},${g})`; };
  const strip = (y) => Array.from({ length: CELLS }, (_, i) => svg.add('rect', { x: L + i * CELL, y, width: CELL + 0.4, height: 16, style: 'stroke:none' }));
  const made = strip(212), still = strip(250);
  still.forEach((e, i) => svg.set(e, { style: `stroke:none;fill:${gray(exact[i])}` }));
  const words = svg.add('text', { x: L, y: 243 });
  svg.add('text', { x: L, y: 281 }, 'exact');
  const mark = svg.add('rect', { y: 210, width: CELL + 4, height: 20, class: 'e bold', style: 'fill:none' });

  stage.drawn(() => {
    const x = X(cell), n = COUNTS[count], { out } = shoot(cell, n);
    let a = '', b = '', c = '';
    for (const [s, on] of out) {
      const up = Math.sqrt(1 - s * s), far = on ? Math.min(GROUND - 27, 600) / Math.max(up, 0.02) : 0;
      if (on) { const l = Math.min(far, s > 0 ? (352 - x) / s : s < 0 ? (x - 8) / -s : far); a += `M${x} ${GROUND}L${(x + s * l).toFixed(1)} ${(GROUND - up * l).toFixed(1)}`; continue; }
      // Where the ray first meets the bridge: its underside, or one of its ends.
      const hits = [(GROUND - bb) / up, s > 0 ? (bl - x) / s : Infinity, s < 0 ? (br - x) / s : Infinity].filter((l) => { const px = x + s * l, py = GROUND - up * l; return l > 0 && px >= bl - 0.01 && px <= br + 0.01 && py >= bt - 0.01 && py <= bb + 0.01; }), l = Math.min(...hits);
      if (!Number.isFinite(l)) continue;
      const [px, py] = [x + s * l, GROUND - up * l];
      b += `M${x} ${GROUND}L${px.toFixed(1)} ${py.toFixed(1)}`; c += `M${(px - 2.5).toFixed(1)} ${py.toFixed(1)}a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0 -5 0Z`;
    }
    const thin = n > 16 ? 'stroke-width:1;stroke-opacity:.7' : 'stroke-width:2';
    svg.set(free, { d: a, style: thin }); svg.set(blocked, { d: b, style: thin }); svg.set(ends, { d: c });
    for (const e of [halo, grip]) svg.set(e, { cx: x });
    svg.set(mark, { x: x - CELL / 2 - 2 });
    made.forEach((e, i) => svg.set(e, { style: `stroke:none;fill:${gray(rows[count][i])}` }));
    svg.set(words, {}, n === 1 ? '1 ray for each place' : `${n} rays for each place`);
  });
  stage.handle({
    at: () => [X(cell), GROUND], way: 'sideways', to: (x) => { cell = limit(Math.round((x - L) / CELL - 0.5), 0, CELLS - 1); },
    axes: [{ label: 'The place on the ground', min: 0, max: CELLS - 1, step: 1, get: () => cell, set: (v) => { cell = v; }, say: (v) => `${Math.round(v / (CELLS - 1) * 100)}% from the left` }],
  });
  stage.choice({ label: 'Rays for each place', options: COUNTS.map(String), get: () => count, set: (v) => { count = v; } });
  stage.numbers(() => `[b:To the sky: ${Math.round(rows[count][cell] * COUNTS[count])} of ${COUNTS[count]}] | The strip is off by **${round(wrong[count] * 100, 1)}%**`);
  const go = (c, n) => () => { if (c !== null) cell = c; if (n !== null) count = n; stage.update(); };
  return {
    checks: { under: () => !stage.held && count === 1 && Math.abs(X(cell) - (bl + br) / 2) <= 18, one: () => !stage.held && count === 0, many: () => !stage.held && count === 3 },
    solve: { under: go(40, 1), one: go(null, 0), many: go(null, 3) },
  };
});
