// Green, Stokes and Gauss as one idea: each tile has its own number, for what goes around it or out of it. A tap adds a tile or takes it away.
// On a side between two tiles the two shares cancel, so the sum of all tiles is what goes along the outer edge.
visual('engineering-math-many-tiles', (stage) => {
  const W = 360, H = 292, NX = 5, NY = 4, S = 66, LEFT = 15, TOP = 14;
  const key = (i, j) => j * NX + i;
  let out = 0, tiles = new Set([key(1, 1), key(2, 1)]), at = [1, 1];

  // ---- The numbers ----
  // Around: the field (-y²/2, x²/2), with the curl x + y. Out: the field (x²/2, y²/2), with the divergence x + y. Both give a tile i + j + 1.
  const has = (i, j) => i >= 0 && i < NX && j >= 0 && j < NY && tiles.has(key(i, j));
  const share = (i, j) => i + j + 1;
  /** The four sides of a tile, counterclockwise: from, to, the tile beyond, and what this side gives to the sum. */
  const sides = (i, j) => [
    { a: [i, j], b: [i + 1, j], next: [i, j - 1], gives: -j * j / 2 }, { a: [i + 1, j], b: [i + 1, j + 1], next: [i + 1, j], gives: (i + 1) ** 2 / 2 },
    { a: [i + 1, j + 1], b: [i, j + 1], next: [i, j + 1], gives: (j + 1) ** 2 / 2 }, { a: [i, j + 1], b: [i, j], next: [i - 1, j], gives: -i * i / 2 },
  ];
  const list = () => [...tiles].map((k) => [k % NX, Math.floor(k / NX)]);
  const inside = () => list().reduce((sum, t) => sum + share(...t), 0);
  const edge = () => list().flatMap((t) => sides(...t)).filter((s) => !has(...s.next)).reduce((sum, s) => sum + s.gives, 0);
  const toggle = (i, j) => { const k = key(i, j); if (tiles.has(k)) { if (tiles.size > 1) tiles.delete(k); } else tiles.add(k); at = [i, j]; };

  // ---- The drawing ----
  const X = (i) => LEFT + i * S, Y = (j) => TOP + (NY - j) * S;
  const svg = stage.svg(W, H, 'A floor of five by four places. Some have a tile with a number, and arrows along their outer edge');
  for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) svg.add('rect', { x: X(i) + 2, y: Y(j + 1) + 2, width: S - 4, height: S - 4, rx: 6, class: 'f dashed', style: 'stroke-opacity:.6;stroke-width:1' });
  const shapes = svg.group();
  const board = make('div');
  board.tabIndex = 0;
  board.setAttribute('role', 'button');
  board.style.cssText = `position:absolute;cursor:pointer;border-radius:4px;left:${LEFT / W * 100}%;top:${TOP / H * 100}%;width:${NX * S / W * 100}%;height:${NY * S / H * 100}%`;
  stage.box.append(board);
  board.addEventListener('click', (e) => {
    const [x, y] = stage.place(e);
    toggle(limit(Math.floor((x - LEFT) / S), 0, NX - 1), limit(NY - 1 - Math.floor((y - TOP) / S), 0, NY - 1));
    stage.update();
  });
  board.addEventListener('keydown', (e) => {
    const way = { ArrowUp: [0, 1], ArrowDown: [0, -1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
    if (way) at = [limit(at[0] + way[0], 0, NX - 1), limit(at[1] + way[1], 0, NY - 1)];
    else if (e.key === 'Enter' || e.key === ' ') toggle(...at);
    else return;
    e.preventDefault();
    stage.update();
  });
  for (const e of ['focus', 'blur']) board.addEventListener(e, () => draw());
  function draw() {
    shapes.clear();
    board.setAttribute('aria-label', `Place ${at[0] + 1} of 5 from the left, ${at[1] + 1} of 4 from below: ${has(...at) ? `a tile with ${share(...at)}` : 'empty'}. The arrow keys choose a place, Enter puts a tile there or takes it away`);
    for (const [i, j] of list()) shapes.add('rect', { x: X(i), y: Y(j + 1), width: S, height: S, class: 'b area plain', style: 'fill-opacity:.25' });
    for (const [i, j] of list()) {
      const cx = X(i + 0.5), cy = Y(j + 0.5);
      shapes.add('text', { x: cx, y: cy + 6, class: 'b strong middle', style: 'font-size:18px' }, share(i, j));
      for (const { a, b, next } of sides(i, j)) {
        const inner = has(...next), [ax, ay, bx, by] = [X(a[0]), Y(a[1]), X(b[0]), Y(b[1])], [mx, my] = [(ax + bx) / 2, (ay + by) / 2];
        // From the middle of the tile outward.
        const [nx, ny] = [(mx - cx) / (S / 2), (my - cy) / (S / 2)], [tx, ty] = [(bx - ax) / S, (by - ay) / S];
        if (!inner) shapes.add('path', { d: `M${ax} ${ay}L${bx} ${by}`, class: 'd heavy' });
        // Between two tiles the small arrows of both lie side by side, each against the other.
        const [c, size, long, back] = inner ? ['f', 7, 24, 7] : ['d bold', 13, 30, 0];
        const arrow = shapes.arrow(c);
        if (out) { const s = inner ? 7 : 0; arrow.to(mx - nx * (inner ? 15 : 13) + tx * s, my - ny * (inner ? 15 : 13) + ty * s, mx + nx * (inner ? 3 : 12) + tx * s, my + ny * (inner ? 3 : 12) + ty * s, size); }
        else if (inner) arrow.to(mx - nx * back - tx * long / 2, my - ny * back - ty * long / 2, mx - nx * back + tx * long / 2, my - ny * back + ty * long / 2, size);
        else arrow.to(mx - tx * 4, my - ty * 4, mx + tx * 9, my + ty * 9, 16);
      }
    }
    if (document.activeElement === board && board.matches(':focus-visible')) shapes.add('rect', { x: X(at[0]) + 4, y: Y(at[1] + 1) + 4, width: S - 8, height: S - 8, rx: 5, class: 'e bold' });
  }
  stage.drawn(draw);
  stage.numbers(() => `[b:Sum of the tiles] = ${inside()} | [d:${out ? 'Out through the edge' : 'Around the edge'}] = ${say(edge())}`);
  stage.choice({ label: 'What is counted', options: ['Around it', 'Out of it'], get: () => out, set: (k) => { out = k; } });
  const block = (i, j, w, h) => Array.from({ length: w * h }, (_, k) => key(i + k % w, j + Math.floor(k / w)));
  const same = (want) => want.length === tiles.size && want.every((k) => tiles.has(k));
  const some = (w, h, without) => { for (let i = 0; i + w <= NX; i++) for (let j = 0; j + h <= NY; j++) if (same(block(i, j, w, h).filter((k) => !without || k !== key(i + 1, j + 1)))) return true; return false; };
  const go = (k, want) => () => { out = k; tiles = new Set(want); stage.update(); };
  const BLOCK = block(1, 1, 2, 2), RING = block(1, 1, 3, 3).filter((k) => k !== key(2, 2)), spot = (k) => [X(k % NX + 0.5), Y(Math.floor(k / NX) + 0.5)];
  /** Taps each place that isn't as it should be. */
  const lay = (want) => async (film) => { for (const k of Array.from({ length: NX * NY }, (_, n) => n)) if (want.includes(k) !== tiles.has(k)) await film.tap(...spot(k)); };
  return {
    checks: { block: () => !out && some(2, 2), ring: () => !out && some(3, 3, true), filled: () => out === 1 && some(3, 3) },
    solve: { block: go(0, BLOCK), ring: go(0, RING), filled: go(1, block(1, 1, 3, 3)) },
    film: { block: lay(BLOCK), ring: lay(RING), filled: async (film) => { await film.press('Out of it', 0.5); await lay(block(1, 1, 3, 3))(film); } },
  };
});
