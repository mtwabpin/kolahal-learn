// A microwave oven from above. The waves between its walls stand still, strong at some places and weak at others, and each bit of the food
// takes up heat by how strong the wave is where that bit lies just now.
visual('things-microwave-waves', (stage) => {
  const SIDE = 33, U = 8.8, X0 = 36, Y0 = 8, MAX = 60; // the oven in cm, units for a centimeter, and seconds of heating
  // Standing waves that fit between walls 33 cm apart at 2.45 GHz. At the walls they are zero, and from one zero to the next it is half a wave.
  const MODES = [[4, 3, 1], [3, 4, -0.7], [5, 1, 0.55]];
  const field = (x, y) => { const s = (n, v) => Math.sin(n * Math.PI * v / SIDE); let e = 0; for (const [m, n, a] of MODES) e += a * s(m, x) * s(n, y); return e * e; };
  let mean = 0;
  for (let i = 0; i < 66; i++) for (let j = 0; j < 66; j++) mean += field(i / 2 + 0.25, j / 2 + 0.25) / 4356;
  const R = 6.2, CELL = 1.36, cells = [];
  for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) { const x = (i + (j % 2 ? 0.5 : 0)) * CELL, y = j * CELL * 0.866; if (Math.hypot(x, y) < R + 0.1) cells.push({ x, y, t: 20 }); }
  let food = [22, 13], turn = 0, table = false, time = 0, on = false, byHand = 0;
  const C = SIDE / 2;
  const place = (c) => { const a = turn, [x, y] = [food[0] + c.x - C, food[1] + c.y - C]; return [C + x * Math.cos(a) - y * Math.sin(a), C + x * Math.sin(a) + y * Math.cos(a)]; };
  function heat(s) {
    for (let left = Math.min(s, MAX - time); left > 1e-9; left -= 0.1) {
      const dt = Math.min(0.1, left);
      time += dt;
      if (table) turn += dt * 2 * Math.PI / 10; // once round in 10 seconds
      for (const c of cells) c.t = Math.min(100, c.t + 1.02 * field(...place(c)) / mean * dt);
      // A little goes over to what lies beside it.
      const before = cells.map((c) => c.t);
      cells.forEach((c, i) => { for (const k of c.near ??= cells.flatMap((d, n) => (n !== i && Math.hypot(d.x - c.x, d.y - c.y) < CELL * 1.1 ? [n] : []))) c.t += (before[k] - before[i]) * 0.004 * dt; });
    }
  }
  const least = () => Math.min(...cells.map((c) => c.t)), most = () => Math.max(...cells.map((c) => c.t));
  const renew = () => { for (const c of cells) c.t = 20; time = 0; on = false; byHand = 0; run.rest(); };

  const W = 360, H = 308, svg = stage.svg(W, H, 'A microwave oven from above: dots show where the standing wave is strong, and a piece of food lies among them');
  svg.add('rect', { x: X0 - 4, y: Y0 - 4, width: SIDE * U + 8, height: SIDE * U + 8, rx: 8, class: 'f heavy' });
  const plate = svg.add('circle', { cx: X0 + C * U, cy: Y0 + C * U, r: 15.3 * U, class: 'f area', style: 'fill-opacity:.12' });
  const top = Math.max(...Array.from({ length: 1089 }, (_, k) => field(k % 33 + 0.5, Math.floor(k / 33) + 0.5)));
  const waves = svg.group();
  for (let j = 0; j < 22; j++) for (let i = 0; i < 22; i++) { const x = (i + 0.5) * 1.5, y = (j + 0.5) * 1.5, s = Math.sqrt(field(x, y) / top); if (s > 0.12) waves.add('circle', { cx: X0 + x * U, cy: Y0 + y * U, r: 5.4 * s, class: 'a area plain', style: 'fill-opacity:.6' }); }
  const clip = `dish${Stage.count = (Stage.count ?? 0) + 1}`;
  svg.add('clipPath', { id: clip }).append(svg.add('circle', { r: R * U }));
  const dish = svg.group(), within = dish.group({ 'clip-path': `url(#${clip})` });
  within.add('circle', { r: R * U, style: 'fill:var(--card);stroke:none' });
  const bits = cells.map((c) => within.add('circle', { cx: c.x * U, cy: c.y * U, r: CELL * U * 0.56, class: 'c solid plain' }));
  dish.add('circle', { r: R * U, class: 'b area bold', style: 'fill-opacity:.16' });
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const spot = () => { const [x, y] = place({ x: 0, y: 0 }); return [X0 + x * U, Y0 + y * U]; };

  function draw() {
    const [x, y] = spot();
    svg.set(dish.root, { transform: `translate(${round(x, 1)} ${round(y, 1)}) rotate(${round(turn * 180 / Math.PI, 1)})` });
    bits.forEach((b, i) => svg.set(b, { style: `stroke:none;fill-opacity:${round(limit((cells[i].t - 20) / 75, 0, 1), 2)}` }));
    svg.show(plate, table);
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
  }
  const run = stage.motion((s) => {
    heat(s * 8);
    if (time >= MAX - 1e-6) { on = false; run.rest(); }
    stage.update();
  }, { go: false, held: false });
  function start() {
    if (on) { on = false; run.rest(); return; }
    if (time >= MAX - 1e-6) renew();
    on = true;
    // With animations off a turning plate isn't shown turning. Without it the food is heated as always, or nobody could move it meanwhile.
    if (stage.calm && table) { heat(MAX); on = false; } else run.go();
  }
  stage.drawn(draw);
  stage.numbers(() => `**${say(time, 0)}** s | coldest **${say(least(), 0)} °C** | [c:hottest] **${say(most(), 0)} °C**`);
  const put = (x, y) => {
    // The finger says where it lies in the oven; on the turntable that is a place on the plate.
    const a = -turn, l = R + 0.3, [u, v] = [limit(x, l, SIDE - l) - C, limit(y, l, SIDE - l) - C], far = Math.hypot(u, v), k = table ? Math.min(1, (15.3 - R) / Math.max(far, 1e-6)) : 1;
    const next = [C + (u * Math.cos(a) - v * Math.sin(a)) * k, C + (u * Math.sin(a) + v * Math.cos(a)) * k];
    if (on) byHand += Math.hypot(next[0] - food[0], next[1] - food[1]);
    food = next;
  };
  const axis = (i, label) => ({ label, min: R + 0.3, max: SIDE - R - 0.3, step: 0.5, get: () => place({ x: 0, y: 0 })[i], set: (v) => { const p = place({ x: 0, y: 0 }); p[i] = v; put(...p); }, say: (v) => `${say(v, 0)} cm` });
  stage.handle({ at: spot, to: (x, y) => put((x - X0) / U, (y - Y0) / U), axes: [axis(0, 'The food, from left to right'), axis(1, 'The food, from back to front')] });
  stage.choice({ label: 'The plate', options: ['Plate stands still', 'Plate turns'], get: () => (table ? 1 : 0), set: (i) => { if (table === (i === 1)) return; const p = place({ x: 0, y: 0 }); table = i === 1; turn = 0; food = p; put(...p); renew(); } });
  stage.buttons([[() => (on ? 'Stop' : time >= MAX - 1e-6 ? 'Heat a cold piece' : 'Heat for a minute'), start], ['Cold piece', renew]]);
  const done = () => time >= MAX - 1e-6, spread = () => most() - least();
  const cook = (way) => { renew(); for (let t = 0; t < MAX; t += 0.5) { if (way) put(...way(t)); on = true; heat(0.5); } on = false; stage.update(); };
  const flat = (v) => { if (table === v) return; table = v; turn = 0; };
  return {
    checks: { still: () => done() && !table && byHand < 1, hand: () => time >= 40 && !table && byHand > 12 && least() >= 50, turns: () => done() && table && least() >= 50 },
    solve: {
      still() { flat(false); food = [22, 13]; cook(); },
      hand() { flat(false); cook((t) => { const a = t * 1.3, r = 3 + 6 * (t / MAX); return [C + r * Math.cos(a), C + r * Math.sin(a)]; }); },
      turns() { flat(true); turn = 0; food = [22.5, 16.5]; cook(); },
    },
    film: {
      still: async (f) => { await f.press('Heat for a minute', 7.9); },
      hand: async (f) => { await f.press('Cold piece', 0.1); await f.press('Heat for a minute', 0.1); for (let k = 0; k < 9 && time < MAX - 3; k++) await f.set(0, ...[[9, 9], [24, 11], [11, 22], [22, 24], [16, 8], [8, 16], [25, 18], [14, 25], [18, 14]][k]); await f.wait(1); },
      turns: async (f) => { await f.press('Plate turns', 0.2); await f.set(0, 22.5, 16.5); await f.press('Heat for a minute', 7.9); },
    },
  };
});
