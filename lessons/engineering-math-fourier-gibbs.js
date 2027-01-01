// A square wave from its first m sines, close to its jump. The finger pulls the highest point toward the jump, which takes more sines. Below it a magnifier.
visual('engineering-math-fourier-gibbs', (stage) => {
  const MOST = 30, LIMIT = 1.17898; // what the height of the peak comes to: 2/π times the sine integral of π
  let m = 3, fade = 0;
  /** The sum of the first m sines (1, 3, 5, … swings), all in full or the upper ones weaker. */
  const sum = (x) => { let s = 0; for (let k = 1; k <= m; k++) { const n = 2 * k - 1; s += (fade ? 1 - n / (2 * m) : 1) * Math.sin(n * x) / n; } return s * 4 / Math.PI; };
  const peak = () => Math.PI / (2 * m);

  const svg = stage.svg(360, 320, 'A square wave next to its jump, and a sum of sines that follows it. Below, the part at the jump magnified');
  const all = stage.plot({ svg, x: [-0.5, 2], y: [-1.45, 1.45], box: [34, 10, 352, 158], xStep: 0.5, yStep: 1, xSay: (v) => (v > 0 && v !== 1.5 ? say(v) : '') });
  const near = stage.plot({ svg, x: [0, 3.5], y: [0.7, 1.35], box: [34, 192, 352, 312], xStep: 1, yStep: 1, numbers: false });
  const frame = svg.add('rect', { class: 'f' });
  all.points([[-0.5, -1], [0, -1], [0, 1], [2, 1]], 'f dashed');
  near.points([[0, 0.7], [0, 1], [3.5, 1]], 'f dashed');
  near.points([[0, LIMIT], [3.5, LIMIT]], 'c dashed');
  svg.add('text', { x: 350, y: near.Y(LIMIT) - 6, class: 'end c' }, '1.18');
  svg.add('text', { x: 29, y: near.Y(1) + 4, class: 'end' }, '1');
  svg.add('text', { x: 350, y: 184, class: 'end' }, 'this frame, stretched');
  const curve = all.points([[0, 0]], 'e bold'), close = near.points([[0, 0]], 'e bold');
  const top = near.inside.add('circle', { r: 5, class: 'c dot' });
  const grip = [svg.add('circle', { r: 8, class: 'c grip' }), svg.add('circle', { r: 14, class: 'c halo' })];
  const list = (from, to, count) => Array.from({ length: count + 1 }, (_, i) => { const v = from + (to - from) * i / count; return [v, sum(v)]; });

  stage.drawn(() => {
    const p = peak();
    curve.redo(list(-0.5, 2, 120 + m * 12));
    // The magnifier goes along with the peak: its window is always 3.5 times as wide as the peak's distance.
    close.redo(list(0, 3.5 * p, 120).map(([v, w]) => [v / p, w]));
    svg.set(frame, { x: all.X(0), width: Math.min(all.right, all.X(3.5 * p)) - all.X(0), y: all.Y(1.35), height: all.Y(0.7) - all.Y(1.35) });
    svg.set(top, { cx: near.X(1), cy: near.Y(sum(p)) });
    for (const e of grip) svg.set(e, { cx: all.X(p), cy: all.Y(sum(p)) });
  });
  stage.numbers(() => `${m} ${m > 1 ? 'sines' : 'sine'} | [c:point] at x ≈ ${say(peak())}, height ≈ ${say(sum(peak()))}`);
  const take = (k) => { m = Math.round(limit(k, 1, MOST)); };
  stage.handle({
    at: () => [all.X(peak()), all.Y(sum(peak()))], way: 'sideways', to: (x) => take(Math.PI / 2 / Math.max(all.xAt(x), 0.01)),
    axes: [{ label: 'How many sines are added', min: 1, max: MOST, step: 1, get: () => m, set: take, say: (n) => `${n} sines` }],
  });
  stage.choice({ label: 'How the sines are added', options: ['All in full', 'Upper ones weaker'], get: () => fade, set: (i) => { fade = i; } });
  return {
    checks: { close: () => !fade && m >= 20, soft: () => fade === 1 && m >= 10 },
    solve: { close: () => { fade = 0; m = 24; stage.update(); }, soft: () => { fade = 1; m = Math.max(m, 24); stage.update(); } },
  };
});
