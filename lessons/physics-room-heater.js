// Convection: a room seen from the side, with a heater or a cooler that a finger puts anywhere. The air is worked out on a coarse net:
// warm air is lifted, cold air sinks, and the walls let heat through.
visual('physics-room-heater', (stage) => {
  const NX = 32, NY = 20, N = NX * NY, STEP = 1 / 30, LIFT = 2, DRAG = 0.3, WALL = 0.1, LEAK = 0.03, POWER = 45, SPREAD = 0.8, FRONT = 0.04, SPEED = 2.5; // SPEED: faster than in a real room
  // How much warmer than outside each row is at the start, from the ceiling down: a heater has been up there for a long time.
  const ROWS = [22.4, 22.2, 19.4, 15.6, 12.2, 9.7, 7.7, 6, 4.7, 3.6, 2.8, 2.1, 1.6, 1.2, 0.9, 0.7, 0.5, 0.4, 0.4, 0.3];
  let cooling = false, place = [0.28, 0.12]; // the middle of the heater, from 0 to 1, from the left and from the ceiling
  let warm = new Float32Array(N), spin = new Float32Array(N), spare = new Float32Array(N), last = new Float32Array(N);
  const stream = new Float32Array(N), U = new Float32Array(N), V = new Float32Array(N);
  const outside = () => (cooling ? 30 : 10), degrees = (v) => outside() + v;
  /** The value of a field between the points of the net. */
  function at(f, x, y) {
    x = limit(x, 0, NX - 1.001); y = limit(y, 0, NY - 1.001);
    const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, k = j * NX + i;
    return (f[k] * (1 - a) + f[k + 1] * a) * (1 - b) + (f[k + NX] * (1 - a) + f[k + NX + 1] * a) * b;
  }
  /** One small step: lift, turn, carry along, heat and cool. y goes down, as on the screen. */
  function air() {
    for (let j = 1; j < NY - 1; j++) for (let i = 1; i < NX - 1; i++) { const k = j * NX + i; spin[k] -= STEP * (LIFT * (warm[k + 1] - warm[k - 1]) / 2 + DRAG * spin[k]); }
    // The flow that belongs to this turning: a few rounds are enough, for it starts from the one before.
    for (let n = 0; n < 14; n++) for (let j = 1; j < NY - 1; j++) for (let i = 1; i < NX - 1; i++) {
      const k = j * NX + i;
      stream[k] += 1.6 * ((stream[k - 1] + stream[k + 1] + stream[k - NX] + stream[k + NX] - spin[k]) / 4 - stream[k]);
    }
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
      const k = j * NX + i, up = j ? k - NX : k, down = j < NY - 1 ? k + NX : k, left = i ? k - 1 : k, right = i < NX - 1 ? k + 1 : k;
      U[k] = -(stream[down] - stream[up]) / 2;
      V[k] = (stream[right] - stream[left]) / 2;
    }
    const hx = place[0] * (NX - 1), hy = place[1] * (NY - 1), sign = cooling ? -1 : 1;
    last.set(warm);
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
      const k = j * NX + i, x = i - U[k] * STEP, y = j - V[k] * STEP;
      spare[k] = at(spin, x, y);
      let w = at(last, x, y);
      const around = (last[i ? k - 1 : k] + last[i < NX - 1 ? k + 1 : k] + last[j ? k - NX : k] + last[j < NY - 1 ? k + NX : k]) / 4;
      w += SPREAD * STEP * 4 * (around - last[k]) + sign * POWER * STEP * Math.exp(-(((i - hx) / 1.9) ** 2) - ((j - hy) / 1.1) ** 2);
      w -= FRONT * STEP * w; // through the walls before and behind the picture
      if (!i || i === NX - 1) w -= WALL * STEP * w;
      if (!j || j === NY - 1) w -= LEAK * STEP * w; // through the ceiling and the floor only a little gets out
      warm[k] = w;
    }
    [spin, spare] = [spare, spin];
    for (let i = 0; i < NX; i++) spin[i] = spin[(NY - 1) * NX + i] = 0;
    for (let j = 0; j < NY; j++) spin[j * NX] = spin[j * NX + NX - 1] = 0;
  }
  const row = (j) => { let s = 0; for (let i = 0; i < NX; i++) s += warm[j * NX + i]; return degrees(s / NX); };
  const floor = () => (row(NY - 2) + row(NY - 3)) / 2, ceiling = () => (row(1) + row(2)) / 2;
  /** Which way the air goes around: above 0 when it rises on the right. */
  const rising = () => { let s = 0; for (let j = 4; j < NY - 4; j++) s += V[j * NX + 4] - V[j * NX + NX - 5]; return s / (NY - 8); };
  const settle = (n = 900) => { for (let i = 0; i < n; i++) air(); };

  const W = 360, H = 236, L = 10, T = 8, R = 350, B = 228, X = (x) => L + x / (NX - 1) * (R - L), Y = (y) => T + y / (NY - 1) * (B - T);
  const g = stage.canvas(W, H);
  g.canvas.setAttribute('aria-hidden', 'true');
  const svg = stage.svg(W, H, 'A room from the side. Warm and cold air are colored, and dots drift with it. A heater can be put anywhere');
  svg.root.style.cssText = 'position:absolute;inset:0;height:100%';
  const dots = Array.from({ length: 110 }, (_, k) => ({ x: (k * 0.7548777 % 1) * (NX - 1), y: (k * 0.5698403 % 1) * (NY - 1) }));
  svg.add('rect', { x: L, y: T, width: R - L, height: B - T, rx: 6, class: 'f heavy' });
  const up = svg.add('text', { y: T + 22, class: 'strong middle' }), down = svg.add('text', { y: B - 12, class: 'strong middle' });
  const device = svg.add('rect', { width: 52, height: 24, rx: 6 }), ribs = svg.add('path', { style: 'stroke:var(--card)' });
  const halo = svg.add('circle', { r: 14 }), grip = svg.add('circle', { r: 8 });
  const picture = document.createElement('canvas');
  [picture.width, picture.height] = [NX, NY];
  const pen = picture.getContext('2d'), image = pen.createImageData(NX, NY), known = {};
  /** A color of the theme as [red, green, blue]. */
  function rgb(color) {
    if (!known[color]) { pen.clearRect(0, 0, 1, 1); pen.fillStyle = color; pen.fillRect(0, 0, 1, 1); known[color] = [...pen.getImageData(0, 0, 1, 1).data.slice(0, 3)]; }
    return known[color];
  }
  /** The air and the dots: what changes with each frame. */
  function paint() {
    const ink = stage.color('text'), hot = rgb(stage.color('c')), cold = rgb(stage.color('a'));
    g.clear();
    // Colored by how far it is from 20 °C, on a tiny picture that is then made large and smooth.
    for (let k = 0; k < N; k++) {
      const far = limit((degrees(warm[k]) - 20) / 10, -1, 1);
      image.data.set(far > 0 ? hot : cold, k * 4);
      image.data[k * 4 + 3] = Math.abs(far) * 127;
    }
    pen.putImageData(image, 0, 0);
    g.globalAlpha = 1;
    g.drawImage(picture, 0.5, 0.5, NX - 1, NY - 1, L, T, R - L, B - T);
    // Each dot with the way it came, so that the flow is seen at rest too.
    g.strokeStyle = g.fillStyle = ink;
    g.lineWidth = 1.5;
    g.lineCap = 'round';
    g.globalAlpha = 0.4;
    g.beginPath();
    for (const d of dots) {
      let [x, y] = [d.x, d.y];
      g.moveTo(X(x), Y(y));
      for (let n = 0; n < 5; n++) { [x, y] = [limit(x - at(U, x, y) * 0.07, 0.2, NX - 1.2), limit(y - at(V, x, y) * 0.07, 0.2, NY - 1.2)]; g.lineTo(X(x), Y(y)); }
    }
    g.stroke();
    g.globalAlpha = 0.8;
    g.beginPath();
    for (const d of dots) { g.moveTo(X(d.x) + 1.7, Y(d.y)); g.arc(X(d.x), Y(d.y), 1.7, 0, TAU); }
    g.fill();
    g.globalAlpha = 1;
  }
  function draw() {
    paint();
    // The numbers are on the side where the heater isn't.
    const aside = place[0] < 0.5 ? R - 40 : L + 40;
    svg.set(up, { x: aside }, `${say(ceiling(), 0)} °C`);
    svg.set(down, { x: aside }, `${say(floor(), 0)} °C`);
    const x = X(place[0] * (NX - 1)), y = Y(place[1] * (NY - 1)), color = cooling ? 'a' : 'c';
    svg.set(device, { x: x - 26, y: y - 12, class: `${color} solid` });
    svg.set(ribs, { d: [-20, 20].map((o) => `M${x + o} ${y - 7}v14`).join('') });
    svg.set(halo, { cx: x, cy: y, class: `${color} halo` });
    svg.set(grip, { cx: x, cy: y, class: `${color} grip` });
  }
  // It rests when the air has stopped changing, 10 seconds after the last touch at the earliest, and after 30 in any case.
  let left = 0, shown = 0, quiet = 0, steps = 0, steady = false;
  const before = new Float32Array(N);
  const motion = stage.motion((s) => {
    left += s * SPEED;
    quiet += s;
    shown += s;
    for (; left >= STEP; left -= STEP) {
      air();
      for (const d of dots) { d.x = limit(d.x + at(U, d.x, d.y) * STEP, 0.3, NX - 1.3); d.y = limit(d.y + at(V, d.x, d.y) * STEP, 0.3, NY - 1.3); }
      if (++steps % 45 === 0) { steady = warm.every((w, k) => Math.abs(w - before[k]) < 0.1); before.set(warm); }
    }
    const over = quiet > 30 || (quiet > 10 && steady);
    if (over) motion.rest();
    // The numbers and the task a few times a second, the air each time.
    if (over || shown > 0.2) { shown = 0; stage.update(); } else paint();
  }, { held: false });
  // Without motion, what comes of it is shown at once, a little after the last touch and in short pieces, so that the page stays quick.
  let soon = 0;
  stage.ends.push(() => clearTimeout(soon));
  function moved() {
    quiet = 0;
    if (!stage.calm) { motion.go(); return; }
    clearTimeout(soon);
    let rest = 900;
    const piece = () => { settle(50); rest -= 50; if (rest > 0) soon = setTimeout(piece, 0); else stage.update(); };
    soon = setTimeout(piece, 100);
  }
  ROWS.forEach((v, j) => warm.fill(v, j * NX, (j + 1) * NX));
  settle(60);
  stage.drawn(draw);
  stage.numbers(() => `Under the ceiling **${say(ceiling(), 0)} °C** | At the floor **${say(floor(), 0)} °C** | Outside ${outside()} °C`);
  const put = (x, y) => { place = [limit(round(x), 0.1, 0.9), limit(round(y), 0.08, 0.92)]; moved(); };
  stage.handle({
    at: () => [X(place[0] * (NX - 1)), Y(place[1] * (NY - 1))], to: (x, y) => put((x - L) / (R - L), (y - T) / (B - T)),
    axes: [
      { label: 'Place from the left wall', min: 0.1, max: 0.9, step: 0.05, get: () => place[0], set: (v) => put(v, place[1]), say: (v) => `${say(v * 100, 0)}%` },
      { label: 'Place from the ceiling down', min: 0.08, max: 0.92, step: 0.06, get: () => place[1], set: (v) => put(place[0], v), say: (v) => `${say(v * 100, 0)}%` },
    ],
  });
  const mode = (cool) => { if (cool === cooling) return; cooling = cool; warm.fill(0); spin.fill(0); stream.fill(0); moved(); };
  stage.choice({ label: 'What it does', options: ['Heater', 'Cooler'], get: () => Number(cooling), set: (i) => mode(i === 1) });
  const solve = (cool, x, y) => () => { mode(cool); place = [x, y]; moved(); clearTimeout(soon); settle(); stage.update(); };
  const film = (cool, x, y) => async (film) => { if (cool !== cooling) await film.set(1, Number(cool)); await film.set(0, x, y); await film.wait(5); };
  return {
    checks: {
      feet: () => !cooling && floor() >= 13,
      right: () => !cooling && place[0] > 0.6 && place[1] > 0.75 && rising() > 1,
      cool: () => cooling && floor() <= 27 && ceiling() <= 27,
    },
    solve: { feet: solve(false, 0.2, 0.92), right: solve(false, 0.85, 0.92), cool: solve(true, 0.6, 0.08) },
    film: { feet: film(false, 0.2, 0.92), right: film(false, 0.85, 0.92), cool: film(true, 0.6, 0.08) },
  };
});
