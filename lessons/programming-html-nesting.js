// Boxes in boxes: seven lines of HTML beside the page they make. A line is dragged up or down; what stands between <section> and </section> is in the card.
visual('programming-html-nesting', (stage) => {
  const W = 360, H = 300, TOP = 26, ROW = 41, WIDE = 206, LEFT = 214;
  const MONO = 'font-family:var(--mono);font-variant-ligatures:none;stroke:none;font-size:13px;white-space:pre';
  const LINES = { h1: '<h1>Lost cat</h1>', open: '<section>', close: '</section>', img: '<img src="miso.jpg">', p: '<p>White paws</p>', button: '<button>Call</button>' };
  const TALL = { h1: 24, img: 64, p: 20, button: 32 };
  let order = ['h1', 'open', 'close', 'img', 'p', 'button'], held = null, last = null; // held: the line under a finger, { key, y, grab, finger }

  // ---- What is inside what ----
  const at = (key) => order.indexOf(key);
  const inside = (key) => at(key) > at('open') && at(key) < at('close');
  const inCard = () => order.slice(at('open') + 1, at('close'));
  const inBody = () => order.filter((k) => k !== 'close' && !inside(k)).map((k) => (k === 'open' ? 'section' : k));
  /** Moves a line to a place. An end tag never comes before its start tag. */
  function move(key, to) {
    const rest = order.filter((k) => k !== key);
    if (key === 'open') to = Math.min(to, rest.indexOf('close'));
    if (key === 'close') to = Math.max(to, rest.indexOf('open') + 1);
    rest.splice(limit(to, 0, rest.length), 0, key);
    order = rest;
    last = key;
  }

  const svg = stage.svg(W, H, 'Lines of HTML on the left, and the page they make on the right');
  stage.view.root.setAttribute('role', 'group');
  const under = svg.group(), over = svg.group();
  const rowY = (i) => TOP + i * ROW;
  function cat(x, y) {
    over.add('path', { d: `M${x - 19} ${y - 4}L${x - 17} ${y - 24}L${x - 6} ${y - 16}H${x + 6}L${x + 17} ${y - 24}L${x + 19} ${y - 4}C${x + 19} ${y + 22} ${x - 19} ${y + 22} ${x - 19} ${y - 4}Z`, class: 'f area' });
    for (const s of [-1, 1]) {
      over.add('circle', { cx: x + s * 8, cy: y - 3, r: 2.5, class: 'f solid plain' });
      over.add('path', { d: `M${x + s * 12} ${y + 5}l${s * 13} -2M${x + s * 12} ${y + 8}l${s * 12} 3`, class: 'f', style: 'stroke-width:1' });
    }
    over.add('path', { d: `M${x - 4} ${y + 7}q2 3 4 0q2 3 4 0`, class: 'f' });
  }
  /** One thing of the page, in a column from [left] to [right]. Gives the place under it. */
  function thing(key, left, right, y) {
    const x = (left + right) / 2, h = TALL[key];
    if (key === 'h1') over.add('text', { x: left + 2, y: y + 18, style: 'stroke:none;font-size:20px;font-weight:700;fill:var(--text)' }, 'Lost cat');
    if (key === 'p') over.add('text', { x: left + 2, y: y + 15, style: 'stroke:none;font-size:14px;fill:var(--text)' }, 'White paws');
    if (key === 'img') { over.add('rect', { x: left, y, width: right - left, height: h, rx: 6, class: 'f area', style: 'fill-opacity:.18;stroke:none' }); cat(x, y + h / 2 + 3); }
    if (key === 'button') {
      over.add('rect', { x: left, y, width: 64, height: h, rx: 16, class: 'e solid plain' });
      over.add('text', { x: left + 32, y: y + 21, class: 'middle on', style: 'font-size:14px' }, 'Call');
    }
    if (last === key) over.add('rect', { x: left - 3, y: y - 3, width: (key === 'button' ? 64 : right - left) + 6, height: h + 6, rx: key === 'button' ? 19 : 8, class: 'e dashed' });
    return y + h + 8;
  }
  function draw() {
    under.clear();
    over.clear();
    // The code.
    under.add('text', { x: 6, y: 18, style: `${MONO};fill:var(--muted)` }, '<body>');
    under.add('text', { x: 6, y: H - 9, style: `${MONO};fill:var(--muted)` }, '</body>');
    // A bracket ties the two tags of the card together.
    const a = rowY(at('open')) + ROW / 2, b = rowY(at('close')) + ROW / 2;
    under.add('path', { d: `M12 ${a}H6V${b}H12`, class: 'a bold' });
    for (const key of [...order.filter((k) => k !== held?.key), ...(held ? [held.key] : [])]) {
      const i = at(key), tag = key === 'open' || key === 'close', deep = inside(key) ? 16 : 0, y = held?.key === key ? held.y : rowY(i);
      const lit = held?.key === key;
      over.add('rect', { x: 14 + deep, y: y + 3, width: WIDE - 14 - deep, height: ROW - 6, rx: 8, class: lit ? 'e bold' : `${tag ? 'a' : 'f'} area`, style: lit ? 'fill:var(--card)' : `stroke:none;fill-opacity:${tag ? 0.25 : 0.12}` });
      over.add('text', { x: 20 + deep, y: y + ROW / 2 + 4.5, style: `${MONO};fill:var(--text);${tag ? 'font-weight:700' : ''}` }, LINES[key]);
    }
    // The page.
    under.add('rect', { x: LEFT, y: 4, width: W - LEFT - 3, height: H - 8, rx: 12, class: 'f bold' });
    const left = LEFT + 11, right = W - 14;
    let y = 16;
    for (const key of order) {
      if (key === 'close' || inside(key)) continue;
      if (key !== 'open') { y = thing(key, left, right, y); continue; }
      const top = y, kids = inCard();
      const card = over.add('rect', { x: left - 4, y: top - 2, width: right - left + 8, height: 10, rx: 10, class: `a area${last === 'open' || last === 'close' ? ' bold' : ''}` });
      y += 8;
      for (const k of kids) y = thing(k, left + 6, right - 6, y);
      if (!kids.length) y += 6;
      svg.set(card, { height: y - top + 2 });
      y += 10;
    }
    pad.setAttribute('aria-label', `The lines: ${order.map((k) => LINES[k]).join(', ')}. Arrow keys choose a line, Shift and an arrow key move it.`);
  }
  // The finger's part: the lines, so that the page on the right still scrolls the lesson.
  const pad = make('div');
  pad.style.cssText = `position:absolute;touch-action:none;cursor:grab;border-radius:8px;left:0;width:${WIDE / W * 100}%;top:${TOP / H * 100}%;height:${6 * ROW / H * 100}%`;
  pad.tabIndex = 0;
  pad.setAttribute('role', 'group');
  stage.box.append(pad);
  pad.addEventListener('pointerdown', (e) => {
    if (held) return;
    const y = stage.place(e)[1], i = limit(Math.floor((y - TOP) / ROW), 0, 5);
    try { pad.setPointerCapture(e.pointerId); } catch { /* a finger that is gone already */ }
    held = { key: order[i], y: rowY(i), grab: y - rowY(i), finger: e.pointerId };
    last = held.key;
    stage.held = true;
    stage.update();
  });
  pad.addEventListener('pointermove', (e) => {
    if (held?.finger !== e.pointerId) return;
    held.y = limit(stage.place(e)[1] - held.grab, TOP - 6, rowY(5) + 6);
    move(held.key, Math.round((held.y - TOP) / ROW));
    stage.update();
  });
  for (const end of ['pointerup', 'pointercancel']) pad.addEventListener(end, (e) => {
    if (held?.finger !== e.pointerId) return;
    held = null;
    stage.held = false;
    stage.update();
  });
  pad.addEventListener('keydown', (e) => {
    const by = { ArrowUp: -1, ArrowDown: 1 }[e.key];
    if (!by) return;
    e.preventDefault();
    if (e.shiftKey && last) move(last, at(last) + by); else last = order[limit(last ? at(last) + by : 0, 0, 5)];
    stage.update();
  });
  stage.drawn(draw);
  stage.numbers(() => `body holds: ${inBody().join(', ')} | [a:section] holds: ${inCard().join(', ') || 'nothing'}`);

  const is_ = (...keys) => !held && order.join() === keys.join();
  const set = (...keys) => () => { order = keys; last = null; stage.update(); };
  const pull = (film, key, to, time = 1.1) => film.move([100, rowY(at(key)) + ROW / 2], [100, rowY(to) + ROW / 2], time);
  return {
    checks: {
      photo: () => !held && inside('img'),
      endtag: () => is_('h1', 'open', 'img', 'p', 'close', 'button'),
      whole: () => is_('open', 'h1', 'img', 'button', 'p', 'close'),
    },
    solve: {
      photo: set('h1', 'open', 'img', 'close', 'p', 'button'),
      endtag: set('h1', 'open', 'img', 'p', 'close', 'button'),
      whole: set('open', 'h1', 'img', 'button', 'p', 'close'),
    },
    film: {
      photo: (film) => pull(film, 'img', 2),
      endtag: (film) => pull(film, 'close', 4),
      whole: async (film) => { await pull(film, 'close', 5, 0.8); await pull(film, 'open', 0, 0.8); await pull(film, 'button', 3, 0.8); },
    },
  };
});
