// The last digit of powers: ten digits in a circle, and a point that is pulled to the last digit of each next power. The way always
// closes after a few steps, and the exponents beside a digit are those with the same remainder.
visual('math-rem-last-digits', (stage) => {
  const X = 180, Y = 150, R = 112, MOST = 12;
  let factor = 7, path = [1], drag = null, wrong = ''; // path: the last digits of factor to the power 0, 1, 2 …
  const n = () => path.length - 1, here = () => path.at(-1), next = () => here() * factor % 10;
  const place = (d, r = R) => { const a = d / 10 * TAU - Math.PI / 2; return [X + r * Math.cos(a), Y + r * Math.sin(a)]; };
  const step = () => { wrong = ''; if (n() < MOST) path.push(next()); };
  const reset = (f = factor) => { factor = f; path = [1]; wrong = ''; };
  /** The digit at a place, or −1. */
  const digitAt = (x, y) => Array.from({ length: 10 }, (_, d) => d).findIndex((d) => { const [u, v] = place(d); return Math.hypot(u - x, v - y) < 32; });
  function drop({ x, y }) {
    const d = digitAt(x, y);
    if (d < 0 || (d === here() && d !== next())) return; // put back, or dropped beside the digits
    if (d === next()) step();
    else if (n() < MOST) wrong = `${here()} · ${factor} = ${here() * factor}. Go to its last digit`;
  }

  const svg = stage.svg(360, 302, 'The digits 0 to 9 in a circle, with arrows from the last digit of a power to that of the next one');
  svg.add('circle', { cx: X, cy: Y, r: R, class: 'grid' });
  const arrows = svg.group(), digits = Array.from({ length: 10 }, (_, d) => {
    const [x, y] = place(d), [u, v] = place(d, R + 23), side = Math.abs(u - X) < 20 ? 'middle' : u < X ? 'end' : '';
    return { ring: svg.add('circle', { cx: x, cy: y, r: 16 }), word: svg.add('text', { x, y: y + 6, class: 'strong middle', style: 'stroke:none' }, d), list: svg.add('text', { x: u, y: v + (v > Y + 90 ? 11 : v < Y - 90 ? 0 : 5), class: `b ${side}` }) };
  });
  const line = svg.add('line', { class: 'e dashed bold' }), halo = svg.add('circle', { r: 21, class: 'e halo' }), grip = svg.add('circle', { r: 16, class: 'e grip' }), value = svg.add('text', { class: 'on middle', style: 'font-size:15px' });
  const at = () => (drag ? [drag.x, drag.y] : place(here()));
  stage.drawn(() => {
    arrows.clear();
    const seen = new Set();
    for (let i = 1; i < path.length; i++) {
      const [p, q] = [path[i - 1], path[i]], key = `${p} ${q}`, [x1, y1] = place(p), [x2, y2] = place(q);
      if (seen.has(key)) continue;
      seen.add(key);
      if (p === q) {
        // To itself: a small loop on the inside.
        const [u, v] = place(p, R - 26), a = Math.atan2(Y - y1, X - x1), side = (s, r) => `${round(u + r * Math.cos(a + s), 1)} ${round(v + r * Math.sin(a + s), 1)}`;
        arrows.add('path', { d: `M${side(-2.2, 12)}A12 12 0 1 1 ${side(2.2, 12)}`, class: 'a bold' });
        continue;
      }
      const l = Math.hypot(x2 - x1, y2 - y1), [u, v] = [(x2 - x1) / l * 21, (y2 - y1) / l * 21];
      arrows.arrow('a bold').to(x1 + u, y1 + v, x2 - u, y2 - v);
    }
    digits.forEach(({ ring, word, list }, d) => {
      const powers = path.map((v, i) => (v === d && i ? i : 0)).filter(Boolean), on = powers.length > 0;
      svg.set(ring, { class: on ? 'a' : 'f', style: `fill:${on ? 'color-mix(in srgb, var(--info) 30%, var(--card))' : 'var(--card)'}` });
      svg.show(word, drag || d !== here()); // the point has the digit on it
      svg.set(word, { class: `${on ? 'a' : 'f'} strong middle` });
      svg.set(list, {}, powers.length > 3 ? `${powers.slice(0, 2).join(', ')} …` : powers.join(', '));
    });
    const [x, y] = at(), [u, v] = place(here());
    svg.show(line, drag);
    svg.set(line, { x1: u, y1: v, x2: x, y2: y });
    for (const c of [halo, grip]) svg.set(c, { cx: x, cy: y });
    svg.set(value, { x, y: y + 5.5 }, here());
  });
  stage.numbers(() => {
    if (wrong) return wrong;
    const v = String(factor ** n());
    return `$${factor}^{\\b{${n()}}} = ${v.slice(0, -1)}\\a{${v.slice(-1)}}$${n() === MOST ? ' | it stops here' : ''}`;
  });
  stage.handle({
    at, to: (x, y) => { drag = { x: limit(x, 20, 340), y: limit(y, 20, 290) }; },
    axes: [{ label: 'Exponent', min: 0, max: MOST, step: 1, get: n, set: (v) => { wrong = ''; path = path.slice(0, v + 1); while (n() < v) step(); } }],
  });
  stage.again.push(() => { if (drag && !stage.held) { const d = drag; drag = null; drop(d); stage.update(); } });
  stage.stepper({ label: 'Factor', color: 'f', min: 2, max: 9, get: () => factor, set: reset });
  stage.buttons([['Next power', step], ['Start again', () => reset()]]);
  const run = (f, steps) => () => { reset(f); for (let i = 0; i < steps; i++) step(); stage.update(); };
  const show = (f, steps) => async (film) => { await film.set(1, f); for (let i = 0; i < steps; i++) await film.press('Next power', 0.2); };
  return {
    checks: {
      loop: () => factor === 7 && n() >= 4, stay: () => n() >= 3 && path.slice(1).every((d) => d === factor),
      two: () => n() >= 3 && path[3] === path[1] && path[2] !== path[1],
    },
    solve: { loop: run(7, 4), stay: run(5, 3), two: run(9, 3) },
    film: {
      loop: async (film) => { for (const d of [7, 9, 3, 1]) await film.move(at(), place(d), 0.6); },
      stay: show(5, 3), two: show(9, 3),
    },
  };
});
