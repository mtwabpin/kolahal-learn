// Plates that move: a cut through two plates. The finger pulls the right one away from the left one or pushes it against it, and
// what comes of it depends on what the right plate carries: land, or sea floor, which is heavier and goes down.
visual('physics-plates-edges', (stage) => {
  // One unit is 2 km, across and down. Only what stands over the ground, and the depth of the sea, are drawn larger.
  const W = 360, H = 238, TOP = 70, EDGE = 150, KM = 0.5;
  const LAND = 35 * KM, PLATE = 100 * KM, FLOOR = 7 * KM, SEA = 65 * KM, BED = TOP + 8;
  const BEND = 60, TURN = TAU / 8; // the plate that goes down bends on a circle, then goes on at 45 degrees
  let moved = 0, sea = false; // moved: in km, more than 0 apart, less than 0 together

  // ---- The numbers ----
  /** In million years, at 5 cm a year: 1 km takes 20 000 years. */
  const time = (km) => Math.abs(km) * 1e5 / 5 / 1e6;
  /** The top of the plate that goes down, [q] units beyond the edge, and the way from there straight into the plate. */
  function dive(q) {
    const a = limit(q / BEND, 0, TURN), on = Math.max(0, q - BEND * TURN);
    return { x: EDGE - Math.min(q, 0) - BEND * Math.sin(a) - on * Math.SQRT1_2, y: BED + BEND * (1 - Math.cos(a)) + on * Math.SQRT1_2, nx: Math.sin(a), ny: Math.cos(a) };
  }
  const MELT = BEND * TURN + (PLATE - 8 - BEND * (1 - Math.SQRT1_2)) * Math.SQRT2; // here its top is 100 km deep

  // ---- The drawing ----
  const svg = stage.svg(W, H, 'A cut through the ground: two plates on hot rock. The right one can be moved');
  svg.add('rect', { x: 0, y: TOP + 12, width: W, height: H - TOP - 12, rx: 6, class: 'c area plain', style: 'fill-opacity:.22' });
  const parts = svg.group();
  const line = (points) => points.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');
  const shape = (points, className, style) => parts.add('path', { d: `${line(points)}Z`, class: className, style });
  const path = (points, className) => parts.add('path', { d: line(points), class: className });
  const slab = (points, className) => { shape(points, '', 'fill:var(--card);stroke:none'); shape(points, className); };
  const range = (from, to, n) => Array.from({ length: n + 1 }, (_, i) => from + (to - from) * i / n);

  /** A flat plate with land on it, from x1 to x2. */
  function land(x1, x2) {
    slab([[x1, TOP], [x2, TOP], [x2, TOP + PLATE], [x1, TOP + PLATE]], 'f area');
    shape([[x1, TOP], [x2, TOP], [x2, TOP + LAND], [x1, TOP + LAND]], 'b area', 'fill-opacity:.55');
    for (const k of [1 / 3, 2 / 3]) path([[x1, TOP + LAND * k], [x2, TOP + LAND * k]], 'b');
  }
  /** The left plate, where sea floor goes down beside it: its edge follows that. */
  function leftByTheSea() {
    const down = range(0, MELT, 12).map(dive).map((p) => [p.x, p.y]), crust = down.filter((p) => p[1] <= TOP + LAND + 1);
    slab([[0, TOP], [EDGE, TOP], ...down, [0, TOP + PLATE]], 'f area');
    shape([[0, TOP], [EDGE, TOP], ...crust, [0, TOP + LAND]], 'b area', 'fill-opacity:.55');
    path([[0, TOP + LAND / 3], [EDGE, TOP + LAND / 3]], 'b');
  }
  /** Two lands pushed together by [p] units: the crust gets shorter, and as much thicker. */
  function mountains(p) {
    const at = range(0, W + p, 76).map((u) => {
      const t = limit((u - 20) / 260, 0, 1), k = 1 / (1 - p * 6 * t * (1 - t) / 260), more = LAND * (k - 1);
      const peak = Math.abs((u / 19) % 2 - 1), low = TOP + LAND + more * 0.83;
      return { u, x: u - p * t * t * (3 - 2 * t), top: TOP - more * (0.55 + 0.6 * peak), low, base: low + (PLATE - LAND) * k, fold: more * 0.2 * Math.sin(u * 0.17) };
    });
    const back = [...at].reverse();
    slab([...at.map((a) => [a.x, a.top]), ...back.map((a) => [a.x, a.base])], 'f area');
    shape([...at.map((a) => [a.x, a.top]), ...back.map((a) => [a.x, a.low])], 'b area', 'fill-opacity:.55');
    for (const k of [1 / 3, 2 / 3]) path(at.map((a) => [a.x, a.top + (a.low - a.top) * k + a.fold]), 'b');
    const seam = at.reduce((a, b) => (Math.abs(b.u - EDGE) < Math.abs(a.u - EDGE) ? b : a));
    path([[seam.x, seam.top], [seam.x, seam.base]], 'f bold');
  }
  /** Sea floor that goes [p] units down under the land. */
  function goesDown(p) {
    const top = [W - EDGE, 0].map((q) => dive(-q)).concat(range(0, p, 16).map(dive));
    const under = (d) => [...top].reverse().map((t) => [t.x + t.nx * d, t.y + t.ny * d]);
    slab([...top.map((t) => [t.x, t.y]), ...under(SEA)], 'f area');
    shape([...top.map((t) => [t.x, t.y]), ...under(FLOOR)], 'e solid plain');
    shape([[EDGE, TOP + 1], [W, TOP + 1], [W, BED], [EDGE, BED]], 'a area plain', 'fill-opacity:.6');
    if (p < MELT) return;
    // Over the place where it is 100 km deep, rock melts and comes up.
    const m = dive(MELT);
    for (const k of range(0, 1, 6)) parts.add('circle', { cx: m.x, cy: m.y - 4 - k * 40, r: 2.6, class: 'c solid plain' });
    shape([[m.x - 20, TOP], [m.x - 4, TOP - 24], [m.x + 4, TOP - 24], [m.x + 20, TOP]], 'b area', 'fill-opacity:.8');
    path([[m.x, TOP], [m.x, TOP - 24]], 'c heavy');
    for (const [dx, dy, r] of [[0, -34, 7], [9, -43, 9], [21, -52, 11]]) parts.add('circle', { cx: m.x + dx, cy: TOP + dy, r, class: 'f area plain' });
  }
  /** New sea floor in a gap of [g] units. The plate is thin in the middle, where it is made, and thicker where it is older. */
  function gap(g) {
    const middle = EDGE + g / 2, at = range(EDGE, EDGE + g, 24).map((x) => ({ x, top: TOP + 5 + 4 * Math.min(1, Math.abs(x - middle) / 25), base: TOP + 12 + 26 * Math.sqrt(Math.abs(x - middle) / 80) }));
    const back = [...at].reverse();
    slab([...at.map((a) => [a.x, a.top]), ...back.map((a) => [a.x, a.base])], 'f area');
    shape([...at.map((a) => [a.x, a.top]), ...back.map((a) => [a.x, a.top + FLOOR])], 'e solid plain');
    shape([[EDGE, TOP + 1], [EDGE + g, TOP + 1], ...back.map((a) => [a.x, a.top])], 'a area plain', 'fill-opacity:.6');
    const wide = Math.min(12, g / 3);
    shape([[middle, TOP + 7], [middle + wide, TOP + 52], [middle - wide, TOP + 52]], 'c solid plain');
  }

  const texts = svg.group();
  texts.add('text', { x: 4, y: TOP - 8, class: 'b' }, 'land');
  const right = texts.add('text', { x: W - 4, y: TOP - 8, class: 'end' });
  texts.add('text', { x: 6, y: TOP + 38 }, 'plate');
  texts.add('text', { x: 6, y: H - 12, class: 'c' }, 'hot rock, soft enough to flow');
  texts.add('path', { d: `M300 ${H - 10}v-6m0 3h50m0 -3v6`, style: 'stroke:var(--text)' });
  texts.add('text', { x: 325, y: H - 22, class: 'middle' }, '100 km');
  const ways = svg.add('path', { class: 'e bold' }), halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const hold = () => [265 + moved * KM, TOP + 24];

  function draw() {
    const by = moved * KM;
    parts.clear();
    if (by > 0) gap(by);
    if (sea) {
      if (by > 0) {
        const x = EDGE + by;
        slab([[x, BED], [W, BED], [W, BED + SEA], [x, BED + SEA]], 'f area');
        shape([[x, BED], [W, BED], [W, BED + FLOOR], [x, BED + FLOOR]], 'e solid plain');
        shape([[x, TOP + 1], [W, TOP + 1], [W, BED], [x, BED]], 'a area plain', 'fill-opacity:.6');
      }
      leftByTheSea();
      if (by <= 0) goesDown(-by);
    } else if (by < 0) mountains(-by);
    else { land(0, EDGE); land(EDGE + by, W); }
    svg.set(right, { class: `${sea ? 'e' : 'b'} end` }, sea ? 'sea floor' : 'land');
    const [x, y] = hold();
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
    svg.set(ways, { d: `M${x - 19} ${y - 5}l-5 5l5 5M${x + 19} ${y - 5}l5 5l-5 5` });
  }
  stage.drawn(draw);
  stage.numbers(() => (moved ? `**${Math.abs(moved)} km** ${moved > 0 ? 'apart' : 'together'} | at 5 cm a year: ${say(time(moved), 1)} million years` : 'The plates touch | nothing has moved yet'));
  const put = (km) => { moved = limit(snap(km, 5), -200, 160); };
  stage.handle({
    at: hold, to: (x) => put((x - 265) / KM), way: 'sideways',
    axes: [{ label: 'How far the right plate has moved: less than 0 is toward the left one', min: -200, max: 160, step: 5, get: () => moved, set: put, say: (v) => (v ? `${Math.abs(v)} km ${v > 0 ? 'apart' : 'together'}` : 'not moved') }],
  });
  stage.choice({ label: 'What the right plate carries', options: ['Land', 'Sea floor'], get: () => (sea ? 1 : 0), set: (i) => { sea = !!i; } });
  const set = (km, s) => () => { [moved, sea] = [km, s]; stage.update(); };
  return {
    checks: { rift: () => moved >= 100, dive: () => sea && moved * KM <= -MELT, mountains: () => !sea && moved <= -150 },
    solve: { rift: set(110, false), dive: set(-190, true), mountains: set(-180, false) },
  };
});
