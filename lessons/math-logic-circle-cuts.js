// A rule that holds five times and then breaks: points on a circle, each joined to all others, cut it into 1, 2, 4, 8, 16 and then
// at most 31 parts. The points can be pulled along the circle in search of the 32nd.
visual('math-logic-circle-cuts', (stage) => {
  const X = 134, Y = 142, R = 122, STEP = 3, NEAR = 24, MOST = 6; // degrees: points catch every 3, and stay 24 apart
  // Five of these leave no three lines through one point. The sixth makes a regular hexagon, whose long lines all meet in the middle: 30.
  const PLACES = [210, 330, 90, 270, 30, 150];
  let points = [210, 330], best = { 1: 1 };
  const place = (a, r = R) => [X + r * Math.cos(a * Math.PI / 180), Y - r * Math.sin(a * Math.PI / 180)];
  const between = (a, b) => ((b - a) % 360 + 360) % 360;

  /** The circle, cut along each line in turn: a list of its parts, each a list of corners. */
  function parts() {
    let all = [Array.from({ length: 360 / STEP }, (_, i) => place(i * STEP))];
    points.forEach((a, i) => points.slice(i + 1).forEach((b) => {
      const p = place(a), q = place(b), next = [];
      const side = ([x, y]) => { const v = ((q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0])) / R; return Math.abs(v) < 1e-6 ? 0 : v; };
      for (const part of all) {
        const [left, right] = [[], []];
        part.forEach((c, k) => {
          const d = part[(k + 1) % part.length], [u, v] = [side(c), side(d)];
          if (u >= 0) left.push(c);
          if (u <= 0) right.push(c);
          if (u * v < 0) { const t = u / (u - v), m = [c[0] + (d[0] - c[0]) * t, c[1] + (d[1] - c[1]) * t]; left.push(m); right.push(m); }
        });
        next.push(...[left, right].filter((s) => s.length > 2 && size(s) > 1e-3));
      }
      all = next;
    }));
    return all;
  }
  const size = (s) => Math.abs(s.reduce((sum, [x, y], i) => { const [u, v] = s[(i + 1) % s.length]; return sum + x * v - u * y; }, 0)) / 2;
  /** Whether a part is to be drawn dark: neighbors across a line always differ, as one more line has them on its other side. */
  function dark(s) {
    const [x, y] = s.reduce(([a, b], [c, d]) => [a + c / s.length, b + d / s.length], [0, 0]);
    let sum = 0;
    points.forEach((a, i) => points.slice(i + 1).forEach((b) => { const p = place(Math.min(a, b)), q = place(Math.max(a, b)); if ((q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0]) > 0) sum++; }));
    return sum % 2 === 1;
  }
  let now = parts();
  const count = () => { now = parts(); best[points.length] = Math.max(best[points.length] ?? 0, now.length); };
  function setCount(n) {
    while (points.length > n) points.pop();
    while (points.length < n) {
      const free = (a) => points.every((p) => Math.min(between(a, p), between(p, a)) >= NEAR);
      let next = PLACES.find(free);
      if (next === undefined) next = Array.from({ length: 360 / STEP }, (_, i) => i * STEP).find(free);
      points.push(next);
    }
    count();
  }
  /** Moves a point along the circle, as far as its neighbors let it. */
  function turn(i, a) {
    const others = points.filter((_, k) => k !== i), old = points[i];
    const ahead = Math.min(360, ...others.map((p) => between(old, p))) - NEAR, behind = Math.min(360, ...others.map((p) => between(p, old))) - NEAR;
    let by = between(old, a);
    if (by > 180) by -= 360;
    points[i] = between(0, snap(old + limit(by, -behind, ahead), STEP));
    count();
  }

  const svg = stage.svg(360, 284, 'A circle that is cut into parts by the lines between points on it, and a table that counts the parts');
  const inside = svg.group(), lines = svg.add('path', { class: 'f' });
  svg.add('circle', { cx: X, cy: Y, r: R, class: 'f bold' });
  const grips = Array.from({ length: MOST }, () => { const g = svg.group(); g.add('circle', { r: 14, class: 'e halo' }); g.add('circle', { r: 8, class: 'e grip' }); return g; });
  svg.add('text', { x: 292, y: 22, class: 'e end' }, 'points');
  svg.add('text', { x: 352, y: 22, class: 'a end' }, 'parts');
  svg.add('path', { d: 'M284 32H354', class: 'axis' });
  const here = svg.add('rect', { x: 262, width: 94, height: 34, rx: 8, class: 'e area plain' });
  const rows = Array.from({ length: MOST }, (_, i) => {
    const y = 58 + i * 38;
    return [svg.add('text', { x: 286, y, class: 'e strong end' }, i + 1), svg.add('text', { x: 346, y, class: 'a strong end' })];
  });
  stage.drawn(() => {
    inside.clear();
    for (const s of now) inside.add('path', { d: `M${s.map((p) => p.map((v) => round(v, 1)).join(' ')).join('L')}Z`, class: `${dark(s) ? 'a' : 'b'} area plain` });
    svg.set(lines, { d: points.map((a, i) => points.slice(i + 1).map((b) => `M${place(a).map((v) => round(v, 1)).join(' ')}L${place(b).map((v) => round(v, 1)).join(' ')}`).join('')).join('') });
    grips.forEach((g, i) => {
      svg.show(g, i < points.length);
      if (i < points.length) svg.set(g.root, { transform: `translate(${place(points[i]).map((v) => round(v, 1)).join(' ')})` });
    });
    svg.set(here, { y: 36 + (points.length - 1) * 38 });
    rows.forEach(([, e], i) => svg.set(e, {}, i + 1 === points.length ? now.length : best[i + 1] ?? '?'));
  });
  stage.numbers(() => {
    const n = points.length;
    return `[a:${now.length} ${now.length === 1 ? 'part' : 'parts'}] | the rule says ${2 ** (n - 1)}`;
  });
  const handles = Array.from({ length: MOST }, (_, i) => stage.handle({
    at: () => place(points[i] ?? 0), to: (x, y) => turn(i, Math.atan2(Y - y, x - X) * 180 / Math.PI),
    axes: [{ label: `Point ${i + 1} on the circle`, min: 0, max: 360 - STEP, step: STEP, get: () => points[i] ?? 0, set: (v) => turn(i, v), say: (v) => `${v}°` }],
  }));
  const show = () => handles.forEach((h, i) => h.show(i < points.length));
  stage.again.push(show);
  show();
  stage.stepper({ label: 'Points', color: 'e', min: 1, max: MOST, get: () => points.length, set: setCount });
  return {
    checks: { five: () => points.length === 5, six: () => points.length === 6 && now.length === 31 },
    solve: { five: () => { setCount(5); stage.update(); }, six: () => { setCount(6); turn(5, 162); turn(1, 318); stage.update(); } },
  };
});
