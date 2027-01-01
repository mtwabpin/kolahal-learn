// A chain with arrows both ways: a finger pulls a box out of it and puts it in somewhere else. With arrows one way only, the box before it has to be looked for.
visual('programming-chain-both', (stage) => {
  const W = 360, H = 232, ALL = ['A', 'B', 'C', 'D', 'E'], ROW = 82, OUT = [180, 182], HALF = 20;
  const INK = 'stroke:none;fill:var(--text);font-size:17px;font-weight:600';
  let one = 0, order, out, told, pull = null; // out: the box that is not in the chain. told: what the last move took: { kind, who, arrows, looks, at, marks }
  const start = () => { [order, out, told, pull] = [[...ALL], null, null, null]; };
  start();
  const X = (i, n = order.length) => W / 2 + (i - (n - 1) / 2) * 66;
  /** Takes a box out: the one before it gets a new arrow, and with arrows both ways the one behind it too. One way, the one before has to be looked for from the first on. */
  function take(who) {
    const i = order.indexOf(who);
    if (i < 0 || out) return;
    order.splice(i, 1);
    out = who;
    told = { kind: 'out', who, at: i, arrows: one ? 1 : 2, looks: one ? i : 0, seen: one ? order.slice(0, i) : [] };
  }
  /** Puts it in at place i: its own arrows, and those that lead to it. */
  function put(i) {
    if (!out) return;
    const who = out;
    order.splice(i, 0, who);
    told = { kind: 'in', who, at: i, arrows: one ? 2 : 4, looks: 0, seen: [] };
    out = null;
  }
  const svg = stage.svg(W, H, 'Five boxes, A to E, in a chain, with arrows between neighbors, and a place below for one that is taken out');
  const shapes = svg.group();
  const low = (y) => y > ROW + 42, slot = (x, n) => limit(Math.round((x - X(0, n + 1)) / 66), 0, n);
  const where = (who) => (pull?.who === who ? [pull.x, pull.y] : who === out ? OUT : [X(order.indexOf(who)), ROW]);
  stage.drawn(() => {
    if (pull && !stage.held) { const { who, x, y } = pull; pull = null; if (out === who) { if (!low(y)) put(slot(x, order.length)); } }
    shapes.clear();
    shapes.add('rect', { x: OUT[0] - 62, y: OUT[1] - 27, width: 124, height: 54, rx: 14, class: 'grid dashed' });
    if (!out) shapes.add('text', { x: OUT[0], y: OUT[1] + 5, class: 'middle' }, 'pull one out');
    const n = order.length, lift = pull && order.includes(pull.who) ? pull.who : null;
    /** Whether the arrow from box a to its neighbor b is one that the last move made. */
    const hot = (a, b) => told && !lift && (told.kind === 'out' ? a === told.at - 1 && b === told.at || b === told.at - 1 && a === told.at : a === told.at || b === told.at);
    const gap = (i, j, y, on) => { const s = Math.sign(j - i); shapes.arrow(`${on ? 'b' : 'e'} bold`).to(X(i) + s * (HALF + 2), y, X(j) - s * (HALF + 3), y, 9); };
    for (let i = 0; i < n - 1; i++) {
      gap(i, i + 1, one ? ROW : ROW - 9, hot(i, i + 1));
      if (!one) gap(i + 1, i, ROW + 9, hot(i, i + 1));
    }
    // The notes that say where the chain begins, and ends.
    const note = (i, words, on) => { shapes.add('text', { x: X(i), y: 20, class: 'middle' }, words); shapes.arrow(`${on ? 'b bold' : 'f'}`).to(X(i), 26, X(i), ROW - HALF - 4, 9); };
    note(0, 'first', told && !lift && told.at === 0);
    if (!one) note(n - 1, 'last', told && !lift && told.at === (told.kind === 'out' ? n : n - 1));
    if (out && pull && !low(pull.y)) { const x = X(slot(pull.x, n), n + 1); shapes.add('path', { d: `M${x} ${ROW + 42}V${ROW + 27}M${x - 5} ${ROW + 33}l5 -6l5 6`, class: 'e bold' }); }
    for (const who of [...order, ...(out ? [out] : [])]) {
      const [x, y] = where(who), held = pull?.who === who, seen = !lift && told?.seen.includes(who);
      shapes.add('rect', { x: x - HALF, y: y - HALF, width: HALF * 2, height: HALF * 2, rx: 9, class: 'plain', style: 'fill:var(--card)' });
      shapes.add('rect', { x: x - HALF, y: y - HALF, width: HALF * 2, height: HALF * 2, rx: 9, class: `${held || who === out ? 'e' : seen ? 'c' : 'a'} area ${held || seen ? 'bold' : ''}` });
      shapes.add('text', { x, y: y + 6, class: 'middle', style: INK }, who);
      if (seen) shapes.add('text', { x, y: ROW + 40, class: 'middle c' }, `look ${told.seen.indexOf(who) + 1}`);
    }
  });
  const grips = ALL.map((who) => stage.handle({
    at: () => where(who),
    to: (x, y) => {
      if (pull && pull.who !== who || out && out !== who) return;
      pull = { who, x: limit(x, 22, W - 22), y: limit(y, 24, H - 24) };
      if (out !== who && low(pull.y)) take(who);
    },
    axes: [{ label: `The place of ${who}, 0 is out of the chain`, min: 0, max: 5, step: 1, get: () => order.indexOf(who) + 1,
      set: (v) => { if (out && out !== who || v === order.indexOf(who) + 1) return; take(who); if (v > 0) put(limit(Math.round(v) - 1, 0, order.length)); } }],
  }));
  stage.again.push(() => grips.forEach((g, i) => g.show(!out || ALL[i] === out)));
  stage.numbers(() => (told ? `${told.kind === 'out' ? 'taken out' : 'put in'}: **${told.who}** | arrows changed: [b:${told.arrows}]${one && told.kind === 'out' ? ` | looks: [c:${told.looks}]` : ''}` : 'Read: **A, B, C, D, E**'));
  stage.choice({ label: 'The arrows', options: ['Both ways', 'One way'], get: () => one, set: (i) => { one = i; start(); } });
  stage.buttons([['Start again', start]]);
  const last = (kind, who) => !stage.held && told?.kind === kind && told.who === who;
  const pulled = (film, who, to) => film.move(where(who), to, 1.1);
  return {
    checks: { out: () => !one && last('out', 'D'), one: () => one === 1 && last('out', 'D') && told.at > 0, front: () => !one && last('in', 'E') && order[0] === 'E' },
    solve: {
      out: () => { one = 0; start(); take('D'); stage.update(); },
      one: () => { one = 1; start(); take('D'); stage.update(); },
      front: () => { one = 0; start(); take('E'); put(0); stage.update(); },
    },
    film: {
      out: (film) => pulled(film, 'D', OUT),
      one: async (film) => { await film.press('One way'); await pulled(film, 'D', OUT); },
      front: async (film) => { if (one) await film.press('Both ways'); else if (told) await film.press('Start again'); await pulled(film, 'E', OUT); await pulled(film, 'E', [34, ROW + 20]); },
    },
  };
});
