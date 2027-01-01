// A dark room that only echoes show. A finger flies a bat and turns its head. Each time it lets go, the bat calls: the sound goes out in a cone, and what it meets sends it back.
// Every echo is calculated from its way there and back, and stands on a line of time. The marks in the room stay, so call by call the room appears.
visual('biology-senses-echo', (stage) => {
  const SOUND = 343, M = 38, X0 = 34, Y0 = 20, CONE = 35, FAR = 6; // m/s; units for a meter; degrees to each side; how far an echo is still heard, in m
  const WALL = [[0.25, 0.5], [2.9, 0.25], [7.4, 0.35], [7.55, 2.6], [6.9, 4.55], [3.6, 4.65], [2.9, 3.85], [0.5, 4.5]]; // the room in m
  const MOTH = [4.9, 1.7], BODY = 0.16, BINS = 28;
  let bat = [1.8, 2.3], head = 150, shown = false, front = 99;

  // ---- The sound ----
  const sides = WALL.map((p, i) => [p, WALL[(i + 1) % WALL.length]]), lengths = sides.map(([p, q]) => Math.hypot(q[0] - p[0], q[1] - p[1])), around = lengths.reduce((a, b) => a + b);
  /** What a ray from [p] meets first: { far, moth, along } with along as the part of the way around the wall. */
  function meet(p, angle) {
    const [dx, dy] = [Math.cos(angle), Math.sin(angle)];
    let best = { far: 99, moth: false, along: 0 }, before = 0;
    sides.forEach(([a, b], i) => {
      const ex = b[0] - a[0], ey = b[1] - a[1], det = dx * ey - dy * ex;
      if (Math.abs(det) > 1e-9) {
        const t = ((a[0] - p[0]) * ey - (a[1] - p[1]) * ex) / det, u = ((a[0] - p[0]) * dy - (a[1] - p[1]) * dx) / det;
        if (t > 0 && u >= 0 && u <= 1 && t < best.far) best = { far: t, moth: false, along: (before + u * lengths[i]) / around };
      }
      before += lengths[i];
    });
    const mx = MOTH[0] - p[0], my = MOTH[1] - p[1], on = mx * dx + my * dy, off = Math.abs(mx * dy - my * dx);
    if (on > 0 && off < BODY) { const far = on - Math.sqrt(BODY ** 2 - off ** 2); if (far < best.far) best = { far, moth: true, along: 0 }; }
    return best;
  }
  const ms = (far) => 2 * far / SOUND * 1000;
  const inside = ([x, y]) => WALL.reduce((odd, [x1, y1], i) => { const [x2, y2] = WALL[(i + 1) % WALL.length]; return (y1 > y) !== (y2 > y) && x < x1 + (y - y1) / (y2 - y1) * (x2 - x1) ? !odd : odd; }, false);
  const free = (p) => inside(p) && [...Array(16).keys()].every((k) => meet(p, k / 16 * TAU).far > 0.6);

  let marks = [], echoes = [], called = '';
  const heard = new Set();
  function call() {
    called = `${bat} ${head}`;
    echoes = [];
    for (let d = -CONE; d <= CONE; d += 1) {
      const a = (head + d) * Math.PI / 180, hit = meet(bat, a);
      if (hit.far > FAR) continue;
      echoes.push(hit);
      if (d % 2 === 0 || hit.moth) marks.push({ x: bat[0] + Math.cos(a) * hit.far, y: bat[1] + Math.sin(a) * hit.far, far: hit.far, fresh: true });
      if (!hit.moth) heard.add(Math.floor(hit.along * BINS));
    }
    marks = marks.slice(-900);
  }
  const first = () => echoes.reduce((a, b) => (b.far < a.far ? b : a), { far: 99 }), moth = () => echoes.find((e) => e.moth);

  // ---- The picture ----
  const W = 360, TIME = 272, L = 16, R = 344, T = (v) => L + v / 36 * (R - L), POINT = 60;
  const svg = stage.svg(W, 308, 'A dark room seen from above, with a bat and the places where its calls came back from, and the echoes on a line of time');
  const x = (v) => X0 + v * M, y = (v) => Y0 + v * M;
  svg.add('rect', { x: 2, y: 2, width: 356, height: 226, rx: 14, style: 'stroke:none;fill:color-mix(in srgb, var(--text) 7%, var(--card))' });
  const room = svg.group();
  room.add('path', { d: `M${WALL.map(([a, b]) => `${x(a)} ${y(b)}`).join('L')}Z`, class: 'f bold', style: 'fill:color-mix(in srgb, var(--warn) 9%, var(--card))' });
  const cut = svg.add('clipPath', { id: 'senses-room' });
  cut.append(svg.add('rect', { x: 2, y: 2, width: 356, height: 226, rx: 14 }));
  const sound = svg.group({ 'clip-path': 'url(#senses-room)' });
  const cone = sound.add('path', { class: 'b area plain', style: 'fill-opacity:.16' }), wave = sound.add('path', { class: 'b bold' });
  const old = svg.add('path', { class: 'f', style: 'stroke-width:3.5;stroke-linecap:round' }), fresh = svg.add('path', { class: 'd', style: 'stroke-width:4.5;stroke-linecap:round' });
  const fly = room.group({ transform: `translate(${x(MOTH[0])} ${y(MOTH[1])})` });
  fly.add('path', { d: 'M0 -3C-5 -12 -14 -10 -12 -3C-11 2 -5 2 0 1C5 2 11 2 12 -3C14 -10 5 -12 0 -3Z', class: 'c solid plain' });
  fly.add('path', { d: 'M0 -5V7', class: 'c heavy' });
  const body = svg.group();
  body.add('path', { d: 'M9 0C6 -4 4 -5 1 -5C-1 -14 -4 -21 -11 -27C-10 -21 -12 -17 -15 -14C-11 -12 -11 -8 -14 -4L-9 0L-14 4C-11 8 -11 12 -15 14C-12 17 -10 21 -11 27C-4 21 -1 14 1 5C4 5 6 4 9 0Z', class: 'e solid', style: 'stroke:var(--card);stroke-width:1.5' });
  body.add('path', { d: 'M5 -4L9 -9L10 -3M5 4L9 9L10 3', class: 'e solid', style: 'stroke:var(--card);stroke-width:1' });
  const line = svg.add('path', { class: 'b dashed' }), halo = svg.add('circle', { r: 14, class: 'b halo' }), grip = svg.add('circle', { r: 8, class: 'b grip' }), ring = svg.add('circle', { r: 14, class: 'e halo' });
  svg.add('path', { d: `M${L} ${TIME}H${R}`, class: 'axis' });
  for (const v of [0, 10, 20, 30]) { svg.add('path', { d: `M${T(v)} ${TIME}v5`, class: 'axis' }); svg.add('text', { x: T(v), y: TIME + 20, class: v ? 'middle' : '' }, v ? `${v} ms` : 'call'); }
  svg.add('path', { d: `M${L} ${TIME}V${TIME - 32}`, class: 'b heavy', style: 'stroke-linecap:butt' });
  const bars = svg.add('path', { class: 'd', style: 'stroke-width:3;stroke-linecap:butt' });

  const aim = () => { const a = head * Math.PI / 180; return [x(bat[0]) + POINT * Math.cos(a), y(bat[1]) + POINT * Math.sin(a)]; };
  const arc = (r, from, to) => { const p = (d) => `${round(x(bat[0]) + r * Math.cos(d * Math.PI / 180), 1)} ${round(y(bat[1]) + r * Math.sin(d * Math.PI / 180), 1)}`; return `${p(from)}A${round(r, 1)} ${round(r, 1)} 0 0 1 ${p(to)}`; };
  const run = stage.motion((seconds) => { front += seconds * 7; if (front > FAR * 2) { front = 99; run.rest(); } draw(); }, { go: false, held: false });
  function draw() {
    if (!stage.held && called !== `${bat} ${head}`) {
      for (const m of marks) m.fresh = false;
      call();
      if (!stage.calm) { front = 0; run.go(); }
    }
    const [bx, by] = [x(bat[0]), y(bat[1])], [hx, hy] = aim();
    svg.show(room, shown);
    svg.set(cone, { d: `M${bx} ${by}L${arc(FAR * M * 0.62, head - CONE, head + CONE)}Z` });
    svg.show(wave, front < FAR);
    if (front < FAR) svg.set(wave, { d: `M${arc(Math.max(front * M, 1), head - CONE, head + CONE)}` });
    const dots = (list) => list.map((m) => `M${round(x(m.x), 1)} ${round(y(m.y), 1)}h.01`).join('');
    svg.set(old, { d: dots(marks.filter((m) => !m.fresh)) });
    svg.set(fresh, { d: stage.held ? '' : dots(marks.filter((m) => m.fresh && m.far <= front)) });
    svg.set(body.root, { transform: `translate(${round(bx, 1)} ${round(by, 1)}) rotate(${head})` });
    svg.set(ring, { cx: bx, cy: by });
    svg.set(line, { d: `M${bx} ${by}L${hx} ${hy}` });
    for (const g of [halo, grip]) svg.set(g, { cx: hx, cy: hy });
    // How many of the rays come back in each millisecond.
    const count = {};
    for (const e of echoes) if (2 * e.far <= front) { const k = Math.round(ms(e.far) * 2) / 2; count[k] = (count[k] ?? 0) + 1; }
    svg.set(bars, { d: stage.held ? '' : Object.entries(count).map(([k, n]) => `M${round(T(Number(k)), 1)} ${TIME}v${-Math.min(6 + 3 * n, 34)}`).join('') });
  }
  stage.drawn(draw);
  stage.numbers(() => (stage.held ? 'Let go, and the bat calls' : echoes.length ? `First echo after **${say(ms(first().far), 1)} ms**: **${say(first().far, 1)} m** away` : 'No echo: nothing within 6 m'));
  const put = (a, b) => { const p = [limit(snap(a, 0.05), 0.9, 6.9), limit(snap(b, 0.05), 0.9, 4)]; if (free(p)) bat = p; }, turn = (d) => { head = ((Math.round(d) % 360) + 360) % 360; };
  stage.handle({ at: () => [x(bat[0]), y(bat[1])], to: (a, b) => put((a - X0) / M, (b - Y0) / M), axes: [
    { label: 'The bat, left and right', min: 0.9, max: 6.9, step: 0.05, get: () => bat[0], set: (v) => put(v, bat[1]), say: (v) => `${say(v)} m` },
    { label: 'The bat, up and down the picture', min: 0.9, max: 4, step: 0.05, get: () => bat[1], set: (v) => put(bat[0], v), say: (v) => `${say(v)} m` }] });
  stage.handle({ at: aim, to: (a, b) => turn(Math.atan2(b - y(bat[1]), a - x(bat[0])) * 180 / Math.PI), axes: [{ label: 'Where the bat calls to, in degrees', min: 0, max: 359, step: 1, get: () => head, set: turn, say: (v) => `${v} degrees` }] });
  stage.buttons([[() => (shown ? 'Dark again' : 'Light on'), () => { shown = !shown; }]]);
  const TURNS = [200, 260, 320, 20, 80, 120], go = (p, d) => () => { bat = [...p]; head = d; stage.update(); };
  const nearMoth = () => { const m = moth(); return Boolean(m) && ms(m.far) <= 6; };
  return {
    checks: {
      room: () => !stage.held && heard.size >= BINS * 0.7,
      moth: () => !stage.held && nearMoth(),
      wall: () => !stage.held && !moth() && Math.abs(first().far - 2) <= 0.1,
    },
    solve: {
      room: () => { bat = [2.6, 2.3]; for (const d of TURNS) { head = d; stage.update(); } bat = [5, 2.9]; for (const d of TURNS) { head = d; stage.update(); } },
      moth: go([4, 1.7], 0), wall: go([5.35, 2.9], 0),
    },
    film: { room: async (film) => { for (const d of TURNS.slice(1)) { await film.set(1, d); await film.wait(0.3); } await film.set(0, 5, 2.9); for (const d of [20, 320, 80]) { await film.set(1, d); await film.wait(0.3); } } },
  };
});
