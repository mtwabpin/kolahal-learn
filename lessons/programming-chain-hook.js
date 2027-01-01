// Putting a box into a chain and taking one out: a finger pulls the arrow of a box to another box. What no arrow leads to any more turns pale.
visual('programming-chain-hook', (stage) => {
  const W = 360, H = 250, NAMES = ['Ana', 'Ben', 'Cem', 'Dan', 'Zoe'], AT = [[40, 84], [130, 84], [220, 84], [310, 84], [150, 196]], HALF = 30, TALL = 20;
  const INK = 'stroke:none;fill:var(--text);font-size:15px;font-weight:600', MONO = 'font-family:var(--mono);font-variant-ligatures:none;stroke:none;fill:var(--text);font-size:15px';
  let next, turns, pull = null; // next: where the arrow of each box leads, -1 for nowhere. turns: [who, to, before] for each change
  const start = () => { [next, turns, pull] = [[1, 2, 3, -1, -1], [], null]; };
  start();
  /** The boxes in the order in which a program comes to them, and whether it goes in a circle. */
  function read() {
    const out = [];
    let i = 0;
    while (i >= 0 && !out.includes(i)) { out.push(i); i = next[i]; }
    return { out, round: i >= 0 ? i : -1 };
  }
  const turn = (who, to) => { if (next[who] === to) return; turns.push([who, to, next[who]]); next[who] = to; };
  const over = (x, y) => AT.findIndex(([a, b]) => Math.abs(x - a) < HALF + 9 && Math.abs(y - b) < TALL + 16);
  const svg = stage.svg(W, H, 'Four boxes in a chain, Ana, Ben, Cem and Dan, each with an arrow to the next, and the box Zoe below them');
  const shapes = svg.group(), dot = (i) => [AT[i][0] + HALF, AT[i][1]];
  /** The way of an arrow: straight to the next one, in a bow over the row to one farther off, and with the head at the edge of the box. */
  function way(i, to) {
    const [x, y] = dot(i), [a, b] = AT[to];
    if (to === i) return { d: `M${x} ${y}C${x + 34} ${y - 10} ${x + 14} ${y - 50} ${a + 6} ${b - TALL - 11}`, tip: [a + 6, b - TALL - 2], from: [0.35, 1] };
    if (i < 4 && to < 4) {
      if (to === i + 1) return { d: `M${x} ${y}H${a - HALF - 10}`, tip: [a - HALF - 2, b], from: [1, 0] };
      const high = 40 + Math.abs(to - i) * 7;
      return { d: `M${x} ${y}C${x + 10} ${y - high} ${a} ${b - high} ${a} ${b - TALL - 11}`, tip: [a, b - TALL - 2], from: [0, 1] };
    }
    const up = b < y, edge = up ? b + TALL + 2 : b - TALL - 2, s = up ? -1 : 1;
    return { d: `M${x} ${y}C${x + 8} ${y + s * 44} ${a} ${edge - s * 46} ${a} ${edge - s * 9}`, tip: [a, edge], from: [0, s] };
  }
  function arrow(i, to, c) {
    const { d, tip: [x, y], from: [u, v] } = way(i, to), l = Math.hypot(u, v), [ux, uy] = [u / l, v / l], p = (along, side) => `${round(x - ux * along - uy * side, 1)} ${round(y - uy * along + ux * side, 1)}`;
    shapes.add('path', { d, class: c });
    shapes.add('path', { d: `M${p(0, 0)}L${p(11, 5)}L${p(11, -5)}Z`, class: `${c} solid` });
  }
  stage.drawn(() => {
    if (pull && !stage.held) { const to = over(pull.x, pull.y); if (to >= 0) turn(pull.who, to); pull = null; }
    shapes.clear();
    const { out } = read(), last = turns.at(-1)?.[0], aim = pull ? over(pull.x, pull.y) : -1;
    NAMES.forEach((_, i) => { if (next[i] >= 0 && pull?.who !== i) arrow(i, next[i], `${last === i ? 'b' : out.includes(i) ? 'e' : 'f'} bold`); });
    NAMES.forEach((name, i) => {
      const [x, y] = AT[i], on = out.includes(i);
      shapes.add('rect', { x: x - HALF, y: y - TALL, width: HALF * 2, height: TALL * 2, rx: 9, class: 'plain', style: 'fill:var(--card)' });
      shapes.add('rect', { x: x - HALF, y: y - TALL, width: HALF * 2, height: TALL * 2, rx: 9, class: `${aim === i ? 'e bold' : on ? 'a' : 'f'} area ${on || aim === i ? '' : 'dashed'}`, style: on ? '' : 'fill-opacity:.1' });
      shapes.add('text', { x: x - 5, y: y + 5, class: 'middle', style: on ? INK : `${INK};fill:var(--muted)` }, name);
    });
    shapes.add('text', { x: 40, y: 20, class: 'middle' }, 'first');
    shapes.arrow('f').to(40, 26, 40, 61, 9);
    if (pull) shapes.arrow('e bold').to(...dot(pull.who), pull.x, pull.y);
    NAMES.forEach((_, i) => {
      const [x, y] = dot(i);
      shapes.add('circle', { cx: x, cy: y, r: 13, class: 'e halo' });
      shapes.add('circle', { cx: x, cy: y, r: 7, class: 'e grip' });
    });
    const [who, to] = turns.at(-1) ?? [];
    shapes.add('text', { x: W / 2, y: 242, class: 'middle', style: MONO }, who === undefined ? 'zoe = Node("Zoe")' : `${NAMES[who].toLowerCase()}.next = ${NAMES[to].toLowerCase()}`);
  });
  NAMES.forEach((name, i) => stage.handle({
    at: () => (pull?.who === i ? [pull.x, pull.y] : dot(i)),
    to: (x, y) => { if (!pull || pull.who === i) pull = { who: i, x: limit(x, 8, W - 8), y: limit(y, 12, H - 24) }; },
    axes: [{ label: `${name}: whom the arrow leads to`, min: 0, max: 5, step: 1, get: () => next[i] + 1, set: (v) => { if (v >= 1) turn(i, Math.round(v) - 1); }, say: (v) => NAMES[Math.round(v) - 1] ?? 'nobody' }],
  }));
  stage.numbers(() => {
    const { out, round: again } = read();
    return `Read: **${out.map((i) => NAMES[i]).join(', ')}**${again >= 0 ? `, ${NAMES[again]}, and round again` : ''} | arrows turned: [b:${turns.length}]`;
  });
  stage.buttons([['One back', () => { const t = turns.pop(); if (t) next[t[0]] = t[2]; }], ['Start again', start]]);
  const is = (list) => () => !stage.held && read().round < 0 && read().out.join('') === list;
  const set = (list) => () => { start(); for (const [who, to] of list) turn(who, to); stage.update(); };
  const pulls = (list) => async (film) => { for (const [who, to] of list) { const [a, b] = AT[to]; await film.move(dot(who), [a - 8, b + 8], 0.9); } await film.wait(0.5); };
  return {
    checks: { in: is('01423'), out: is('0143'), lost: () => is('014')() && next[4] < 0 && next[2] === 3 },
    solve: { in: set([[4, 2], [1, 4]]), out: set([[4, 2], [1, 4], [4, 3]]), lost: set([[1, 4]]) },
    film: { in: pulls([[4, 2], [1, 4]]), out: pulls([[4, 3]]), lost: async (film) => { if (turns.length) await film.press('Start again'); await pulls([[1, 4]])(film); } },
  };
});
