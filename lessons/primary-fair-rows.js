// A table: four notes about a spring with marbles in its cup, in no order. A finger puts the rows in order, and then one sees the steps,
// the number that is wrong, and what comes next. The spring hangs beside it and can be measured again.
visual('primary-fair-rows', (stage) => {
  // The spring is 10 cm long when empty, and each marble makes it 3 cm longer. WRONG: one note says 29 in place of 19.
  const spring = (marbles) => 10 + 3 * marbles, WRONG = { 3: 29 };
  const FIRST = 32, STEP = 58, CARD = 46, WIDE = 176, GRIP = 24, TOP = 20, CM = 9, HANG = 276, ARROW = 226;
  let order = [3, 1, 4, 2], notes = { 1: spring(1), 2: spring(2), 3: WRONG[3], 4: spring(4) }, drag = null, sorted = false, fixed = false;
  let cup = 1, shown = spring(1), guess = 15, told = false; // guess: where the arrow is, in cm
  const inOrder = () => order.every((m, i) => m === i + 1);
  function put(m, slot) { order = order.filter((k) => k !== m); order.splice(limit(Math.round(slot), 0, 3), 0, m); }

  const svg = stage.svg(360, 322, 'A table with the number of marbles and the length of a spring, and the spring beside a ruler');
  svg.add('text', { x: 48, y: 20 }, 'marbles');
  svg.add('text', { x: WIDE - 6, y: 20, class: 'end' }, 'length');
  const steps = svg.group(), rows = svg.group();
  // The ruler: 0 is where the spring begins.
  svg.add('rect', { x: 316, y: TOP - 6, width: 40, height: 30 * CM + 12, rx: 4, class: 'b area plain' });
  svg.add('path', { d: Array.from({ length: 31 }, (_, c) => `M316 ${TOP + c * CM}h${c % 5 ? 6 : 12}`).join(''), class: 'b' });
  for (let c = 0; c <= 30; c += 5) svg.add('text', { x: 352, y: TOP + c * CM + 5, class: 'end', style: 'fill:var(--text);stroke:none' }, c);
  svg.add('path', { d: `M${HANG - 26} ${TOP}H${HANG + 26}`, class: 'f heavy' });
  const coil = svg.add('path', { class: 'a bold' }), line = svg.add('path', { class: 'a dashed' }), bowl = svg.group();
  const aim = svg.group(), dash = aim.add('path', { class: 'e bold dashed' }), halo = aim.add('circle', { cx: ARROW, r: 14, class: 'e halo' }), grip = aim.add('circle', { cx: ARROW, r: 8, class: 'e grip' });
  const ball = (g, x, y, r = 5) => g.add('circle', { cx: x, cy: y, r, class: 'c solid plain' });
  const rowY = (m) => (drag?.m === m ? drag.y : FIRST + order.indexOf(m) * STEP);
  function row(m, y, words, held) {
    rows.add('rect', { x: 2, y, width: WIDE, height: CARD, rx: 12, style: 'fill:var(--card)' });
    rows.add('rect', { x: 2, y, width: WIDE, height: CARD, rx: 12, class: `${held ? 'e' : 'f'} area` });
    rows.add('text', { x: 52, y: y + 28, class: 'strong' }, m);
    for (let i = 0; i < m; i++) ball(rows, 72 + (i % 3) * 12, y + (m > 3 ? (i < 3 ? 17 : 30) : 23));
    rows.add('text', { x: WIDE - 8, y: y + 28, class: 'strong end a' }, words);
  }
  function draw() {
    if (!stage.held) {
      drag = null;
      if (inOrder()) sorted = true;
      // The arrow was let go: the fifth marble goes into the cup, and the spring shows its length.
      if (told) { cup = 5; told = false; swing(); }
    }
    steps.clear();
    rows.clear();
    for (const m of [...order].sort((a, b) => (drag?.m === a) - (drag?.m === b))) {
      const y = rowY(m);
      row(m, y, `${notes[m]} cm`, drag?.m === m);
      rows.add('circle', { cx: GRIP, cy: y + CARD / 2, r: 13, class: 'e halo' });
      rows.add('circle', { cx: GRIP, cy: y + CARD / 2, r: 8, class: 'e grip' });
    }
    row(5, FIRST + 4 * STEP, cup === 5 ? `${spring(5)} cm` : '?', false);
    if (inOrder() && !drag) {
      for (let i = 1; i < 4; i++) {
        const by = notes[i + 1] - notes[i], y = FIRST + i * STEP - 6, c = by === 3 ? 'd' : 'c';
        steps.add('path', { d: `M${WIDE + 4} ${y - 22}q10 2 10 22t-10 22`, class: `${c} bold` });
        steps.add('text', { x: WIDE + 18, y: y + 5, class: `strong ${c}` }, `${by > 0 ? '+' : '−'}${Math.abs(by)}`);
      }
    }
    const y = TOP + shown * CM, n = 11, part = (shown * CM - 12) / n;
    svg.set(coil, { d: `M${HANG} ${TOP}v6${Array.from({ length: n }, (_, i) => `l${i ? (i % 2 ? -24 : 24) : 12} ${round(i ? part : part, 2)}`).join('')}L${HANG} ${round(y, 1)}` });
    svg.set(line, { d: `M${HANG} ${y}H316` });
    bowl.clear();
    bowl.add('path', { d: `M${HANG - 20} ${y + 2}h40l-5 26h-30Z`, class: 'f area' });
    for (let i = 0; i < cup; i++) ball(bowl, HANG + (i < 3 ? (i - 1) * 11 : (i - 3.5) * 11), y + (i < 3 ? 22 : 12));
    svg.show(aim, fixed);
    const g = TOP + guess * CM;
    svg.set(dash, { d: `M${ARROW + 14} ${g}H316` });
    for (const e of [halo, grip]) svg.set(e, { cy: g });
  }
  const moving = stage.motion((s) => {
    shown += (spring(cup) - shown) * Math.min(s * 6, 1);
    if (Math.abs(spring(cup) - shown) < 0.03) { shown = spring(cup); moving.rest(); stage.update(); } else draw();
  }, { go: false });
  function swing() { if (stage.calm) shown = spring(cup); else moving.go(); }
  stage.drawn(draw);
  for (const m of [1, 2, 3, 4]) stage.handle({
    at: () => [GRIP, rowY(m) + CARD / 2], way: 'upright',
    to: (x, y) => { drag = { m, y: limit(y - CARD / 2, FIRST - 8, FIRST + 3 * STEP + 8) }; put(m, (drag.y - FIRST) / STEP); },
    axes: [{ label: `Row with ${m} marbles: place from above`, min: 1, max: 4, step: 1, get: () => order.indexOf(m) + 1, set: (v) => { drag = null; put(m, v - 1); } }],
  });
  const arrow = stage.handle({
    at: () => [ARROW, TOP + guess * CM], way: 'upright', to: (x, y) => { guess = limit(Math.round((y - TOP) / CM), 5, 30); told = true; },
    axes: [{ label: 'Line for 5 marbles', min: 5, max: 30, step: 1, get: () => guess, set: (v) => { guess = v; told = true; }, say: (v) => `${v} cm` }],
  });
  stage.numbers(() => `In the cup: **${cup}** | Length: **${spring(cup)} cm**`);
  const pick = stage.choice({
    label: 'Measure again with this many marbles', options: ['1', '2', '3', '4'], get: () => cup - 1,
    set: (v) => { cup = v + 1; notes[cup] = spring(cup); if (cup === 3) fixed = true; swing(); },
  });
  const both = () => { pick.show(sorted); arrow.show(fixed); };
  stage.again.push(both);
  both();
  const set = (f) => () => { drag = null; order = [1, 2, 3, 4]; sorted = true; f?.(); stage.update(); };
  const again = () => { notes[3] = spring(3); fixed = true; cup = 3; shown = spring(3); };
  return {
    checks: { order: () => inOrder() && !drag, again: () => inOrder() && !drag && fixed, next: () => fixed && !stage.held && guess === spring(5) && cup === 5 },
    solve: { order: set(), again: set(again), next: set(() => { again(); guess = spring(5); cup = 5; shown = spring(5); }) },
    // A short film leaves the second task out: then the third one does its part first.
    film: {
      order: async (film) => {
        await film.move([GRIP, FIRST + 2 * STEP + CARD / 2], [GRIP, FIRST + 3 * STEP + CARD / 2], 1);
        await film.move([GRIP, FIRST + CARD / 2], [GRIP, FIRST + 2 * STEP + CARD / 2], 1.2);
        await film.wait(0.8);
      },
      again: async (film) => { await film.set(5, 2); await film.wait(1.4); },
      next: async (film) => { if (!fixed) { await film.set(5, 2); await film.wait(0.6); } await film.move([ARROW, TOP + guess * CM], [ARROW, TOP + spring(5) * CM], 1.3); await film.wait(1.4); },
    },
  };
});
