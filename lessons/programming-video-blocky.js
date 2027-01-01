// One picture has to fit through a line that carries only so many numbers. A finger pulls confetti down over it, and the rounding gets rougher until the picture fits.
visual('programming-video-blocky', (stage) => {
  const COLS = 44, ROWS = 20, N = 4, CELL = 8, W = 360, H = 322, L = 4, TOP = 4, LOW = 196, BX = COLS / N, BY = ROWS / N, ALL = COLS * ROWS, BAR = [172, 352], MOST = 640, LEAST = 200; // LEAST: with this many numbers, and with 180, the calm picture is rounded to 32s or finer
  const STEPS = [2, 3, 4, 6, 8, 11, 16, 23, 32, 45, 64, 91, 128, 181, 256, 362, 512, 724];
  const grain = (x, y, k = 0) => { const v = Math.sin(x * 127.1 + y * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };
  const soft = (d, w = 1) => limit(0.5 + d / w, 0, 1);
  let fall = 0, room = 300, chosen = 2 * BX + 4; // rows of confetti, numbers the line carries for a picture, and the block whose amounts are shown
  /** A face with a hat before a soft wall, from 0, black, to 255. */
  function calm(x, y) {
    let v = 96 + 1.1 * x + 1.5 * y;
    const on = (k, to) => { v += (to - v) * k; };
    on(soft(6.3 - Math.hypot((x - 21.5) / 1.02, (y - 11) / 1.05), 1.4), 205);
    on(soft(9.5 - Math.hypot((x - 21.5) / 1.3, y - 25), 1.4), 60);
    on(soft(4 - Math.abs(x - 21.5), 1) * soft(y + 0.5) * soft(5.3 - y), 40);
    on(soft(8.2 - Math.abs(x - 21.5), 1) * soft(0.9 - Math.abs(y - 5.7), 0.8), 40);
    for (const e of [18.6, 24.4]) on(soft(1 - Math.hypot(x - e, y - 9.8), 0.7), 30);
    const d = Math.hypot(x - 21.5, y - 11.3);
    on(soft(0.6 - Math.abs(d - 3.3), 0.7) * (y > 12.3 ? 1 : 0), 90);
    return v;
  }
  const full = Array.from({ length: ALL }, (_, i) => {
    const x = i % COLS, y = Math.floor(i / COLS), k = grain(Math.floor((x + (y >> 1)) / 2), y >> 1, 3);
    return k < 0.3 ? (k < 0.15 ? 245 : 22) : null;
  });
  const before = () => full.map((v, i) => { const y = Math.floor(i / COLS); return v !== null && y < fall ? v : calm(i % COLS, y); });
  const B = [0, 1, 2, 3], wave = B.map((u) => B.map((x) => Math.cos((2 * x + 1) * u * Math.PI / 8) * (u ? Math.SQRT1_2 : 0.5)));
  /** The amounts of the 16 wave patterns of each block. 128, the middle gray, is taken away first. */
  const amounts = (list) => Array.from({ length: BX * BY }, (_, b) => B.flatMap((v) => B.map((u) => B.reduce((s, y) => s + wave[v][y] * B.reduce((t, x) => t + (list[(Math.floor(b / BX) * N + y) * COLS + (b % BX) * N + x] - 128) * wave[u][x], 0), 0))));
  const rounded = (all, step) => all.map((a) => a.map((v) => Math.round(v / step) || 0)), sent = (all) => all.reduce((s, a) => s + a.filter(Boolean).length, 0);
  /** The picture from the rounded amounts. */
  function back(all, step) {
    const out = Array(ALL);
    all.forEach((a, b) => { for (const y of B) for (const x of B) out[(Math.floor(b / BX) * N + y) * COLS + (b % BX) * N + x] = 128 + B.reduce((s, v) => s + B.reduce((t, u) => t + a[v * N + u] * step * wave[v][y] * wave[u][x], 0), 0); });
    return out;
  }
  let made = '', now;
  /** The finest step with which the picture fits. */
  function work() {
    if (made !== `${fall} ${room}`) {
      made = `${fall} ${room}`;
      const all = amounts(before()), step = STEPS.find((s) => sent(rounded(all, s)) <= room) ?? STEPS.at(-1), list = rounded(all, step);
      now = { step, list, count: sent(list), picture: back(list, step) };
    }
    return now;
  }
  const svg = stage.svg(W, H, 'A picture in blocks, the amounts of one block after rounding, and how many numbers fit through the line');
  const seen = svg.add('image', { x: L, y: TOP, width: COLS * CELL, height: ROWS * CELL, preserveAspectRatio: 'none', style: 'image-rendering:pixelated' }), SIDE = N * CELL;
  const mark = svg.add('rect', { width: SIDE, height: SIDE, class: 'b', style: 'stroke-width:3' });
  const edge = svg.add('path', { class: 'a bold dashed' }), halo = svg.add('circle', { r: 14, class: 'a halo', style: 'fill:var(--card);fill-opacity:.55' }), grip = svg.add('circle', { r: 8, class: 'a grip' });
  svg.add('text', { x: L, y: LOW - 8, class: 'b' }, 'this block, rounded');
  const TW = 36, TH = 29, table = svg.group();
  svg.add('text', { x: BAR[0], y: LOW - 8, class: 'e' }, 'numbers for a picture');
  const bar = svg.group(), EY = LOW + 30, E = (n) => BAR[0] + n / MOST * (BAR[1] - BAR[0]);
  const lines = [svg.add('text', { x: BAR[0], y: LOW + 84 }), svg.add('text', { x: BAR[0], y: LOW + 110, class: 'strong c' })];
  function draw() {
    const { step, list, count, picture } = work();
    const canvas = Object.assign(document.createElement('canvas'), { width: COLS, height: ROWS }), g = canvas.getContext('2d'), data = g.createImageData(COLS, ROWS);
    picture.forEach((v, i) => { const k = limit(v, 0, 255) / 255; data.data.set([30 + 222 * k, 27 + 217 * k, 48 + 186 * k, 255], i * 4); });
    g.putImageData(data, 0, 0);
    svg.set(seen, { href: canvas.toDataURL() });
    svg.set(mark, { x: L + (chosen % BX) * SIDE, y: TOP + Math.floor(chosen / BX) * SIDE });
    const y = TOP + fall * CELL;
    svg.set(edge, { d: `M${L} ${y}H${L + COLS * CELL}` });
    for (const e of [halo, grip]) svg.set(e, { cx: gripAt()[0], cy: gripAt()[1] });
    table.clear();
    list[chosen].forEach((v, i) => {
      const x = L + (i % N) * TW, r = LOW + Math.floor(i / N) * TH;
      table.add('rect', { x: x + 1, y: r + 1, width: TW - 2, height: TH - 2, rx: 4, class: v ? 'b area' : 'grid' });
      table.add('text', { x: x + TW / 2, y: r + 19, class: `middle ${v ? 'strong' : ''}`, style: v ? 'font-size:14px' : 'opacity:.7' }, say(v));
    });
    bar.clear();
    bar.add('rect', { x: E(0), y: EY - 7, width: E(MOST) - E(0), height: 14, rx: 7, class: 'f' });
    bar.add('rect', { x: E(0), y: EY - 7, width: E(count) - E(0), height: 14, rx: 7, class: 'e solid plain', style: 'opacity:.55' });
    bar.add('path', { d: `M${E(room)} ${EY - 15}v30`, class: 'e heavy' });
    bar.add('circle', { cx: E(room), cy: EY, r: 14, class: 'e halo' });
    bar.add('circle', { cx: E(room), cy: EY, r: 8, class: 'e grip' });
    svg.set(lines[0], {}, `sent: ${count} of ${room}`);
    svg.set(lines[1], {}, `rounded to ${step}s`);
  }
  const gripAt = () => [L + COLS * CELL - 24, TOP + limit(fall * CELL, 15, ROWS * CELL - 2)];
  stage.drawn(draw);
  const setFall = (v) => { fall = limit(Math.round(v), 0, ROWS); }, setRoom = (v) => { room = limit(snap(v, 20), 60, MOST); };
  stage.handle({ at: gripAt, way: 'upright', to: (x, y) => setFall(y <= TOP + 16 ? 0 : (y - TOP) / CELL), axes: [{ label: 'How far the confetti has come down', min: 0, max: ROWS, step: 1, get: () => fall, set: setFall, say: (v) => `${v * 5}%` }] });
  stage.handle({ at: () => [E(room), EY], way: 'sideways', to: (x) => setRoom((x - BAR[0]) / (BAR[1] - BAR[0]) * MOST), axes: [{ label: 'Numbers that fit for a picture', min: 60, max: MOST, step: 20, get: () => room, set: setRoom }] });
  stage.tap((x, y) => {
    const i = Math.floor((x - L) / SIDE), j = Math.floor((y - TOP) / SIDE);
    if (i < 0 || i >= BX || j < 0 || j >= BY) return;
    chosen = j * BX + i;
    stage.update();
  });
  const put = (f, r) => () => { [fall, room] = [f, r]; stage.update(); };
  return {
    checks: { confetti: () => !stage.held && fall === ROWS && room <= 300, room: () => !stage.held && fall === ROWS && work().step <= 16, calm: () => !stage.held && fall === 0 && work().step <= 32 && room <= LEAST },
    solve: { confetti: put(ROWS, 300), room: put(ROWS, 540), calm: put(0, LEAST) },
    test: { work, put },
  };
});
