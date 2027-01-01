// A crash against a wall: a finger sets how far the front of the car can fold. Below, the push on the person as a rectangle: how hard by how far.
visual('things-crumple-zone', (stage) => {
  const G = 9.81, BELT = 0.1, DASH = 0.05, FREE = 0.45; // m: what the belt gives, what a dashboard gives, and the room before it
  let fold = 0.4, kmh = 50, belted = 0, time = null, over = false; // time: below 0 on the way to the wall, and 0 to 1 while it crashes, slowly
  const speed = () => kmh / 3.6;
  /** The way on which the person loses all speed, and how many times the own weight presses on the way, when it presses evenly. */
  const way = () => (belted ? DASH : fold + BELT), push = (d = way()) => speed() ** 2 / (2 * G * d);

  const W = 360, H = 322, WALL = 336, ROAD = 132, M = 96, CELL = 150, MID = 96, BASE = 172; // BASE is where the cabin ends before the crash
  const svg = stage.svg(W, H, 'A car before a wall with a person in it, and below it the push on the person over the way');
  svg.add('path', { d: `M4 ${ROAD}H${WALL}`, class: 'axis' });
  svg.add('rect', { x: WALL, y: 20, width: 20, height: ROAD - 20, rx: 2, class: 'f area' });
  svg.add('path', { d: [0, 1, 2, 3, 4].map((i) => `M${WALL} ${44 + i * 20}l20 -14`).join(''), class: 'f' });
  const nose = svg.add('path', { class: 'b area bold' }), folds = svg.add('path', { class: 'b' }), cell = svg.group();
  cell.add('path', { d: `M-${CELL} -14V-44Q-${CELL} -52 -${CELL - 10} -54L-${CELL - 22} -58L-${CELL - 48} -92Q-${CELL - 52} -96 -${CELL - 60} -96H-44Q-38 -96 -34 -91L-10 -58L0 -56V-14Z`, class: 'a area bold' });
  cell.add('path', { d: 'M-8 -56L-16 -34', class: 'f heavy' });
  cell.add('circle', { cx: -18, cy: -36, r: 9, class: 'f', style: 'stroke-width:3' });
  cell.add('path', { d: 'M-82 -20L-72 -24L-80 -62M-72 -24H-50', class: 'f', style: 'stroke-width:6;stroke-opacity:.6' });
  cell.add('circle', { cx: -118, cy: -12, r: 13, class: 'f dot' });
  const front = svg.add('circle', { cy: ROAD - 12, r: 13, class: 'f dot' });
  const person = svg.group(), belt = svg.add('path', { class: 'd', style: 'stroke-width:5' });
  person.add('circle', { cx: 0, cy: -72, r: 9, class: 'e solid plain' });
  person.add('path', { d: 'M-3 -58L4 -32H28L36 -18', class: 'e', style: 'stroke-width:11' });
  person.add('path', { d: 'M1 -52L20 -42L32 -46', class: 'e', style: 'stroke-width:5' });
  const arrow = svg.arrow('c heavy'), halo = svg.add('circle', { r: 14, class: 'b halo' }), grip = svg.add('circle', { r: 8, class: 'b grip' });
  const note = svg.add('text', { x: 6, y: 14, class: 'strong' }), long = svg.add('text', { class: 'b strong middle' });
  // The rectangle: the way to the right, the push upward.
  const LEFT = 50, LOW = 290, WIDE = 262, TALL = 118, FAR = 1.2, MOST = 60, X = (d) => LEFT + d / FAR * WIDE, Y = (g) => LOW - g / MOST * TALL;
  for (const g of [20, 40, 60]) { svg.add('path', { d: `M${LEFT} ${Y(g)}H${LEFT + WIDE}`, class: 'grid' }); svg.add('text', { x: LEFT - 6, y: Y(g) + 4, class: 'end' }, `${g} ×`); }
  const box = svg.add('path', { class: 'c area bold' });
  svg.add('path', { d: `M${LEFT} ${LOW - TALL - 4}V${LOW}H${LEFT + WIDE}`, class: 'axis' });
  for (const d of [0.5, 1]) svg.add('text', { x: X(d), y: LOW + 17, class: 'middle' }, `${d} m`);
  svg.add('text', { x: LEFT + 2, y: LOW + 17, class: 'middle' }, '0');
  const cuts = svg.add('path', { style: 'stroke:var(--card);stroke-width:4' }); // the bar goes on far above the picture
  const big = svg.add('text', { y: 0, class: 'c strong' }), small = svg.add('text', { y: 0 }), more = svg.add('text', { y: 0 });

  function draw() {
    // The crash in slow motion. With even braking the way goes as 1 - (1 - t)².
    const t = over ? 1 : Math.max(0, time ?? 0), far = 1 - (1 - Math.min(1, t * (belted ? 1.6 : 1))) ** 2, crashed = over || time !== null;
    const gone = fold * M * (crashed ? far : 0), full = fold * M + 14, away = WALL - BASE - full, comes = over ? 0 : time === null ? 1 : Math.max(0, -time / 0.35), tip = WALL - away * comes, base = tip - full + gone;
    // The front folds like paper: its top line gets more and more bent.
    const n = 6, left = full - gone, top = (k) => ROAD - 54 + k * 2.2 - (k % 2 ? 9 * gone / (fold * M + 10) : 0);
    const upper = Array.from({ length: n + 1 }, (_, k) => `${round(base + left * k / n, 1)} ${round(top(k), 1)}`).join('L');
    svg.set(nose, { d: `M${round(base, 1)} ${ROAD - 14}L${upper}L${round(tip, 1)} ${ROAD - 14}Z` });
    svg.set(folds, { d: t > 0 ? Array.from({ length: n - 1 }, (_, k) => `M${round(base + left * (k + 1) / n, 1)} ${round(top(k + 1), 1)}l${k % 2 ? 3 : -3} 14l${k % 2 ? -5 : 5} 12`).join('') : '' });
    svg.set(cell.root, { transform: `translate(${round(base, 1)} ${ROAD})` });
    svg.set(front, { cx: Math.max(base + 6, base + left * 0.3) });
    // The person: held by the belt, or going on until the dashboard.
    const slip = !crashed ? 0 : belted ? Math.min(FREE, t * (FREE + 0.02)) * M * 0.62 : BELT * M * far;
    svg.set(person.root, { transform: `translate(${round(base - MID + 20 + slip, 1)} ${ROAD}) rotate(${belted && crashed ? round(slip * 0.5, 1) : 0} 0 -20)` });
    const px = base - MID + 20 + slip;
    svg.set(belt, { d: belted ? '' : `M${round(px - 8, 1)} ${ROAD - 59}L${round(px + 8, 1)} ${ROAD - 30}` });
    const g = push(), shown = over ? Math.min(74, g * 1.1) : 0;
    arrow.to(px - 12, ROAD - 46, px - 12 - shown, ROAD - 46);
    const still = time === null && !over;
    for (const e of [halo, grip]) { svg.show(e, still); svg.set(e, { cx: tip, cy: ROAD - 29 }); }
    svg.set(long, { x: Math.min((base + tip) / 2, W - 50), y: ROAD + 18 }, still ? `folds ${fold} m` : over ? `folded ${fold} m` : '');
    svg.set(note, {}, over ? `from ${kmh} km/h to 0 in ${say(2 * way() / speed(), 2)} s` : still ? `${kmh} km/h` : 'very slow motion');
    // The same energy is the same area. What is over the edge is cut off there.
    const high = Math.min(g, MOST + 5), d = way();
    svg.set(box, { d: `M${X(0)} ${LOW}V${Y(high)}H${X(d)}V${LOW}Z`, class: `c area ${over ? 'bold' : 'dashed'}` });
    // Beside the rectangle, or above it when that is too long.
    const above = d > 0.72, tx = above ? X(d) - 2 : X(d) + 8, end = above ? 'end' : '';
    svg.set(big, { x: tx, y: above ? Y(high) - 26 : Math.min(Y(high) + 14, LOW - 26), class: `c strong ${end}` }, `${say(g, 0)} × own weight`);
    svg.set(small, { x: tx, y: above ? Y(high) - 8 : Math.min(Y(high) + 32, LOW - 8), class: end }, `over ${round(d, 2)} m`);
    const off = g > MOST + 5;
    svg.show(cuts, off); svg.show(more, off);
    svg.set(cuts, { d: `M${X(0) - 4} ${Y(MOST) + 16}L${X(d) + 4} ${Y(MOST) + 10}M${X(0) - 4} ${Y(MOST) + 25}L${X(d) + 4} ${Y(MOST) + 19}` });
    svg.set(more, { x: X(d) + 8, y: Y(high) + 50 }, 'the bar is cut off: it is higher');
  }
  const crash = stage.motion((s) => { if (time === null) return; time += time < 0 ? s * 0.9 : s / 2.2; if (time >= 1) { time = null; over = true; crash.rest(); } stage.update(); }, { go: false });
  const back = () => { crash.rest(); time = null; over = false; };
  stage.drawn(draw);
  const set = (d) => { fold = limit(round(d, 1), 0.1, 1); back(); };
  stage.handle({
    at: () => [BASE + 14 + fold * M, ROAD - 29], way: 'sideways', to: (x) => { if (time === null && !over) set((x - BASE - 14) / M); },
    axes: [{ label: 'How far the front can fold', min: 0.1, max: 1, step: 0.1, get: () => fold, set, say: (d) => `${d} m` }],
  });
  stage.buttons([[() => (over || time !== null ? 'Back' : 'Crash'), () => { if (over || time !== null) return back(); if (stage.calm) over = true; else { time = -0.35; crash.go(); } }]]);
  stage.choice({ label: 'The person', options: ['With belt', 'Without belt'], get: () => belted, set: (i) => { belted = i; back(); } });
  stage.slider({ label: 'Speed', color: 'a', min: 20, max: 70, step: 10, get: () => kmh, set: (v) => { kmh = v; back(); }, say: (v) => `${v} km/h` });
  const put = (d, b) => () => { fold = d; belted = b; kmh = 50; crash.rest(); time = null; over = true; stage.update(); };
  return {
    checks: {
      stiff: () => over && !belted && kmh === 50 && fold < 0.15,
      soft: () => over && !belted && kmh === 50 && push() < 15,
      belt: () => over && belted === 1 && kmh === 50 && fold < 0.15,
    },
    solve: { stiff: put(0.1, 0), soft: put(0.7, 0), belt: put(0.1, 1) },
    film: {
      stiff: async (film) => { await film.set(0, 0.1); await film.press('Crash', 2.7); },
      belt: async (film) => { await film.press('Without belt', 0.2); await film.press('Crash', 2.7); },
      soft: async (film) => { await film.press('With belt', 0.1); await film.set(0, 0.7); await film.press('Crash', 2.7); },
    },
  };
});
