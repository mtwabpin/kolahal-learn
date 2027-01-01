// The states of a character: a cat sleeps, chases or goes home, and does something else in each. A finger leads a mouse past it. Time goes on only while the mouse moves.
visual('programming-cat-states', (stage) => {
  const W = 360, H = 326, FLOOR = 172, HOLE = [28, 90], BASKET = [262, 58], CHEESE = [306, 96], CHASE = 0.5, RETURN = 0.2, CATCH = 20;
  let near = 90, state = 'sleeps', mouse = [...HOLE], cat = [...BASKET];
  let has = false, won = false, caught = false, barred = false, chased = false, wait = 0; // barred: caught, until the finger is lifted

  const far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const inHole = () => far(mouse, HOLE) < 22;
  /** Brings the cat [way] nearer to a place. */
  const go = (to, way) => { const d = far(cat, to); cat = d <= way ? [...to] : [cat[0] + (to[0] - cat[0]) / d * way, cat[1] + (to[1] - cat[1]) / d * way]; };
  /** One step of the game, in which the mouse has gone [way]: what the cat does depends on its state. */
  function step(way) {
    if (state === 'sleeps') {
      if (far(mouse, cat) < near) { state = 'chases'; chased = true; }
    } else if (state === 'chases') {
      go(mouse, way * CHASE);
      if (inHole()) state = 'goes home';
      else if (far(mouse, cat) < CATCH) { mouse = [...HOLE]; caught = barred = true; has = false; state = 'goes home'; }
    } else {
      go(BASKET, way * RETURN);
      if (far(cat, BASKET) < 0.5) { state = 'sleeps'; caught = false; }
    }
    if (!has && far(mouse, CHEESE) < 20) has = true;
    if (has && inHole()) { has = false; won = true; }
  }
  /** Leads the mouse to a place, in small steps, so that a quick finger doesn't jump over anything. */
  function lead(x, y) {
    if (barred) return;
    const to = [limit(x, 16, W - 16), limit(y, 14, FLOOR - 14)], from = [...mouse], n = Math.ceil(far(from, to) / 3), way = far(from, to) / n;
    if (n) caught = false;
    for (let k = 1; k <= n && !barred; k++) { mouse = [from[0] + (to[0] - from[0]) * k / n, from[1] + (to[1] - from[1]) * k / n]; step(way); }
  }
  const pass = (way) => { for (let k = 0; k < way / 3; k++) step(3); };

  const svg = stage.svg(W, H, 'A room with a mouse, a cat and a piece of cheese, and below it the three states of the cat with arrows between them');
  svg.add('rect', { x: 0, y: 0, width: W, height: FLOOR, rx: 12, class: 'b plain', style: 'fill:var(--c);fill-opacity:.08' });
  svg.add('path', { d: `M0 ${HOLE[1] + 24}V${HOLE[1] - 24}H18A24 24 0 0 1 18 ${HOLE[1] + 24}Z`, class: 'f solid plain', style: 'fill-opacity:.55' });
  const cut = svg.add('clipPath', { id: 'cat-states-cut' });
  cut.append(svg.add('rect', { x: 0, y: 0, width: W, height: FLOOR, rx: 12 }));
  const ring = svg.group({ 'clip-path': 'url(#cat-states-cut)' }).add('circle', { class: 'b dashed' });
  svg.add('ellipse', { cx: BASKET[0], cy: BASKET[1] + 8, rx: 30, ry: 15, class: 'f area' });
  const things = svg.group(), plan = svg.group(), code = svg.group();

  function drawCat() {
    const g = things.group({ transform: `translate(${cat[0]} ${cat[1]}) scale(${state === 'goes home' || mouse[0] > cat[0] ? 1 : -1} 1)` });
    const face = (x, y) => {
      g.add('path', { d: `M${x - 10} ${y - 4}L${x - 8} ${y - 16}L${x} ${y - 9}L${x + 8} ${y - 16}L${x + 10} ${y - 4}Z`, class: 'b solid' });
      g.add('circle', { cx: x, cy: y, r: 10, class: 'b solid' });
      g.add('path', { d: state === 'sleeps' ? `M${x - 6} ${y - 1}q2 3 4 0M${x + 2} ${y - 1}q2 3 4 0` : `M${x - 4} ${y - 2}v2M${x + 4} ${y - 2}v2`, style: `stroke:var(--card);stroke-width:${state === 'sleeps' ? 1.5 : 3.5}` });
    };
    if (state === 'sleeps') {
      g.add('ellipse', { cx: 0, cy: 3, rx: 21, ry: 12, class: 'b dot' });
      face(-11, 4);
      g.add('path', { d: 'M20 5q2 12 -14 9', class: 'b heavy' });
    } else {
      g.add('path', { d: 'M-15 0q-12 -4 -9 -17M-11 6v10M-4 8v8M6 8v8M12 6v10', class: 'b heavy' });
      g.add('ellipse', { cx: 0, cy: 2, rx: 17, ry: 9, class: 'b solid plain' });
      face(15, -6);
    }
  }
  const cheese = (x, y) => { things.add('path', { d: `M${x - 13} ${y + 8}V${y - 1}L${x + 9} ${y - 10}Q${x + 14} ${y - 5} ${x + 13} ${y + 8}Z`, class: 'd dot' }); things.add('circle', { cx: x + 4, cy: y + 1, r: 2.6, class: 'plain', style: 'fill:var(--card)' }); things.add('circle', { cx: x - 5, cy: y + 3, r: 1.8, class: 'plain', style: 'fill:var(--card)' }); };

  const MONO = 'font-family:var(--mono);font-variant-ligatures:none;stroke:none;fill:var(--text);font-size:15px;white-space:pre';
  const ruler = code.add('text', { style: MONO }, 'mmmmmmmmmm'), CHAR = ruler.getComputedTextLength() / 10 || 9; // each theme has a mono font of its own
  ruler.remove();
  const written = []; // what puts each number of the code anew
  let pulled = null; // what the number under a finger was before
  /** A line of code at [y]. A part is a text, or a number to pull sideways: { color, label, min, max, step, px, get, set }, a step for each px. */
  function line(y, ...parts) {
    let x = 154;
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
  const N = { label: 'The cat wakes when the mouse is nearer than', color: 'b', min: 60, max: 130, step: 10, px: 9, get: () => near, set: (v) => { near = v; step(0); } };
  // The plan of the states: a box for each, and an arrow for each way from one to another.
  const BOXES = { sleeps: [58, 214], chases: [302, 214], 'goes home': [180, 300] };
  const arrows = { sleeps: plan.arrow('f bold'), chases: plan.arrow('f bold'), 'goes home': plan.arrow('f bold') };
  arrows.sleeps.to(108, 214, 252, 214);
  arrows.chases.to(290, 233, 236, 290);
  arrows['goes home'].to(124, 290, 70, 233);
  const boxes = Object.entries(BOXES).map(([name, [x, y]]) => ({ name, box: plan.add('rect', { x: x - 46, y: y - 17, width: 92, height: 34, rx: 17 }), text: plan.add('text', { x, y: y + 5, class: 'middle', style: 'stroke:none;fill:var(--text);font-size:14px' }, name) }));
  plan.add('text', { x: 180, y: 203, class: 'middle' }, 'mouse nearer than');
  plan.add('text', { x: 278, y: 268 }, 'mouse in');
  plan.add('text', { x: 278, y: 284 }, 'its hole');
  plan.add('text', { x: 82, y: 268, class: 'end' }, 'back in');
  plan.add('text', { x: 82, y: 284, class: 'end' }, 'the basket');
  // The number stands under its arrow, in the middle.
  line(238, N);

  function draw() {
    if (!stage.held) pulled = null;
    if (!stage.held) barred = false;
    for (const write of written) write();
    things.clear();
    svg.set(ring, { cx: BASKET[0], cy: BASKET[1], r: near, 'stroke-opacity': state === 'sleeps' ? 1 : 0.25 });
    if (!has) cheese(...CHEESE);
    drawCat();
    const [x, y] = mouse;
    if (has) cheese(x + 13, y - 11);
    things.add('path', { d: `M${x - 10} ${y + 3}q-12 5 -15 -4`, class: 'a bold' });
    things.add('path', { d: `M${x - 13} ${y + 7}Q${x - 12} ${y - 9} ${x + 2} ${y - 8}L${x + 15} ${y + 5}Q${x + 14} ${y + 8} ${x + 10} ${y + 8}Z`, class: 'a dot' });
    things.add('circle', { cx: x + 1, cy: y - 8, r: 5, class: 'a dot' });
    things.add('circle', { cx: x + 8, cy: y + 1, r: 1.6, class: 'plain', style: 'fill:var(--card)' });
    for (const { name, box, text } of boxes) {
      const now = name === state;
      svg.set(box, { class: now ? 'e area heavy' : 'f' });
      svg.set(text, { style: `stroke:none;fill:var(--text);font-size:14px;font-weight:${now ? 700 : 400}` });
    }
  }
  const run = stage.motion((s) => {
    const way = Math.min(wait, s * 320);
    wait -= way;
    pass(way);
    if (wait <= 0) run.rest();
    stage.update();
  }, { go: false });
  stage.drawn(draw);
  stage.handle({
    at: () => mouse, to: lead,
    axes: [{ label: 'Mouse across', min: 16, max: W - 16, step: 4, get: () => mouse[0], set: (v) => lead(v, mouse[1]) }, { label: 'Mouse down', min: 14, max: FLOOR - 14, step: 4, get: () => mouse[1], set: (v) => lead(mouse[0], v) }],
  });
  stage.numbers(() => {
    if (caught) return 'Caught. The cat lets it go, back to its hole';
    return `The cat **${state}** | ${say(far(mouse, cat), 0)} away${has ? ' | with the cheese' : ''}`;
  });
  stage.buttons([['Wait', () => { if (stage.calm) pass(200); else { wait = 200; run.go(); } }], ['Start again', () => { run.rest(); wait = 0; state = 'sleeps'; mouse = [...HOLE]; cat = [...BASKET]; has = won = caught = chased = false; }]]);
  const walk = (...way) => () => { run.rest(); wait = 0; barred = false; for (const p of way) { if (typeof p === 'number') pass(p); else lead(...p); } stage.update(); };
  const TRICK = [[190, 90], [28, 90], [300, 104], [28, 90]];
  return {
    checks: { wake: () => state === 'chases', sleep: () => chased && state === 'sleeps', cheese: () => won },
    solve: { wake: walk([190, 90]), sleep: walk([28, 90], 1500), cheese: () => { near = 90; walk([28, 90], 1500, ...TRICK)(); } },
    film: {
      wake: (film) => film.move(mouse, [190, 90], 1.2),
      sleep: async (film) => { await film.move(mouse, [28, 90], 1.1); await film.press('Wait', 0.8); await film.press('Wait', 0.8); },
      cheese: async (film) => { for (const [k, to] of TRICK.entries()) await film.move(k ? TRICK[k - 1] : mouse, to, k < 2 ? 0.5 : 0.9); },
    },
  };
});
