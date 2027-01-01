// A river that winds: seen from above. The finger pulls a first bend into it, and then the years go by: where the water hits the outer bank, the bank is eaten
// away, until two bends meet and a loop is cut off. The rule is that of Howard and Knutson (1984): a bank wears back with the bend here and the bends upstream.
visual('earth-river-bends', (stage) => {
  const W = 360, H = 308, MIDDLE = 142, FLAT = 286, WIDE = 9, GAP = 4.5, METERS = 5, END = 600, STEP = 2.5, RATE = 1.7, EDGE = 16; // the river is 9 units or 45 m wide, and its points are GAP apart
  const BEND = 110;
  let pulled = -9, year = 0;

  // ---- The numbers ----
  // The line of the river goes from one edge of the picture to the other, and is the same again beyond it: what leaves on the right comes in on the left.
  /** Points along a line, each about GAP units after the last. */
  function even(line) {
    const far = [0];
    for (let i = 1; i < line.length; i++) far.push(far[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
    const all = far.at(-1), n = Math.round(all / GAP), out = [];
    for (let k = 0, i = 1; k <= n; k++) {
      const s = all * k / n;
      while (i < far.length - 1 && far[i] < s) i++;
      const t = (s - far[i - 1]) / (far[i] - far[i - 1] || 1);
      out.push([line[i - 1][0] + (line[i][0] - line[i - 1][0]) * t, line[i - 1][1] + (line[i][1] - line[i - 1][1]) * t]);
    }
    return out;
  }
  /** Point i of a line that has n steps and goes on beyond both ends. */
  const on = (line, i) => { const n = line.length - 1, k = ((i % n) + n) % n; return [line[k][0] + Math.floor(i / n) * W, line[k][1]]; };
  /** For each point: how strongly the outer bank is eaten there, more than 0 is the right one of someone who looks downstream, and the way to that side. */
  function bite(line) {
    const n = line.length - 1, turn = [], out = [], fade = Math.exp(-GAP / (WIDE * 2.2)); // what a bend does is still felt some widths downstream
    for (let i = 0; i < n; i++) {
      const [a, p, b] = [on(line, i - 1), line[i], on(line, i + 1)], [ax, ay, bx, by] = [p[0] - a[0], p[1] - a[1], b[0] - p[0], b[1] - p[1]];
      turn.push(limit(Math.atan2(ax * by - ay * bx, ax * bx + ay * by) / GAP * WIDE, -0.7, 0.7)); // the width over the radius of the bend
    }
    // A river doesn't feel a turn in one point, only over its own width.
    for (let k = 0; k < 3; k++) { const old = [...turn]; for (let i = 0; i < n; i++) turn[i] = (old[(i + n - 1) % n] + 2 * old[i] + old[(i + 1) % n]) / 4; }
    let up = 0;
    for (let i = -40; i < n; i++) {
      const own = turn[((i % n) + n) % n];
      up = up * fade + own * (1 - fade);
      if (i < 0) continue;
      const [a, b] = [on(line, i - 1), on(line, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      out.push({ by: own - 2.5 * up, nx: -(b[1] - a[1]) / l, ny: (b[0] - a[0]) / l });
    }
    out.push(out[0]);
    return out;
  }
  const closed = (line) => { line[line.length - 1] = [line[0][0] + W, line[0][1]]; return line; };
  const smooth = (line) => closed(line.map((p, i) => { const [a, b] = [on(line, i - 1), on(line, i + 1)]; return [0, 1].map((k) => p[k] * 0.7 + (a[k] + b[k]) * 0.15); }));
  /** The river after each STEP of years, and the loops that were cut off in the last 250 years, before mud fills them: { line, lakes: [{ line, year }] }. */
  let past = null, made = null;
  function history(until = year) {
    if (made !== pulled) {
      made = pulled;
      past = [{ line: closed(even(Array.from({ length: 121 }, (_, i) => { const x = W * i / 120; return [x, MIDDLE + pulled * Math.exp(-(((x - BEND) / 24) ** 2))]; }))), lakes: [] }];
    }
    // Only as far as it is asked for: while the bend is pulled there is nothing to wait for.
    let { line, lakes } = past.at(-1);
    for (let t = past.length * STEP; t <= until; t += STEP) {
      const b = bite(line);
      // At the sides of the valley the rock is hard: the nearer, the less is worn away.
      line = smooth(even(closed(line.map(([x, y], i) => { const k = b[i].by * RATE * STEP * (b[i].by * b[i].ny < 0 ? limit((y - EDGE) / 44, 0, 1) : limit((FLAT - 8 - y) / 44, 0, 1)); return [x + b[i].nx * k, y + b[i].ny * k]; }))));
      // Two parts of the river that are near each other: in a flood the water breaks through and takes the short way, and the loop is left behind.
      const n = line.length - 1;
      cut: for (let i = 0; i < n; i++) {
        for (let k = i + 14; k < i + n - 30; k++) {
          const [p, q] = [line[i], on(line, k)], dx = p[0] - q[0], dy = p[1] - q[1];
          if (dx * dx + dy * dy > (WIDE * 2.3) ** 2) continue;
          lakes = [...lakes.filter((l) => l.year > t - 250), { year: t, line: Array.from({ length: k - i - 1 }, (_, j) => on(line, i + 1 + j)) }];
          line = smooth(smooth(even(Array.from({ length: n - (k - i) + 1 }, (_, j) => on(line, k + j)).concat([on(line, k + n)]))));
          break cut;
        }
      }
      const away = Math.floor(line[0][0] / W) * W;
      if (away) line = line.map(([x, y]) => [x - away, y]);
      past.push({ line, lakes });
    }
    return past;
  }
  const now = () => history()[Math.round(year / STEP)];
  const long = () => { const { line } = now(); let s = 0; for (let i = 1; i < line.length; i++) s += Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]); return s; };

  // ---- The drawing ----
  const svg = stage.svg(W, H, 'A river in a plain, seen from above. A bend can be pulled into it, and time can be let pass');
  const clip = svg.add('clipPath', { id: 'earth-bends-clip' });
  clip.append(svg.add('rect', { width: W, height: H, rx: 8 }));
  svg.add('rect', { width: W, height: H, rx: 8, class: 'd area plain', style: 'fill-opacity:.16' });
  const map = svg.group({ 'clip-path': 'url(#earth-bends-clip)' });
  for (const d of [`M0 0H${W}V9Q270 15 180 9T0 9Z`, `M0 ${H}H${W}V${FLAT}Q270 ${FLAT - 6} 180 ${FLAT}T0 ${FLAT}Z`]) map.add('path', { d, class: 'f solid plain', style: 'fill-opacity:.45' });
  const first = map.add('path', { class: 'f dashed' }), sand = map.group(), lakes = map.group();
  const stream = map.add('path', { class: 'a', style: `stroke-width:${WIDE}` }), eaten = map.add('path', { class: 'c heavy' });
  const fast = map.add('path', { style: 'stroke:var(--card);stroke-width:2;stroke-dasharray:7 9' });
  /** A line, and the same one picture farther to the left and to the right. */
  const path = (line) => [-W, 0, W].map((by) => line.map(([x, y], i) => `${i ? 'L' : 'M'}${(x + by).toFixed(1)} ${y.toFixed(1)}`).join('')).join('');
  const flow = [svg.arrow('a bold'), svg.add('text', { x: 10, y: H - 7, class: 'a' }, 'flows this way')];
  flow[0].to(106, H - 11, 140, H - 11);
  const lakeText = svg.add('text', { class: 'a middle' }, 'old loop'), ways = svg.add('path', { class: 'e bold' }), halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  let run = 0;
  const hold = () => [BEND, MIDDLE + pulled];

  function draw() {
    const all = history(), at = Math.round(year / STEP), { line, lakes: cut } = all[at], b = bite(line);
    svg.set(first, { d: year ? path(all[0].line) : '' });
    // Sand lies where the river was and went away from: old beds, the older the fainter.
    sand.clear();
    for (let k = Math.max(0, at - 32); k < at; k += 4) sand.add('path', { d: path(all[k].line), class: 'b', style: `stroke-width:${WIDE};stroke-opacity:${round(0.1 + 0.25 * (1 - (at - k) / 36), 2)}` });
    lakes.clear();
    for (const l of cut) lakes.add('path', { d: path(l.line), class: 'a', style: `stroke-width:${WIDE - 2};stroke-opacity:${round(0.6 - 0.5 * (year - l.year) / 250, 2)}` });
    svg.set(stream, { d: path(line) });
    // The fastest water, and the bank that it eats.
    let d = '';
    for (const by of [-W, 0, W]) {
      let pen = 0;
      line.forEach(([x, y], i) => {
        const side = Math.abs(b[i].by) > 0.22 ? Math.sign(b[i].by) : 0, out = side * (WIDE / 2 + 1);
        if (side) d += `${pen === side ? 'L' : 'M'}${(x + by + b[i].nx * out).toFixed(1)} ${(y + b[i].ny * out).toFixed(1)}`;
        pen = side;
      });
    }
    svg.set(eaten, { d });
    svg.set(fast, { d: path(line.map(([x, y], i) => { const o = limit(b[i].by * 5, -3.2, 3.2); return [x + b[i].nx * o, y + b[i].ny * o]; })), 'stroke-dashoffset': round(-run, 1) });
    // The newest loop gets its name, where it is in the picture.
    const last = cut.at(-1)?.line;
    svg.show(lakeText, !!last);
    if (last) {
      const xs = last.map((p) => p[0]), ys = last.map((p) => p[1]), mid = (Math.min(...xs) + Math.max(...xs)) / 2, low = Math.max(...ys), up = Math.min(...ys);
      svg.set(lakeText, { x: limit(((mid % W) + W) % W, 34, W - 34), y: (low + up) / 2 < MIDDLE ? Math.max(14, up - 10) : Math.min(FLAT - 6, low + 20) });
    }
    const [x, y] = hold();
    for (const e of [halo, grip, ways]) svg.show(e, !year);
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
    svg.set(ways, { d: `M${x - 5} ${y - 19}l5 -5l5 5M${x - 5} ${y + 19}l5 5l5 -5` });
  }
  stage.drawn(draw);
  stage.numbers(() => `River in the picture: **${say(long() * METERS / 1000, 1)} km** | straight across: ${say(W * METERS / 1000, 1)} km`);
  const handle = stage.handle({
    at: hold, to: (_, y) => { pulled = limit(snap(y - MIDDLE, 1), -40, 40); }, way: 'upright',
    axes: [{ label: 'How far the first bend is pulled up or down', min: -40, max: 40, step: 1, get: () => -pulled, set: (v) => { pulled = -v; }, say: (v) => (v ? `${Math.abs(v) * METERS} m ${v > 0 ? 'up' : 'down'}` : 'straight') }],
  });
  stage.again.push(() => handle.show(!year));
  stage.slider({ label: 'Years that pass', color: 'e', min: 0, max: END, step: 10, get: () => year, set: (v) => { year = v; }, say: (v) => `${v} years` });
  stage.motion((s) => { run += s * 26; svg.set(fast, { 'stroke-dashoffset': round(-run, 1) }); });
  /** The first year, in steps of 10, in which a loop is surely seen cut off. */
  const firstCut = () => Math.min(END, Math.ceil(history(END).findIndex((h) => h.lakes.length) * STEP / 10) * 10 + 20);
  const set = (p, y) => () => { [pulled, year] = [p, y]; stage.update(); };
  return {
    checks: {
      bend: () => Math.abs(pulled) >= 20 && year >= 100,
      cut: () => now().lakes.length > 0,
      straight: () => pulled === 0 && year >= 400,
    },
    solve: { bend: set(-24, 110), cut: () => { if (Math.abs(pulled) < 20) pulled = -24; year = firstCut(); stage.update(); }, straight: set(0, END) },
    film: {
      bend: async (film) => { await film.set(1, 0); await film.set(0, 24); await film.set(1, 110); }, // the first bend can be held only in year 0
      cut: async (film) => { if (Math.abs(pulled) < 20) { await film.set(1, 0); await film.set(0, 24); } await film.set(1, firstCut()); await film.wait(0.5); },
    },
  };
});
