// A collector that works while the program runs. Two things that the program does are pulled along the steps of the collector, and for some orders a thing in use is freed.
visual('programming-clean-meanwhile', (stage) => {
  const W = 360, H = 306, INK = 'stroke:none;fill:var(--text);font-weight:600', NEVER = 6, EACH = 0.7;
  const LETTERS = [...'ABCDX'], AT = LETTERS.map((_, i) => [36 + i * 72, 78]), STEPS = 158, RAIL = [218, 276];
  const step = (k) => 46 + (k - 1) * 52, gap = (g) => (g === NEVER ? 342 : 20 + g * 52); // step 1 to 5, and the gaps before and after them, 0 to 5
  let give = 0, cut = 5, own = 5, rule = 0, time = NEVER; // give, cut: the gap in which the program does it. own: where the finger put cut, before give pushed it on. time: how many steps are done, NEVER is after the sweep
  /** The colors after [until] steps, and what the program has done by then. 0: not seen, 1: waits, 2: done. */
  function state(until) {
    const mark = [1, 0, 0, 0, 0];
    let arrow = false, link = true;
    for (let g = 0; g <= Math.min(until, 5); g++) {
      if (g >= 1 && mark[g - 1] === 1) { // step g looks at one thing, and its arrows make others wait
        mark[g - 1] = 2;
        if (g <= 3 || g === 4 && link) mark[g] ||= 1;
        if (g === 1 && arrow) mark[4] ||= 1;
      }
      if (g === give) { arrow = true; if (rule) mark[4] ||= 1; }
      if (g === cut) link = false;
    }
    return { mark, arrow, link, freed: until >= NEVER && mark[4] === 0 };
  }
  /** What becomes of X: 'kept', 'lost', 'gone' (rightly) or 'late'. */
  function end() { const { arrow, link, freed } = state(NEVER), needed = arrow || link; return needed ? (freed ? 'lost' : 'kept') : freed ? 'gone' : 'late'; }
  const WORDS = { kept: '[d:X is in use, and it is kept]', lost: '[c:X is in use, and it was freed]', gone: '[d:X is garbage, and it was freed]', late: '[b:X is garbage, and it is still there]' };
  const run = stage.motion((s) => { time = Math.min(NEVER, time + s / EACH); if (time === NEVER) { run.rest(); stage.update(); } else draw(); }, { go: false, held: false });

  const svg = stage.svg(W, H, 'Five things in a row with arrows between them, below them the steps of the collector, and two rails for what the program does'), g = svg.group();
  function draw() {
    g.clear();
    const now = Math.floor(time), { mark, arrow, link, freed } = state(now), bad = freed && arrow;
    LETTERS.slice(0, 4).forEach((_, i) => { if (i < 3 || link) g.arrow(i === 3 ? 'a bold' : 'f bold').to(AT[i][0] + 21, 78, AT[i + 1][0] - 21, 78, 10); });
    if (!link) g.add('path', { d: 'M270 72l12 12M282 72l-12 12', class: 'a bold' });
    if (arrow) {
      g.add('path', { d: 'M36 57C60 4 280 -6 318 48', class: `${bad ? 'c' : 'e'} heavy`, style: 'fill:none' });
      g.add('path', { d: 'M322 56L311 48L322 42Z', class: `${bad ? 'c' : 'e'} solid` });
    }
    g.add('text', { x: 36, y: 129, class: 'middle', style: 'font-family:var(--mono)' }, 'name');
    g.arrow('f bold').to(36, 116, 36, 99, 9);
    LETTERS.forEach((c, i) => {
      const [x, y] = AT[i];
      if (i === 4 && freed) { g.add('circle', { cx: x, cy: y, r: 20, class: bad ? 'c dashed bold' : 'f dashed' }); g.add('text', { x, y: y + 5, class: 'middle' }, 'free'); return; }
      g.add('circle', { cx: x, cy: y, r: 20, class: mark[i] === 2 ? 'd area bold' : mark[i] ? 'b dashed heavy' : 'f bold' });
      g.add('text', { x, y: y + 6, class: 'middle', style: `${INK};font-size:16px` }, c);
    });
    for (let k = 1; k <= 5; k++) {
      const on = now >= k && state(k).mark[k - 1] === 2;
      g.add('rect', { x: step(k) - 15, y: STEPS - 15, width: 30, height: 30, rx: 8, class: on ? 'd area' : 'f' });
      g.add('text', { x: step(k), y: STEPS + 5, class: 'middle', style: INK }, LETTERS[k - 1]);
    }
    g.add('rect', { x: 290, y: STEPS - 15, width: 54, height: 30, rx: 8, class: time === NEVER ? 'd area' : 'f' });
    g.add('text', { x: 317, y: STEPS + 5, class: 'middle', style: INK }, 'sweep');
    [[cut, 'a', 1], [give, 'e', 0]].forEach(([v, c, k]) => g.add('path', { d: `M${gap(v)} ${RAIL[k] - 12}V${STEPS - 20}`, class: `${c} dashed`, style: k ? 'stroke-opacity:.45' : null }));
    [[give, 'e', 'A gets an arrow to X', NEVER], [cut, 'a', 'D loses its arrow to X', 5]].forEach(([v, c, words, far], k) => {
      const y = RAIL[k];
      g.add('path', { d: `M${gap(0)} ${y}H${gap(5)}`, class: 'grid', style: 'stroke-width:5' });
      if (far === NEVER) g.add('circle', { cx: gap(NEVER), cy: y, r: 5, class: 'f' });
      for (let q = 0; q <= 5; q++) g.add('circle', { cx: gap(q), cy: y, r: 2.5, class: 'f solid' });
      const card = 'paint-order:stroke;stroke:var(--card);stroke-width:6px';
      g.add('text', { x: 6, y: y - 22, class: c, style: card }, words);
      if (!k) g.add('text', { x: W - 2, y: y - 22, class: 'end', style: card }, 'never');
      g.add('circle', { cx: gap(v), cy: y, r: 14, class: `${c} halo` });
      g.add('circle', { cx: gap(v), cy: y, r: 8, class: `${c} grip` });
    });
    if (time < NEVER) g.add('path', { d: `M${20 + time * 52} ${STEPS - 22}v44`, class: 'd heavy' });
  }
  stage.drawn(draw);
  const whole = () => { run.rest(); time = NEVER; };
  // The program reads the arrow of D first and gives it to A, so the giving never comes after the cut.
  const setGive = (v) => { whole(); give = limit(Math.round(v), 0, NEVER); cut = give === NEVER ? own : Math.max(own, give); };
  const setCut = (v) => { whole(); own = cut = limit(Math.round(v), give === NEVER ? 0 : give, 5); };
  stage.handle({ at: () => [gap(give), RAIL[0]], way: 'sideways', to: (x) => setGive(x > 312 ? NEVER : Math.min(5, (x - 20) / 52)),
    axes: [{ label: 'When A gets an arrow to X', min: 0, max: NEVER, step: 1, get: () => give, set: setGive, say: (v) => (v === NEVER ? 'never' : `after step ${v}`) }] });
  stage.handle({ at: () => [gap(cut), RAIL[1]], way: 'sideways', to: (x) => setCut((x - 20) / 52),
    axes: [{ label: 'When D loses its arrow to X', min: 0, max: 5, step: 1, get: () => cut, set: setCut, say: (v) => `after step ${v}` }] });
  stage.numbers(() => WORDS[end()]);
  stage.choice({ label: 'What happens when the program stores an arrow', options: ['No rule', 'Storing marks'], get: () => rule, set: (v) => { whole(); rule = v; } });
  stage.buttons([['Show it step by step', () => { if (stage.calm) time = time === NEVER ? 0 : time + 1; else { time = 0; run.go(); } }]]);
  const go = (a, b, r) => () => { whole(); [give, cut, own, rule] = [a, b, b, r]; stage.update(); };
  return {
    checks: {
      lose: () => !stage.held && end() === 'lost',
      rule: () => !stage.held && rule === 1 && give >= 1 && give <= cut && cut <= 3,
      late: () => !stage.held && end() === 'late',
    },
    solve: { lose: go(1, 2, 0), rule: go(1, 2, 1), late: go(NEVER, 4, 0) },
    film: {
      lose: async (film) => { await film.set(0, 1); await film.set(1, 2); await film.press('Show it step by step', 4.6); },
      rule: async (film) => { if (give !== 1) await film.set(0, 1); if (cut !== 2) await film.set(1, 2); await film.set(2, 1); await film.press('Show it step by step', 4.6); },
      late: async (film) => { await film.set(0, NEVER); await film.set(1, 4); },
    },
  };
});
