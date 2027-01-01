// A phone orders a tea from a server. A finger pulls the place where the line breaks: on the way there, or on the way back. Then the order is sent again.
visual('computers-http-twice', (stage) => {
  const LEG = 5, NONE = 10; // places on the way there are 0 to 4, on the way back 5 to 9, and at 10 nothing breaks
  let cut = 2, put_ = false, orders = [], sent = 0, heard = null, trail = null, lostAnswer = false, way = 1;
  /** The order goes out once. What the server does with it depends on the method, and what the phone hears on the break. */
  function send() {
    sent++;
    heard = null;
    if (cut >= LEG) {
      const known = put_ && orders.includes(7);
      if (!known) orders.push(put_ ? 7 : 7 + orders.length);
      const code = known ? '200 OK' : '201 Created';
      if (cut === NONE) heard = code; else lostAnswer = true;
      trail = { to: cut, code };
    } else trail = { to: cut, code: null };
    if (!stage.calm) { way = 0; roll.go(); }
  }
  function anew() { orders = []; sent = 0; heard = null; trail = null; lostAnswer = false; way = 1; }

  const W = 360, H = 262, A = 98, B = 226, THERE = 92, BACK = 176;
  const place = (c) => (c < LEG ? [A + 12 + c * 26, THERE] : [c === NONE ? A + 7 : B - 12 - (c - LEG) * 20, BACK]);
  const svg = stage.svg(W, H, 'A phone on the left and a server on the right, a line there and a line back, and a place where it breaks');
  const text = svg.add('text', { x: 180, y: 18, class: 'middle', style: 'font-family:var(--mono);font-size:14px;fill:var(--text)' });
  svg.add('rect', { x: 8, y: 48, width: 82, height: 172, rx: 12, class: 'a bold', style: 'fill:var(--card)' });
  svg.add('text', { x: 49, y: 72, class: 'middle a strong' }, 'phone');
  const cup = (g, x, y, c) => g.add('path', { d: `M${x - 9} ${y - 7}h18v8q0 7 -7 7h-4q-7 0 -7 -7zM${x + 9} ${y - 4}q6 0 6 4t-7 4`, class: `${c} area bold` });
  cup(svg, 47, 102, 'a');
  svg.add('text', { x: 49, y: 131, class: 'middle' }, '1 tea');
  const told = [158, 178, 202].map((y, k) => svg.add('text', { x: 49, y, class: k === 2 ? 'middle' : 'middle strong' }));
  svg.add('rect', { x: 234, y: 48, width: 118, height: 172, rx: 12, class: 'd bold', style: 'fill:var(--card)' });
  svg.add('text', { x: 293, y: 72, class: 'middle d strong' }, 'server');
  svg.add('path', { d: `M${A} ${THERE}H${B - 2}M${B} ${BACK}H${A + 2}`, class: 'f' });
  svg.add('path', { d: `M${B - 9} ${THERE - 5}l7 5l-7 5M${A + 9} ${BACK - 5}l-7 5l7 5`, class: 'f' });
  svg.add('text', { x: 162, y: THERE + 28, class: 'middle' }, 'request');
  svg.add('text', { x: 162, y: BACK + 28, class: 'middle' }, 'answer');
  const list = svg.group(), line = svg.add('path', { class: 'a heavy' }), back = svg.add('path', { class: 'd heavy' });
  const halo = svg.add('circle', { r: 14, class: 'c halo' }), grip = svg.add('circle', { r: 8, class: 'c grip' }), bolt = svg.add('path', { class: 'c heavy' }), ball = svg.add('circle', { r: 7, class: 'e dot' });
  const note = svg.add('text', { x: 180, y: 248, class: 'middle', style: 'fill:var(--text)' });
  function draw() {
    svg.set(text, {}, put_ ? 'PUT /orders/7     tea=1' : 'POST /orders     tea=1');
    const [x, y] = place(cut), shown = way >= 1;
    for (const e of [halo, grip]) { svg.set(e, { cx: x, cy: y }); }
    svg.set(bolt, { d: cut === NONE ? '' : `M${x + 4} ${y - 30}l-7 11h6l-5 9` });
    // How far the last order came.
    const length = trail ? (trail.to < LEG ? place(trail.to)[0] - A : B - A + 20 + (trail.to === NONE ? B - A : B - place(trail.to)[0])) : 0, s = way * length, first = Math.min(s, B - A), second = Math.max(0, s - (B - A) - 20);
    svg.set(line, { d: first > 0 ? `M${A} ${THERE}H${A + first}` : '' }); svg.set(back, { d: second > 0 ? `M${B} ${BACK}H${B - second}` : '' });
    svg.show(ball, !!trail && !shown); svg.set(ball, s > B - A + 20 ? { cx: B - second, cy: BACK } : { cx: A + first, cy: THERE });
    list.clear();
    const arrived = trail?.to >= LEG && !shown && s < B - A, there = arrived && !(put_ && sent > 1 && orders.length === 1 && known()) ? orders.slice(0, -1) : orders;
    there.slice(0, 4).forEach((n, i) => { cup(list, 254, 97 + i * 28, 'd'); list.add('text', { x: 276, y: 102 + i * 28, style: 'fill:var(--text)' }, `order ${n}`); });
    if (there.length > 4) list.add('text', { x: 293, y: 211, class: 'middle' }, `and ${there.length - 4} more`);
    if (!there.length) list.add('text', { x: 293, y: 140, class: 'middle' }, 'no order yet');
    const waits = sent && !heard;
    svg.set(told[0], { class: `middle strong ${heard && shown ? 'd' : waits ? 'c' : ''}` }, !sent ? '' : !shown ? '…' : heard ? 'got it' : 'no');
    svg.set(told[1], { class: `middle strong ${heard && shown ? 'd' : 'c'}` }, !sent || !shown ? '' : heard ? heard.slice(0, 3) : 'answer');
    svg.set(told[2], {}, sent ? `sent ${sent}×` : 'not sent yet');
    svg.set(note, {}, cut === NONE ? 'nothing breaks' : cut < LEG ? 'the order gets lost on its way' : 'the answer gets lost on its way');
  }
  let before = 0; // how many orders there were before the last one was sent
  const known = () => before === orders.length;
  const roll = stage.motion((s) => { way = Math.min(1, way + s * 1.1); draw(); if (way >= 1) roll.rest(); }, { go: false, held: false });
  stage.drawn(draw);
  const set = (v) => { cut = limit(Math.round(v), 0, NONE); };
  stage.handle({ at: () => place(cut), to: (x, y) => { if (y < (THERE + BACK) / 2) set(limit((x - A - 12) / 26, 0, LEG - 1)); else set(x < 120 ? NONE : LEG + limit((B - 12 - x) / 20, 0, LEG - 1)); },
    axes: [{ label: 'Where the line breaks', min: 0, max: NONE, step: 1, get: () => cut, set, say: (v) => (v === NONE ? 'nowhere' : v < LEG ? 'on the way there' : 'on the way back') }] });
  stage.numbers(() => `sent ${sent}× | on the server: **${orders.length}** ${orders.length === 1 ? 'order' : 'orders'}`);
  stage.choice({ label: 'Method', options: ['POST: one more', 'PUT: make it so'], get: () => Number(put_), set: (i) => { if ((i === 1) !== put_) anew(); put_ = i === 1; } });
  stage.buttons([[() => (sent ? 'Send again' : 'Send'), () => { before = orders.length; send(); }], ['Start over', anew]]);
  const go = (method, ...cuts) => () => { anew(); put_ = method; for (const c of cuts) { cut = c; before = orders.length; send(); } way = 1; stage.update(); };
  return {
    checks: {
      back: () => !stage.held && !put_ && !!trail && trail.to >= LEG && trail.to < NONE, twice: () => !stage.held && !put_ && lostAnswer && orders.length >= 2 && !!heard,
      once: () => !stage.held && put_ && lostAnswer && sent >= 2 && !!heard,
    },
    solve: { back: go(false, 7), twice: go(false, 7, NONE), once: go(true, 7, NONE) },
    film: {
      // The film may leave out the second task, so it shows here already what sending again does.
      back: async (f) => { await f.set(0, 7); await f.press('Send', 1.3); await f.press('Send again', 1.3); },
      twice: async (f) => { await f.set(0, NONE); await f.press('Send again', 1.6); },
      once: async (f) => { await f.press('PUT: make it so', 0.4); await f.set(0, 7); await f.press('Send', 1.2); await f.set(0, NONE); await f.press('Send again', 1.6); },
    },
  };
});
