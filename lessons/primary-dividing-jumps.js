// The times table forward and backward: a frog jumps from 0 to 24 in equal jumps, and the same jumps back.
visual('primary-dividing-jumps', (stage) => {
  const END = 24, X0 = 20, U = 320 / END, LINE = 102, BACK = 136, JUMPS = [4, 6, 8];
  let which = 0, at = 0, back = false, home = false; // at: how many jumps from 0, back: on the way back, home: back at 0
  const jump = () => JUMPS[which], most = () => END / jump(), X = (jumps) => X0 + jumps * jump() * U, high = () => 22 + jump() * 4;
  const start = (i) => { [which, at, back, home] = [i, 0, false, false]; };
  function go(to) {
    at = limit(to, 0, most());
    if (home && at > 0.4) back = home = false; // a new round
    if (!back && at > most() - 0.03) [at, back] = [most(), true];
    if (back && at < 0.03) [at, home] = [0, true];
  }

  const svg = stage.svg(360, 200, 'A line of numbers from 0 to 24 with a frog on it. Its jumps forward are above the line, its jumps back below');
  const fixed = svg.group(), arcs = svg.group(), frog = svg.group();
  frog.add('circle', { cy: -13, r: 22, class: 'd halo' });
  frog.add('path', { d: 'M-15 -1Q-22 -8 -13 -13M15 -1Q22 -8 13 -13', class: 'd heavy' });
  frog.add('path', { d: 'M-15 -3C-16 -18 -9 -22 0 -22S16 -18 15 -3Q0 3 -15 -3Z', class: 'd dot' });
  for (const x of [-8, 8]) {
    frog.add('circle', { cx: x, cy: -22, r: 6, class: 'd dot' });
    frog.add('circle', { cx: x, cy: -23, r: 2, class: 'plain', style: 'fill:var(--card)' });
  }
  frog.add('path', { d: 'M-7 -10Q0 -5 7 -10', style: 'stroke:var(--card);stroke-width:2' });

  /** Jump [k], from the place where it begins to the part [p] of it. sign: −1 above the line, 1 below. */
  function arc(k, p, y, sign, className) {
    const a = X(k), wide = (X(k + 1) - a), h = 2 * high();
    // The first part of a quadratic curve is one too.
    arcs.add('path', { d: `M${a} ${y}Q${a + wide / 2 * p} ${y + sign * h * p} ${a + wide * p} ${y + sign * 2 * h * p * (1 - p)}`, class: className });
  }
  stage.drawn(() => {
    if (!stage.held) go(Math.round(at));
    fixed.clear();
    arcs.clear();
    fixed.add('line', { x1: X0, x2: X0 + 320, y1: LINE, y2: LINE, class: 'axis bold' });
    for (let n = 0; n <= END; n++) {
      const main = n % jump() === 0, x = X0 + n * U;
      fixed.add('line', { x1: x, x2: x, y1: LINE, y2: LINE + (main ? 9 : 5), class: main ? 'axis bold' : 'axis' });
      if (main) fixed.add('text', { x, y: LINE + 25, class: 'middle strong', style: '--c:var(--text)' }, n);
    }
    const there = back ? most() : at;
    for (let k = 0; k < there; k++) {
      const p = Math.min(1, there - k);
      arc(k, p, LINE - 3, -1, 'a bold');
      if (p > 0.97) arcs.add('text', { x: X(k + 0.5), y: LINE - 12, class: 'a strong middle' }, k + 1);
    }
    if (back) {
      for (let k = most() - 1; k >= 0 && k + 1 > at; k--) {
        const p = Math.min(1, k + 1 - at), wide = X(1) - X(0), h = high(), a = X(k + 1);
        arcs.add('path', { d: `M${a} ${BACK}Q${a - wide / 2 * p} ${BACK + 2 * h * 0.7 * p} ${a - wide * p} ${BACK + 4 * h * 0.7 * p * (1 - p)}`, class: 'b bold' });
        if (p > 0.97) arcs.add('text', { x: X(k + 0.5), y: BACK + 14, class: 'b strong middle' }, most() - k);
      }
    }
    const part = at - Math.floor(at);
    svg.set(frog.root, { transform: `translate(${X(at)} ${LINE - 4 - 4 * high() * part * (1 - part)})` });
  });
  stage.numbers(() => {
    const n = Math.floor(at + 0.03), gone = Math.floor(most() - at + 0.03), word = gone === 1 ? 'jump' : 'jumps', times = `$\\a{${back ? most() : n}} \\times ${jump()} = ${(back ? most() : n) * jump()}$`;
    return home ? `${times} | $24 \\div ${jump()} = \\b{${most()}}$` : back && gone ? `${times} | [b:${gone} ${word} back]` : times;
  });
  stage.handle({
    at: () => [X(at), LINE - 17], way: 'sideways', to: (x) => go((x - X0) / (jump() * U)),
    axes: [{ label: 'The frog, in jumps from 0', min: 0, max: 6, step: 1, get: () => at, set: go, say: () => `at ${Math.round(at * jump())}` }],
  });
  stage.choice({ label: 'How long a jump is', options: JUMPS.map((j) => `Jump ${j}`), get: () => which, set: start });
  const set = (i, ...state) => () => { [which, at, back, home] = [i, ...state]; stage.update(); };
  const pull = (film, from, to) => film.move([from, LINE - 17], [to, LINE - 17], 2.2);
  return {
    checks: { there: () => which === 0 && back, home: () => which === 0 && home, six: () => which === 1 && home },
    solve: { there: set(0, 6, true, false), home: set(0, 0, true, true), six: set(1, 0, true, true) },
    film: {
      there: (film) => pull(film, X0, 340), home: (film) => pull(film, 340, X0),
      six: async (film) => { await film.press('Jump 6', 0.1); await pull(film, X0, 340); await pull(film, 340, X0); },
    },
  };
});
