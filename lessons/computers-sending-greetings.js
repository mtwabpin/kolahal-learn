// How a connection begins and ends: a finger carries each message across. Let go on the way it is lost, and its sender sends it again. Numbers as in RFC 9293.
visual('computers-sending-greetings', (stage) => {
  const YOU = 0, SERVER = 1;
  // Each message: who sends it, its words, its name in TCP, and what both know once it is there. A side is [state, its own number, whether that is confirmed, the other's number].
  const PLAYS = [
    { start: [['greets', 300, false, null], ['listens', null, false, null]], steps: [
      [YOU, 'Hello, I count from 300', 'SYN', [['greets', 300, false, null], ['greets', 800, false, 300]]],
      [SERVER, 'Hello, from 800. Next I want 301', 'SYN, ACK', [['connected', 300, true, 800], ['greets', 800, false, 300]]],
      [YOU, 'Next I want 801', 'ACK', [['connected', 300, true, 800], ['connected', 800, true, 300]]],
    ] },
    { start: [['wants nothing', null, false, null], ['listens', null, false, null]], steps: [
      [YOU, 'Hello, I count from 120', 'SYN', [['wants nothing', null, false, null], ['greets', 800, false, 120]], true],
      [SERVER, 'Hello, from 800. Next I want 121', 'SYN, ACK', [['wants nothing', null, false, null], ['greets', 800, false, 120]]],
      [YOU, 'I didn\'t call. Forget it', 'RST', [['wants nothing', null, false, null], ['listens', null, false, null]]],
    ] },
    { start: [['connected', 300, true, 800], ['connected', 800, true, 300]], steps: [
      [YOU, 'That was all from me', 'FIN', [['says no more', 300, true, 800], ['still sends', 800, true, 300]]],
      [SERVER, 'I heard your goodbye', 'ACK', [['only listens', 300, true, 800], ['still sends', 800, true, 300]]],
      [SERVER, 'Here is the rest of the page', 'data', [['only listens', 300, true, 800], ['still sends', 800, true, 300]]],
      [SERVER, 'That was all from me too', 'FIN', [['waits a while', 300, true, 800], ['says no more', 800, true, 300]]],
      [YOU, 'I have it all, goodbye', 'ACK', [['waits a while', 300, true, 800], ['closed', 800, true, 300]]],
    ] },
  ];
  let play = 0, step = 0, lost = [], along = null; // along: how far the message is, from 0 to 1, while a finger has it
  const steps = () => PLAYS[play].steps, over = () => step >= steps().length, from = (k = step) => (steps()[k]?.[4] ? 0.5 : 0);
  const know = () => (step ? steps()[step - 1][3] : PLAYS[play].start);
  const choose = (p) => { [play, step, lost, along] = [p, 0, [], null]; };
  const arrive = () => { step++; along = null; };
  /** An answer alone (ACK, RST) isn't sent again by itself: the other side hears nothing, repeats what it said, and is answered again. */
  const repeats = () => { const [who, , name] = steps()[step]; return name !== 'ACK' && name !== 'RST' ? 'Its sender sends it again' : who === YOU ? 'The server repeats its letter, and you answer again' : 'You repeat your letter, and the server answers again'; };

  const W = 360, H = 326, L = 48, R = 312, TOP = 116, HIGH = 42, SLOPE = 5;
  const svg = stage.svg(W, H, 'You and a server, what each of them knows, and the messages between them from top to bottom');
  const shapes = svg.group();
  /** Where message k is when it has gone the part p of its way. */
  const place = (k, p) => { const [who] = steps()[k], a = who === YOU ? L : R, b = who === YOU ? R : L; return [a + (b - a) * p, TOP + k * HIGH + 14 + SLOPE * p]; };
  function letter(g, [x, y], c) {
    g.add('rect', { x: x - 12, y: y - 8, width: 24, height: 16, rx: 3, class: `${c} bold`, style: 'fill:var(--card)' });
    g.add('path', { d: `M${x - 11} ${y - 6}l11 8l11 -8`, class: `${c} bold` });
  }
  function draw() {
    shapes.clear();
    know().forEach(([state, own, sure, other], who) => {
      const x = who ? 184 : 2, c = who ? 'b' : 'a', good = state === 'connected';
      shapes.add('rect', { x, y: 2, width: 174, height: 78, rx: 12, class: `${c} ${good ? 'area' : ''}`, style: good ? 'fill-opacity:.16' : 'stroke-opacity:.7' });
      shapes.add('text', { x: x + 10, y: 21, class: `${c} strong` }, who ? 'Server' : 'You');
      shapes.add('text', { x: x + 166, y: 21, class: `end ${good ? 'd' : ''}`, style: 'stroke:none' }, state);
      shapes.add('text', { x: x + 10, y: 45, style: 'stroke:none;fill:var(--text)' }, own === null ? 'own: none' : `own: ${own}${sure ? ', confirmed' : ''}`);
      shapes.add('text', { x: x + 10, y: 66, style: 'stroke:none;fill:var(--text)' }, `the other's: ${other ?? 'not heard'}`);
    });
    for (const [x, c] of [[L, 'a'], [R, 'b']]) shapes.add('path', { d: `M${x} 84V${H - 2}`, class: `${c} bold`, style: 'stroke-opacity:.5' });
    steps().forEach(([who, words, name], k) => {
      if (k > step) return;
      const [x1, y1] = place(k, from(k)), [x2, y2] = place(k, 1), c = who ? 'b' : 'a', [mx, my] = [(L + R) / 2, TOP + k * HIGH - 1];
      shapes.add('text', { x: mx, y: my, class: `middle ${c}` }, words);
      if (k < step) {
        const a = shapes.arrow(`${c} bold`);
        a.to(x1, y1, x2, y2);
        shapes.add('text', { x: who ? R + 6 : L - 6, y: y1 + 5, class: who ? '' : 'end', style: 'font-size:11px' }, name.split(', ')[0]);
        if (name.includes(',')) shapes.add('text', { x: R + 6, y: y1 + 18, style: 'font-size:11px' }, name.split(', ')[1]);
      } else {
        shapes.add('path', { d: `M${x1} ${y1}L${x2} ${y2}`, class: `${c} dashed` });
        for (const p of lost) { const [x, y] = place(k, p); shapes.add('path', { d: `M${x - 6} ${y - 6}l12 12m0 -12l-12 12`, class: 'c bold' }); }
        const at = place(k, along ?? from());
        shapes.add('circle', { cx: at[0], cy: at[1], r: 18, class: `${c} halo` });
        letter(shapes, at, c);
      }
    });
  }
  const at = () => (over() ? place(steps().length - 1, 1) : place(step, along ?? from()));
  stage.drawn(draw);
  const hold = stage.handle({ at, way: 'sideways',
    to: (x) => { if (over()) return; const [who] = steps()[step]; along = limit(who === YOU ? (x - L) / (R - L) : (R - x) / (R - L), from(), 1); },
    axes: [{ label: 'Carry the message across', min: 0, max: 1, step: 1, get: () => 0, set: (v) => { if (v >= 1 && !over()) { lost = []; arrive(); } }, say: () => (over() ? 'all are across' : steps()[step][1]) }] });
  // It counts when the finger lets go: at the other side it has arrived, on the way it is lost, and at its start nothing happened.
  const paint = stage.draw;
  stage.draw = () => {
    if (along !== null && !stage.held) {
      if (along > 0.85) { lost = []; arrive(); }
      else { if (along - from() > 0.15) lost = [along]; along = null; }
    }
    hold.show(!over());
    paint();
  };
  stage.numbers(() => (over() ? ['Both are connected', 'The server listens again, for a real call', 'Both directions are ended'][play] : lost.length ? `[c:Lost]. ${repeats()}` : `Message **${step + 1}** of ${steps().length}`));
  stage.choice({ label: 'What happens', options: ['Greeting', 'Old hello', 'Goodbye'], get: () => play, set: choose });
  const all = (p) => () => { choose(p); step = steps().length; stage.update(); };
  const carry = (p) => async (film) => {
    if (play !== p) await film.press(['Greeting', 'Old hello', 'Goodbye'][p], 0.3);
    for (let k = step; k < PLAYS[p].steps.length; k++) await film.move(place(k, from(k)), place(k, 1), p === 2 ? 0.5 : 0.9);
  };
  const ended = (p) => () => play === p && over();
  return { checks: { open: ended(0), old: ended(1), close: ended(2) }, solve: { open: all(0), old: all(1), close: all(2) }, film: { open: carry(0), old: carry(1), close: carry(2) } };
});
