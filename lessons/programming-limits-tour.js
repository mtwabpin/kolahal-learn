// Good enough instead of best: a tour through towns that a finger moves. The quick one walks around the shortest net of roads and leaves out towns it
// has seen; the best one is found exactly, over all sets of towns (Held and Karp). The quick one is never more than twice as long.
visual('programming-limits-tour', (stage) => {
  const W = 360, H = 290, EDGE = 22, APART = 50, MOST = 10;
  const AT = [[60, 60], [150, 40], [250, 62], [316, 120], [290, 214], [196, 236], [92, 220], [150, 140], [228, 148], [40, 140]], START = AT.map((p) => [...p]);
  let count = 8, shown = 0; // shown: 0 the quick tour, 1 the best
  const towns = () => AT.slice(0, count), far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const length = (order, p = towns()) => order.reduce((s, i, k) => s + far(p[i], p[order[(k + 1) % order.length]]), 0);
  /** The shortest net that joins all towns: for each town the one it hangs on. It grows from town 0 by the shortest road that leads out of it. */
  function net(p) {
    const inside = [0], on = p.map(() => -1);
    while (inside.length < p.length) {
      let best = [Infinity];
      for (const i of inside) p.forEach((q, j) => { if (!inside.includes(j) && far(p[i], q) < best[0]) best = [far(p[i], q), i, j]; });
      on[best[2]] = best[1];
      inside.push(best[2]);
    }
    return on;
  }
  function quick(on) { const order = [], walk = (i) => { order.push(i); on.forEach((p, j) => { if (p === i) walk(j); }); }; walk(0); return order; }
  /** The best tour. For every set of towns and every last one of them: the shortest way from town 0 through all of them. */
  function best(p) {
    const n = p.length - 1, all = 2 ** n, way = Array.from({ length: all }, () => new Float64Array(n).fill(Infinity)), from = Array.from({ length: all }, () => new Int8Array(n).fill(-1));
    for (let i = 0; i < n; i++) way[1 << i][i] = far(p[0], p[i + 1]);
    for (let set = 1; set < all; set++) for (let i = 0; i < n; i++) {
      if (!Number.isFinite(way[set][i])) continue;
      for (let j = 0; j < n; j++) if (!((set >> j) & 1)) { const d = way[set][i] + far(p[i + 1], p[j + 1]), next = set | (1 << j); if (d < way[next][j]) { way[next][j] = d; from[next][j] = i; } }
    }
    let last = 0, set = all - 1;
    for (let i = 1; i < n; i++) if (way[set][i] + far(p[0], p[i + 1]) < way[set][last] + far(p[0], p[last + 1])) last = i;
    const order = [0];
    for (let i = last; i >= 0;) { order.push(i + 1); const before = from[set][i]; set ^= 1 << i; i = before; }
    return order;
  }
  let known = '', now = null;
  /** The net, both tours and their lengths for the towns as they are. */
  function work() {
    const key = towns().join();
    if (key !== known) {
      const p = towns(), on = net(p), q = quick(on), b = best(p);
      [known, now] = [key, { on, quick: q, best: b, net: on.reduce((s, j, i) => s + (j < 0 ? 0 : far(p[i], p[j])), 0), long: length(q, p), short: length(b, p) }];
    }
    return now;
  }
  const more = () => work().long / work().short - 1;
  const svg = stage.svg(W, H, 'Towns on a map, the shortest net that joins them, and a tour through all of them'), shapes = svg.group();
  stage.drawn(() => {
    shapes.clear();
    const p = towns(), { on, quick: q, best: b } = work(), order = shown ? b : q;
    shapes.add('rect', { x: 1, y: 1, width: W - 2, height: H - 2, rx: 14, class: 'grid' });
    on.forEach((j, i) => { if (j >= 0) shapes.add('line', { x1: p[i][0], y1: p[i][1], x2: p[j][0], y2: p[j][1], class: 'd', style: 'stroke-width:11;stroke-opacity:.35' }); });
    shapes.add('path', { d: `M${order.map((i) => p[i].map((v) => round(v, 1)).join(' ')).join('L')}Z`, class: shown ? 'a heavy' : 'e heavy' });
    p.forEach(([cx, cy], i) => {
      shapes.add('circle', { cx, cy, r: 15, class: 'f halo' });
      shapes.add('circle', { cx, cy, r: 9, class: 'f grip', style: 'fill:var(--text)' });
    });
  });
  const handles = AT.map((_, i) => stage.handle({
    at: () => AT[i],
    // A town keeps away from the others, so that a finger can still hold each.
    to: (x, y) => { const p = [limit(Math.round(x), EDGE, W - EDGE), limit(Math.round(y), EDGE, H - EDGE)]; if (towns().every((q, j) => j === i || far(p, q) >= APART)) AT[i] = p; },
    axes: [0, 1].map((k) => ({ label: `Town ${i + 1}, ${k ? 'down' : 'across'}`, min: EDGE, max: (k ? H : W) - EDGE, step: 1, get: () => AT[i][k], set: (v) => { AT[i][k] = v; } })),
  }));
  const again = () => handles.forEach((h, i) => h.show(i < count));
  stage.again.push(again);
  again();
  const tours = (n) => { let f = 1; for (let k = 3; k < n; k++) f *= k; return f; }; // (n − 1)! ÷ 2
  const big = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, n > 9999 ? '\u00a0' : '');
  stage.numbers(() => { const { long, short, net: n } = work(), m = Math.round(more() * 1000) / 10; return `[d:net ${Math.round(n)}] | [e:quick ${Math.round(long)}] | [a:best ${Math.round(short)}] | quick is ${m ? `${say(m, 1)}% longer` : 'as short as the best'} | ${big(tours(count))} tours in all`; });
  stage.choice({ label: 'Which tour is drawn', options: ['Quick tour', 'Best tour'], get: () => shown, set: (k) => { shown = k; } });
  stage.stepper({ label: 'Towns', min: 5, max: MOST, get: () => count, set: (v) => {
    for (; count < v; count++) { // one that comes back stands where there is room
      const own = towns(), free = [START[count], ...Array.from({ length: 48 }, (_, k) => [40 + (k % 8) * 40, 30 + Math.floor(k / 8) * 46])].find((p) => own.every((q) => far(p, q) >= APART));
      AT[count] = [...(free ?? START[count])];
    }
    count = v;
  } });
  const back = () => AT.splice(0, MOST, ...START.map((p) => [...p]));
  return {
    checks: { same: () => !stage.held && more() < 0.0005, bad: () => !stage.held && more() >= 0.25, ten: () => count === MOST && shown === 1 },
    solve: {
      same: () => { back(); AT[7] = [324, 54]; AT[2] = [236, 40]; stage.update(); },
      bad: () => { back(); AT[0] = [300, 72]; AT[2] = [230, 50]; stage.update(); },
      ten: () => { if (count < MOST) { back(); count = MOST; } shown = 1; stage.update(); },
    },
  };
});
