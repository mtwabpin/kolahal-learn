// Three phones as lines through time, with messages between them. Each event gets the next number of Lamport's counter. P and Q and an arrival are pulled along their lines: is there a way from P to Q?
visual('computers-sync-clock', (stage) => {
  const INK = 'stroke:none;fill:var(--text)', Y = [62, 158, 254], NAMES = ['Ana', 'Ben', 'Cleo'], LEFT = 64, RIGHT = 336, NEAR = 26;
  const SENT = 130, NEXT = 212, GOT = 262, OWN = 150; // Ana's message leaves, Ben's leaves, it reaches Cleo, and something of Cleo's own
  let p = 88, came = 276, q = 320;
  /** The place nearest to x, in the range, that isn't on another event of the same line. */
  const clear = (x, low, others) => {
    const all = [];
    for (let v = low; v <= RIGHT; v += 2) if (others.every((o) => Math.abs(v - o) >= NEAR)) all.push(v);
    return all.reduce((a, b) => (Math.abs(b - x) < Math.abs(a - x) ? b : a));
  };
  const setP = (x) => { p = clear(x, LEFT, [SENT]); }, setCame = (x) => { came = clear(x, SENT + 24, [NEXT]); }, setQ = (x) => { q = clear(x, LEFT, [OWN, GOT]); };
  /** Lamport's rules: one more than the last number on this line, and after a message more than the number it brought. */
  const numbers = () => {
    const c = {}, last = [0, 0, 0];
    const events = [['p', 0, p], ['sent', 0, SENT], ['came', 1, came, 'sent'], ['next', 1, NEXT], ['own', 2, OWN], ['got', 2, GOT, 'next'], ['q', 2, q]].sort((a, b) => a[2] - b[2]);
    for (const [name, line, , from] of events) c[name] = last[line] = Math.max(last[line], from ? c[from] : 0) + 1;
    return c;
  };
  const way = () => p < SENT && came < NEXT && q > GOT;
  const svg = stage.svg(360, 308, 'Three lines through time with events and messages, and a number at each event'), g = svg.group();
  const text = (x, y, words, c = '', style = null) => g.add('text', { x, y, class: c, style }, words);
  const arrow = (x1, y1, x2, y2, c) => {
    const l = Math.hypot(x2 - x1, y2 - y1), [u, v] = [(x2 - x1) / l, (y2 - y1) / l], [a, b] = [x2 - u * 9, y2 - v * 9];
    g.add('line', { x1: x1 + u * 7, y1: y1 + v * 7, x2: a - u * 6, y2: b - v * 6, class: c });
    g.add('path', { d: `M${round(a, 1)} ${round(b, 1)}l${round(-u * 11 + v * 5, 1)} ${round(-v * 11 - u * 5, 1)}l${round(-v * 10, 1)} ${round(u * 10, 1)}z`, class: `${c.split(' ')[0]} solid plain` });
  };
  stage.drawn(() => {
    g.clear();
    const c = numbers(), on = way();
    Y.forEach((y, i) => { text(4, y + 5, NAMES[i], 'strong'); g.add('line', { x1: 46, x2: 350, y1: y, y2: y, class: 'f bold', style: 'stroke-opacity:.6' }); });
    if (on) for (const [y, from, to] of [[Y[0], p, SENT], [Y[1], came, NEXT], [Y[2], GOT, q]]) g.add('line', { x1: from, x2: to, y1: y, y2: y, class: 'd', style: 'stroke-width:5' });
    arrow(SENT, Y[0], came, Y[1], on ? 'd heavy' : 'f bold');
    arrow(NEXT, Y[1], GOT, Y[2], on ? 'd heavy' : 'f bold');
    for (const [x, i, words, up] of [[SENT, 0, c.sent, 1], [NEXT, 1, c.next, 1], [OWN, 2, c.own, 0], [GOT, 2, c.got, 0]]) {
      g.add('circle', { cx: x, cy: Y[i], r: 6, class: 'dot' });
      text(x, Y[i] + (up ? -14 : 25), words, 'middle strong', INK);
    }
    for (const [x, i, words, k] of [[p, 0, `P: ${c.p}`, 'a'], [came, 1, c.came, 'e'], [q, 2, `Q: ${c.q}`, 'b']]) {
      g.add('circle', { cx: x, cy: Y[i], r: 14, class: `${k} halo`, style: 'fill:var(--card)' });
      g.add('circle', { cx: x, cy: Y[i], r: 8, class: `${k} grip` });
      text(x, Y[i] + (i ? 33 : -22), words, `${k} middle strong`);
    }
  });
  for (const [label, i, get, set] of [['P on Ana\'s line', 0, () => p, setP], ['When Ana\'s message arrives', 1, () => came, setCame], ['Q on Cleo\'s line', 2, () => q, setQ]]) {
    const low = i === 1 ? SENT + 24 : LEFT, others = [[SENT], [NEXT], [OWN, GOT]][i];
    // For a keyboard the places are counted, so that it doesn't get stuck beside an event.
    const places = []; for (let v = low; v <= RIGHT; v += 2) if (others.every((o) => Math.abs(v - o) >= NEAR)) places.push(v);
    stage.handle({
      at: () => [get(), Y[i]], way: 'sideways', to: (x) => set(x),
      axes: [{ label, min: 0, max: places.length - 1, step: 1, get: () => Math.max(0, places.indexOf(clear(get(), low, others))), set: (v) => set(places[v]), say: (v) => `${Math.round(v / (places.length - 1) * 100)}% to the right` }],
    });
  }
  stage.numbers(() => { const c = numbers(); return `P: **${c.p}** | Q: **${c.q}** | ${way() ? '[d:P came before Q]' : '**neither came first**'}`; });
  const go = (...v) => () => { [p, came, q] = v; stage.update(); };
  return {
    checks: {
      way: () => !stage.held && way(),
      smaller: () => !stage.held && came < NEXT && !way() && numbers().p < numbers().q,
      greater: () => !stage.held && numbers().p > numbers().q,
    },
    solve: { way: go(88, 176, 320), smaller: go(88, 176, 206), greater: go(196, 176, 88) },
  };
});
