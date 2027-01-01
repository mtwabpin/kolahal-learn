// How many things fit at once? A handful of signs is shown for a second, goes away for a second, and comes back with one sign exchanged. Below,
// a model with four places says how many of the things find one, and the person's own rounds are marked over it.
visual('people-attention-how-many', (stage) => {
  // Draws with a fixed start, so that a round is the same in a film and in a test.
  const draws = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
  const random = draws(2024), W = 360, H = 322, LEAST = 2, MOST = 9, PLACES = 4, LOOK = 1, AWAY = 1;
  const SIGNS = [
    ['circle', 'a', 'M16 0A16 16 0 1 1 -16 0A16 16 0 1 1 16 0Z'], ['square', 'b', 'M-15 -15H15V15H-15Z'], ['triangle', 'c', 'M0 -17L18 14H-18Z'],
    ['diamond', 'd', 'M0 -19L15 0L0 19L-15 0Z'], ['cross', 'a', 'M-6 -17H6V-6H17V6H6V17H-6V6H-17V-6H-6Z'], ['star', 'b', 'M0 -19L5 -6L18 -6L8 3L12 16L0 8L-12 16L-8 3L-18 -6L-5 -6Z'],
    ['moon', 'c', 'M9 -16A18 18 0 1 0 9 16A17 17 0 0 1 9 -16Z'], ['heart', 'd', 'M0 16C-26 -2 -14 -20 0 -8C14 -20 26 -2 0 16Z'], ['arrow', 'a', 'M0 -18L16 0H7V17H-7V0H-16Z'],
    ['house', 'b', 'M-18 -2L0 -18L18 -2H13V16H-13V-2Z'], ['drop', 'c', 'M0 -19C6 -8 14 -2 14 6A14 12 0 0 1 -14 6C-14 -2 -6 -8 0 -19Z'], ['hourglass', 'd', 'M-14 -17H14L3 0L14 17H-14L-3 0Z'],
  ];
  let count = 3, phase = 'ready', time = 0, things = [], changed = 0, old = 0, pick = null, rounds = []; // things: [cell, sign] of each
  const mixed = (list) => { const l = [...list]; for (let i = l.length - 1; i > 0; i--) { const k = Math.floor(random() * (i + 1)); [l[i], l[k]] = [l[k], l[i]]; } return l; };
  function deal() {
    const cells = mixed([...Array(9).keys()]), signs = mixed([...SIGNS.keys()]);
    things = Array.from({ length: count }, (_, i) => [cells[i], signs[i]]);
    changed = Math.floor(random() * count);
    old = things[changed][1];
    phase = 'ready'; pick = null; time = 0;
    return signs[count];
  }
  let other = deal();

  const svg = stage.svg(W, H, 'Nine cells with signs in some of them, and below how many of the things find one of four places');
  const X = (c) => 64 + 116 * (c % 3), Y = (c) => 34 + 64 * Math.floor(c / 3);
  for (let c = 0; c < 9; c++) svg.add('rect', { x: X(c) - 54, y: Y(c) - 29, width: 108, height: 58, rx: 12, class: 'f area plain', style: 'fill-opacity:.1' });
  const marks = Array.from({ length: MOST }, () => svg.add('path', { class: 'a solid' }));
  const ring = svg.add('rect', { width: 104, height: 54, rx: 11, class: 'e bold' }), mine = svg.add('rect', { width: 104, height: 54, rx: 11, class: 'f dashed bold' }), was = svg.add('path', { class: 'f dashed' });
  const LOW = 300, TALL = 52, B = (n) => 30 + (n - LEAST) * 43;
  svg.add('text', { x: 8, y: 219 }, 'find a place, if there are four');
  svg.add('circle', { cx: 224, cy: 215, r: 4, class: 'd solid plain' });
  svg.add('text', { x: 232, y: 219 }, 'found');
  svg.add('circle', { cx: 278, cy: 215, r: 3, class: 'f' });
  svg.add('text', { x: 286, y: 219 }, 'not found');
  const bars = Array.from({ length: MOST - LEAST + 1 }, (_, i) => {
    const n = i + LEAST, h = TALL * Math.min(1, PLACES / n);
    svg.add('rect', { x: B(n) - 14, y: LOW - TALL, width: 28, height: TALL, rx: 4, class: 'f dashed', style: 'stroke-opacity:.6' });
    const bar = svg.add('rect', { x: B(n) - 14, y: LOW - h, width: 28, height: h, rx: 4, class: 'e area' });
    svg.add('text', { x: B(n), y: LOW + 17, class: 'middle' }, n);
    return bar;
  });
  const hits = svg.add('path', { class: 'd', style: 'stroke-width:8' }), misses = svg.group();
  const choose = (c) => {
    const i = things.findIndex((t) => t[0] === c);
    if (phase !== 'ask' || i < 0) return;
    pick = i; phase = 'told';
    rounds.push([count, i === changed]);
  };
  const buttons = Array.from({ length: 9 }, (_, c) => {
    const b = Object.assign(make('button'), { type: 'button' });
    b.style.cssText = `position:absolute;padding:0;margin:0;min-height:0;border:0;background:none;border-radius:12px;left:${(X(c) - 57) / W * 100}%;top:${(Y(c) - 31) / H * 100}%;width:${114 / W * 100}%;height:${62 / H * 100}%`;
    press(b, () => { choose(c); stage.update(); });
    stage.box.append(b);
    return b;
  });

  function draw() {
    const seen = phase !== 'away';
    marks.forEach((m, i) => {
      const t = things[i];
      svg.show(m, !!t && seen);
      if (t) svg.set(m, { d: SIGNS[t[1]][2], class: `${SIGNS[t[1]][1]} solid`, transform: `translate(${X(t[0])} ${Y(t[0])})`, style: phase === 'ready' ? 'fill-opacity:.35;stroke-opacity:.5' : null });
    });
    const told = phase === 'told', at = things[changed][0];
    svg.show(ring, told);
    svg.set(ring, { x: X(at) - 52, y: Y(at) - 27 });
    svg.show(mine, told && pick !== changed);
    if (told) svg.set(mine, { x: X(things[pick][0]) - 52, y: Y(things[pick][0]) - 27 });
    svg.show(was, told);
    svg.set(was, { d: SIGNS[old][2], transform: `translate(${X(at) + 37} ${Y(at) - 12}) scale(.55)` });
    for (const [c, b] of buttons.entries()) {
      const t = things.find((x) => x[0] === c);
      b.hidden = !(phase === 'ask' && t);
      b.setAttribute('aria-label', t ? `${SIGNS[t[1]][0]}, row ${Math.floor(c / 3) + 1}, column ${c % 3 + 1}` : '');
    }
    bars.forEach((b, i) => svg.set(b, { class: i + LEAST === count ? 'e solid' : 'e area' }));
    // The rounds stand in the column of their number, found ones as dots and the others as rings.
    const up = {};
    let d = '';
    misses.clear();
    for (const [n, good] of rounds.slice(-40)) {
      const k = up[n] = (up[n] ?? 0) + 1, x = B(n) - 9 + 9 * ((k - 1) % 3), y = LOW - TALL - 8 - 9 * Math.floor((k - 1) / 3);
      if (k > 6) continue;
      if (good) d += `M${x} ${y}h0`; else misses.add('circle', { cx: x, cy: y, r: 3, class: 'f' });
    }
    svg.set(hits, { d });
  }
  const run = stage.motion((seconds) => {
    time += seconds;
    if (phase === 'look' && time >= LOOK) { phase = 'away'; time = 0; } else if (phase === 'away' && time >= AWAY) { phase = 'ask'; things[changed][1] = other; run.rest(); }
    stage.update();
  }, { go: false, held: false });
  const show = () => { other = deal(); phase = 'look'; run.go(); };
  stage.drawn(draw);
  stage.numbers(() => ({ ready: 'Press Show, then look at the signs', look: 'Look at them', away: 'Gone for a second', ask: 'One has changed: tap it', told: pick === changed ? '[e:Found it]' : 'It was the one with the [e:frame]' })[phase]);
  stage.stepper({ label: 'How many things', color: 'e', min: LEAST, max: MOST, get: () => count, set: (v) => { count = v; run.rest(); other = deal(); } });
  stage.buttons([[() => (phase === 'told' ? 'Show the next ones' : 'Show'), show]]);

  const last = (from, to) => () => phase === 'told' && count >= from && count <= to;
  const solve = (n) => () => { count = n; run.rest(); other = deal(); things[changed][1] = other; phase = 'ask'; choose(things[changed][0]); stage.update(); };
  const film = (n) => async (f) => {
    if (count !== n) await f.set(0, n);
    await f.press(phase === 'told' ? 'Show the next ones' : 'Show', LOOK + AWAY + 0.5);
    await f.tap(X(things[changed][0]), Y(things[changed][0]));
    await f.wait(0.6);
  };
  return { checks: { few: last(2, 3), many: last(8, 9), between: last(4, 6) }, solve: { few: solve(3), many: solve(8), between: solve(5) }, film: { few: film(3), many: film(8), between: film(5) } };
});
