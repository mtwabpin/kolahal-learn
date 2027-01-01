// A fraction counts steps on the line of numbers, and goes on past 1: a paper strip is pulled longer, a quarter or a third at a time.
visual('primary-fractions-past-one', (stage) => {
  const X0 = 22, UNIT = 104, WHOLES = 3, TOP = 24, HIGH = 46, LINE = 92, PARTS = [4, 3];
  let which = 0, steps = 1;
  const parts = () => PARTS[which], X = (v) => X0 + v * UNIT, whole = () => Math.floor(steps / parts()), rest = () => steps % parts();
  const start = (i) => { [which, steps] = [i, 1]; }, set = (n) => { steps = limit(Math.round(n), 1, WHOLES * parts()); };

  const svg = stage.svg(360, 166, 'A strip of paper over a line from 0 to 3. Its end is at a fraction');
  const fixed = svg.group(), strip = svg.group(), stem = svg.add('line', { y1: TOP + HIGH, y2: LINE, class: 'e' }), grip = svg.group();
  grip.add('circle', { r: 14, class: 'e halo', style: 'fill:var(--card);fill-opacity:.7' });
  grip.add('circle', { r: 8, class: 'e grip' });
  stage.drawn(() => {
    fixed.clear();
    strip.clear();
    fixed.add('line', { x1: X0, x2: X(WHOLES), y1: LINE, y2: LINE, class: 'axis bold' });
    for (let k = 0; k <= WHOLES * parts(); k++) {
      const main = k % parts() === 0, x = X(k / parts());
      fixed.add('line', { x1: x, x2: x, y1: LINE - (main ? 7 : 4), y2: LINE + (main ? 7 : 4), class: main ? 'axis bold' : 'axis' });
    }
    const end = X(steps / parts());
    for (let n = 0; n <= WHOLES; n++) fixed.add('text', { x: X(n), y: LINE + 25, class: 'strong middle', style: '--c:var(--text)' }, n);
    for (let k = 0; k < steps; k++) {
      const c = k < whole() * parts() ? 'a' : 'b';
      strip.add('rect', { x: X(k / parts()), y: TOP, width: UNIT / parts(), height: HIGH, class: `${c} area` });
      if (k < steps - 1) strip.add('text', { x: X((k + 0.5) / parts()), y: TOP + 29, class: `${c} strong middle`, style: 'stroke:none' }, k + 1); // the grip is over the last one
    }
    // Each whole has one frame around it.
    for (let n = 0; n < whole(); n++) strip.add('rect', { x: X(n), y: TOP, width: UNIT, height: HIGH, class: 'a heavy' });
    if (rest()) strip.add('rect', { x: X(whole()), y: TOP, width: rest() / parts() * UNIT, height: HIGH, class: 'b heavy' });
    // The name of the place where the strip ends, under the line.
    strip.add('text', { x: end, y: LINE + 46, class: 'strong middle e' }, steps);
    strip.add('line', { x1: end - 9, x2: end + 9, y1: LINE + 51, y2: LINE + 51, class: 'e bold' });
    strip.add('text', { x: end, y: LINE + 67, class: 'strong middle e' }, parts());
    svg.set(stem, { x1: end, x2: end });
    svg.set(grip.root, { transform: `translate(${end} ${TOP + HIGH / 2})` });
  });
  stage.numbers(() => {
    const f = `\\e{\\frac{${steps}}{${parts()}}}`, name = ['quarter', 'third'][which];
    return `${steps} ${name}${steps > 1 ? 's' : ''} | $${f}${whole() ? ` = ${`\\a{${whole()}}`}${rest() ? `\\b{\\frac{${rest()}}{${parts()}}}` : ''}` : ''}$`;
  });
  stage.handle({
    at: () => [X(steps / parts()), TOP + HIGH / 2], way: 'sideways', to: (x) => set((x - X0) / UNIT * parts()),
    axes: [{ label: 'Length of the strip, in parts', min: 1, max: 12, step: 1, get: () => steps, set, say: () => `${steps} of ${parts()} parts` }],
  });
  stage.choice({ label: 'The parts', options: ['Quarters', 'Thirds'], get: () => which, set: start });
  const to = (i, n) => () => { [which, steps] = [i, n]; stage.update(); };
  return {
    checks: { three: () => which === 0 && steps === 3, five: () => which === 0 && steps === 5, thirds: () => which === 1 && steps === 6 },
    solve: { three: to(0, 3), five: to(0, 5), thirds: to(1, 6) },
  };
});
