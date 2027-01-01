// The loop of a game: ask where the finger is, move everything, draw it. The three lines can be switched off, so that it is seen what each one does.
visual('programming-game-loop', (stage) => {
  const W = 360, H = 226, BASKET = 160, FLOOR = 184, FALL = 2, REACH = 30, TREES = [90, 270, 130, 310, 60, 235, 120, 250]; // none over the middle, where the basket is at first: it catches nothing by itself
  const LINES = ['basket = finger()', 'drop(apples)', 'draw()'], SAID = ['Ask where the finger is', 'Let the apples fall', 'Draw the picture'];
  const on = [true, true, true];
  let finger = 180, basket = 180, apples = [{ x: 100, y: 112 }, { x: 240, y: 62 }, { x: 130, y: 12 }], next = 0;
  let caught = 0, ran = 0, since = 0, speed = 15, clock = 0; // ran: lines so far, three for each frame. since: frames since a line was switched

  const picture = () => ({ basket, caught, apples: apples.map((a) => ({ ...a })) });
  let shown = picture(); // what draw() has put on the screen last

  /** What each of the three lines does. */
  const WORK = [
    () => { basket = finger; },
    () => {
      for (const a of apples) {
        a.y += FALL;
        const hit = a.y >= BASKET - 6 && a.y < BASKET + 8 && Math.abs(a.x - basket) <= REACH;
        if (hit) caught++;
        if (hit || a.y > FLOOR - 8) Object.assign(a, { x: TREES[next++ % TREES.length], y: 12 });
      }
    },
    () => { shown = picture(); },
  ];
  function oneLine() {
    const k = ran % 3;
    if (on[k]) WORK[k]();
    ran++;
    if (k === 2) since++;
  }

  const svg = stage.svg(W, H, 'A game: apples fall, and a basket catches them. Below it is the place of the finger');
  svg.add('rect', { x: 0, y: 0, width: W, height: FLOOR, rx: 12, class: 'a plain', style: 'fill:var(--c);fill-opacity:.1' });
  svg.add('path', { d: `M0 ${FLOOR - 10}Q90 ${FLOOR - 16} 180 ${FLOOR - 10}T360 ${FLOOR - 10}V${FLOOR - 6}Q360 ${FLOOR} 350 ${FLOOR}H10Q0 ${FLOOR} 0 ${FLOOR - 6}Z`, class: 'd area plain' });
  const game = svg.group();
  svg.add('line', { x1: 30, x2: W - 30, y1: 206, y2: 206, class: 'axis' });
  const halo = svg.add('circle', { cy: 206, r: 14, class: 'e halo' }), grip = svg.add('circle', { cy: 206, r: 8, class: 'e grip' });
  function draw() {
    game.clear();
    const x = shown.basket;
    for (const a of shown.apples) {
      const g = game.group({ transform: `translate(${a.x} ${a.y})` });
      g.add('path', { d: 'M0 -6Q1 -12 5 -14', class: 'f bold' });
      g.add('path', { d: 'M0 -7C-14 -13 -14 10 -4 10Q0 8 4 10C14 10 14 -13 0 -7Z', class: 'c solid plain' });
      g.add('path', { d: 'M2 -10Q8 -17 13 -11Q7 -7 2 -10Z', class: 'd solid plain' });
    }
    game.add('path', { d: `M${x - 22} ${BASKET - 2}Q${x} ${BASKET - 34} ${x + 22} ${BASKET - 2}`, class: 'b heavy' });
    game.add('path', { d: `M${x - 30} ${BASKET - 4}H${x + 30}L${x + 22} ${BASKET + 18}H${x - 22}Z`, class: 'b dot' });
    game.add('text', { x, y: BASKET + 12, class: 'middle on', style: 'font-size:15px' }, shown.caught);
    for (const c of [halo, grip]) svg.set(c, { cx: finger });
  }
  const run = stage.motion((s) => {
    clock += s * speed * 3;
    if (clock < 1) return;
    for (; clock >= 1; clock--) oneLine();
    stage.update();
  }, { go: false, held: false });
  stage.drawn(draw);
  stage.handle({
    at: () => [finger, 206], way: 'sideways', to: (x) => { finger = limit(x, 30, W - 30); },
    axes: [{ label: 'Place of the finger', min: 30, max: W - 30, step: 5, get: () => finger, set: (v) => { finger = v; } }],
  });
  stage.numbers(() => `Frame ${Math.ceil(ran / 3)} | **${caught}** caught`);

  // The program: each line is a button that switches it on and off.
  const toggle = (k) => { on[k] = !on[k]; since = 0; };
  const list = make('div', 'program');
  list.style.cssText = 'display:grid;gap:4px;padding:4px 0';
  const head = make('div', '', 'while playing:');
  head.style.cssText = 'font-family:var(--mono);font-variant-ligatures:none;font-size:15px;line-height:24px';
  const rows = LINES.map((words, k) => {
    const b = button([make('span', '', words), make('small', '')], '', () => { toggle(k); stage.update(); });
    b.setAttribute('aria-label', SAID[k]);
    b.style.cssText = 'display:flex;justify-content:space-between;align-items:center;margin-left:32px;border-radius:12px;padding:0 16px;color:var(--text);font-variant-ligatures:none';
    b.firstChild.style.cssText = 'font-family:var(--mono);font-size:15px';
    b.lastChild.style.cssText = 'font-size:14px;color:var(--muted)';
    return b;
  });
  list.append(head, ...rows);
  stage.controls.append(list);
  stage.part('buttons', list, [], { all: rows });
  stage.again.push(() => rows.forEach((b, k) => {
    // Which line has run last can be seen only when it is slow.
    const lit = ran > 0 && (ran - 1) % 3 === k && (!run.on || speed <= 3);
    b.style.background = lit ? 'color-mix(in srgb, var(--accent) 34%, var(--card))' : 'var(--tile)';
    b.firstChild.style.textDecoration = on[k] ? 'none' : 'line-through';
    b.firstChild.style.opacity = on[k] ? 1 : 0.6;
    b.lastChild.textContent = on[k] ? 'on' : 'off';
    b.setAttribute('aria-pressed', on[k]);
  }));
  stage.again.at(-1)();
  stage.buttons([[() => (run.on ? 'Pause' : 'Play'), () => { if (run.on) run.rest(); else { clock = 0; run.go(); } }], ['One line', () => { run.rest(); oneLine(); }]]);
  stage.slider({ label: 'Frames in a second', min: 1, max: 30, get: () => speed, set: (v) => { speed = v; } });

  const frames = (n, act = () => {}) => { for (let i = 0; i < n * 3; i++) { act(); oneLine(); } };
  const only = (off) => { on.forEach((_, k) => { on[k] = k !== off; }); since = 0; };
  return {
    checks: {
      three: () => caught >= 3,
      steer: () => !on[0] && on[1] && on[2] && since >= 8 && Math.abs(finger - basket) > 40,
      frozen: () => on[0] && on[1] && !on[2] && since >= 10,
    },
    solve: {
      three: () => { only(-1); for (let i = 0; i < 600 && caught < 3; i++) frames(1, () => { finger = limit(apples.reduce((a, b) => (b.y > a.y ? b : a)).x, 30, W - 30); }); stage.update(); },
      steer: () => { only(0); finger = basket > 180 ? 60 : 300; frames(20); stage.update(); },
      frozen: () => { only(2); frames(30); stage.update(); },
    },
    film: {
      three: async (film) => { await film.move([finger, 206], [100, 206], 0.6); await film.press('Play', 0.9); await film.move([100, 206], [240, 206], 0.7); await film.wait(0.5); await film.move([240, 206], [130, 206], 0.7); await film.wait(0.9); },
      steer: async (film) => { await film.press(SAID[0], 0.1); await film.move([finger, 206], [finger > 180 ? 70 : 290, 206], 1.2); await film.wait(1); if (!run.on) await film.press('Play', 2); },
      frozen: async (film) => { if (!on[0]) await film.press(SAID[0], 0.6); await film.press(SAID[2], 2.2); if (!run.on) await film.press('Play', 2); },
    },
  };
});
