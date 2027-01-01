// Hamming's code as three circles: four bits of a message lie where circles overlap, and each circle has a check bit that makes its ones even.
visual('programming-three-circles', (stage) => {
  const W = 360, H = 276, R = 80;
  const CIRCLES = [['A', 'a', 135, 104], ['B', 'b', 225, 104], ['C', 'c', 180, 182]];
  // The places of the bits, and the circles each one is in. The first four are the message, the others the check bits.
  const BITS = [[180, 70, [0, 1]], [128, 160, [0, 2]], [232, 160, [1, 2]], [180, 130, [0, 1, 2]], [98, 76, [0]], [262, 76, [1]], [180, 228, [2]]];
  const ONE = [3, 1, 5, 0, 6, 2, 4], TWO = [[0, 3], [2, 4], [1, 2]];
  let now = [1, 0, 1, 0, 0, 0, 0], sent = null, errors = 0, turn = 0; // sent: what left the sender. errors: how many bits were flipped on the way
  const ones = (c, list = now) => list.reduce((s, b, i) => s + (BITS[i][2].includes(c) ? b : 0), 0), odd = (c) => ones(c) % 2 === 1, fine = () => [0, 1, 2].every((c) => !odd(c));
  const same = () => sent !== null && sent.every((b, i) => b === now[i]), flip = (i) => { now[i] = 1 - now[i]; };
  /** The message of now with the right check bits. */
  const ready = (list) => { const out = [...list.slice(0, 4), 0, 0, 0]; for (const c of [0, 1, 2]) out[4 + c] = ones(c, out) % 2; return out; };
  function disturb(count) {
    sent ??= ready(now);
    now = [...sent];
    errors = count;
    for (const i of count === 1 ? [ONE[turn % ONE.length]] : TWO[turn % TWO.length]) flip(i);
    turn++;
  }
  const svg = stage.svg(W, H, 'Three circles that overlap, with seven bits in them');
  stage.view.root.setAttribute('role', 'group');
  const shapes = svg.group(), word = (list) => `${list.slice(0, 4).join('')} ${list.slice(4).join('')}`;
  const keys = BITS.map(([cx, cy, where], i) => {
    const e = svg.add('circle', { cx, cy, r: 25, class: 'plain', role: 'switch', tabindex: 0, 'aria-label': `${i < 4 ? 'Bit' : 'Check bit'} in ${where.map((c) => CIRCLES[c][0]).join(' and ')}`, style: 'pointer-events:all;cursor:pointer' });
    e.addEventListener('keydown', (k) => { if (k.key === 'Enter' || k.key === ' ') { k.preventDefault(); flip(i); stage.update(); } });
    return e;
  });
  stage.tap((x, y) => { const i = BITS.findIndex(([cx, cy]) => Math.hypot(cx - x, cy - y) < 27); if (i >= 0) { flip(i); stage.update(); } });
  function draw() {
    shapes.clear();
    CIRCLES.forEach(([, color, cx, cy], c) => shapes.add('circle', { cx, cy, r: R, class: `${color} area plain`, style: `fill-opacity:${odd(c) ? 0.3 : 0.1}` }));
    CIRCLES.forEach(([, color, cx, cy], c) => shapes.add('circle', { cx, cy, r: R, class: `${color} ${odd(c) ? 'heavy' : ''}` }));
    BITS.forEach(([x, y, where], i) => {
      keys[i].setAttribute('aria-checked', now[i] === 1);
      const check = i > 3, color = check ? CIRCLES[where[0]][1] : '';
      shapes.add(check ? 'rect' : 'circle', { ...(check ? { x: x - 15, y: y - 15, width: 30, height: 30, rx: 7 } : { cx: x, cy: y, r: 17 }), class: `${color} bold`, style: `fill:var(--card)${check ? '' : ';stroke:var(--text)'}` });
      shapes.add('text', { x, y: y + 6, class: 'middle', style: 'stroke:none;fill:var(--text);font-family:var(--mono);font-size:18px;font-weight:600' }, now[i]);
    });
    for (const [c, x, y, side] of [[0, 4, 30, ''], [1, W - 4, 30, 'end'], [2, W - 4, 236, 'end']]) {
      const n = ones(c), [name, color] = CIRCLES[c];
      shapes.add('text', { x, y: y - 10, class: `${color} ${side}` }, `${name}: ${n} ${n === 1 ? 'one' : 'ones'}`);
      shapes.add('text', { x, y: y + 8, class: `${color} strong ${side}` }, odd(c) ? 'odd' : 'even');
    }
  }
  stage.drawn(draw);
  // What was sent is told only when the circles have nothing left to say.
  stage.numbers(() => {
    if (!sent) return fine() ? `Ready to send: **${word(now)}**` : 'Not ready yet';
    return `Arrived, now **${word(now)}** | Sent ${fine() ? `**${word(sent)}**` : '? ? ? ?'}`;
  });
  stage.buttons([['One error', () => disturb(1)], ['Two errors', () => disturb(2)], ['New message', () => { [now, sent, errors] = [[1, 0, 1, 0, 0, 0, 0], null, 0]; }]]);
  /** The bit that is in all the odd circles and in no other. */
  const pointed = () => BITS.findIndex(([, , where]) => [0, 1, 2].every((c) => odd(c) === where.includes(c)));
  const tapAt = (i) => BITS[i].slice(0, 2);
  return {
    checks: {
      even: () => sent === null && now.slice(0, 4).join('') === '1010' && fine(),
      mend: () => errors === 1 && same(),
      fooled: () => errors === 2 && fine() && !same(),
    },
    solve: {
      even: () => { [now, sent, errors] = [ready([1, 0, 1, 0]), null, 0]; stage.update(); },
      mend: () => { disturb(1); flip(pointed()); stage.update(); },
      fooled: () => { disturb(2); flip(pointed()); stage.update(); },
    },
    film: {
      even: async (film) => { const goal = ready(now); for (const i of [4, 5, 6]) if (now[i] !== goal[i]) await film.tap(...tapAt(i)); },
      mend: async (film) => { await film.press('One error', 1.4); await film.tap(...tapAt(pointed())); },
      fooled: async (film) => { await film.press('Two errors', 1.4); await film.tap(...tapAt(pointed())); await film.wait(0.5); },
    },
  };
});
