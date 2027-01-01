// The machines of one network, hung up in the order of their addresses. A finger pulls the goal of a packet along the addresses, and when it lets go, the one who sends has to find out whose
// hardware address to write on the frame: it asks all, or looks in its notes, or takes the router's when the goal is outside.
visual('computers-wire-ask', (stage) => {
  const YOU = 60, ROUTER = 1, TV = 230, OUT = -1, HOME = [[ROUTER, 'router'], [YOU, 'you'], [110, 'printer'], [160, 'camera'], [TV, 'TV']], SERVER = '192.0.2.10';
  const ip = (n) => (n === OUT ? SERVER : `192.168.1.${n}`), mac = (n) => `00:00:5E:00:53:${n.toString(16).toUpperCase().padStart(2, '0')}`; // addresses that are kept free for examples
  let goal = YOU, moved = false, known = [], last = null, t = 9, count = 0; // last: what the last try was. t: seconds since it began
  /** The way of a packet to [to]: whom the sender needs on its own wire, whether it has to ask, and whether somebody has that address. */
  function find(to) {
    const next = to === OUT ? ROUTER : to, asks = !known.includes(next), there = HOME.some(([n]) => n === next);
    return { to, next, asks, there };
  }
  function send() {
    moved = false;
    if (goal === YOU) { last = null; return; }
    last = find(goal);
    if (last.asks) count++;
    if (last.there && last.asks) known.push(last.next);
    t = 0;
    if (stage.calm) t = 9; else motion.go();
  }
  const ends = () => (last ? (!last.there ? 1.6 : last.asks ? 2.5 : 1) : 0), over = () => last && !moved && t >= ends();

  const W = 360, H = 312, X = (n) => (n === OUT ? 36 : 100 + n * 0.965), WIRE = 104, PULL = 148;
  const svg = stage.svg(W, H, 'Five machines on one wire, a server far away, and the frame that is sent');
  svg.add('rect', { x: 82, y: 4, width: 274, height: 172, rx: 14, class: 'f area plain', style: 'fill-opacity:.1' });
  svg.add('text', { x: 348, y: 21, class: 'end' }, 'your network, 192.168.1.0/24');
  const shapes = svg.group(), halo = svg.add('circle', { cy: PULL, r: 14, class: 'a halo' }), grip = svg.add('circle', { cy: PULL, r: 8, class: 'a grip' });
  const screen = (x, y, c, style) => { shapes.add('rect', { x: x - 15, y: y - 11, width: 30, height: 22, rx: 4, class: c, style }); shapes.add('path', { d: `M${x - 7} ${y + 15}h14`, class: c }); };
  const on = (from, to, a, b) => (from + (to - from) * limit((t - a) / (b - a), 0, 1));
  function draw() {
    if (moved && !stage.held) send();
    shapes.clear();
    const you = X(YOU), l = moved ? null : last, far = l && l.asks ? on(0, 250, 0, 0.9) : 0;
    shapes.add('path', { d: `M${X(OUT)} ${WIRE}H${X(ROUTER)}`, class: 'f dashed bold' });
    shapes.add('path', { d: `M${X(ROUTER)} ${WIRE}H${X(TV)}`, class: 'f heavy', style: 'stroke-opacity:.6' });
    // The question runs along the whole wire, in both directions.
    if (far) shapes.add('path', { d: `M${Math.max(X(ROUTER), you - far)} ${WIRE}H${Math.min(X(TV), you + far)}`, class: 'b heavy' });
    for (const [n, name] of [...HOME, [OUT, 'server']]) {
      const x = X(n), owner = l && l.there && n === l.next && (!l.asks || t > 0.9), heard = far && n !== YOU && n !== OUT && Math.abs(x - you) <= far, c = owner ? 'd' : heard ? 'b' : n === YOU ? 'a' : 'f';
      if (n !== OUT) shapes.add('path', { d: `M${x} ${WIRE}V82`, class: `${c} bold` });
      else shapes.add('path', { d: `M${x} ${WIRE}V82`, class: 'f bold dashed' });
      shapes.add('rect', { x: x - 15, y: 52, width: 30, height: 22, rx: 4, class: `${c} bold`, style: 'fill:var(--card)' });
      if (owner || heard || n === YOU) shapes.add('rect', { x: x - 15, y: 52, width: 30, height: 22, rx: 4, class: `${c} area plain` });
      if (n === ROUTER) shapes.add('path', { d: `M${x - 9} 63h18m-4 -4l4 4l-4 4m-10 -8l-4 4l4 4`, class: c });
      shapes.add('path', { d: `M${x - 7} 79h14`, class: c });
      shapes.add('text', { x, y: 43, class: `middle ${c === 'f' ? '' : c}` }, name);
      if (n !== OUT) shapes.add('text', { x, y: WIRE + 18, class: `middle ${n === YOU ? 'a' : ''}` }, `.${n}`);
    }
    shapes.add('text', { x: X(OUT), y: 21, class: 'middle' }, 'far away');
    // The goal, and where it points.
    shapes.add('path', { d: `M${X(OUT)} ${PULL}H${X(254)}`, class: 'grid', style: 'stroke-width:3' });
    shapes.add('path', { d: `M${X(goal)} ${PULL - 14}V${WIRE + 24}`, class: 'a dashed' });
    for (const e of [halo, grip]) svg.set(e, { cx: X(goal) });
    const tx = limit(X(goal), 48, 302);
    shapes.add('text', { x: tx, y: PULL + 30, class: 'middle strong a' }, `to ${ip(goal)}`);
    // On the way: the answer, then the frame. When it is over, the frame lies at its goal.
    if (l && l.there) {
      const a = l.asks ? 1.7 : 0;
      if (l.asks && t > 0.9 && t < 1.6) shapes.add('circle', { cx: on(X(l.next), you, 0.9, 1.6), cy: WIRE, r: 7, class: 'd dot' });
      if (t > a) {
        const x = l.to === OUT ? (t < a + 0.45 ? on(you, X(ROUTER), a, a + 0.45) : on(X(ROUTER), X(OUT), a + 0.45, a + 0.8)) : on(you, X(l.to), a, a + 0.7);
        shapes.add('rect', { x: x - 11, y: WIRE - 8, width: 22, height: 16, rx: 4, class: 'e solid', style: 'stroke:var(--card)' });
        shapes.add('path', { d: `M${x - 8} ${WIRE - 5}l8 6l8 -6`, style: 'stroke:var(--card)' });
      }
    }
    if (l && !l.there && t > 0.9) shapes.add('text', { x: limit(X(l.to), 112, 330), y: 82, class: 'middle strong c' }, '?');
    // The frame, as it is written.
    const got = l && l.there && (!l.asks || t > 1.5);
    shapes.add('rect', { x: 4, y: 196, width: 352, height: 48, rx: 10, class: 'e bold', style: 'fill:none' });
    shapes.add('text', { x: 14, y: 215, class: 'e' }, 'frame for');
    shapes.add('text', { x: 14, y: 234, class: got ? 'strong e' : 'strong c' }, got ? mac(l.next) : l ? 'not known' : '…');
    shapes.add('rect', { x: 196, y: 202, width: 154, height: 36, rx: 7, class: 'a area', style: 'fill-opacity:.15' });
    shapes.add('text', { x: 206, y: 217, class: 'a', style: 'stroke:none' }, 'packet for');
    shapes.add('text', { x: 206, y: 233, class: 'strong a', style: 'stroke:none' }, goal === YOU ? '…' : ip(goal));
    // What you have noted.
    shapes.add('text', { x: 4, y: 266, class: 'd' }, 'noted:');
    const list = known.filter((n) => !(l && l.asks && n === l.next && t <= 1.5));
    if (!list.length) shapes.add('text', { x: 52, y: 266 }, 'nothing yet');
    list.slice(0, 4).forEach((n, i) => {
      const x = 52 + (i % 2) * 156, y = 266 + (i >> 1) * 22;
      shapes.add('text', { x, y, class: 'd' }, `.${n} is …:53:${mac(n).slice(-2)}`);
    });
  }
  const motion = stage.motion((s) => { t += s; if (t >= ends()) { t = 9; motion.rest(); } stage.update(); }, { go: false });
  stage.drawn(draw);
  const put = (n) => { goal = n; moved = true; last = null; };
  stage.handle({
    at: () => [X(goal), PULL], way: 'sideways',
    to: (x) => {
      let n = x < 74 ? OUT : limit(Math.round((x - 100) / 0.965), 1, 254);
      const near = HOME.find(([m]) => Math.abs(m - n) <= 9);
      if (n !== OUT && near) n = near[0];
      if (n !== goal) put(n);
    },
    axes: [{ label: 'Where the packet goes: 0 is the server far away', min: 0, max: 254, step: 1, get: () => Math.max(0, goal), set: (v) => put(v < 1 ? OUT : v), say: (v) => ip(v < 1 ? OUT : v) }],
  });
  stage.numbers(() => {
    if (!last || moved) return goal === YOU ? 'This is your own address' : 'Let go to send it';
    if (!last.asks) return `Nobody is asked: [d:the address is noted] | questions so far: ${count}`;
    return `[b:"Who has ${ip(last.next)}?"] | ${t < 1.5 ? '…' : last.there ? `[d:"I have: …:53:${mac(last.next).slice(-2)}"]` : '[c:nobody answers]'}`;
  });
  const go = (n, before) => () => { before?.(); goal = n; send(); t = 9; motion.rest(); stage.update(); };
  return {
    checks: {
      tv: () => over() && last.to === TV, nobody: () => over() && !last.there, far: () => over() && last.to === OUT,
      again: () => over() && last.to === TV && !last.asks,
    },
    solve: { tv: go(TV, () => { known = []; }), nobody: go(195), far: go(OUT), again: go(TV, () => { if (!known.includes(TV)) known.push(TV); }) },
    film: Object.fromEntries([['tv', TV], ['nobody', 195], ['far', OUT], ['again', TV]].map(([name, n]) => [name, async (film) => { await film.move([X(goal), PULL], [X(n), PULL], 1.2); await film.wait(3.1); }])),
  };
});
