// Dividing a polynomial by x − a, laid as a rectangle, and the curve of the polynomial under it. The point at a slides along the curve:
// its height is what is left over by the division.
visual('math-poly-division-box', (stage) => {
  const P = [1, -3, -6, 8], FROM = -3, TO = 5, LEFT = 50, WIDE = 82, TOP = 24, TALL = 27;
  let a = -1;
  const found = new Set();
  const value = (x) => P.reduce((sum, c) => sum * x + c, 0);
  /** The quotient's three numbers, and the remainder: each is the next number of P, and a times the one before. */
  const divide = () => { const out = []; for (const c of P) out.push(c + a * (out.at(-1) ?? 0)); return { quotient: out.slice(0, 3), rest: out[3] }; };

  const svg = stage.svg(360, 328, 'A division laid as a rectangle, and the curve of the polynomial with a point on it');
  const text = (x, y, className) => svg.add('text', { x, y, class: `${className} middle` });
  const cols = [0, 1, 2].map((i) => LEFT + WIDE * i + WIDE / 2), rows = [0, 1].map((i) => TOP + TALL * i);
  const cells = rows.map((y) => cols.map((x) => {
    svg.add('rect', { x: x - WIDE / 2 + 1, y: y + 1, width: WIDE - 2, height: TALL - 2, rx: 4, class: 'd area plain', style: 'fill-opacity:.14' });
    return svg.add('text', { x, y: y + 19, class: 'middle', style: 'fill:var(--text);stroke:none' });
  }));
  const over = cols.map((x) => text(x, 17, 'd strong'));
  text(LEFT - 24, rows[0] + 19, 'a strong').textContent = 'x';
  const minus = text(LEFT - 24, rows[1] + 19, 'a strong');
  svg.add('rect', { x: LEFT + WIDE * 3 + 5, y: rows[1] + 1, width: 52, height: TALL - 2, rx: 4, class: 'c area plain' });
  const left = svg.add('text', { x: LEFT + WIDE * 3 + 31, y: rows[1] + 19, class: 'c strong middle', style: 'stroke:none' });
  text(LEFT + WIDE * 3 + 31, rows[0] + 19, 'c').textContent = 'left over';

  const plot = stage.plot({ svg, x: [-3.5, 5.5], y: [-30, 30], box: [12, 92, 348, 322], xStep: 1, yStep: 10, xName: 'x', numbers: false });
  for (let x = FROM; x <= TO; x++) if (x) svg.add('text', { x: plot.X(x), y: plot.Y(0) + 16, class: 'middle' }, say(x));
  for (const y of [-20, 20]) svg.add('text', { x: plot.X(0) - 6, y: plot.Y(y) + 4, class: 'end' }, say(y));
  plot.curve(value);
  const zeros = [-2, 1, 4].map((z) => [z, svg.add('circle', { cx: plot.X(z), cy: plot.Y(0), r: 6, class: 'd dot' })]);
  const height = svg.add('line', { class: 'c heavy' }), foot = svg.add('circle', { cy: plot.Y(0), r: 4, class: 'a dot' });
  const halo = svg.add('circle', { r: 14, class: 'a halo' }), grip = svg.add('circle', { r: 8, class: 'a grip' }), name = svg.add('text', { class: 'c strong' });

  /** One part of a sum: part(-4, 2) is "−4x²". */
  const part = (n, power) => (n || !power ? `${power && Math.abs(n) === 1 ? (n < 0 ? '−' : '') : say(n)}${n || !power ? ['', 'x', 'x²', 'x³'][power] : ''}` : '0');
  stage.drawn(() => {
    const { quotient, rest } = divide(), x = plot.X(a), y = plot.Y(rest);
    quotient.forEach((n, i) => {
      svg.set(over[i], {}, part(n, 2 - i));
      svg.set(cells[0][i], {}, part(n, 3 - i));
      svg.set(cells[1][i], {}, part(-a * n + 0, 2 - i));
    });
    svg.set(minus, {}, a ? `${a > 0 ? '−' : '+'} ${Math.abs(a)}` : '− 0');
    svg.set(left, {}, say(rest));
    for (const [z, dot] of zeros) svg.show(dot, found.has(z));
    svg.set(height, { x1: x, x2: x, y1: plot.Y(0), y2: y });
    svg.set(foot, { cx: x });
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
    // On the side of the point where the curve isn't: it rises to the right at both ends, and falls in the middle.
    const rising = a < 0 || a > 2;
    svg.set(name, { x: x + (rising ? 19 : -19), y: y + (a === FROM ? 5 : rising ? 18 : 20), class: `c strong${rising ? '' : ' end'}` }, say(rest));
    svg.show(name, rest !== 0);
  });
  stage.numbers(() => {
    const { rest } = divide(), by = a ? `x ${a < 0 ? '+' : '-'} ${Math.abs(a)}` : 'x - 0';
    return `$(x^3 - 3x^2 - 6x + 8) \\div (\\a{${by}})$ | ${rest ? `[c:left over: ${say(rest)}]` : 'nothing left over'} | the curve at [a:${say(a)}]: ${say(rest)}`;
  });
  // A zero counts as found when the point is let go on it, not when it only slides over it.
  const keep = () => { if (value(a) === 0) found.add(a); };
  const set = (v) => { a = limit(Math.round(v), FROM, TO); if (!stage.held) keep(); };
  stage.handle({ at: () => [plot.X(a), plot.Y(value(a))], to: (x) => set(plot.xAt(x)), way: 'sideways', axes: [{ label: 'The point a on the curve', min: FROM, max: TO, step: 1, get: () => a, set }] });
  return {
    checks: {
      ten: () => a === 3,
      none: () => value(a) === 0,
      all: () => { if (!stage.held && value(a) === 0 && !found.has(a)) { keep(); stage.draw(); } return found.size === 3; },
    },
    solve: {
      ten: () => { a = 3; stage.update(); }, none: () => { a = 4; keep(); stage.update(); },
      all: () => { for (const z of [-2, 4, 1]) { a = z; keep(); } stage.update(); },
    },
  };
});
