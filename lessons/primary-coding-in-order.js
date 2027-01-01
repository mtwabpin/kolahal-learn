// Steps in order: a mouse, a key, a door and a piece of cheese. A finger drags the five steps into another order, and the mouse does them from the top.
visual('primary-coding-in-order', (stage) => {
  const W = 360, TOP = 104, ROW = 43, GROUND = 88, KEY = 112, DOOR = 222, CHEESE = 322, HOME = 30;
  const WORDS = { k: 'Walk to the key', t: 'Take the key', d: 'Walk to the door', o: 'Open the door', c: 'Walk to the cheese' };
  let order = [...'kdotc'], at = 0, held = null, chosen = -1, clock = 0;

  let pace = 1; // pace: the film goes quicker than a child needs to follow
  /** The world after the first [count] steps. stuck: what keeps the mouse from doing the last one of them. */
  function follow(steps, count) {
    let x = HOME, key = false, open = false;
    for (let i = 0; i < Math.min(count, steps.length); i++) {
      const s = steps[i], stop = (stuck) => ({ x, key, open, i, stuck });
      if (s === 'k') x = KEY;
      else if (s === 't') { if (x !== KEY) return stop('No key here'); key = true; }
      else if (s === 'd') x = DOOR - 32;
      else if (s === 'o') { if (x !== DOOR - 32) return stop('No door here'); if (!key) return stop('No key'); open = true; }
      else if (open) x = CHEESE - 40;
      else { x = DOOR - 32; return stop('The door is shut'); }
    }
    return { x, key, open, i: Math.min(count, steps.length) - 1, stuck: '' };
  }
  const now = () => follow(order, at), over = () => at > 0 && (at >= order.length || !!now().stuck), won = () => over() && !now().stuck;
  const changed = () => { at = 0; run.rest(); };

  const svg = stage.svg(W, 322, 'A mouse, a key, a closed door and a piece of cheese. Below them are five steps in a list');
  svg.add('path', { d: `M6 ${GROUND}H354`, class: 'f heavy' });
  // The wall goes up to the top of the drawing, so nobody walks past it.
  svg.add('path', { d: `M${DOOR} 2V28`, class: 'f', style: 'stroke-width:12;stroke-linecap:butt' });
  const door = svg.add('path', { class: 'b area bold' }), lock = svg.add('circle', { r: 3, class: 'b solid' });
  const cheese = svg.group({ transform: `translate(${CHEESE} ${GROUND - 4})` });
  cheese.add('path', { d: 'M-18 0V-12L14 -28Q20 -20 18 -12V0Z', class: 'b area bold' });
  cheese.add('path', { d: 'M-18 -12H18', class: 'b bold' });
  for (const [x, y, r] of [[-8, -5, 3], [7, -6, 3.5], [8, -18, 2.5]]) cheese.add('circle', { cx: x, cy: y, r, class: 'b solid plain' });
  const key = svg.group();
  key.add('circle', { cx: -8, r: 6, class: 'e heavy' });
  key.add('path', { d: 'M-2 0H14M9 0V6M14 0V6', class: 'e heavy' });
  const mouse = svg.group();
  mouse.add('path', { d: 'M-16 -6Q-34 -2 -30 -18', class: 'f bold' });
  mouse.add('path', { d: 'M-18 0Q-20 -22 -2 -23Q8 -30 20 -9Q16 -1 6 0Z', style: 'fill:var(--muted);stroke:var(--card)' });
  mouse.add('circle', { cx: -1, cy: -25, r: 7.5, style: 'fill:var(--muted);stroke:var(--card)' });
  mouse.add('circle', { cx: 9, cy: -14, r: 2, class: 'plain', style: 'fill:var(--card)' });
  mouse.add('circle', { cx: 20, cy: -9, r: 2.5, class: 'c solid plain' });
  const says = svg.add('text', { y: 42, class: 'c strong middle' }), list = svg.group();

  function block(i, y, { lit, bad, ring } = {}) {
    const color = bad ? 'c' : lit ? 'e' : 'f';
    list.add('rect', { x: 6, y: y + 2, width: 348, height: ROW - 4, rx: 10, style: 'fill:var(--card);stroke:none' });
    list.add('rect', { x: 6, y: y + 2, width: 348, height: ROW - 4, rx: 10, class: `${color} area ${lit || bad ? 'bold' : 'plain'}`, style: lit || bad ? '' : 'fill-opacity:.15' });
    if (ring) list.add('rect', { x: 5, y: y + 1, width: 350, height: ROW - 2, rx: 11, style: 'stroke:var(--text)' });
    list.add('text', { x: 24, y: y + ROW / 2 + 5, class: 'middle', style: 'stroke:none' }, i + 1);
    list.add('text', { x: 44, y: y + ROW / 2 + 6, style: 'stroke:none;fill:var(--text);font-size:16px' }, WORDS[order[i]]);
    for (const k of [-5, 0, 5]) list.add('path', { d: `M320 ${y + ROW / 2 + k}h18`, class: 'f bold' });
  }
  stage.drawn(() => {
    const w = now();
    mouse.root.style.cssText = `transition:transform .45s;transform:translate(${w.x}px,${GROUND - 3}px)`;
    key.root.style.cssText = `transition:transform .45s;transform:translate(${w.key ? w.x - 2 : KEY + 2}px,${GROUND - (w.key ? 46 : 12)}px)`;
    svg.set(door, { d: w.open ? `M${DOOR + 4} 30L${DOOR + 24} 38V${GROUND - 2}H${DOOR + 4}Z` : `M${DOOR - 5} 30H${DOOR + 5}V${GROUND - 2}H${DOOR - 5}Z` });
    svg.set(lock, { cx: w.open ? DOOR + 19 : DOOR - 1, cy: 64 });
    svg.set(says, { x: limit(w.x, 62, w.x < DOOR ? DOOR - 14 - w.stuck.length * 3.9 : 300), y: w.key ? 24 : 42 }, w.stuck);
    list.clear();
    order.forEach((_, i) => { if (i !== held?.i) block(i, TOP + i * ROW, { lit: i === w.i, bad: i === w.i && !!w.stuck, ring: i === chosen }); });
    if (held) block(held.i, limit(held.y - ROW / 2, TOP - 6, TOP + 4 * ROW + 6), { lit: true });
  });
  const run = stage.motion((s) => {
    clock += s * pace;
    if (clock < 0.75) return;
    clock = 0;
    if (over()) run.rest(); else { at++; stage.update(); }
  }, { go: false });
  function start() { at = 0; if (stage.calm) { at = order.length; return; } clock = 0.5; run.go(); }

  // The list takes the finger: it lies over the drawing, so that the page doesn't scroll away under a drag.
  const pad = make('div');
  pad.tabIndex = 0;
  pad.setAttribute('role', 'group');
  pad.style.cssText = `position:absolute;touch-action:none;border-radius:8px;left:0;top:${TOP / 322 * 100}%;width:100%;height:${5 * ROW / 322 * 100}%`;
  const move = (i, j) => { order.splice(j, 0, ...order.splice(i, 1)); changed(); };
  pad.addEventListener('pointerdown', (e) => {
    const y = stage.place(e)[1], i = limit(Math.floor((y - TOP) / ROW), 0, 4);
    if (held) return;
    try { pad.setPointerCapture(e.pointerId); } catch { /* a finger that is gone already */ }
    [held, chosen] = [{ i, off: y - (TOP + (i + 0.5) * ROW), y: TOP + (i + 0.5) * ROW, finger: e.pointerId }, -1];
    stage.held = true;
    stage.update();
  });
  pad.addEventListener('pointermove', (e) => {
    if (held?.finger !== e.pointerId) return;
    held.y = stage.place(e)[1] - held.off;
    const to = limit(Math.floor((held.y - TOP) / ROW), 0, 4);
    if (to !== held.i) { move(held.i, to); held.i = to; }
    stage.update();
  });
  for (const end of ['pointerup', 'pointercancel']) pad.addEventListener(end, (e) => { if (held?.finger === e.pointerId) { held = null; stage.held = false; stage.update(); } });
  pad.addEventListener('keydown', (e) => {
    const by = { ArrowUp: -1, ArrowDown: 1 }[e.key];
    if (!by) return;
    const to = limit(chosen + by, 0, 4);
    if (e.shiftKey && chosen >= 0 && to !== chosen) move(chosen, to);
    chosen = to;
    e.preventDefault();
    stage.update();
  });
  pad.addEventListener('blur', () => { chosen = -1; stage.update(); });
  stage.box.append(pad);
  stage.again.push(() => pad.setAttribute('aria-label', `The steps: ${order.map((s, i) => `${i + 1} ${WORDS[s]}`).join(', ')}. Arrow keys choose a step, Shift and an arrow key move it.`));
  stage.buttons([['Run', start]]);
  const put = (text) => () => { order = [...text]; changed(); at = order.length; stage.update(); };
  const row = (i) => [150, TOP + (i + 0.5) * ROW];
  /** A finger brings the steps into the order [text], and then presses Run. */
  const sort = (text, wait) => async (film) => {
    for (let i = 0; i < 5; i++) { const from = order.indexOf(text[i]); if (from !== i) await film.move(row(from), row(i), 0.6); }
    pace = 1.9;
    await film.press('Run', wait);
  };
  return {
    checks: { run: () => !stage.held && over(), cheese: () => !stage.held && won(), early: () => !stage.held && order[0] === 'c' && over() },
    solve: { run: () => { changed(); at = order.length; stage.update(); }, cheese: put('ktdoc'), early: put('cktdo') },
    film: { run: async (film) => { pace = 1.9; await film.press('Run', 1.5); }, cheese: sort('ktdoc', 2.5), early: sort('cktdo', 0.9) },
  };
});
