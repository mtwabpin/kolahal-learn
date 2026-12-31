// Concentration: a glass whose surface a finger moves. Up pours water in, down pours some of the drink away. A second
// glass stands beside it, to compare.
visual('chemistry-per-liter', (stage) => {
  const MOST = 500, LEAST = 50, OTHER = { sugar: 16, volume: 200 };
  const mine = { sugar: 24, volume: 200 };
  let start = null; // how it was when the finger came
  const strength = ({ sugar, volume }) => sugar / volume * 1000;
  /** The glass after its surface went from one volume to another: water comes in alone, but leaves with its sugar. */
  const moved = (from, volume) => ({ volume, sugar: volume < from.volume ? from.sugar * volume / from.volume : from.sugar });
  function pour(volume) {
    const v = limit(snap(volume, 25), LEAST, MOST);
    if (stage.held) start ??= { ...mine };
    Object.assign(mine, moved(start ?? { ...mine }, v));
  }

  const FLOOR = 262, PER = 0.47, WIDE = 122, Y = (v) => FLOOR - v * PER;
  const svg = stage.svg(360, 290, 'Two glasses with a sweet drink. In each, dots show the sugar');
  function glass(x, name) {
    const liquid = svg.add('rect', { x, width: WIDE, rx: 6, class: 'c plain' }), dots = svg.group();
    svg.add('path', { d: `M${x} ${Y(MOST) - 8}V${FLOOR - 6}q0 6 6 6h${WIDE - 12}q6 0 6 -6V${Y(MOST) - 8}`, class: 'f bold' });
    for (let v = 100; v <= MOST; v += 100) {
      svg.add('line', { x1: x + WIDE - 9, x2: x + WIDE, y1: Y(v), y2: Y(v), class: 'f' });
      svg.add('text', { x: x + WIDE + 6, y: Y(v) + 4 }, v);
    }
    svg.add('text', { x: x + WIDE / 2, y: FLOOR + 20, class: 'middle strong' }, name);
    return (what) => {
      const top = Y(what.volume), tall = FLOOR - top;
      svg.set(liquid, { y: top, height: tall, style: `fill:var(--c);fill-opacity:${round(limit(0.06 + strength(what) / 420, 0, 0.6), 3)}` });
      dots.clear();
      // Spread evenly without order, for any number of them, over the height there is.
      for (let i = 1; i <= Math.round(what.sugar); i++) {
        dots.add('circle', { cx: x + 9 + (i * 0.7549) % 1 * (WIDE - 24), cy: top + 9 + (0.16 + i * 0.5698) % 1 * Math.max(tall - 17, 1), r: 4.5, class: 'c dot', style: 'stroke-width:1' });
      }
    };
  }
  const left = glass(18, 'yours'), right = glass(202, 'to compare');
  const surface = svg.add('line', { x1: 18, x2: 18 + WIDE, class: 'a heavy' });
  const halo = svg.add('circle', { cx: 79, r: 14, class: 'a halo' }), grip = svg.add('circle', { cx: 79, r: 8, class: 'a grip' });
  stage.drawn(() => {
    if (!stage.held) start = null;
    left(mine);
    right(OTHER);
    const y = Y(mine.volume);
    svg.set(surface, { y1: y, y2: y });
    for (const e of [halo, grip]) svg.set(e, { cy: y });
  });
  stage.handle({
    at: () => [79, Y(mine.volume)], way: 'upright', to: (x, y) => pour((FLOOR - y) / PER),
    axes: [{ label: 'The surface of your drink', min: LEAST, max: MOST, step: 25, get: () => mine.volume, set: pour, say: (v) => `${v} mL` }],
  });
  stage.numbers(() => `yours: [c:${say(mine.sugar, 1)} g] in [a:${mine.volume} mL] | **${say(strength(mine), 0)} g/L** | to compare: **${strength(OTHER)} g/L**`);
  stage.stepper({ label: 'Sugar in yours, g', color: 'c', min: 0, max: 60, step: 4, get: () => mine.sugar, set: (v) => { mine.sugar = v; }, say: (v) => say(v, 1) });
  stage.buttons([['Start again', () => { start = null; Object.assign(mine, { sugar: 24, volume: 200 }); }]]);
  const same = () => !stage.held && Math.abs(strength(mine) - strength(OTHER)) < 0.5;
  const put = (sugar, volume) => () => { Object.assign(mine, { sugar, volume }); stage.update(); };
  return {
    checks: { weaker: () => same() && mine.volume === 300, less: () => same() && mine.volume === 150, large: () => same() && mine.volume === MOST },
    solve: { weaker: put(24, 300), less: put(12, 150), large: put(40, 500) },
  };
});
