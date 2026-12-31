// Voltage as height: a plate with a positive and a negative charge 3 cm under it is drawn as a landscape, as high as the voltage at each
// place. A finger carries a charge over it. The line through the charge joins all places of the same voltage.
visual('physics-voltage-hills', (stage) => {
  const W = 360, H = 266, WIDE = 20, DEEP = 12, UNDER = 3, HILL = [5.5, 6], PIT = [14.5, 6];
  let x = 9.4, y = 2, sign = 1, free = false, rose = false; // rose: let go on the slope, not put on the top by hand
  const part = (px, py, [cx, cy]) => UNDER / Math.sqrt((px - cx) ** 2 + (py - cy) ** 2 + UNDER ** 2);
  const TOP = 60 / (1 - part(...HILL, PIT));
  /** Volts at a place in cm. It is 60 V at the top, and −60 V at the bottom of the pit. */
  const volts = (px, py) => TOP * (part(px, py, HILL) - part(px, py, PIT));
  const slope = (px, py) => [(volts(px + 0.01, py) - volts(px - 0.01, py)) / 0.02, (volts(px, py + 0.01) - volts(px, py - 0.01)) / 0.02];
  // Seen from the front and above. Steep enough that no hill hides what is behind it.
  const at = (px, py, v = volts(px, py)) => [20 + px * 14.6 + py * 2.4, 222 - py * 14 - v * 1.1];
  const FLAG = (() => { let far = 0; while (volts(HILL[0] - far * 0.8, HILL[1] + far * 0.6) > 40) far += 0.01; return [HILL[0] - far * 0.8, HILL[1] + far * 0.6]; })();

  const svg = stage.svg(W, H, 'A landscape with a hill over the positive charge and a pit over the negative one, and a small charge on it');
  for (let j = DEEP - 1; j >= 0; j--) for (let i = 0; i < WIDE; i++) {
    const v = volts(i + 0.5, j + 0.5), d = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map((p) => at(...p).map((n) => n.toFixed(1)).join(' ')).join('L');
    svg.add('path', { d: `M${d}Z`, style: `fill:color-mix(in srgb, var(${v > 0 ? '--bad' : '--info'}) ${Math.round(8 + Math.abs(v) * 0.8)}%, var(--card));stroke:var(--muted);stroke-opacity:.35;stroke-width:1` });
  }
  const labels = () => { for (const [p, t] of [[HILL, '+60 V'], [PIT, '−60 V']]) { const [px, py] = at(...p); svg.add('text', { x: px, y: py + (t[0] === '+' ? -12 : 22), class: 'strong middle' }, t); } };
  const line = svg.add('path', { class: 'e heavy' }), down = svg.arrow('d heavy');
  const [fx, fy] = at(...FLAG);
  svg.add('path', { d: `M${fx} ${fy}v-26l-14 6l14 6`, class: 'b bold' });
  labels(); // over the line, so that they can be read
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 9, class: 'e grip' }), mark = svg.add('path', { style: 'stroke:var(--card);stroke-width:2' });

  /** The line of the voltage v on the landscape: through each small square of the ground that it crosses. */
  function level(v) {
    const s = 0.5;
    let d = '';
    for (let i = 0; i < WIDE; i += s) for (let j = 0; j < DEEP; j += s) {
      const c = [[i, j], [i + s, j], [i + s, j + s], [i, j + s]], h = c.map((p) => volts(...p) - v), cut = [];
      for (let k = 0; k < 4; k++) {
        const a = h[k], b = h[(k + 1) % 4];
        if ((a < 0) !== (b < 0)) { const t = a / (a - b), p = c[k], q = c[(k + 1) % 4]; cut.push(at(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, v)); }
      }
      for (let k = 0; k + 1 < cut.length; k += 2) d += `M${cut[k].map((n) => n.toFixed(1)).join(' ')}L${cut[k + 1].map((n) => n.toFixed(1)).join(' ')}`;
    }
    return d;
  }
  function draw() {
    const [px, py] = at(x, y), [gx, gy] = slope(x, y), g = Math.hypot(gx, gy);
    svg.set(line, { d: level(volts(x, y)) });
    // The force on the charge, along the ground: down the slope for +, up for −.
    const l = g * 0.36, [ex, ey] = at(limit(x - sign * gx / g * l, 0, WIDE), limit(y - sign * gy / g * l, 0, DEEP));
    if (g > 0.6) down.to(px, py, ex, ey); else down.show(false);
    for (const c of [halo, grip]) svg.set(c, { cx: px, cy: py });
    svg.set(mark, { d: `M${px - 4} ${py}h8${sign > 0 ? `M${px} ${py - 4}v8` : ''}` });
  }
  const move = (nx, ny) => { [x, y, free] = [limit(nx, 0.3, WIDE - 0.3), limit(ny, 0.3, DEEP - 0.3), false]; rose = false; };
  const toFlag = () => Math.hypot(x - FLAG[0], y - FLAG[1]), off = () => Math.abs(volts(x, y) - 40);
  /** Goes the short way to 40 V. */
  function level40() { for (let k = 0; k < 4; k++) { const [gx, gy] = slope(x, y), t = (volts(x, y) - 40) / (gx * gx + gy * gy); move(x - gx * t, y - gy * t); } }
  /** By a finger: close to the flag or to 40 V it is put exactly there. */
  function put(nx, ny) {
    move(nx, ny);
    if (toFlag() < 0.6) move(...FLAG); else if (off() < 2.5) level40();
  }
  /** By a key: the same, but only on the way there, so that it can also leave. */
  function key(nx, ny) {
    const [far, high] = [toFlag(), off()];
    move(nx, ny);
    if (toFlag() < Math.min(0.6, far - 0.001)) move(...FLAG); else if (off() < Math.min(1.8, high - 0.1)) level40();
  }
  /** The place on the landscape that is seen at [px, py]: from the front to the back it only gets higher in the picture. */
  function under(px, py) {
    let [low, high] = [0, DEEP];
    for (let k = 0; k < 30; k++) { const m = (low + high) / 2; if (at(limit((px - 20 - m * 2.4) / 14.6, 0, WIDE), m)[1] > py) low = m; else high = m; }
    return [(px - 20 - low * 2.4) / 14.6, low];
  }
  /** A bit further the way the force points. False when it is at the end. */
  function roll(cm) {
    const [gx, gy] = slope(x, y), g = Math.hypot(gx, gy), nx = x - sign * gx / g * cm, ny = y - sign * gy / g * cm;
    if (g < 0.4 || nx < 0.2 || nx > WIDE - 0.2 || ny < 0.2 || ny > DEEP - 0.2) return false;
    [x, y] = [nx, ny];
    return true;
  }
  const go = stage.motion((s) => {
    if (!free || !roll(limit(Math.hypot(...slope(x, y)), 1.5, 8) * s)) { free = false; go.rest(); }
    stage.update();
  }, { go: false });
  stage.drawn(draw);
  stage.numbers(() => { const v = Math.round(volts(x, y)); return `[e:Voltage] here ${say(v)} V | Energy of the charge ${say(sign * v)} nJ`; });
  stage.handle({
    at: () => at(x, y), to: (px, py) => put(...under(px, py)),
    axes: [
      { label: 'The charge, across', min: 0.4, max: 19.6, step: 0.2, get: () => x, set: (v) => key(v, y), say: () => `${say(volts(x, y), 0)} volts` },
      { label: 'The charge, to the back', min: 0.4, max: 11.6, step: 0.2, get: () => y, set: (v) => key(x, v), say: () => `${say(volts(x, y), 0)} volts` },
    ],
  });
  stage.choice({ label: 'The charge', options: ['Charge +1 nC', 'Charge −1 nC'], get: () => (sign > 0 ? 0 : 1), set: (k) => { sign = k ? -1 : 1; free = rose = false; } });
  stage.buttons([['Let the charge go', () => {
    rose = volts(x, y) < 50;
    if (stage.calm) { for (let k = 0; k < 2000 && roll(0.02); k++); return; }
    free = true;
    go.go();
  }]]);
  /** The place at 40 V in front of the hill. */
  const front = () => { let far = 0; while (volts(HILL[0] + far * 0.6, HILL[1] - far * 0.8) > 40) far += 0.01; return [HILL[0] + far * 0.6, HILL[1] - far * 0.8]; };
  const set = (p, s) => () => { sign = s; move(...p); stage.update(); };
  return {
    checks: {
      forty: () => !stage.held && !free && sign > 0 && Math.abs(volts(x, y) - 40) < 0.5,
      flag: () => !stage.held && sign > 0 && Math.hypot(x - FLAG[0], y - FLAG[1]) < 0.02,
      minus: () => sign < 0 && rose && !stage.held && volts(x, y) > 55,
    },
    solve: { forty: set(front(), 1), flag: set(FLAG, 1), minus: () => { set([HILL[0], HILL[1] - 0.6], -1)(); rose = true; stage.update(); } },
    film: { minus: async (film) => { await film.set(0, 10.4, 2); await film.set(1, 1); await film.press('Let the charge go', 3); } },
  };
});
