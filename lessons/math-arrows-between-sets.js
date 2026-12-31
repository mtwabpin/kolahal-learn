// Relations as arrows: a finger draws them from the elements of A to those of B. Below stands what the arrows are: a relation, a
// function, one to one, onto.
visual('math-arrows-between-sets', (stage) => {
  const LEFT = 84, RIGHT = 276, TOP = 48, FOOT = 252, REACH = 34;
  const FROM = ['1', '2', '3', '4'], TO = ['p', 'q', 'r', 's', 't'];
  let size = 3, arrows = new Set(['0 0', '0 1', '2 1']), drag = null; // an arrow is "place in A, place in B"
  const y = (i, n) => (TOP + FOOT) / 2 + (i - (n - 1) / 2) * (n > 4 ? 48 : 56);
  const pairs = () => [...arrows].map((k) => k.split(' ').map(Number));
  const from = (i) => pairs().filter(([a]) => a === i).length, onto = (j) => pairs().filter(([, b]) => b === j).length;
  const isFunction = () => FROM.every((_, i) => from(i) === 1);
  const all = () => Array.from({ length: size }, (_, j) => j);
  const isOne = () => isFunction() && all().every((j) => onto(j) <= 1), isOnto = () => isFunction() && all().every((j) => onto(j) >= 1);

  const svg = stage.svg(360, 300, 'Two sets with elements, and arrows from the left one to the right one');
  svg.add('rect', { x: LEFT - 48, y: 26, width: 96, height: 248, rx: 40, class: 'a area' });
  svg.add('rect', { x: RIGHT - 48, y: 26, width: 96, height: 248, rx: 40, class: 'b area' });
  svg.add('text', { x: LEFT, y: 18, class: 'a strong middle' }, 'A');
  svg.add('text', { x: RIGHT, y: 18, class: 'b strong middle' }, 'B');
  const right = svg.group(), drawn = svg.group();
  FROM.forEach((name, i) => {
    svg.add('circle', { cx: LEFT, cy: y(i, 4), r: 14, class: 'a halo' });
    svg.add('circle', { cx: LEFT, cy: y(i, 4), r: 8, class: 'a grip' });
    svg.add('text', { x: LEFT - 22, y: y(i, 4) + 5, class: 'strong middle' }, name);
  });
  const words = svg.add('text', { x: 180, y: 293, class: 'strong middle' });

  /** The element of B near a place, or -1. */
  const near = (px, py) => all().find((j) => Math.hypot(px - RIGHT, py - y(j, size)) < REACH) ?? -1;
  function flip(i, j) {
    const key = `${i} ${j}`;
    if (arrows.has(key)) arrows.delete(key); else arrows.add(key);
  }
  stage.drawn(() => {
    if (drag && !stage.held) {
      const j = near(drag.x, drag.y);
      if (j >= 0) flip(drag.i, j);
      drag = null;
    }
    right.clear();
    for (const j of all()) {
      const hot = drag && near(drag.x, drag.y) === j;
      right.add('circle', { cx: RIGHT, cy: y(j, size), r: hot ? 12 : 8, class: 'b dot' });
      right.add('text', { x: RIGHT + 24, y: y(j, size) + 5, class: 'strong middle' }, TO[j]);
    }
    drawn.clear();
    // An element that has two arrows, or none, is why it isn't a function: its arrows are red, or a red ring is around it.
    for (const [i, j] of pairs()) {
      const [x1, y1, x2, y2] = [LEFT, y(i, 4), RIGHT, y(j, size)], l = Math.hypot(x2 - x1, y2 - y1), [u, v] = [(x2 - x1) / l, (y2 - y1) / l];
      drawn.arrow(`${from(i) > 1 ? 'c' : 'e'} bold`).to(x1 + u * 16, y1 + v * 16, x2 - u * 11, y2 - v * 11);
    }
    FROM.forEach((_, i) => { if (!from(i)) drawn.add('circle', { cx: LEFT, cy: y(i, 4), r: 14, class: 'c bold' }); });
    if (drag) drawn.arrow('e bold dashed').to(LEFT, y(drag.i, 4), drag.x, drag.y);
    const two = FROM.findIndex((_, i) => from(i) > 1), none = FROM.findIndex((_, i) => !from(i));
    svg.set(words, { class: `${isFunction() ? 'd' : 'c'} strong middle` }, isFunction() ? 'a function' : two >= 0 ? `no function: ${FROM[two]} has ${from(two)} arrows` : `no function: ${FROM[none]} has no arrow`);
  });
  const yes = (v) => (v ? '**yes**' : 'no');
  stage.numbers(() => (isFunction() ? `One to one: ${yes(isOne())} | Onto: ${yes(isOnto())}` : 'A relation: any arrows at all'));
  FROM.forEach((name, i) => stage.handle({
    at: () => [LEFT, y(i, 4)], to: (px, py) => { drag = { i, x: limit(px, 10, 350), y: limit(py, 10, 280) }; },
    axes: [{
      label: `The arrow from ${name}`, min: 0, max: 5, step: 1,
      get: () => (pairs().find(([a]) => a === i)?.[1] ?? -1) + 1,
      set: (v) => { for (const [a, b] of pairs()) if (a === i) arrows.delete(`${a} ${b}`); if (v > 0) arrows.add(`${i} ${Math.min(v, size) - 1}`); },
      say: (v) => (v ? `to ${TO[v - 1]}` : 'none'),
    }],
  }));
  const resize = (n) => { size = n; for (const [a, b] of pairs()) if (b >= n) arrows.delete(`${a} ${b}`); };
  stage.stepper({ label: 'Elements in B', color: 'b', min: 3, max: 5, get: () => size, set: resize });
  stage.buttons([['Remove all arrows', () => { arrows = new Set(); }]]);
  const go = (n, list) => () => { size = n; arrows = new Set(list.map((j, i) => `${i} ${j}`)); stage.update(); };
  /** An arrow drawn by the finger of the film, between two elements. */
  const pull = async (film, i, j) => { await film.move([LEFT, y(i, 4)], [RIGHT, y(j, size)], 0.7, (px, py) => { drag = { i, x: px, y: py }; stage.held = true; stage.update(); }); stage.held = false; stage.update(); };
  return {
    checks: { function: () => !drag && isFunction(), one: () => !drag && size === 5 && isOne(), both: () => !drag && isOne() && isOnto() },
    solve: { function: go(3, [0, 0, 1, 2]), one: go(5, [0, 1, 2, 4]), both: go(4, [0, 1, 2, 3]) },
    film: {
      function: async (film) => { await pull(film, 0, 1); await pull(film, 1, 0); await pull(film, 3, 2); },
      one: async (film) => { await film.set(4, 5); await pull(film, 1, 0); await pull(film, 1, 3); },
      both: async (film) => { await film.set(4, 4); },
    },
  };
});
