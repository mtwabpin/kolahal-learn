// The cover-up method: cover one factor below the line, go to its pole, and read the number that stands over it. Both numbers give the function of time.
visual('engineering-math-laplace-cover', (stage) => {
  // F(s) = (s + 5)/((s + 1)(s + 3)), with a factor left out when it is covered.
  const POLES = [-1, -3];
  let cover = 0, s = 0.5;
  const found = [null, null];
  const F = (x, c = cover) => (x + 5) / ((c === 1 ? 1 : x + 1) * (c === 2 ? 1 : x + 3));
  const there = () => cover > 0 && Math.abs(s - POLES[cover - 1]) < 0.01;

  const svg = stage.svg(360, 328, 'A fraction with two factors below the line, its curve over s, and the function of time that is made from it');
  const left = svg.add('text', { x: 84, y: 32, class: 'strong end' });
  svg.add('text', { x: 170, y: 20, class: 'strong middle' }, 's + 5');
  svg.add('path', { d: 'M96 28H244', class: 'f' });
  const lids = [134, 206].map((x, i) => { svg.add('text', { x, y: 46, class: 'strong middle' }, `(s + ${i ? 3 : 1})`); return svg.add('rect', { x: x - 30, y: 31, width: 60, height: 21, rx: 6, class: 'b dot' }); });
  const now = svg.add('text', { x: 352, y: 32, class: 'strong end' });
  const plot = stage.plot({ svg, x: [-5, 1], y: [-4, 6], box: [28, 62, 352, 206], xStep: 1, yStep: 2, xSay: (v) => (v === 1 ? '' : say(v)) });
  const walls = POLES.map((p) => plot.inside.add('line', { x1: plot.X(p), x2: plot.X(p), y1: plot.top, y2: plot.bottom, class: 'c dashed' }));
  const curve = plot.curve((x) => F(x), 'e bold');
  const grip = [svg.add('circle', { r: 8, class: 'e grip' }), svg.add('circle', { r: 14, class: 'e halo' })];
  const time = stage.plot({ svg, x: [0, 4], y: [-1.2, 2.2], box: [28, 224, 352, 322], xStep: 1, yStep: 1, xSay: (v) => (v > 2 ? '' : `${v} s`), ySay: (v) => (v === 2 || v === -1 ? say(v) : '') });
  const parts = [['a', -1], ['b', -3]].map(([c, p], i) => ({ line: time.curve((t) => F(p, i + 1) * Math.exp(p * t), `${c} bold`), word: svg.add('text', { x: 350, y: 240 + i * 20, class: `end ${c}` }, i ? '−e' : '2e') }));
  // The exponent is raised: a small text in the text.
  parts.forEach(({ word }, i) => word.append(svg.add('tspan', { dy: -5, style: 'font-size:11px' }, i ? '−3t' : '−t')));
  const whole = time.curve((t) => 2 * Math.exp(-t) - Math.exp(-3 * t), 'd heavy'), sum = svg.add('text', { x: 350, y: 318, class: 'end d strong' }, 'y(t), the sum');
  const wait = svg.add('text', { x: 190, y: 262, class: 'middle' }, 'the parts over time come here');
  const place = () => { const v = F(s); return [plot.X(s), plot.Y(limit(Number.isFinite(v) ? v : 6, -4, 6))]; };

  stage.drawn(() => {
    if (there()) found[cover - 1] = round(F(s), 6);
    svg.set(left, {}, cover ? 'the rest' : 'F(s) =');
    lids.forEach((l, i) => svg.show(l, cover === i + 1));
    walls.forEach((w, i) => svg.show(w, cover !== i + 1));
    curve.redo((x) => F(x));
    const v = F(s);
    svg.set(now, { class: `strong end ${there() ? (cover === 1 ? 'a' : 'b') : 'e'}` }, Number.isFinite(v) ? is(v) : 'no value');
    for (const e of grip) svg.set(e, { cx: place()[0], cy: place()[1] });
    parts.forEach(({ line, word }, i) => {
      const on = found[i] !== null;
      svg.show(line.e, on);
      svg.show(word, on);
    });
    const both = found[0] !== null && found[1] !== null;
    svg.show(whole.e, both);
    svg.show(sum, both);
    svg.show(wait, found[0] === null && found[1] === null);
  });
  stage.numbers(() => `s = ${say(s, 1)} | ${cover ? 'the rest' : 'F(s)'} ${Number.isFinite(F(s)) ? is(F(s)) : 'has no value here'}`);
  const go = (v) => { s = snap(limit(v, -4.9, 1), 0.1); };
  stage.handle({ at: place, way: 'sideways', to: (x) => go(plot.xAt(x)), axes: [{ label: 's', min: -4.9, max: 1, step: 0.1, get: () => s, set: go }] });
  stage.choice({ label: 'What is covered', options: ['No cover', 's + 1', 's + 3'], get: () => cover, set: (i) => { cover = i; } });
  const solve = (c) => () => { cover = c; go(POLES[c - 1]); stage.update(); };
  return { checks: { one: () => cover === 1 && there(), three: () => cover === 2 && there() }, solve: { one: solve(1), three: solve(2) } };
});
