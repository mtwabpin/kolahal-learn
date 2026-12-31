// Where things are on a screen: two lines of code put a sun and a fish on it. A finger pulls the numbers in the code, or the things themselves.
visual('programming-screen-places', (stage) => {
  const W = 360, H = 324, LEFT = 36, TOP = 20, WIDE = 300, HIGH = 200, SEA = 100; // the screen is as large in the drawing as in the program
  const sun = { x: 60, y: 160, size: 20 }, fish = { x: 200, y: 50, size: 25 };
  let last = sun; // the thing that was moved last has its two distances drawn

  const svg = stage.svg(W, H, 'A screen with a sun and a fish on it, and below it the two lines of code that draw them');
  const rulers = svg.group(), cut = svg.add('clipPath', { id: 'screen-places-cut' });
  cut.append(svg.add('rect', { x: LEFT, y: TOP, width: WIDE, height: HIGH, rx: 6 }));
  const screen = svg.group({ 'clip-path': 'url(#screen-places-cut)' });
  screen.add('rect', { x: LEFT, y: TOP, width: WIDE, height: HIGH, class: 'a plain', style: 'fill:var(--c);fill-opacity:.1' });
  const sky = screen.group();
  const wave = `M${LEFT} ${TOP + SEA}${'q12.5 -7 25 0t25 0'.repeat(6)}`;
  screen.add('path', { d: `${wave}V${TOP + HIGH}H${LEFT}Z`, class: 'a area plain' });
  screen.add('path', { d: wave, class: 'a' });
  const sea = screen.group(), guides = svg.group(), code = svg.group();
  svg.add('rect', { x: LEFT, y: TOP, width: WIDE, height: HIGH, rx: 6, class: 'axis' });
  for (const x of [0, 100, 200, 300]) {
    rulers.add('line', { x1: LEFT + x, x2: LEFT + x, y1: TOP - 5, y2: TOP });
    rulers.add('text', { x: LEFT + x, y: TOP - 8, class: 'middle' }, x);
  }
  for (const y of [100, 200]) {
    rulers.add('line', { x1: LEFT - 5, x2: LEFT, y1: TOP + y, y2: TOP + y });
    rulers.add('text', { x: LEFT - 8, y: TOP + y + 4, class: 'end' }, y);
  }

  const MONO = 'font-family:var(--mono);font-variant-ligatures:none;stroke:none;fill:var(--text);font-size:15px;white-space:pre';
  const ruler = code.add('text', { style: MONO }, 'mmmmmmmmmm'), CHAR = ruler.getComputedTextLength() / 10 || 9; // each theme has a mono font of its own
  ruler.remove();
  const written = []; // what puts each number of the code anew
  let pulled = null; // what the number under a finger was before
  /** A line of code at [y]. A part is a text, or a number to pull sideways: { color, label, min, max, step, px, get, set }, a step for each px. */
  function line(y, ...parts) {
    let x = 10;
    for (const part of parts) {
      if (typeof part === 'string') {
        const blank = part.length - part.trimStart().length;
        code.add('text', { x: x + blank * CHAR, y: y + 5, style: MONO }, part.trim());
        x += part.length * CHAR;
        continue;
      }
      const at = part.at = [x + 26, y], { min, max, step = 1, px = 8, get, set } = part;
      code.add('rect', { x: x + 2, y: y - 15, width: 48, height: 30, rx: 10, class: `${part.color} area` });
      code.add('path', { d: `M${x + 9} ${y - 3}l-3 3l3 3M${x + 43} ${y - 3}l3 3l-3 3`, class: part.color });
      const text = code.add('text', { x: x + 26, y: y + 5, class: 'middle', style: `${MONO};font-weight:700` });
      written.push(() => svg.set(text, {}, get()));
      stage.handle({
        at: () => at, way: 'sideways',
        to: (to) => { pulled ??= get(); set(limit(pulled + Math.round((to - at[0]) / px) * step, min, max)); },
        axes: [{ label: part.label, min, max, step, get, set }],
      });
      x += 52;
    }
  }
  /** For the film: a finger pulls a number of the code to [goal]. */
  const pull = (film, { at: [x, y], step = 1, px = 8, get }, goal) => film.move([x, y], [x + (goal - get()) / step * px, y], 1);
  /** The three numbers of a thing in its line of the code. */
  const numbers = (thing, name) => {
    const one = (key, more) => ({ label: `${name}: ${more.words}`, get: () => thing[key], set: (v) => { thing[key] = v; last = thing; }, ...more });
    return [one('x', { words: 'x, from the left', color: 'e', min: 0, max: WIDE, step: 10, px: 7 }), one('y', { words: 'y, from the top', color: 'd', min: 0, max: HIGH, step: 10, px: 7 }), one('size', { words: 'size', color: 'f', min: 10, max: 60, step: 5 })];
  };
  const S = numbers(sun, 'sun'), F = numbers(fish, 'fish');
  for (const thing of [sun, fish]) {
    stage.handle({
      at: () => [LEFT + thing.x, TOP + thing.y],
      to: (x, y) => { thing.x = limit(snap(x - LEFT, 10), 0, WIDE); thing.y = limit(snap(y - TOP, 10), 0, HIGH); last = thing; },
      axes: [{ label: `${thing === sun ? 'Sun' : 'Fish'} across`, min: 0, max: WIDE, step: 10, get: () => thing.x, set: (v) => { thing.x = v; last = thing; } },
        { label: `${thing === sun ? 'Sun' : 'Fish'} down`, min: 0, max: HIGH, step: 10, get: () => thing.y, set: (v) => { thing.y = v; last = thing; } }],
    });
  }
  line(254, 'sun(', S[0], ', ', S[1], ', ', S[2], ')');
  line(302, 'fish(', F[0], ', ', F[1], ', ', F[2], ')');

  function draw() {
    if (!stage.held) pulled = null;
    for (const write of written) write();
    sky.clear();
    sea.clear();
    guides.clear();
    // A sun under water is behind the water, so it looks wet.
    const sx = LEFT + sun.x, sy = TOP + sun.y, s = sun.size;
    const rays = Array.from({ length: 12 }, (_, k) => { const a = k / 12 * TAU, p = (r) => `${round(sx + r * Math.cos(a), 1)} ${round(sy + r * Math.sin(a), 1)}`; return `M${p(s * 1.25)}L${p(s * 1.6)}`; });
    sky.add('path', { d: rays.join(''), class: 'b bold' });
    sky.add('circle', { cx: sx, cy: sy, r: s, class: 'b solid plain' });
    const f = sea.group({ transform: `translate(${LEFT + fish.x} ${TOP + fish.y}) scale(${fish.size / 20})` });
    f.add('path', { d: 'M-15 0L-29 -11Q-24 0 -29 11Z', class: 'c solid plain' });
    f.add('path', { d: 'M-3 -10Q3 -19 11 -8Z', class: 'c solid plain' });
    f.add('ellipse', { cx: 0, cy: 0, rx: 20, ry: 12, class: 'c solid plain' });
    f.add('circle', { cx: 11, cy: -3, r: 3.4, class: 'plain', style: 'fill:var(--card)' });
    f.add('circle', { cx: 12, cy: -3, r: 1.6, class: 'plain', style: 'fill:var(--text)' });
    const x = LEFT + last.x, y = TOP + last.y;
    guides.add('line', { x1: LEFT, x2: x, y1: y, y2: y, class: 'e bold' });
    guides.add('line', { x1: x, x2: x, y1: TOP, y2: y, class: 'd bold' });
    guides.add('circle', { cx: x, cy: y, r: 4, class: 'dot' });
  }
  stage.drawn(draw);
  stage.numbers(() => `The ${last === sun ? 'sun' : 'fish'}: [e:${last.x} across], [d:${last.y} down]`);
  const is2 = (thing, x, y) => thing.x === x && thing.y === y;
  const put = (thing, x, y) => { Object.assign(thing, { x, y }); last = thing; };
  return {
    checks: { swap: () => sun.y <= 70 && fish.y >= 130, middle: () => is2(fish, 150, 100), corner: () => is2(sun, 300, 0) },
    solve: {
      swap: () => { put(sun, 60, 50); put(fish, 200, 150); stage.update(); },
      middle: () => { put(fish, 150, 100); stage.update(); },
      corner: () => { put(sun, 300, 0); stage.update(); },
    },
    film: {
      swap: async (film) => { await pull(film, S[1], 50); await pull(film, F[1], 150); },
      middle: async (film) => { await pull(film, F[0], 150); await pull(film, F[1], 100); },
      corner: async (film) => { await pull(film, S[1], 0); await pull(film, S[0], 300); },
    },
  };
});
