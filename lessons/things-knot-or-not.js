// A closed loop of rope in three dimensions. At each crossing a tap changes which part lies over the other. Then the rope straightens out:
// it is stiff, its parts push each other away, and no part gets through another. What is left at the end is a ring, or a knot.
visual('things-knot-or-not', (stage) => {
  const N = 84, THICK = 18, STEPS = 900, W = 360, H = 284, CX = 180, CY = 142;
  const SHAPES = [
    Array.from({ length: 120 }, (_, i) => { const t = TAU * i / 120; return [CX + 36 * (Math.sin(t) + 2 * Math.sin(2 * t)), CY - 4 - 36 * (Math.cos(t) - 2 * Math.cos(2 * t))]; }),
    [[204, 85], [151, 49], [99, 247], [294, 133], [45, 112], [227, 230], [241, 36], [192, 91]],
  ];
  /** A smooth curve through points, with [per] pieces between two of them. */
  function smooth(list, per, shut = false) {
    const n = list.length, at = (i) => (shut ? list[(i + n) % n] : list[limit(i, 0, n - 1)]), out = [];
    for (let i = 0; i < (shut ? n : n - 1); i++) for (let k = 0; k < per; k++) {
      const t = k / per, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
      out.push(b.map((_, j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3)));
    }
    if (!shut) out.push([...list[n - 1]]);
    return out;
  }
  /** The same curve as [n] points at equal distances. */
  function even(list, n, shut = false) {
    const q = shut ? [...list, list[0]] : list, far = [0];
    for (let i = 1; i < q.length; i++) far.push(far[i - 1] + Math.hypot(...q[i].map((v, k) => v - q[i - 1][k])));
    const out = [];
    for (let i = 0, j = 0; i < n; i++) {
      const s = far.at(-1) * i / (shut ? n : n - 1);
      while (j < q.length - 2 && far[j + 1] < s) j++;
      const f = (s - far[j]) / (far[j + 1] - far[j] || 1);
      out.push(q[j].map((v, k) => v + (q[j + 1][k] - v) * f));
    }
    return out;
  }
  /** Without sharp bends: each point goes toward the middle of its neighbors, a few times. */
  const round_ = (list, times) => { let p = list; for (let t = 0; t < times; t++) p = p.map((q, i) => q.map((v, k) => v / 2 + (p[(i + 1) % p.length][k] + p[(i + p.length - 1) % p.length][k]) / 4)); return p; };
  const flat = SHAPES.map((s, i) => even(i ? round_(even(smooth(s, 16, true), N, true), 18) : s, N, true));
  /** Where a flat loop crosses itself: a and b are the places along it. */
  function crossings(P) {
    const out = [];
    for (let i = 0; i < N; i++) for (let j = i + 2; j < N; j++) {
      if (i === 0 && j === N - 1) continue;
      const a = P[i], b = P[i + 1], c = P[j], d = P[(j + 1) % N], rx = b[0] - a[0], ry = b[1] - a[1], sx = d[0] - c[0], sy = d[1] - c[1], D = rx * sy - ry * sx;
      const t = ((c[0] - a[0]) * sy - (c[1] - a[1]) * sx) / D, u = ((c[0] - a[0]) * ry - (c[1] - a[1]) * rx) / D;
      if (t >= 0 && t < 1 && u >= 0 && u < 1) out.push({ a: i + t, b: j + u, x: a[0] + rx * t, y: a[1] + ry * t, turn: Math.sign(D) });
    }
    return out;
  }
  const cross = flat.map(crossings), over = [[false, true, false], [true, true, false, false, true]];
  /** The determinant of a knot. A ring has 1, and every knot with as few crossings as here has more. */
  function determinant(which) {
    const C = cross[which], m = C.length, seen = C.flatMap((c, i) => [[c.a, i, over[which][i]], [c.b, i, !over[which][i]]]).sort((p, q) => p[0] - q[0]), rows = C.map(() => Array(m).fill(0));
    let arc = 0;
    for (const [, i, top] of seen) { if (top) rows[i][arc] += 2; else { rows[i][arc] -= 1; arc = (arc + 1) % m; rows[i][arc] -= 1; } }
    const A = rows.slice(1).map((r) => r.slice(1));
    let d = 1;
    for (let i = 0; i < m - 1; i++) {
      const p = A.findIndex((r, k) => k >= i && Math.abs(r[i]) > 1e-9);
      if (p < 0) return 0;
      [A[i], A[p]] = [A[p], A[i]];
      d *= A[i][i];
      for (let k = i + 1; k < m - 1; k++) { const f = A[k][i] / A[i][i]; for (let l = i; l < m - 1; l++) A[k][l] -= f * A[i][l]; }
    }
    return Math.round(Math.abs(d));
  }
  /** The loop as it is drawn, with the upper part of each crossing lifted. */
  function lay(which) {
    const z = Array(N).fill(0);
    cross[which].forEach((c, i) => {
      const s = over[which][i] ? 1 : -1;
      for (const [at, up] of [[c.a, s], [c.b, -s]]) for (let d = -3; d <= 4; d++) {
        const j = Math.floor(at) + d, w = Math.abs(j - at);
        if (w < 3.2) z[(j + N) % N] += up * 13 * Math.cos(w / 3.2 * Math.PI / 2) ** 2;
      }
    });
    return flat[which].map(([x, y], i) => [x - CX, y - CY, z[i]]);
  }

  let which = 0, rope = lay(0), done = -1, edge = 0;
  /** The closest points of two pieces: how far along each, and the way from one to the other. */
  function nearest(a, b, c, d) {
    const u = [0, 1, 2].map((k) => b[k] - a[k]), v = [0, 1, 2].map((k) => d[k] - c[k]), w = [0, 1, 2].map((k) => a[k] - c[k]), dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
    const A = dot(u, u), B = dot(u, v), C = dot(v, v), D = dot(u, w), E = dot(v, w), q = A * C - B * B;
    let s = q > 1e-9 ? limit((B * E - C * D) / q, 0, 1) : 0;
    const t = limit((B * s + E) / C, 0, 1);
    s = limit((B * t - D) / A, 0, 1);
    return [s, t, [0, 1, 2].map((k) => w[k] + u[k] * s - v[k] * t)];
  }
  function step() {
    const P = rope, F = P.map(() => [0, 0, 0]), close = [];
    for (let i = 0; i < N; i++) for (let j = i + 3; j < N; j++) {
      const gap = Math.min(j - i, N - j + i);
      if (gap < 3) continue;
      const d = [P[i][0] - P[j][0], P[i][1] - P[j][1], P[i][2] - P[j][2]], r = d[0] ** 2 + d[1] ** 2 + d[2] ** 2 + 1, f = 5 / r;
      if (gap * edge > 1.6 * THICK && r < (THICK + edge + 4) ** 2) close.push([i, j]);
      for (let k = 0; k < 3; k++) { F[i][k] += f * d[k]; F[j][k] -= f * d[k]; }
    }
    for (let i = 0; i < N; i++) {
      const at = (d) => P[(i + d + N) % N];
      for (let k = 0; k < 3; k++) F[i][k] += 0.08 * (4 * (at(-1)[k] + at(1)[k]) - 6 * P[i][k] - at(-2)[k] - at(2)[k]);
      F[i][2] -= 0.008 * P[i][2]; // a table below it
    }
    for (let i = 0; i < N; i++) { const s = Math.hypot(...F[i]), q = s > 1.5 ? 1.5 / s : 1; for (let k = 0; k < 3; k++) P[i][k] += F[i][k] * q; }
    for (let turn = 0; turn < 5; turn++) {
      for (let i = 0; i < N; i++) {
        const a = P[i], b = P[(i + 1) % N], d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d), f = (l - edge) / l / 2;
        for (let k = 0; k < 3; k++) { a[k] += d[k] * f; b[k] -= d[k] * f; }
      }
      for (const [i, j] of close) {
        const a = P[i], b = P[(i + 1) % N], c = P[j], d = P[(j + 1) % N], [s, t, w] = nearest(a, b, c, d), l = Math.hypot(...w);
        if (l >= THICK || l < 1e-6) continue;
        for (let k = 0; k < 3; k++) { const q = w[k] * (THICK - l) / l / 2; a[k] += q * (1 - s); b[k] += q * s; c[k] -= q * (1 - t); d[k] -= q * t; }
      }
    }
  }

  const svg = stage.svg(W, H, 'A closed loop of rope that crosses itself');
  const marks = Array.from({ length: 5 }, () => svg.add('circle', { r: 19, class: 'b', style: 'stroke-dasharray:3 4' })), paint = svg.group();
  /** Ropes seen from the front, as short pieces from back to front. Each has a rim in the card's color, so that it is seen what goes over what. */
  function ropes(group, most, wide) {
    const pool = Array.from({ length: most }, () => [group.add('path', { style: `stroke:var(--card);stroke-width:${wide + 5};stroke-linecap:butt` }), group.add('path'), group.add('path', { style: 'stroke:var(--card);stroke-width:1.3;stroke-opacity:.55' })]);
    /** lists: [{ points: [[x, y, z], …], color, shut }], z toward the eye. */
    return (lists) => {
      const all = [];
      for (const { points, color, shut } of lists) points.forEach((a, i) => {
        const b = points[i + 1] ?? (shut ? points[0] : null);
        if (b) all.push([a, b, color, a[2] + b[2]]);
      });
      all.sort((p, q) => p[3] - q[3]);
      pool.forEach((part, i) => {
        const p = all[i];
        for (const e of part) svg.show(e, !!p);
        if (!p) return;
        const [a, b, color] = p, d = `M${round(a[0], 1)} ${round(a[1], 1)}L${round(b[0], 1)} ${round(b[1], 1)}`, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l, w = wide * 0.36, mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
        svg.set(part[0], { d });
        svg.set(part[1], { d, class: color, style: `stroke-width:${wide};stroke-linecap:round` });
        svg.set(part[2], { d: `M${round(mx - uy * w - ux * 2, 1)} ${round(my + ux * w - uy * 2, 1)}L${round(mx + uy * w + ux * 2, 1)} ${round(my - ux * w + uy * 2, 1)}` });
      });
    };
  }
  const show = ropes(paint, N, 9), word = svg.add('text', { x: CX, y: 276, class: 'middle strong' });
  const taps = marks.map((_, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.style.cssText = 'position:absolute;width:48px;height:48px;min-width:0;min-height:0;padding:0;margin:0;border:0;background:none;transform:translate(-50%,-50%);border-radius:50%';
    b.addEventListener('click', () => { if (done < 0) { over[which][i] = !over[which][i]; rope = lay(which); stage.update(); } });
    stage.box.append(b);
    return b;
  });
  function draw() {
    const xs = rope.map((p) => p[0]), ys = rope.map((p) => p[1]), size = (v) => Math.max(...v) - Math.min(...v), mid = (v) => (Math.max(...v) + Math.min(...v)) / 2;
    const zoom = Math.min(1, 320 / size(xs), 226 / size(ys)), f = limit(done / 60, 0, 1), mx = mid(xs) * f, my = mid(ys) * f + 12 * f;
    show([{ points: rope.map(([x, y, z]) => [CX + (x - mx) * zoom, CY + (y - my) * zoom, z]), color: 'a', shut: true }]);
    marks.forEach((m, i) => {
      const c = cross[which][i], on = !!c && done < 0;
      svg.show(m, on);
      taps[i].hidden = !on;
      if (!c) return;
      svg.set(m, { cx: c.x, cy: c.y });
      Object.assign(taps[i].style, { left: `${c.x / W * 100}%`, top: `${c.y / H * 100}%` });
      taps[i].ariaLabel = `Turn crossing ${i + 1} over`;
    });
    const knot = determinant(which) > 1;
    svg.set(word, { class: `${done < STEPS ? 'f' : knot ? 'c' : 'd'} middle strong` }, done < 0 ? '' : done < STEPS ? '…' : knot ? 'a knot' : 'a ring, no knot');
  }
  const run = stage.motion((s) => {
    if (done < 0) return; // laid out again between two frames
    for (let k = Math.max(1, Math.round(s * 190)); k > 0 && done < STEPS; k--) { step(); done++; }
    if (done >= STEPS) run.rest();
    stage.update();
  }, { go: false });
  function smoothOut() {
    edge = rope.reduce((s, p, i) => s + Math.hypot(...p.map((v, k) => v - rope[(i + 1) % N][k])), 0) / N;
    done = 0;
    if (stage.calm) while (done < STEPS) { step(); done++; } else run.go();
  }
  const back = () => { run.rest(); done = -1; rope = lay(which); };
  const label = () => (done < 0 ? 'Smooth it out' : 'Lay it out again');
  stage.drawn(draw);
  stage.choice({ label: 'The loop', options: ['Three crossings', 'A tangle'], get: () => which, set: (i) => { which = i; back(); } });
  stage.buttons([[label, () => (done < 0 ? smoothOut() : back())]]);
  const end = (k, knot) => () => which === k && done >= STEPS && determinant(k) > 1 === knot;
  const solve = (k, list) => () => { which = k; over[k] = [...list]; back(); smoothOut(); while (done < STEPS) { step(); done++; } run.rest(); stage.update(); };
  const ONE = [true, true, false], LOOSE = [true, true, false, false, true], TIED = [...LOOSE];
  // The first crossing whose turning ties the tangle to a knot.
  for (let i = 0; i < 5; i++) { over[1][i] = !over[1][i]; const d = determinant(1); over[1][i] = !over[1][i]; if (d > 1) { TIED[i] = !TIED[i]; break; } }
  const turned = (list, i) => list[i] !== over[which][i], tap = (f, i) => f.tap(cross[which][i].x, cross[which][i].y);
  const change = async (f, list) => { if (done >= 0) await f.press('Lay it out again', 0.3); for (let i = 0; i < list.length; i++) if (turned(list, i)) await tap(f, i); await f.press('Smooth it out', 5.4); };
  return {
    checks: { three: end(0, true), ring: end(0, false), tangle: () => which === 1 && done >= STEPS, tie: end(1, true) },
    solve: { three: solve(0, [false, true, false]), ring: solve(0, ONE), tangle: solve(1, LOOSE), tie: solve(1, TIED) },
    film: {
      three: async (f) => { await f.press('Smooth it out', 5.4); },
      ring: (f) => change(f, ONE),
      tangle: async (f) => { if (which !== 1) await f.press('A tangle', 0.5); await f.press('Smooth it out', 5.4); },
      tie: async (f) => { if (which !== 1) await f.press('A tangle', 0.5); await change(f, TIED); },
    },
  };
});
