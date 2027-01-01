// A word of one's own: it stands for four steps, and a wall is built with it. A finger pulls the tower in the word, and each tower in the wall is another one at once.
visual('primary-coding-own-word', (stage) => {
  const N = 5, PART = 69, LEFT = 8, BASE = 128, UNIT = 14, SLOT = 138, HIGH = 48, MOST = 5, SMALL = 12, FOOT = 292, TX = 276;
  let word = 2, slots = [true, false, true, false, true], at = null, ran = false, clock = 0; // at: how many pieces are drawn while it runs, null for all
  let pace = 1; // pace: the film goes quicker than a child needs to follow
  const towers = () => slots.filter(Boolean).length;
  /** The pieces of the line in order: [slot, step of the word or -1, x, y at its end]. */
  function pieces() {
    const out = [];
    slots.forEach((tower, i) => {
      const x = LEFT + i * PART, top = BASE - word * UNIT;
      if (tower) out.push([i, 0, x, top], [i, 1, x + 44, top], [i, 2, x + 44, BASE], [i, 3, x + PART, BASE]);
      else out.push([i, -1, x + PART, BASE]);
    });
    return out;
  }
  const svg = stage.svg(360, 304, 'A wall with towers, below it five places with the words tower or walk, and a box that says what tower means');
  stage.view.root.setAttribute('role', 'group'); // the places are buttons, so it isn't one picture
  const wall = svg.add('path', { class: 'b area plain' }), line = svg.add('polyline', { class: 'e', style: 'stroke-width:5' }), robot = svg.group(), list = svg.group();
  robot.add('path', { d: 'M0 -25V-32', class: 'e bold' });
  robot.add('circle', { cy: -33, r: 3, class: 'e solid plain' });
  robot.add('rect', { x: -11, y: -26, width: 22, height: 19, rx: 6, class: 'e solid', style: 'stroke:var(--card)' });
  for (const s of [-1, 1]) { robot.add('circle', { cx: s * 4.5, cy: -17, r: 2.6, class: 'plain', style: 'fill:var(--card)' }); robot.add('circle', { cx: s * 6, cy: -5, r: 4, style: 'fill:var(--text);stroke:var(--card)' }); }
  const change = (i) => { slots[i] = !slots[i]; changed(); stage.update(); };
  const buttons = slots.map((_, i) => {
    const b = svg.add('rect', { x: LEFT + i * PART + 1, y: SLOT, width: PART - 3, height: HIGH, rx: 10, class: 'plain', role: 'button', tabindex: 0, style: 'pointer-events:all;cursor:pointer' });
    b.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); change(i); } });
    return b;
  });
  stage.tap((x, y) => { const i = Math.floor((x - LEFT) / PART); if (y > SLOT - 2 && y < SLOT + HIGH + 2 && slots[i] !== undefined) change(i); });
  const changed = () => { at = null; run.rest(); };
  const label = (x, y, words, more = '') => list.add('text', { x, y, class: 'middle', style: `stroke:none;fill:var(--text);${more}` }, words);
  stage.drawn(() => {
    const all = pieces(), done = at === null ? all : all.slice(0, at), lit = at ? all[at - 1] : null, points = [[LEFT, BASE], ...done.map(([, , x, y]) => [x, y])], [x, y] = points.at(-1);
    svg.set(line, { points: points.map((p) => p.join()).join(' ') });
    svg.set(wall, { d: done.filter(([, s]) => s === 1).map(([i]) => `M${LEFT + i * PART} ${BASE}v${-word * UNIT}h44V${BASE}Z`).join('') || null });
    robot.root.style.cssText = `transition:transform ${at === null ? 0 : 0.18}s;transform:translate(${limit(x, 14, 346)}px,${y}px)`;
    list.clear();
    slots.forEach((tower, i) => {
      const on = lit?.[0] === i, x0 = LEFT + i * PART + 1;
      list.add('rect', { x: x0, y: SLOT, width: PART - 3, height: HIGH, rx: 10, class: `${tower ? 'b' : 'f'} area ${on ? 'bold' : tower ? '' : 'plain'}`, style: on ? 'stroke:var(--accent);stroke-width:4' : tower ? '' : 'fill-opacity:.15' });
      label(x0 + PART / 2 - 1.5, SLOT + 29, tower ? 'tower' : 'walk', `font-size:15px;${tower ? 'font-weight:700' : ''}`);
      svg.set(buttons[i], { 'aria-label': `Place ${i + 1}: ${tower ? 'tower' : 'walk'}. Change it` });
    });
    list.add('rect', { x: 4, y: 198, width: 352, height: 103, rx: 12, class: 'b bold', style: 'fill:var(--warn);fill-opacity:.08' });
    list.add('text', { x: 18, y: 222, class: 'strong' }, 'tower means:');
    [`up ${word}`, 'right', `down ${word}`, 'right'].forEach((words, k) => {
      const on = lit?.[1] === k, x0 = 14 + k * 62;
      list.add('rect', { x: x0, y: 240, width: 58, height: 40, rx: 9, class: on ? 'e area bold' : 'f area', style: on ? 'fill-opacity:.5' : 'fill-opacity:.18;stroke:none' });
      label(x0 + 29, 265, words, 'font-size:15px');
    });
    const top = FOOT - word * SMALL;
    list.add('path', { d: `M${TX} ${FOOT}V${top}h44V${FOOT}`, class: 'b area plain' });
    list.add('polyline', { points: `${TX},${FOOT} ${TX},${top} ${TX + 44},${top} ${TX + 44},${FOOT} ${TX + 69},${FOOT}`, class: 'e heavy' });
    list.add('circle', { cx: TX + 22, cy: top, r: 14, class: 'e halo' });
    list.add('circle', { cx: TX + 22, cy: top, r: 8, class: 'e grip' });
  });
  const run = stage.motion((s) => {
    clock += s * pace;
    if (clock < 0.28) return;
    clock = 0;
    at++;
    if (at > pieces().length) { ran = true; changed(); }
    stage.update();
  }, { go: false });
  const set = (v) => { v = limit(Math.round(v), 1, MOST); if (v !== word) { word = v; changed(); } };
  stage.handle({
    at: () => [TX + 22, FOOT - word * SMALL], way: 'upright', to: (_, y) => set((FOOT - y) / SMALL),
    axes: [{ label: 'How high the tower in the word is', min: 1, max: MOST, step: 1, get: () => word, set }],
  });
  stage.buttons([['Run', () => { if (stage.calm) { changed(); ran = true; return; } at = 0; clock = 0.1; run.go(); }]]);
  return {
    checks: { run: () => ran && at === null, tall: () => !stage.held && word === MOST && towers() > 0, all: () => towers() === N },
    solve: {
      run: () => { changed(); ran = true; stage.update(); }, tall: () => { set(MOST); if (!towers()) slots[0] = true; stage.update(); },
      all: () => { slots = slots.map(() => true); changed(); stage.update(); },
    },
    film: {
      run: async (film) => { pace = 2; await film.press('Run', (pieces().length + 1) * 0.15 + 0.4); },
      all: async (film) => { for (let i = 0; i < N; i++) if (!slots[i]) await film.tap(LEFT + (i + 0.5) * PART, SLOT + HIGH / 2); await film.wait(0.6); },
    },
  };
});
