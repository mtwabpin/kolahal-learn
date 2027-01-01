// Vitamins: a finger pulls foods onto a plate, and five tanks fill, one for each thing the body needs a little of. Each food fills others.
visual('biology-food-tanks', (stage) => {
  const W = 360, H = 330, PLATE = 90, TANK = [202, 288];
  const NEEDS = [['A', 'eyes'], ['B12', 'nerves'], ['C', 'gums'], ['D', 'bones'], ['iron', 'blood']];
  // What one portion brings, as a share of what someone of 9 to 13 needs in a day, in the order of NEEDS.
  const FOODS = [
    ['bread', [0, 0, 0, 0, 0.25]], ['beef', [0, 1.3, 0, 0, 0.25]], ['orange', [0, 0, 1.55, 0, 0]], ['carrots', [1.6, 0, 0.15, 0, 0.05]],
    ['lentils', [0, 0, 0.05, 0, 0.8]], ['salmon', [0, 1.4, 0, 0.95, 0.05]], ['milk', [0.2, 0.7, 0, 0, 0]], ['sun', [0, 0, 0, 1, 0]],
  ];
  let on = FOODS.map(() => false), pulled = null; // pulled: the food under a finger, { i, x, y }

  const level = (k) => FOODS.reduce((sum, [, brings], i) => sum + (on[i] ? brings[k] : 0), 0), full = (k) => level(k) >= 0.945;

  // ---- The picture ----

  const svg = stage.svg(W, H, 'Eight things on a shelf, a plate below them, and five tanks that they fill');
  const mix = (part) => `fill:color-mix(in srgb, var(--c) ${part}%, var(--card))`;
  const place = (i, down) => [47 + (i % 4) * 88.7, (down ? 114 : 22) + Math.floor(i / 4) * 43];
  const plate = svg.add('rect', { x: 2, y: PLATE, width: W - 4, height: 92, rx: 15, class: 'f' });
  const hint = svg.add('text', { x: W / 2, y: PLATE + 51, class: 'middle' }, 'the plate');
  const X = (k) => 8 + k * 71;
  const tanks = NEEDS.map(([name, part], k) => {
    const c = 'e', frame = `M${X(k)} ${TANK[0]}V${TANK[1] - 8}q0 8 8 8h44q8 0 8 -8V${TANK[0]}`;
    const fill = svg.add('path', { class: `${c} plain`, style: mix(55) });
    const edge = svg.add('path', { d: frame, class: c, style: 'stroke-width:2.5' });
    svg.add('path', { d: `M${X(k)} ${TANK[0] + 6}h7m46 0h7`, class: 'f' }); // full
    const word = svg.add('text', { x: X(k) + 30, y: 250, class: 'middle', style: 'stroke:none;fill:var(--text)' });
    svg.add('text', { x: X(k) + 30, y: 306, class: 'strong middle' }, name);
    svg.add('text', { x: X(k) + 30, y: 322, class: 'middle' }, part);
    return { fill, edge, word };
  });
  const things = svg.group();
  const ICONS = {
    bread: (g) => g.add('path', { d: 'M-9 8V-1C-14 -4 -10 -9 0 -9S14 -4 9 -1V8Z', class: 'b solid plain' }),
    beef: (g) => { g.add('path', { d: 'M-10 1C-12 -8 2 -11 8 -6C13 -1 9 8 1 8C-4 8 -9 7 -10 1Z', class: 'c solid plain' }); g.add('circle', { cx: 3, cy: -1, r: 2.5, style: 'fill:var(--card);stroke:none' }); },
    orange: (g) => { g.add('circle', { r: 9, class: 'b solid plain' }); g.add('path', { d: 'M0 -9q5 -4 7 0q-4 2 -7 0', class: 'd solid plain' }); },
    carrots: (g) => { g.add('path', { d: 'M-5 -4H5L0 11Z', class: 'b solid plain' }); g.add('path', { d: 'M0 -4V-11M-1 -4L-5 -10M1 -4L5 -10', class: 'd bold' }); },
    lentils: (g) => { for (const [x, y] of [[-6, 4], [1, 5], [7, 2], [-3, -2], [4, -4]]) g.add('ellipse', { cx: x, cy: y, rx: 3.8, ry: 2.8, class: 'd solid', style: 'stroke:var(--card);stroke-width:1' }); },
    salmon: (g) => { g.add('path', { d: 'M-11 0C-5 -8 4 -7 7 -1L12 -6V6L7 1C4 7 -5 8 -11 0Z', class: 'a solid plain' }); g.add('circle', { cx: -6, cy: -1, r: 1.4, style: 'fill:var(--card);stroke:none' }); },
    milk: (g) => { g.add('path', { d: 'M-6 -2L-5 9H5L6 -2Z', style: 'fill:var(--text);stroke:none' }); g.add('path', { d: 'M-7 -9L-5 9H5L7 -9', style: 'stroke:var(--text);stroke-width:1.5' }); },
    sun: (g) => { g.add('circle', { r: 5, class: 'b solid plain' }); let d = ''; for (let k = 0; k < 8; k++) { const [c, s] = [Math.cos(k * TAU / 8), Math.sin(k * TAU / 8)]; d += `M${round(c * 7.5, 1)} ${round(s * 7.5, 1)}L${round(c * 11, 1)} ${round(s * 11, 1)}`; } g.add('path', { d, class: 'b bold' }); },
  };
  stage.drawn(() => {
    // Let go over the plate it lies there, above it is back on the shelf.
    if (pulled && !stage.held) { on[pulled.i] = pulled.y > PLATE - 4; pulled = null; }
    svg.show(hint, !on.some(Boolean));
    svg.set(plate, { style: `${mix(12)};stroke-width:${pulled && pulled.y > PLATE - 4 ? 3 : 1.5}` });
    things.clear();
    const list = FOODS.map((_, i) => i).sort((i, j) => (pulled?.i === i) - (pulled?.i === j));
    for (const i of list) {
      const [x, y] = pulled?.i === i ? [pulled.x, pulled.y] : place(i, on[i]), g = things.group({ transform: `translate(${round(x, 1)} ${round(y, 1)})` });
      g.add('rect', { x: -42, y: -18, width: 84, height: 36, rx: 12, class: 'e', style: `${mix(on[i] ? 26 : 10)};stroke-width:${on[i] || pulled?.i === i ? 2.5 : 1.2}` });
      ICONS[FOODS[i][0]](g.group({ transform: 'translate(-26 0)' }));
      g.add('text', { x: -10, y: 5, style: 'stroke:none;fill:var(--text)' }, FOODS[i][0]);
    }
    tanks.forEach(({ fill, edge, word }, k) => {
      const v = Math.min(1, level(k)), c = full(k) ? 'd' : 'e', high = (TANK[1] - TANK[0] - 6) * (full(k) ? 1 : v), inner = Math.min(8, high);
      svg.show(fill, v > 0);
      svg.set(fill, { class: `${c} plain`, d: `M${X(k)} ${TANK[1] - high}H${X(k) + 60}V${TANK[1] - inner}q0 ${inner} -8 ${inner}h-44q-8 0 -8 ${-inner}Z` });
      svg.set(edge, { class: c, 'stroke-dasharray': v ? null : '4 5' });
      svg.set(word, {}, full(k) ? 'full' : v ? `${Math.round(v * 100)}%` : 'empty');
    });
  });
  stage.numbers(() => {
    const short = NEEDS.filter((_, k) => !full(k)).map(([name]) => name);
    return short.length ? `not full: **${short.join(', ')}**` : '**all five are full**';
  });
  FOODS.forEach(([name], i) => stage.handle({
    at: () => (pulled?.i === i ? [pulled.x, pulled.y] : place(i, on[i])),
    to: (x, y) => { pulled = { i, x: limit(x, 44, W - 44), y: limit(y, 20, 170) }; },
    axes: [{ label: `${name}: 1 is on the plate`, min: 0, max: 1, step: 1, get: () => Number(on[i]), set: (v) => { on[i] = v > 0.5; } }],
  }));
  const go = (...list) => () => { on = FOODS.map((_, i) => list.includes(i)); stage.update(); };
  const pull = async (film, ...list) => { for (const i of list) await film.move(place(i, false), place(i, true), 0.4); };
  return {
    checks: { ship: () => on.every((v, i) => v === i < 2), c: () => full(2), all: () => NEEDS.every((_, k) => full(k)) },
    solve: { ship: go(0, 1), c: go(0, 1, 2), all: go(0, 1, 2, 3, 4, 7) },
    film: { ship: (film) => pull(film, 0, 1), c: (film) => pull(film, 2), all: (film) => pull(film, 3, 4, 7) },
  };
});
