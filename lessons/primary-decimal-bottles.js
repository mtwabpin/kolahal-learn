// Ten parts of one: three bottles of a liter, each with ten lines. What is in them is a decimal number.
visual('primary-decimal-bottles', (stage) => {
  const X = [44, 150, 256], WIDE = 76, FOOT = 222, TENTH = 17, WORDS = ['no bottle', '1 bottle', '2 bottles', '3 bottles'];
  let v = 3, here = 0; // tenths of a liter, and the bottle that the finger is at
  const setV = (n) => { v = limit(Math.round(n), 0, 30); here = Math.max(0, Math.ceil(v / 10) - 1); };
  const grip = () => [X[here] + WIDE, FOOT - (v - here * 10) * TENTH];

  const svg = stage.svg(360, 254, 'Three bottles of 1 liter, each with ten lines');
  const water = X.map((x) => ({ body: svg.add('path', {}), parts: svg.group() }));
  X.forEach((x) => {
    svg.add('path', { d: `M${x + 24} 14h28v14q0 9 12 12q12 4 12 12V${FOOT - 6}q0 6 -6 6H${x + 6}q-6 0 -6 -6V52q0 -8 12 -12q12 -3 12 -12Z`, class: 'bold', style: 'stroke:var(--text)' });
    svg.add('text', { x: x + WIDE / 2, y: FOOT + 22, class: 'middle strong' }, '1 L');
  });
  // How much one part is, beside the first bottle.
  svg.add('path', { d: `M${X[0] - 5} ${FOOT}h-5v${-TENTH}h5`, class: 'b' });
  svg.add('text', { x: X[0] - 14, y: FOOT - TENTH / 2 + 5, class: 'b strong end' }, '0.1');
  const mark = svg.group({ class: 'b' });
  mark.add('circle', { r: 14, class: 'halo' });
  mark.add('circle', { r: 8, class: 'grip' });
  stage.drawn(() => {
    X.forEach((x, i) => {
      const n = limit(v - i * 10, 0, 10), y = FOOT - n * TENTH, { body, parts } = water[i];
      svg.set(body, { d: n ? `M${x} ${y}h${WIDE}V${FOOT - 6}q0 6 -6 6H${x + 6}q-6 0 -6 -6Z` : '', class: `${n === 10 ? 'a' : 'b'} area plain`, style: 'fill-opacity:.45' });
      parts.clear();
      // The ten lines. A full bottle counts as one, so its lines fade.
      for (let k = 1; k <= 10; k++) parts.add('line', { x1: x, x2: x + (k % 5 ? 26 : WIDE), y1: FOOT - k * TENTH, y2: FOOT - k * TENTH, class: n === 10 ? 'a' : n >= k ? 'b bold' : 'f', style: n === 10 ? 'stroke-opacity:.4' : '' });
      if (n === 10) parts.add('text', { x: x + WIDE / 2, y: FOOT - 78, class: 'a strong middle', style: 'font-size:34px' }, 1);
    });
    mark.root.setAttribute('transform', `translate(${grip().join(' ')})`);
  });
  const line = stage.numbers(() => {
    const [whole, tenths] = [Math.floor(v / 10), v % 10], sum = [whole ? `\\a{${whole}}` : '', tenths || !whole ? `\\b{\\frac{${tenths}}{10}}` : ''].filter(Boolean).join(' + ');
    return `[a:${whole}].[b:${tenths}] L | $= ${sum}$`;
  });
  line.style.cssText += 'font-size:24px;line-height:58px;column-gap:10px';
  stage.handle({
    at: grip,
    to: (x, y) => { here = limit(Math.round((x - WIDE - X[0]) / 106), 0, 2); v = here * 10 + limit(Math.round((FOOT - y) / TENTH), 0, 10); },
    axes: [{ label: 'Water, in tenths of a liter', min: 0, max: 30, step: 1, get: () => v, set: setV, say: () => `${(v / 10).toFixed(1)} liters, ${WORDS[Math.floor(v / 10)]} full` }],
  });
  const set = (n) => () => { setV(n); stage.update(); };
  return { checks: { seven: () => v === 7, one: () => v === 10, more: () => v === 24 }, solve: { seven: set(7), one: set(10), more: set(24) } };
});
