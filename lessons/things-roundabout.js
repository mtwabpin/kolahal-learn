// The same cars come to a roundabout and to a crossing with lights. A finger sets how many, and both say how long people wait on average.
visual('things-roundabout', (stage) => {
  const GAP = 4.5, FOLLOW = 2.9, QUARTER = 2.6; // s: the gap a driver needs in the ring, the next one behind, and the time for a quarter of the ring
  const CYCLE = 60, GREEN = 26, LOST = 2, NEXT = 1.9, LEAST = 200, MOST = 2800; // s: of the lights, green for each road, until the first one rolls, between two cars; cars in an hour
  function chance(a) { return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  /** Cars from all four sides, at random times: where from, when, and after how many quarters they leave. */
  function arrivals(perHour, secs, seed) {
    const r = chance(seed), out = [];
    for (let arm = 0; arm < 4; arm++) {
      let t = 0;
      for (;;) { t += 1.8 - Math.log(1 - r()) * (4 * 3600 / perHour - 1.8); if (t > secs) break; const u = r(); out.push({ arm, t, turn: u < 0.2 ? 1 : u < 0.8 ? 2 : 3 }); }
    }
    return out.sort((a, b) => a.t - b.t);
  }
  /** When each car gets into the ring: as soon as nobody in it comes by within the gap. */
  function ring(list) {
    const q = [0, 1, 2, 3].map((a) => list.filter((c) => c.arm === a)), head = [0, 0, 0, 0], last = [-9, -9, -9, -9], by = [[], [], [], []];
    for (let t = 0, left = list.length; left && t < 9000; t += 0.1) {
      for (let a = 0; a < 4; a++) {
        const c = q[a][head[a]];
        if (!c || c.t > t || t - last[a] < FOLLOW) continue;
        by[a] = by[a].filter((p) => p > t - 0.5);
        if (by[a].some((p) => p < t + GAP)) continue;
        last[a] = c.ring = t;
        head[a]++; left--;
        for (let k = 1; k < c.turn; k++) by[(a + k) % 4].push(t + k * QUARTER);
      }
    }
  }
  /** When each car gets over the crossing: one after the other while it is green. */
  function lights(list) {
    const last = [-9, -9, -9, -9];
    for (const c of list) {
      let t = Math.max(c.t, last[c.arm] + NEXT);
      const p = (((t - (c.arm % 2) * CYCLE / 2) % CYCLE) + CYCLE) % CYCLE;
      if (p < LOST) t += LOST - p; else if (p > GREEN) t += CYCLE - p + LOST;
      c.light = last[c.arm] = t;
    }
  }
  const both = (perHour, secs, seed) => { const list = arrivals(perHour, secs, seed); ring(list); lights(list); return list; };
  // The averages of half an hour, six times over, for every 100 cars.
  const means = Array.from({ length: (MOST - LEAST) / 100 + 1 }, (_, i) => {
    const sum = [0, 0]; let n = 0;
    for (const seed of [1, 2, 3, 4, 5, 6]) for (const c of both(LEAST + i * 100, 1800, seed)) { sum[0] += c.ring - c.t; sum[1] += c.light - c.t; n++; }
    return sum.map((s) => s / n);
  });
  let cars = 1200, now = 300, list = both(cars, 1800, 2);
  const wait = (k, n = cars) => means[Math.round((n - LEAST) / 100)][k];

  const W = 360, H = 322, MID = [88, 272], CY = 92, HALF = 86, IN = 25, LANE = 7, STOP = [38, 20], CAR = 11;
  const svg = stage.svg(W, H, 'A roundabout and a crossing with lights from above, with the same cars, and below them how long people wait');
  const cut = svg.add('clipPath', { id: 'round-maps' });
  for (const x of MID) cut.append(svg.add('rect', { x: x - HALF, y: CY - HALF, width: HALF * 2, height: HALF * 2, rx: 12 }));
  const map = svg.group({ 'clip-path': 'url(#round-maps)' });
  for (const [k, x] of MID.entries()) {
    map.add('rect', { x: x - HALF, y: CY - HALF, width: HALF * 2, height: HALF * 2, class: 'd area plain', style: 'fill-opacity:.1' });
    map.add('path', { d: `M${x} ${CY - HALF}V${CY + HALF}M${x - HALF} ${CY}H${x + HALF}`, style: 'stroke:color-mix(in srgb, var(--muted) 38%, var(--card));stroke-width:28;stroke-linecap:butt' });
    map.add('path', { d: `M${x} ${CY - HALF}V${CY + HALF}M${x - HALF} ${CY}H${x + HALF}`, style: 'stroke:var(--card);stroke-width:1.5;stroke-dasharray:6 6' });
    if (k) map.add('rect', { x: x - 15, y: CY - 15, width: 30, height: 30, style: 'stroke:none;fill:color-mix(in srgb, var(--muted) 38%, var(--card))' });
    else {
      map.add('circle', { cx: x, cy: CY, r: IN, style: 'stroke:color-mix(in srgb, var(--muted) 38%, var(--card));stroke-width:20;fill:var(--card)' });
      map.add('circle', { cx: x, cy: CY, r: 14, class: 'd area plain' });
    }
  }
  const shapes = map.group(), lamps = [0, 1, 2, 3].map(() => svg.add('circle', { r: 5, class: 'dot' }));
  const LOW = 292, TALL = 88, LEFT = 40, RIGHT = 346, X = (n) => LEFT + (n - LEAST) / (MOST - LEAST) * (RIGHT - LEFT), Y = (s) => LOW - limit(s, 0, 40) / 40 * TALL;
  for (const s of [20, 40]) { svg.add('path', { d: `M${LEFT} ${Y(s)}H${RIGHT}`, class: 'grid' }); svg.add('text', { x: LEFT - 5, y: Y(s) + 4, class: 'end' }, `${s} s`); }
  svg.add('path', { d: `M${LEFT} ${LOW}H${RIGHT}`, class: 'axis' });
  const curve = (k) => `M${means.map((m, i) => `${round(X(LEAST + i * 100), 1)} ${round(Y(m[k]), 1)}`).join('L')}`;
  svg.add('path', { d: curve(1), class: 'b bold' });
  svg.add('path', { d: curve(0), class: 'a bold' });
  const post = svg.add('path', { class: 'e dashed' }), dots = ['a', 'b'].map((c) => svg.add('circle', { r: 5, class: `${c} dot` }));
  const halo = svg.add('circle', { cy: LOW, r: 14, class: 'e halo' }), grip = svg.add('circle', { cy: LOW, r: 8, class: 'e grip' });
  const words = ['a', 'b'].map((c, k) => svg.add('text', { x: MID[k], y: CY + HALF + 16, class: `${c} strong middle` })), flow = svg.add('text', { y: LOW + 26, class: 'e strong' });

  /** A place beside the middle of map [k]: [out] units toward the arm [a], and [side] to the right of one who drives in from there. */
  const DIRS = [[0, 1], [1, 0], [0, -1], [-1, 0]]; // arms: below, right, above, left, which is the way around the ring
  const from = (k, a, out, side) => { const [x, y] = DIRS[a % 4]; return [MID[k] + x * out + y * side, CY + y * out - x * side]; };
  function put(k, [x, y], [u, v], c) {
    shapes.add('rect', { x: -CAR / 2, y: -3.5, width: CAR, height: 7, rx: 2, class: `${k ? 'b' : 'a'} solid plain`, transform: `translate(${round(x, 1)} ${round(y, 1)}) rotate(${round(Math.atan2(v, u) * 360 / TAU)})` });
  }
  /** The cars of map [k] at this moment: in the line before it, in it, and on the way out. Right-hand traffic: the ring goes against the clock. */
  function cast(k) {
    const at = k ? 'light' : 'ring', lines = [[], [], [], []];
    for (const c of list) {
      if (c.t > now + 4 || c[at] < now - 16) continue;
      const since = now - c[at], a = c.arm;
      if (since < 0) {
        // Behind the cars that are still there, and behind one that has only begun to go.
        const ahead = lines[a].reduce((s, d) => s + limit(1 - (now - d) / 1.1, 0, 1), 0), out = STOP[k] + CAR / 2 + Math.max(ahead * (CAR + 2.5), (c.t - now) * 16);
        lines[a].push(c[at]);
        if (out < HALF + 10) put(k, from(k, a, out, LANE), DIRS[a].map((d) => -d), c);
      } else {
        lines[a].push(c[at]);
        const exit = a + c.turn, inside = k ? 2.2 : 0.7 + c.turn * QUARTER - 0.6;
        if (since > inside) {
          const out = (k ? 18 : 33) + (since - inside) * 17;
          if (out < HALF + 10) put(k, from(k, exit, out, -LANE), DIRS[exit % 4], c);
        } else if (k) {
          const p = since / inside, [s, e] = [from(1, a, STOP[1], LANE), from(1, exit, 18, -LANE)], q = c.turn === 2 ? [(s[0] + e[0]) / 2, (s[1] + e[1]) / 2] : DIRS[a][0] ? [e[0], s[1]] : [s[0], e[1]];
          const f = (i) => (1 - p) ** 2 * s[i] + 2 * p * (1 - p) * q[i] + p * p * e[i], g = (i) => 2 * (1 - p) * (q[i] - s[i]) + 2 * p * (e[i] - q[i]);
          put(1, [f(0), f(1)], [g(0), g(1)], c);
        } else {
          // Around the ring, from a little after the own arm to a little before the one where it leaves.
          const p = since / inside, angle = TAU / 4 - (a + 0.24 + p * (c.turn - 0.46)) * TAU / 4, [x, y] = [MID[0] + IN * Math.cos(angle), CY + IN * Math.sin(angle)];
          put(0, [x, y], [Math.sin(angle), -Math.cos(angle)], c);
        }
      }
    }
  }
  function draw() {
    shapes.clear();
    cast(0);
    cast(1);
    lamps.forEach((l, a) => {
      const p = (((now - (a % 2) * CYCLE / 2) % CYCLE) + CYCLE) % CYCLE, [x, y] = from(1, a, 24, 19);
      svg.set(l, { cx: x, cy: y, class: `${p < GREEN ? 'd' : 'c'} dot` });
    });
    const x = X(cars);
    svg.set(post, { d: `M${x} ${LOW - TALL - 2}V${LOW}` });
    for (const e of [halo, grip]) svg.set(e, { cx: x });
    dots.forEach((d, k) => svg.set(d, { cx: x, cy: Y(wait(k)) }));
    words.forEach((w, k) => svg.set(w, {}, `wait ${say(wait(k), wait(k) < 9.95 ? 1 : 0)} s`));
    svg.set(flow, { x: limit(x + 20, 6, 226), y: LOW + 26 }, `${cars} cars an hour`);
  }
  stage.motion((s) => { now += s * 3; if (now > 1700) now = 300; draw(); });
  stage.drawn(draw);
  const set = (n) => { n = limit(Math.round(n / 100) * 100, LEAST, MOST); if (n !== cars) { cars = n; list = both(cars, 1800, 2); } };
  stage.handle({
    at: () => [X(cars), LOW], way: 'sideways', to: (x) => set(LEAST + (x - LEFT) / (RIGHT - LEFT) * (MOST - LEAST)),
    axes: [{ label: 'Cars in an hour, from all sides', min: LEAST, max: MOST, step: 100, get: () => cars, set, say: (n) => `${n} cars an hour` }],
  });
  const go = (n) => () => { set(n); stage.update(); };
  const edge = LEAST + 100 * means.findLastIndex((m) => m[0] < 5);
  return {
    checks: { night: () => cars <= 300, edge: () => cars >= edge - 100 && cars <= edge, swap: () => wait(0) > wait(1) },
    solve: { night: go(200), edge: go(edge), swap: go(MOST) },
  };
});
