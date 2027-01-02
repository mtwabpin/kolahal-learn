// An oven that costs 480 coins and is worth less each year. The finger pulls the end of its stairs: how many years, and what is left then.
visual('economy-books-less', (stage) => {
  const COST = 480, LEAST = 40;
  let years = 4, left = 0, how = 0; // how: 0 the same coins each year, 1 the same share of what is left
  const rest = () => (how ? Math.max(left, LEAST) : left), share = () => 1 - (rest() / COST) ** (1 / years);
  /** What it is worth in the books after k years. */
  const worth = (k) => (how ? COST * (1 - share()) ** k : COST - (COST - rest()) * k / years), cost = (k) => worth(k - 1) - worth(k);

  const svg = stage.svg(360, 296, 'The worth of an oven over the years, as stairs going down. Each step is the cost of one year');
  const plot = stage.plot({ svg, x: [0, 8], y: [0, 500], box: [40, 14, 352, 252], yStep: 120, numbers: false }), { X, Y } = plot;
  for (const v of [0, 120, 240, 360, 480]) svg.add('text', { x: 32, y: Y(v) + 5, class: 'end' }, v);
  for (let k = 1; k <= 8; k++) svg.add('text', { x: X(k - 0.5), y: 284, class: 'middle' }, k);
  svg.add('text', { x: 32, y: 284, class: 'end' }, 'year');
  const shapes = svg.group(), halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  stage.drawn(() => {
    shapes.clear();
    for (let k = 1; k <= years; k++) {
      const top = Y(worth(k - 1)), low = Y(worth(k)), x = X(k - 1), wide = X(1) - X(0);
      shapes.add('rect', { x, y: low, width: wide, height: Math.max(0, Y(0) - low), class: 'a area plain', style: 'fill-opacity:.16' });
      shapes.add('rect', { x: x + 1, y: top, width: wide - 2, height: Math.max(1, low - top), rx: 3, class: 'c area' });
      if (low - top > 17 && !(k === years && low - top < 40)) shapes.add('text', { x: x + wide / 2, y: k === years ? top + 17 : (top + low) / 2 + 5, class: 'middle', style: 'stroke:none;fill:var(--text)' }, Math.round(cost(k)));
    }
    for (const e of [halo, grip]) svg.set(e, { cx: X(years), cy: Y(rest()) });
  });
  const setYears = (v) => { years = limit(Math.round(v), 2, 8); }, setLeft = (v) => { left = limit(snap(v, 20), how ? LEAST : 0, 240); };
  stage.handle({
    at: () => [X(years), Y(rest())], to: (x, y) => { setYears(plot.xAt(x)); setLeft(plot.yAt(y)); },
    axes: [{ label: 'Years of use', min: 2, max: 8, step: 1, get: () => years, set: setYears }, { label: 'What it is worth at the end, in coins', min: 0, max: 240, step: 20, get: rest, set: setLeft }],
  });
  stage.numbers(() => `${years} years, then worth [a:${rest()}] | ${how ? `each year [c:${is(share() * 100, 0).replace('= ', '')}%] of what is left` : `each year [c:${is(cost(1), 1).replace('= ', '')} coins]`}`);
  stage.choice({ label: 'How the loss is spread', options: ['Same coins', 'Same share'], get: () => how, set: (i) => { how = i; } });
  const at = (n, r, h) => () => !stage.held && years === n && rest() === r && how === h, set = (n, r, h) => () => { [years, left, how] = [n, r, h]; stage.update(); };
  return { checks: { six: at(6, 0, 0), worth: at(6, 120, 0), share: at(6, 120, 1) }, solve: { six: set(6, 0, 0), worth: set(6, 120, 0), share: set(6, 120, 1) } };
});
