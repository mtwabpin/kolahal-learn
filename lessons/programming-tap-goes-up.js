// What happens on a tap: a small page of boxes in boxes. A tap goes from the box that was hit out to the ones around it, and each function tied to one of them runs.
visual('programming-tap-goes-up', (stage) => {
  const W = 360, H = 290;
  const MONO = 'font-family:var(--mono);font-variant-ligatures:none;stroke:none;fill:var(--text);font-size:13px;white-space:pre';
  // Each box, what is around it, and where a function sits that is tied to it: one place for each of the two.
  const BOXES = {
    body: { x: 4, y: 4, w: 352, h: 208, up: null, seats: [[36, 104], [36, 158]] },
    card: { x: 72, y: 38, w: 276, h: 164, up: 'body', seats: [[232, 44], [306, 44]] },
    photo: { x: 84, y: 66, w: 122, h: 122, up: 'card', seats: [[115, 182], [175, 182]] },
    heart: { x: 226, y: 74, w: 108, h: 70, up: 'card', seats: [[249, 142], [311, 142]] },
  };
  const NAMES = Object.keys(BOXES), RUNS = [{ name: 'like', c: 'c' }, { name: 'meow', c: 'b' }];
  let tied = ['heart', 'photo'], likes = 0, meows = false, path = [], step = 0, pulled = null, tried = {}; // tried: what ran for the last tap on each box
  let byHeart = 0, clock = 0;

  // ---- The tap ----
  const way = (box) => (box ? [box, ...way(BOXES[box].up)] : []);
  const ran = () => path.slice(0, step).flatMap((box) => RUNS.filter((_, i) => tied[i] === box).map((r) => r.name));
  /** The tap reaches the next box: what is tied to it runs. */
  function on() {
    const box = path[step++];
    if (tied[0] === box) likes = likes >= 99 ? 0 : likes + 1;
    if (tied[1] === box) meows = true;
    if (step < path.length) return;
    run.rest();
    tried[path[0]] = ran().sort().join();
    if (path[0] === 'heart' && ran().includes('like')) byHeart++;
  }
  function finish() { while (step < path.length) on(); }
  function tap(box, atOnce = stage.calm) {
    finish();
    [path, step, clock, meows] = [way(box), 0, 0, false];
    on();
    if (atOnce) finish(); else if (step < path.length) run.go();
    stage.update();
  }
  const hit = (x, y) => ['heart', 'photo', 'card', 'body'].find((k) => { const b = BOXES[k]; return x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h; });
  function tie(i, box) { if (!box || tied[i] === box) return; finish(); tied[i] = box; [path, step, meows, tried] = [[], 0, false, {}]; }

  const svg = stage.svg(W, H, 'A page with a card, and in it a photo of a cat and a heart to tap. Under it, two lines of code');
  stage.view.root.setAttribute('role', 'group');
  const shapes = svg.group(), taps = svg.group(), over = svg.group();
  for (const k of NAMES) {
    const b = BOXES[k], e = taps.add('rect', { x: b.x, y: b.y, width: b.w, height: b.h, rx: 12, class: 'plain', role: 'button', tabindex: 0, 'aria-label': `Tap the ${k}`, style: 'pointer-events:all' });
    e.addEventListener('keydown', (key) => { if (key.key === 'Enter' || key.key === ' ') { key.preventDefault(); tap(k); } });
  }
  stage.tap((x, y) => { const box = hit(x, y); if (box) tap(box); });
  const seat = (i) => (pulled?.i === i ? [pulled.x, pulled.y] : BOXES[tied[i]].seats[i]);
  function draw() {
    // Let go, a function is tied to the box under the finger.
    if (pulled && !stage.held) { const { i, x, y } = pulled; pulled = null; tie(i, hit(x, y)); }
    shapes.clear();
    over.clear();
    const aim = pulled ? hit(pulled.x, pulled.y) : null;
    for (const k of NAMES) {
      const b = BOXES[k], n = path.indexOf(k), lit = n >= 0 && n < step;
      shapes.add('rect', { x: b.x, y: b.y, width: b.w, height: b.h, rx: k === 'heart' ? 24 : 12, class: aim === k ? 'e area bold' : lit ? 'd bold' : 'f', style: `fill:${k === 'body' ? 'none' : k === 'card' ? 'var(--tile)' : k === 'photo' ? 'var(--tile)' : 'var(--card)'}` });
      if (lit) {
        const [x, y] = { body: [18, 198], card: [73, 39], photo: [204, 68], heart: [237, 79] }[k];
        over.add('circle', { cx: x, cy: y, r: 10, class: 'd solid plain' });
        over.add('text', { x, y: y + 4.5, class: 'middle on' }, n + 1);
      }
    }
    shapes.add('text', { x: 16, y: 25, style: MONO }, 'body');
    shapes.add('text', { x: 88, y: 57, style: MONO }, 'card');
    // The cat.
    const x = 145, y = 128;
    shapes.add('path', { d: `M${x - 28} ${y - 6}L${x - 26} ${y - 36}L${x - 9} ${y - 25}H${x + 9}L${x + 26} ${y - 36}L${x + 28} ${y - 6}C${x + 28} ${y + 32} ${x - 28} ${y + 32} ${x - 28} ${y - 6}Z`, class: 'f area' });
    for (const s of [-1, 1]) {
      shapes.add('circle', { cx: x + s * 12, cy: y - 5, r: 3.5, class: 'f solid plain' });
      shapes.add('path', { d: `M${x + s * 18} ${y + 7}l${s * 20} -3M${x + s * 18} ${y + 12}l${s * 19} 4`, class: 'f' });
    }
    if (meows) {
      shapes.add('ellipse', { cx: x, cy: y + 12, rx: 6, ry: 5, class: 'b solid plain' });
      over.add('text', { x: 162, y: 87, class: 'b middle strong', style: 'stroke:none' }, 'Meow');
    } else shapes.add('path', { d: `M${x - 6} ${y + 9}q3 5 6 0q3 5 6 0`, class: 'f' });
    const hx = 262, hy = 101;
    shapes.add('path', { d: `M${hx} ${hy + 11}C${hx - 22} ${hy - 4} ${hx - 9} ${hy - 18} ${hx} ${hy - 7}C${hx + 9} ${hy - 18} ${hx + 22} ${hy - 4} ${hx} ${hy + 11}Z`, class: likes ? 'c solid' : 'c bold' });
    shapes.add('text', { x: 288, y: hy + 7, style: 'stroke:none;font-size:20px;font-weight:600;fill:var(--text)' }, likes);
    // The functions, and the lines of code that tie them.
    RUNS.forEach(({ name, c }, i) => {
      const [sx, sy] = seat(i), just = path.slice(0, step).includes(tied[i]);
      over.add('rect', { x: sx - 27, y: sy - 14, width: 54, height: 28, rx: 14, class: `${c} solid`, style: 'stroke:var(--card);stroke-width:2' });
      over.add('text', { x: sx, y: sy + 4.5, class: 'middle on' }, name);
      const row = 236 + i * 32;
      shapes.add('rect', { x: 4, y: row - 14, width: W - 8, height: 28, rx: 8, class: `${c} area${just ? ' bold' : ' plain'}`, style: 'fill-opacity:.2' });
      shapes.add('text', { x: 12, y: row + 4.5, style: MONO }, `${tied[i]}.addEventListener("click", ${name})`);
    });
  }
  const run = stage.motion((s) => {
    clock += s;
    if (clock < 0.45) return;
    clock = 0;
    if (step < path.length) { on(); stage.update(); } else run.rest();
  }, { go: false });
  stage.drawn(draw);
  stage.numbers(() => {
    if (!path.length) return 'Nothing runs until there is a tap';
    return `Tap: ${path.slice(0, step).join(' → ')} | Ran: ${ran().map((n) => `[${n === 'like' ? 'c' : 'b'}:${n}]`).join(', ') || 'nothing'}`;
  });
  RUNS.forEach(({ name }, i) => {
    stage.handle({
      at: () => seat(i),
      to: (x, y) => { pulled = { i, x: limit(x, 30, W - 30), y: limit(y, 18, 206) }; },
      axes: [{ label: `Box that ${name} is tied to: 0 body, 1 card, 2 photo, 3 heart`, min: 0, max: 3, step: 1, get: () => NAMES.indexOf(tied[i]), set: (v) => tie(i, NAMES[v]) }],
    });
    // The name lies on a box, and its handle takes the tap: so a short touch there, without a pull, is a tap on the box.
    const knob = stage.parts.at(-1).box;
    let touched = null;
    knob.addEventListener('pointerdown', (e) => { touched = [e.clientX, e.clientY, e.timeStamp]; });
    knob.addEventListener('pointerup', (e) => {
      const box = touched && Math.hypot(e.clientX - touched[0], e.clientY - touched[1]) < 6 && e.timeStamp - touched[2] < 400 ? hit(...stage.place(e)) : null;
      touched = null;
      if (box) tap(box);
    });
  });
  const middle = { photo: [145, 122], heart: [270, 98] };
  const set = (boxes, ...tapped) => () => { boxes.forEach((b, i) => tie(i, b)); for (const t of tapped) tap(t, true); };
  /** For the film: a function is pulled onto a box, then the boxes are tapped. */
  const show = async (film, i, box, to, tapped) => {
    if (tied[i] !== box) await film.move(seat(i), to, 0.9);
    for (const t of tapped) { await film.tap(...middle[t]); await film.wait(0.8); }
  };
  return {
    checks: {
      three: () => byHeart >= 3,
      both: () => step >= path.length && !!tried.heart?.includes('like') && !!tried.photo?.includes('like'),
      split: () => step >= path.length && tried.heart === 'like,meow' && tried.photo === 'meow',
    },
    solve: {
      three: set(['heart', 'photo'], 'heart', 'heart', 'heart'),
      both: set(['card', 'photo'], 'photo', 'heart'),
      split: set(['heart', 'card'], 'photo', 'heart'),
    },
    film: {
      three: async (film) => { for (let n = 0; n < 3; n++) { await film.tap(...middle.heart); await film.wait(0.4); } await film.wait(0.6); },
      both: (film) => show(film, 0, 'card', [215, 56], ['photo', 'heart']),
      split: async (film) => {
        if (tied[0] !== 'heart') await film.move(seat(0), [300, 112], 0.8);
        await show(film, 1, 'card', [215, 56], ['photo', 'heart']);
      },
    },
  };
});
