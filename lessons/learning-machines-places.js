// Words as places: six words and the words beside them, learned here by a small model with two numbers for each word (skip-gram with a softmax). A seventh,
// made-up word is put on the map by a finger, and the bars say which words the model expects beside it.
visual('learning-machines-places', (stage) => {
  const W = 360, H = 318, S = 51, MX = W / 2, MY = 92, BOTTOM = 212;
  const WORDS = ['apple', 'pear', 'dog', 'cat', 'car', 'bus'], BESIDE = ['ripe', 'sweet', 'sleeps', 'eats', 'brakes', 'stops'];
  // How often each word stood beside each of the six others, in an invented text.
  const SEEN = [[6, 4, 0, 0, 0, 0], [4, 6, 0, 0, 0, 0], [0, 0, 5, 5, 0, 1], [0, 0, 7, 3, 0, 0], [0, 0, 0, 0, 5, 5], [0, 0, 0, 0, 3, 7]];
  const KIND = ['d', 'd', 'a', 'a', 'b', 'b'];
  const softmax = (s) => { const m = Math.max(...s), e = s.map((v) => Math.exp(v - m)), all = e.reduce((a, b) => a + b); return e.map((v) => v / all); };
  /** Training: both tables of places start near the middle, and go downhill on the error, 4000 rounds. */
  const [PLACE, AIM] = (() => {
    const v = WORDS.map((_, i) => [0.3 * Math.cos(i * 2.4 + 0.5), 0.3 * Math.sin(i * 2.4 + 0.5)]), c = BESIDE.map((_, i) => [0.3 * Math.cos(i * 1.7), 0.3 * Math.sin(i * 1.7)]);
    for (let r = 0; r < 4000; r++) {
      const gv = v.map(() => [0, 0]), gc = c.map(() => [0, 0]);
      SEEN.forEach((row, i) => {
        const all = row.reduce((a, b) => a + b), p = softmax(c.map((q) => q[0] * v[i][0] + q[1] * v[i][1]));
        row.forEach((n, k) => { const off = p[k] - n / all; for (const a of [0, 1]) { gv[i][a] += off * c[k][a]; gc[k][a] += off * v[i][a]; } });
      });
      for (const [list, slope] of [[v, gv], [c, gc]]) list.forEach((q, i) => { for (const a of [0, 1]) q[a] -= 0.1 * (slope[i][a] + 0.05 * q[a]); });
    }
    return [v, c];
  })();
  const chances = (p) => softmax(AIM.map((q) => q[0] * p[0] + q[1] * p[1]));
  const TEXTS = [[0, 1], [2, 3], [2, 5]]; // the words beside zib in each of the three texts
  let zib = [0, 0.3], text = 0;

  const svg = stage.svg(W, H, 'A map with six words in three groups and the word zib, and below a bar for each word that can stand beside zib');
  const X = (x) => MX + x * S, Y = (y) => MY - y * S;
  svg.add('rect', { x: 2, y: 2, width: W - 4, height: BOTTOM - 8, rx: 12, class: 'grid' });
  svg.add('path', { d: `M${X(0) - 6} ${Y(0)}h12M${X(0)} ${Y(0) - 6}v12`, class: 'axis' });
  const DOTS = WORDS.map((_, i) => [X(PLACE[i][0]), Y(PLACE[i][1]), 9, 9]); // what is drawn on the map, as middle and half size, so that names keep off it
  const links = [0, 1].map(() => svg.add('line', { class: 'e dashed' }));
  const names = WORDS.map((w, i) => {
    svg.add('circle', { cx: DOTS[i][0], cy: DOTS[i][1], r: 6, class: `${KIND[i]} dot` });
    return svg.add('text', { class: `${KIND[i]} strong middle` }, w);
  });
  const FIRST = { pear: [0, -12], bus: [-27, 5], apple: [30, 10] };
  const hit = ([a, b, w, h], [c, d, v, g]) => Math.abs(a - c) < w + v && Math.abs(b - d) < h + g;
  /** Where the names of the six words stand: each at its usual side, or at another one when the ring of zib is there. */
  function put6() {
    const ring = [X(zib[0]), Y(zib[1]), 14, 14], taken = [...DOTS];
    WORDS.forEach((w, i) => {
      const [x, y] = DOTS[i], half = w.length * 4.2 + 1, side = half + 11;
      const bad = (q) => (hit(q, ring) ? 2 : 0) + (q[0] - half < 4 || q[0] + half > W - 4 || q[1] < 12 || q[1] > BOTTOM - 14 ? 2 : 0) + taken.filter((t, k) => k !== i && hit(q, [t[0], t[1], t[2] - 2, t[3] - 2])).length;
      const spots = [FIRST[w] ?? [0, 21], [0, 21], [0, -12], [side, 5], [-side, 5]].map(([a, b]) => [x + a, y + b - 5, half, 7]);
      const best = spots.reduce((a, b) => (bad(b) < bad(a) ? b : a));
      taken.push(best);
      svg.set(names[i], { x: best[0], y: best[1] + 5 });
    });
    return taken;
  }
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' }), name = svg.add('text', { class: 'e strong middle' }, 'zib');
  const bars = BESIDE.map((w, k) => {
    const x = k % 2 ? 184 : 4, y = BOTTOM + 4 + Math.floor(k / 2) * 34, c = ['d', 'a', 'b'][Math.floor(k / 2)];
    svg.add('rect', { x, y, width: 172, height: 28, rx: 8, class: 'grid' });
    const bar = svg.add('rect', { x, y, height: 28, rx: 8, class: `${c} area plain` }), frame = svg.add('rect', { x, y, width: 172, height: 28, rx: 8, class: 'e bold' });
    svg.add('text', { x: x + 10, y: y + 19, style: 'stroke:none;fill:var(--text);font-size:14px;font-weight:600' }, w);
    return { bar, frame, value: svg.add('text', { x: x + 162, y: y + 19, class: 'end', style: 'stroke:none;fill:var(--text)' }) };
  });
  const far = (i) => Math.hypot(PLACE[i][0] - zib[0], PLACE[i][1] - zib[1]), near = () => WORDS.map((_, i) => i).sort((a, b) => far(a) - far(b)).slice(0, 2);
  stage.drawn(() => {
    const p = chances(zib), [x, y] = [X(zib[0]), Y(zib[1])];
    near().forEach((i, k) => svg.set(links[k], { x1: x, y1: y, x2: X(PLACE[i][0]), y2: Y(PLACE[i][1]) }));
    for (const c of [halo, grip]) svg.set(c, { cx: x, cy: y });
    const taken = put6(), over = ([a, b]) => (a > W - 18 || a < 18 || b < 12 || b > BOTTOM - 16 ? 9 : 0) + taken.filter(([c, d, w, h]) => Math.abs(a - c) < w + 13 && Math.abs(b - d) < h + 12).length;
    const spot = [[30, 0], [-30, 0], [0, -24], [0, 25], [26, -18], [-26, -18], [26, 18], [-26, 18]].map(([a, b]) => [x + a, y + b]).sort((a, b) => over(a) - over(b))[0];
    svg.set(name, { x: spot[0], y: spot[1] + 5 });
    bars.forEach((b, k) => { svg.set(b.bar, { width: 172 * p[k] }); svg.show(b.frame, TEXTS[text].includes(k)); svg.set(b.value, {}, `${say(p[k] * 100, 0)}%`); });
  });
  const LOW = [-3.2, -2.1], HIGH = [3.2, 1.5], put = (x, y) => { zib = [limit(snap(x, 0.05), LOW[0], HIGH[0]), limit(snap(y, 0.05), LOW[1], HIGH[1])]; };
  stage.handle({
    at: () => [X(zib[0]), Y(zib[1])], to: (x, y) => put((x - MX) / S, (MY - y) / S),
    axes: [
      { label: 'zib, sideways', min: LOW[0], max: HIGH[0], step: 0.05, get: () => zib[0], set: (v) => put(v, zib[1]) },
      { label: 'zib, up and down', min: LOW[1], max: HIGH[1], step: 0.05, get: () => zib[1], set: (v) => put(zib[0], v) },
    ],
  });
  stage.numbers(() => `The text: ${['"a ripe zib", "the zib is sweet"', '"the zib sleeps", "the zib eats"', '"the zib sleeps", "the zib stops"'][text]}`);
  stage.choice({ label: 'What the text says of zib', options: ['text 1', 'text 2', 'text 3'], get: () => text, set: (v) => { text = v; } });
  const go = (t, x, y) => () => { text = t; put(x, y); stage.update(); }, sum = () => TEXTS[text].reduce((s, k) => s + chances(zib)[k], 0);
  return {
    checks: {
      fruit: () => !stage.held && text === 0 && sum() > 0.8,
      animal: () => !stage.held && text === 1 && sum() > 0.8,
      both: () => !stage.held && text === 2 && TEXTS[2].every((k) => chances(zib)[k] > 0.2),
    },
    solve: { fruit: go(0, 2, 1.25), animal: go(1, 0.45, -1.15), both: go(2, -1.6, -1.95) },
  };
});
