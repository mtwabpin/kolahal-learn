// Cars on a ring road, each following the one before it. One of them brakes for a moment, and what becomes of it depends on how many there are.
visual('things-jam-ring', (stage) => {
  // The Intelligent Driver Model (Treiber, Hennecke, Helbing 2000): every driver looks at the own speed, the gap, and how fast the gap closes.
  const ROUND = 230, FREE = 50 / 3.6, GAP = 2, TIME = 0.7, LONG = 4.5, GO = 0.6, BRAKE = 1.5, TAP = 1.5, DT = 0.05, QUICK = 5; // m, m/s, m, s, m, m/s², m/s², s; the picture is so many times faster than life
  const wants = (v, closing) => GAP + Math.max(0, v * TIME + v * closing / (2 * Math.sqrt(GO * BRAKE)));
  let n = 20, cars = [], time = null, worst = null, jam = null, moved = 0, calm = 0; // time: since somebody braked. jam: where the slow cars are; moved: how far that place went
  /** All at the same distance, at the speed that fits it. */
  function spread() {
    let lo = 0, hi = FREE;
    for (let k = 0; k < 40; k++) { const v = (lo + hi) / 2; if (wants(v, 0) / Math.sqrt(1 - (v / FREE) ** 4) < ROUND / n - LONG) lo = v; else hi = v; }
    cars = Array.from({ length: n }, (_, i) => ({ x: -i * ROUND / n, v: lo }));
    [time, worst, jam, moved, calm] = [null, lo, null, 0, lo];
  }
  const mean = () => cars.reduce((s, c) => s + c.v, 0) / n, around = (x) => ((x % ROUND) + ROUND) % ROUND;
  function step() {
    const pull = cars.map((me, i) => {
      const other = cars[(i + n - 1) % n], gap = Math.max(0.1, around(other.x - me.x) - LONG);
      const a = GO * (1 - (me.v / FREE) ** 4 - (wants(me.v, me.v - other.v) / gap) ** 2);
      return Math.max(-8, i === 0 && time < TAP ? Math.min(a, -3) : a);
    });
    cars.forEach((c, i) => { const v = Math.max(0, c.v + pull[i] * DT); c.x += (c.v + v) / 2 * DT; c.v = v; });
    time += DT;
    // The jam is in the middle of all slow cars. Its place goes on bit by bit, so its way can be added up.
    const low = cars.reduce((a, b) => (b.v < a.v ? b : a));
    if (low.v < calm * 0.55) {
      let a = 0, b = 0;
      for (const c of cars) { const slow = Math.max(0, calm * 0.55 - c.v), u = c.x / ROUND * TAU; a += slow * Math.cos(u); b += slow * Math.sin(u); }
      const at = around(Math.atan2(b, a) / TAU * ROUND);
      if (jam !== null) { const d = around(at - jam + ROUND / 2) - ROUND / 2; if (Math.abs(d) < 30) moved += d; }
      jam = at;
    } else jam = null;
    worst = low.v;
  }

  const W = 360, H = 318, CX = 180, CY = 159, R = 128, turn = (x) => -x / ROUND * TAU - TAU / 4, spot = (x, r = R) => [CX + r * Math.cos(turn(x)), CY + r * Math.sin(turn(x))]; // against the clock
  const svg = stage.svg(W, H, 'A ring road from above with cars that follow each other');
  svg.add('circle', { cx: CX, cy: CY, r: R, class: 'f', style: 'stroke-width:30;stroke-opacity:.2' });
  const mark = svg.add('path', { class: 'b bold' }), markText = svg.add('text', { class: 'b middle' });
  const trail = svg.add('path', { class: 'c', style: 'stroke-width:3;stroke-dasharray:1 6' }), head = svg.add('path', { class: 'c solid' });
  const shapes = svg.group(), way = svg.arrow('f bold');
  const big = svg.add('text', { x: CX, y: CY - 22, class: 'strong middle' }), stand = svg.add('text', { x: CX, y: CY, class: 'c strong middle' }), jamText = svg.add('text', { x: CX, y: CY + 24, class: 'c middle' });
  svg.add('text', { x: CX, y: CY + 62, class: 'middle' }, 'all drive this way');
  way.to(CX - 44, CY + 74, CX + 44, CY + 74);
  /** A piece of a circle from one place on the ring to another, [far] m along. */
  const arc = (from, far, r) => { const k = Math.max(2, Math.ceil(Math.abs(far) / 8)); return `M${Array.from({ length: k + 1 }, (_, i) => spot(from + far * i / k, r).map((v) => round(v, 1)).join(' ')).join('L')}`; };
  let start = 0;
  function draw() {
    shapes.clear();
    cars.forEach((c, i) => {
      const [x, y] = spot(c.x - LONG / 2), slow = 1 - limit(c.v / (calm * 0.9), 0, 1), g = shapes.group({ transform: `translate(${round(x, 1)} ${round(y, 1)}) rotate(${round(turn(c.x - LONG / 2) * 360 / TAU, 1)})` });
      // From green through yellow to red, and the one that braked has a ring around it.
      const mix = slow < 0.5 ? `color-mix(in srgb, var(--warn) ${round(slow * 200)}%, var(--good))` : `color-mix(in srgb, var(--bad) ${round(slow * 200 - 100)}%, var(--warn))`;
      g.add('rect', { x: -5.5, y: -8, width: 11, height: 16, rx: 3.5, style: `fill:${mix};stroke:${i ? 'none' : 'var(--text)'};stroke-width:2.5` });
      g.add('rect', { x: -3.5, y: -4, width: 7, height: 3.5, rx: 1, style: 'fill:var(--card);stroke:none' });
    });
    svg.set(big, {}, `${n} cars, ${say(mean() * 3.6, 0)} km/h`);
    const still = cars.filter((c) => c.v < 0.5).length;
    svg.set(stand, { class: `${still ? 'c' : 'd'} strong middle` }, time === null ? '' : still ? `${still} ${still === 1 ? 'stands' : 'stand'}` : jam === null && time > 25 ? (worst > calm * 0.7 ? 'no jam' : 'still a slow place') : '');
    svg.show(mark, time !== null); svg.show(markText, time !== null);
    const [a, b] = [spot(start, R - 20), spot(start, R + 20)], [u, w] = spot(start, R - 34);
    svg.set(mark, { d: `M${a}L${b}` });
    svg.set(markText, { x: limit(u, 84, 276), y: w + 4 }, 'braked here');
    const far = time !== null && moved < -6 && jam !== null ? Math.max(moved, -ROUND * 0.93) : 0;
    svg.show(trail, far); svg.show(head, far);
    if (far) {
      svg.set(trail, { d: arc(start, far, R + 23) });
      const [x, y] = spot(start + far - 6, R + 23), [p, q] = spot(start + far + 1, R + 17.5), [s, t] = spot(start + far + 1, R + 28.5);
      svg.set(head, { d: `M${round(x)} ${round(y)}L${round(p)} ${round(q)}L${round(s)} ${round(t)}Z` });
    }
    svg.set(jamText, {}, far ? 'the jam runs backward' : '');
  }
  const LAST = 100;
  const drive = stage.motion((s) => { if (time === null) return; for (let k = 0; k < s * QUICK / DT; k++) step(); if (time > LAST) drive.rest(); stage.update(); }, { go: false });
  function brake() { spread(); start = around(cars[0].x); time = 0; }
  const late = (t) => { while (time < t) step(); };
  spread();
  stage.drawn(draw);
  stage.buttons([['One car brakes', () => { brake(); if (stage.calm) late(50); else drive.go(); }]]);
  stage.stepper({ label: 'Cars on the ring', color: 'd', min: 8, max: 24, get: () => n, set: (v) => { n = v; drive.rest(); spread(); } });
  const put = (count) => () => { n = count; drive.rest(); brake(); late(50); stage.update(); };
  return {
    checks: {
      jam: () => time !== null && worst < 0.3 && jam !== null && moved < -ROUND / 3,
      empty: () => time !== null && time > 30 && n < 20 && worst > calm * 0.7,
    },
    solve: { jam: put(20), empty: put(14) },
    film: { jam: async (film) => { await film.press('One car brakes', 5.2); }, empty: async (film) => { await film.set(1, 14); await film.press('One car brakes', 6); } },
  };
});
