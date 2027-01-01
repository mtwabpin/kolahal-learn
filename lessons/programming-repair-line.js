// A Reed-Solomon code in a field of seven numbers: after 6 comes 0. Two numbers are a line, six points of it are sent, and the receiver looks for the line on which most of them lie.
visual('programming-repair-line', (stage) => {
  const W = 360, H = 278, Q = 7, N = 6, GAP = 38, INK = 'stroke:none;fill:var(--text);font-weight:600', X = (x) => 41 + (x - 1) * 58.5, Y = (v) => 244 - v * GAP, mod = (n) => ((n % Q) + Q) % Q;
  const SENT = [1, 2], line = ([a, b], x) => mod(a + b * x); // starts at 1, and goes up 2 with each step
  let got = Array.from({ length: N }, (_, i) => line(SENT, i + 1)), pull = null;
  const first = [...got];
  /** All 49 lines, and the ones with the most points on them. */
  function best() {
    let most = 0, list = [];
    for (let a = 0; a < Q; a++) for (let b = 0; b < Q; b++) {
      const n = got.filter((v, i) => v === line([a, b], i + 1)).length;
      if (n > most) [most, list] = [n, []];
      if (n === most) list.push([a, b]);
    }
    return { most, list };
  }
  const wrong = () => got.filter((v, i) => v !== first[i]).length, same = (l) => l[0] === SENT[0] && l[1] === SENT[1];
  const svg = stage.svg(W, H, 'Six points in a grid of seven rows, 0 to 6, and the line on which most of them lie'), base = svg.group(), g = svg.group(), [x1, x2, y1, y2] = [X(0.6), X(6.4), Y(6.5), Y(-0.5)];
  base.add('rect', { x: x1, y: y1, width: x2 - x1, height: y2 - y1, rx: 10, class: 'grid' });
  for (let v = 0; v < Q; v++) { base.add('line', { x1, x2, y1: Y(v), y2: Y(v), class: 'grid' }); base.add('text', { x: 2, y: Y(v) + 5 }, v); }
  base.add('clipPath', { id: 'repair-line-clip' }).append(base.add('rect', { x: x1, y: y1, width: x2 - x1, height: y2 - y1 }));
  /** The line leaves at the top and comes in again at the bottom. Its slope is taken as −3 to 3, the same seven steps. */
  function path([a, b]) {
    const s = b > 3 ? b - Q : b, out = [];
    for (let k = -5; k <= 5; k++) out.push(`M${round(X(0.55), 1)} ${round(Y(a + s * 0.55 + k * Q), 1)}L${round(X(6.45), 1)} ${round(Y(a + s * 6.45 + k * Q), 1)}`);
    return out.join('');
  }
  stage.drawn(() => {
    g.clear();
    const { most, list } = best(), one = list.length === 1 ? list[0] : null;
    for (const l of list.slice(0, 4)) g.add('path', { d: path(l), class: one ? (same(l) ? 'd heavy' : 'c heavy') : 'f bold dashed', 'clip-path': 'url(#repair-line-clip)' });
    got.forEach((v, i) => {
      const x = X(i + 1), y = Y(v), on = !one || v === line(one, i + 1);
      if (!on) {
        const to = Y(line(one, i + 1));
        g.add('circle', { cx: x, cy: to, r: 9, class: `${same(one) ? 'd' : 'c'} bold`, style: 'fill:var(--card)' });
        g.arrow('f').to(x, y + Math.sign(to - y) * 15, x, to - Math.sign(to - y) * 11, 8);
      }
      g.add('circle', { cx: x, cy: y, r: 14, class: `${on ? 'a' : 'b'} halo` });
      g.add('circle', { cx: x, cy: y, r: 9, class: `${on ? 'a' : 'b'} grip` });
    });
  });
  const set = (i, v) => { got[i] = limit(Math.round(v), 0, Q - 1); };
  got.forEach((_, i) => stage.handle({
    at: () => [X(i + 1), Y(got[i])], way: 'upright', to: (x, y) => set(i, (244 - y) / GAP),
    axes: [{ label: `Point ${i + 1}`, min: 0, max: Q - 1, step: 1, get: () => got[i], set: (v) => set(i, v) }],
  }));
  stage.numbers(() => {
    const { most, list } = best();
    return `wrong: **${wrong()}** | on the best line: **${most}** | ${list.length > 1 ? '[c:no single best line]' : same(list[0]) ? '[d:read: **1, 2**]' : `[c:read: **${list[0].join(', ')}**]`}`;
  });
  stage.buttons([['Send again', () => { got = [...first]; }]]);
  const winner = (ok) => { const { list } = best(); return !stage.held && list.length === 1 && same(list[0]) === ok; };
  const go = (points) => () => { got = [...points]; stage.update(); };
  return {
    checks: { one: () => wrong() === 1 && winner(true), two: () => wrong() === 2 && winner(true), fool: () => winner(false) },
    solve: { one: go([3, 5, 4, 2, 4, 6]), two: go([3, 1, 4, 2, 4, 6]), fool: go([3, 3, 3, 3, 4, 6]) },
  };
});
