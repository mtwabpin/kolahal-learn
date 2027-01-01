// A walk over a field, drawn by a finger from above, and how far it is from a tree at each second. The walker does 1 m in each second, so the time is the length of the way.
visual('math-graph-path', (stage) => {
  const U = 10, W = 17, H = 9, TREE = [180, 98], MOST = 50;
  const line = (...corners) => {
    const out = [[...corners[0], 0]];
    for (const [x, y] of corners.slice(1)) {
      const [a, b, t] = out.at(-1), l = Math.hypot(x - a, y - b), n = Math.max(1, Math.ceil(l / 0.5));
      for (let i = 1; i <= n; i++) out.push([a + (x - a) * i / n, b + (y - b) * i / n, t + l * i / n]);
    }
    return out;
  };
  // [meters east, meters north, seconds] of each place on the way. fresh: the next touch begins a walk of its own.
  let way = line([-14, 6], [-6, 6], [-4, -3]), fresh = true;
  const far = ([x, y]) => Math.hypot(x, y), here = () => way.at(-1), time = () => here()[2];
  const svg = stage.svg(360, 326, 'A field from above with a tree and a way over it, and below a graph of the distance from the tree over time');
  svg.add('rect', { x: TREE[0] - W * U - 6, y: TREE[1] - H * U - 6, width: 2 * (W * U + 6), height: 2 * (H * U + 6), rx: 14, class: 'd area plain', style: 'fill-opacity:.13' });
  for (const r of [3, 6, 9]) {
    svg.add('circle', { cx: TREE[0], cy: TREE[1], r: r * U, class: 'd dashed', style: 'stroke-opacity:.7' });
    svg.add('text', { x: TREE[0] + r * U * 0.71, y: TREE[1] + r * U * 0.71 + 4, class: 'd middle' }, r === 9 ? '9 m' : String(r));
  }
  svg.add('circle', { cx: TREE[0], cy: TREE[1], r: 9, class: 'd solid plain' });
  const plot = stage.plot({ svg, x: [0, MOST], y: [0, 18], box: [34, 212, 348, 302], xStep: 10, yStep: 6, yName: 'distance from the tree in m' });
  svg.add('text', { x: 327, y: 295, class: 'end' }, 'time in s');
  const track = svg.add('path', { class: 'a heavy' }), rope = svg.add('path', { class: 'c bold' });
  const curve = plot.points([[0, 0]], 'c heavy'), post = plot.points([[0, 0]], 'c'), pen = svg.add('circle', { r: 6, class: 'c dot' });
  const walker = svg.group();
  walker.add('circle', { r: 15, class: 'a halo' });
  walker.add('circle', { r: 8, class: 'a grip' });

  function draw() {
    if (!stage.held) fresh = true;
    const [x, y, t] = here(), px = TREE[0] + x * U, py = TREE[1] - y * U;
    svg.set(track, { d: `M${way.map(([a, b]) => `${round(TREE[0] + a * U, 1)} ${round(TREE[1] - b * U, 1)}`).join('L')}` });
    svg.set(rope, { d: `M${TREE[0]} ${TREE[1]}L${px} ${py}` });
    svg.set(walker.root, { transform: `translate(${px} ${py})` });
    curve.redo(way.map((p) => [p[2], far(p)]));
    post.redo([[t, 0], [t, far(here())]]);
    svg.set(pen, { cx: plot.X(t), cy: plot.Y(far(here())) });
  }
  function walk(x, y) {
    if (stage.held ? fresh : time() >= MOST) way = [[here()[0], here()[1], 0]];
    fresh = false;
    const [a, b, t] = here(), to = [limit(x, -W, W), limit(y, -H, H)], l = Math.hypot(to[0] - a, to[1] - b);
    // Less than half a meter is the shaking of the finger.
    if (l < 0.5 || t >= MOST) return;
    // No more than 50 seconds: the walker stops there until the next touch.
    const k = Math.min(1, (MOST - t) / l), part = line([a, b], [a + (to[0] - a) * k, b + (to[1] - b) * k]);
    way.push(...part.slice(1).map(([p, q, s]) => [p, q, t + s]));
  }
  stage.drawn(draw);
  stage.numbers(() => `After ${say(time(), 0)} s: [c:${say(far(here()), 1)} m] from the tree`);
  stage.handle({
    at: () => [TREE[0] + here()[0] * U, TREE[1] - here()[1] * U], to: (px, py) => walk((px - TREE[0]) / U, (TREE[1] - py) / U),
    axes: [
      { label: 'East of the tree', min: -W, max: W, step: 1, get: () => here()[0], set: (v) => walk(v, here()[1]), say: (v) => `${say(v, 0)} m` },
      { label: 'North of the tree', min: -H, max: H, step: 1, get: () => here()[1], set: (v) => walk(here()[0], v), say: (v) => `${say(v, 0)} m` },
    ],
  });
  /** The way at each half second, from its points: [meters east, meters north]. */
  function each() {
    const out = [];
    for (let s = 0, i = 0; s <= time(); s += 0.5) {
      while (i < way.length - 2 && way[i + 1][2] < s) i++;
      const a = way[i], b = way[i + 1] ?? a, k = b[2] > a[2] ? limit((s - a[2]) / (b[2] - a[2]), 0, 1) : 0;
      out.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]);
    }
    return out;
  }
  // A finger shakes, so the tasks look at the way as a whole: 1 to 2 m to the side don't matter.
  /** Whether 15 seconds of the way, anywhere in it, go around the tree: about equally far on average of each 3 seconds, and bent outward from the line between the ends. */
  function around() {
    const all = each(), dist = all.map(far), mean = (list) => list.reduce((a, b) => a + b) / list.length;
    return all.slice(0, -30).some((a, s) => {
      const part = dist.slice(s, s + 31), level = mean(part), fifths = [0, 1, 2, 3, 4].map((i) => mean(part.slice(i * 6, i * 6 + 7)));
      if (Math.max(...fifths) - Math.min(...fifths) > 2.6 || Math.min(...part) < 1.5 || part.some((v) => Math.abs(v - level) > 3.2)) return false;
      const b = all[s + 30], m = all[s + 15];
      return ((m[0] - (a[0] + b[0]) / 2) * m[0] + (m[1] - (a[1] + b[1]) / 2) * m[1]) / far(m) >= 1.5;
    });
  }
  /** Whether the way ends with a nearly straight piece past the tree, from far to near to far. */
  function past() {
    const all = each(), dist = all.map(far), n = all.length - 1, b = all[n];
    return dist[n] >= 7 && all.some((a, s) => {
      const long = Math.hypot(b[0] - a[0], b[1] - a[1]), seconds = (n - s) / 2;
      return dist[s] >= 7 && long >= 12 && long >= 0.75 * seconds && Math.min(...dist.slice(s)) <= Math.min(dist[s], dist[n]) - 2.5
        && all.slice(s).every(([x, y]) => Math.abs((x - a[0]) * (b[1] - a[1]) - (y - a[1]) * (b[0] - a[0])) / long <= 2.5);
    });
  }
  /** Whether the way ends at the tree, with 5 seconds or more nearly straight at it. */
  function toTree() {
    const dist = each().map(far), n = dist.length - 1;
    return dist[n] <= 1.5 && dist.slice(0, -10).some((d, s) => d - dist[n] >= 0.7 * (n - s) / 2);
  }
  const set = (...corners) => () => { way = line(...corners); stage.update(); };
  const ring = Array.from({ length: 13 }, (_, i) => [-6 * Math.cos(i * TAU / 24), 6 * Math.sin(i * TAU / 24)]);
  const spot = ([x, y]) => [TREE[0] + x * U, TREE[1] - y * U];
  const go = (px, py) => walk((px - TREE[0]) / U, (TREE[1] - py) / U);
  return {
    checks: {
      level: () => !stage.held && around(),
      valley: () => !stage.held && past(),
      down: () => !stage.held && toTree(),
    },
    solve: { level: set(...ring), valley: set([-15, 4], [15, 4]), down: set([14, 4], [0, 0]) },
    film: {
      level: async (film) => {
        const corners = [0, 3, 6, 9, 12].map((i) => spot(ring[i]));
        await film.move(spot(here()), corners[0], 0.6, go);
        way = [[...ring[0], 0]];
        for (let i = 1; i < corners.length; i++) {
          // Along the circle, not across it: the finger's straight move is pushed out to the ring.
          await film.move(corners[i - 1], corners[i], 0.8, (px, py) => { const [x, y] = [px - TREE[0], TREE[1] - py], l = Math.hypot(x, y); walk(x / l * 6, y / l * 6); });
        }
      },
      valley: async (film) => {
        await film.move(spot(here()), spot([-15, 4]), 0.8, go);
        way = [[-15, 4, 0]];
        await film.move(spot([-15, 4]), spot([15, 4]), 2, go);
      },
      down: async (film) => {
        way = [[...here().slice(0, 2), 0]];
        await film.move(spot(here()), spot([0, 0]), 1.8, go);
      },
    },
  };
});
