// Pieces on a long line, and their answers on the way back. A finger opens the window, which is how many may be on the way at once, and pulls the receiver away.
visual('computers-sending-window', (stage) => {
  const MOST = 18, NEAR = 2, FAR = 8; // times are in slots: in one of them one piece leaves. A slot is 10 ms
  let open = 2, far = 5, time = 0; // open: pieces that may be on the way. far: slots from here to the receiver
  /** From the start of a piece until its answer is here: it has to leave, get there, and the answer comes back. */
  const back = () => 1 + 2 * far;
  /** After the first round trip it goes round and round: `open` pieces leave one after another, then the sender waits for the first answer. */
  const round_ = () => Math.max(open, back());
  const leaves = (n) => Math.floor(n / open) * round_() + n % open;
  const busy = () => open / round_();
  /** How many pieces have been answered at time t, and how many have begun to leave. */
  const upTo = (t) => (t < 0 ? 0 : Math.floor(t / round_()) * open + Math.min(open, Math.floor(t % round_() + 1e-9) + 1));
  const answered = (t) => upTo(t - back()), begun = (t) => upTo(t);

  const W = 360, H = 312, L = 40, SLOT = 34, WIRE = 42, RETURN = 72, CELL = 17, ROW = 158, LEFT = 24, PAST = 262, SLOTS = 30;
  const svg = stage.svg(W, H, 'A sender and a receiver with pieces on the line between them, the row of pieces with the window, and when the line was busy');
  const shapes = svg.group(), end = () => L + far * SLOT;
  const screen = (g, x, y, c) => {
    g.add('rect', { x: x - 15, y: y - 13, width: 30, height: 21, rx: 3, class: `${c} bold`, style: 'fill:var(--card)' });
    g.add('path', { d: `M${x} ${y + 8}v6M${x - 9} ${y + 14}h18`, class: `${c} bold` });
  };
  const clip = `window${Stage.count = (Stage.count ?? 0) + 1}`;
  svg.add('clipPath', { id: clip }).append(svg.add('rect', { x: LEFT - 1, y: PAST - 20, width: SLOTS * 10.6 + 2, height: 40 }));
  const past = svg.group({ 'clip-path': `url(#${clip})` }), marks = svg.group();
  function draw() {
    shapes.clear();
    past.clear();
    marks.clear();
    const t = time + 100 * round_(), x1 = end();
    shapes.add('path', { d: `M${L} ${WIRE + 9}H${x1}`, class: 'f', style: 'stroke-opacity:.5' });
    shapes.add('path', { d: `M${L} ${RETURN + 6}H${x1}`, class: 'f dashed', style: 'stroke-opacity:.5' });
    // What is on the way: from the oldest without an answer to the one that began last.
    for (let n = answered(t); n < begun(t); n++) {
      const age = t - leaves(n), front = L + age * SLOT, tail = front - SLOT;
      const a = Math.max(L, tail), b = Math.min(x1, front);
      if (b - a > 1) {
        shapes.add('rect', { x: a + 1, y: WIRE - 9, width: Math.max(1, b - a - 2), height: 17, rx: 4, class: 'b solid plain' });
        if (b - a > 24) shapes.add('text', { x: (a + b) / 2, y: WIRE + 4, class: 'middle on' }, n % 100);
      }
      const home = age - 1 - far;
      if (home > 0 && home < far) shapes.add('circle', { cx: x1 - home * SLOT, cy: RETURN, r: 5, class: 'd dot' });
    }
    screen(shapes, 20, WIRE + 12, 'e');
    screen(shapes, x1 + 18, WIRE + 12, 'a');
    shapes.add('text', { x: 4, y: 14 }, 'sender');
    shapes.add('text', { x: Math.min(x1 + 18, 330), y: 14, class: 'a middle' }, 'receiver');
    shapes.add('path', { d: `M${x1 + 18} ${WIRE + 30}V${RETURN + 16}`, class: 'a' });
    shapes.add('circle', { cx: x1 + 18, cy: 102, r: 14, class: 'a halo' });
    shapes.add('circle', { cx: x1 + 18, cy: 102, r: 8, class: 'a grip' });
    shapes.add('text', { x: x1 - 6, y: 107, class: 'end' }, `${far * 10} ms away`);
    // The row of all pieces runs through the window.
    const first = answered(t), sent = begun(t);
    for (let k = -1; k < MOST + 1; k++) {
      const n = first + k, x = LEFT + k * CELL, onWay = k >= 0 && n < sent;
      if (k < 0 || x + CELL > W - 2) { if (k < 0) shapes.add('rect', { x: x + 1.5, y: ROW, width: CELL - 3, height: 22, rx: 3, class: 'd solid plain' }); continue; }
      shapes.add('rect', { x: x + 1.5, y: ROW, width: CELL - 3, height: 22, rx: 3, class: onWay ? 'b solid plain' : 'f', style: onWay ? '' : 'stroke-opacity:.6' });
    }
    const edge = LEFT + open * CELL;
    shapes.add('rect', { x: LEFT - 1, y: ROW - 5, width: edge - LEFT + 2, height: 32, rx: 6, class: 'e bold' });
    shapes.add('path', { d: `M${edge} ${ROW + 27}v8`, class: 'e bold' });
    shapes.add('circle', { cx: edge, cy: ROW + 49, r: 14, class: 'e halo' });
    shapes.add('circle', { cx: edge, cy: ROW + 49, r: 8, class: 'e grip' });
    shapes.add('text', { x: 4, y: ROW - 12 }, 'the window over the row of pieces');
    // When a piece was leaving, in the last 30 slots. Now is on the right.
    const X = (at) => LEFT + (at - t + SLOTS) * 10.6;
    past.add('rect', { x: LEFT, y: PAST - 9, width: SLOTS * 10.6, height: 18, class: 'f', style: 'stroke-opacity:.5;stroke-width:1' });
    for (let n = begun(t) - 1; n >= 0 && leaves(n) + 1 > t - SLOTS; n--) { const a = Math.max(t - SLOTS, leaves(n)), b = Math.min(t, leaves(n) + 1); if (b > a) past.add('rect', { x: X(a), y: PAST - 9, width: (b - a) * 10.6 - 1, height: 18, class: 'b solid plain' }); }
    marks.add('text', { x: LEFT, y: PAST + 25 }, `${SLOTS * 10} ms ago`);
    marks.add('text', { x: LEFT + SLOTS * 10.6, y: PAST + 25, class: 'end' }, 'now');
    marks.add('text', { x: W / 2, y: PAST + 43, class: `middle ${busy() === 1 ? 'd' : ''}` }, busy() === 1 ? 'The line never rests' : 'Gaps: the sender waits for answers');
  }
  stage.drawn(draw);
  stage.numbers(() => `Window: [e:${open}] | the line works **${Math.round(busy() * 100)}%** of the time | **${round(busy() * 100, 0)}** pieces a second`);
  const setFar = (v) => { far = limit(Math.round(v), NEAR, FAR); }, setOpen = (v) => { open = limit(Math.round(v), 1, MOST); };
  stage.handle({ at: () => [end() + 18, 102], way: 'sideways', to: (x) => setFar((x - 18 - L) / SLOT), axes: [{ label: 'How far away the receiver is', min: NEAR, max: FAR, step: 1, get: () => far, set: setFar, say: (v) => `${v * 10} ms` }] });
  stage.handle({ at: () => [LEFT + open * CELL, ROW + 49], way: 'sideways', to: (x) => setOpen((x - LEFT) / CELL), axes: [{ label: 'The window: pieces on the way at once', min: 1, max: MOST, step: 1, get: () => open, set: setOpen }] });
  time = far + 1.5;
  stage.motion((s) => { time = (time + s * 3) % (round_() * 50); draw(); });
  const put = (o, f) => () => { [open, far] = [o, f]; stage.update(); };
  return {
    checks: { half: () => !stage.held && busy() > 0.5, full: () => !stage.held && far === 5 && open === back(), away: () => !stage.held && far === FAR && open === 11 },
    solve: { half: put(7, 5), full: put(11, 5), away: put(11, 8) },
  };
});
