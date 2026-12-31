// A message in four packets on its way through routers. A tap cuts a line or mends it; what is on a line that is cut gets lost, and is sent again.
visual('programming-packet-routes', (stage) => {
  const NODES = [[30, 96], [112, 34], [112, 158], [188, 96], [264, 34], [264, 158], [330, 96]], YOU = 0, FRIEND = 6;
  const LINES = [[0, 1], [0, 2], [1, 3], [2, 3], [1, 4], [2, 5], [3, 4], [3, 5], [4, 6], [5, 6]];
  const WORDS = ['SEE', 'YOU', 'AT', 'SIX'], HOP = 0.8, GAP = 0.6, WAIT = 9, GIVE_UP = 3;
  let cut = LINES.map(() => false), sent = false, time = 0, flying = [], got = [], known = [], last = [], tries = [], lost = 0, detour = false;
  // got: the friend has it. known: you know that. last: when each packet was sent. flying: { n, back, from, to, part, stay }.
  const lineOf = (a, b) => LINES.findIndex(([p, q]) => (p === a && q === b) || (p === b && q === a));
  const near = (node) => LINES.flatMap(([p, q], i) => (cut[i] ? [] : p === node ? [q] : q === node ? [p] : []));
  /** How many lines it is from each place to [goal], counted outward from there. */
  function steps(goal) {
    const far = NODES.map(() => Infinity), queue = [goal];
    far[goal] = 0;
    for (const at of queue) for (const b of near(at)) if (far[b] === Infinity) { far[b] = far[at] + 1; queue.push(b); }
    return far;
  }
  /** Where a router sends it: to a neighbor that is nearer to the goal. When two are equally near, the packets take turns. */
  function onward({ n, back, from }) {
    const far = steps(back ? YOU : FRIEND), all = near(from).filter((b) => far[b] < far[from]);
    return all.length ? all[n % all.length] : null;
  }
  const start = (n, back) => flying.push({ n, back, from: back ? FRIEND : YOU, to: null, part: 0, stay: 0 });
  const done = () => sent && known.every(Boolean);
  /** The lines that packets take when none is cut. */
  const USUAL = (() => { const [a, b] = [steps(YOU), steps(FRIEND)]; return LINES.map(([p, q]) => Math.min(a[p] + b[q], a[q] + b[p]) + 1 === a[FRIEND]); })(), cutUsual = () => cut.some((c, i) => c && USUAL[i]);
  function reset() { [sent, time, flying, lost, detour] = [false, 0, [], 0, false]; [got, known, last, tries] = [false, false, -1, 0].map((v) => WORDS.map(() => v)); }
  function send() { reset(); sent = true; detour = cutUsual(); }
  function pass(s) {
    time += s;
    WORDS.forEach((_, n) => {
      const due = last[n] < 0 ? time >= n * GAP : !known[n] && time - last[n] > WAIT;
      if (due) { last[n] = time; tries[n]++; start(n, false); }
    });
    for (const p of [...flying]) {
      if (p.to === null) {
        p.to = onward(p);
        // A router without a way keeps it for a while, then throws it away.
        if (p.to === null) { p.stay += s; if (p.stay > GIVE_UP) { flying.splice(flying.indexOf(p), 1); if (!p.back) lost++; } continue; }
      }
      p.part += s / HOP;
      if (p.part < 1) continue;
      Object.assign(p, { from: p.to, to: null, part: 0, stay: 0 });
      if (!p.back && p.from === FRIEND) { flying.splice(flying.indexOf(p), 1); got[p.n] = true; start(p.n, true); }
      if (p.back && p.from === YOU) { flying.splice(flying.indexOf(p), 1); known[p.n] = true; }
    }
  }
  function toggle(i) {
    cut[i] = !cut[i];
    if (!cut[i]) return;
    const gone = flying.filter((p) => p.to !== null && lineOf(p.from, p.to) === i);
    lost += gone.filter((p) => !p.back).length;
    flying = flying.filter((p) => !gone.includes(p));
  }
  reset();

  const W = 360, H = 290, SLOT = (n) => 96 + n * 66;
  const svg = stage.svg(W, H, 'Two devices with five routers and ten lines between them, and the parts of a message');
  stage.view.root.setAttribute('role', 'group'); // the lines are buttons
  const lines = LINES.map(([a, b], i) => {
    const d = `M${NODES[a].join(' ')}L${NODES[b].join(' ')}`, shown = svg.add('path', { d, class: 'f bold' });
    const [x, y] = [(NODES[a][0] + NODES[b][0]) / 2, (NODES[a][1] + NODES[b][1]) / 2];
    const cross = svg.add('path', { d: `M${x - 7} ${y - 7}l14 14m0 -14l-14 14`, class: 'c heavy' });
    const key = svg.add('path', { d, role: 'switch', tabindex: 0, 'aria-label': `Line ${i + 1}`, style: 'stroke:transparent;stroke-width:30;pointer-events:stroke;cursor:pointer' });
    key.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(i); stage.update(); } });
    return { shown, cross, key };
  });
  NODES.forEach(([x, y], i) => {
    const end = i === YOU || i === FRIEND;
    if (end) svg.add('rect', { x: x - 15, y: y - 22, width: 30, height: 44, rx: 6, class: 'e bold', style: 'fill:var(--card)' });
    else svg.add('circle', { cx: x, cy: y, r: 13, class: 'f bold', style: 'fill:var(--card)' });
    if (end) svg.add('text', { x: x + (i ? 4 : -4), y: y + 40, class: 'middle strong' }, i ? 'Friend' : 'You');
    else svg.add('path', { d: `M${x - 6} ${y}h12M${x} ${y - 6}v12` });
  });
  const things = svg.group(), slots = svg.group();
  stage.tap((x, y) => {
    const far = LINES.map(([a, b]) => {
      const [p, q] = [NODES[a], NODES[b]], [dx, dy] = [q[0] - p[0], q[1] - p[1]], k = limit(((x - p[0]) * dx + (y - p[1]) * dy) / (dx * dx + dy * dy), 0.12, 0.88);
      return Math.hypot(p[0] + k * dx - x, p[1] + k * dy - y);
    });
    const i = far.indexOf(Math.min(...far));
    if (far[i] < 24) { toggle(i); stage.update(); }
  });
  function draw() {
    lines.forEach(({ shown, cross, key }, i) => {
      svg.set(shown, { class: cut[i] ? 'f dashed' : 'f bold', style: cut[i] ? 'stroke-opacity:.6' : '' });
      svg.show(cross, cut[i]);
      svg.set(key, { 'aria-checked': !cut[i] });
    });
    things.clear();
    for (const p of flying) {
      const [x1, y1] = NODES[p.from], [x2, y2] = NODES[p.to ?? p.from], x = x1 + (x2 - x1) * p.part, y = y1 + (y2 - y1) * p.part;
      if (p.back) things.add('circle', { cx: x, cy: y, r: 6, class: 'd dot' });
      else {
        things.add('rect', { x: x - 12, y: y - 10, width: 24, height: 20, rx: 5, class: 'b dot' });
        things.add('text', { x, y: y + 5, class: 'middle on' }, p.n + 1);
      }
    }
    slots.clear();
    [['You', 206], ['Friend', 250]].forEach(([name, y], row) => {
      slots.add('text', { x: 8, y: y + 21, class: 'strong' }, name);
      WORDS.forEach((word, n) => {
        const ready = row ? got[n] : known[n], out = !row && last[n] >= 0, x = SLOT(n);
        slots.add('rect', { x: x - 28, y, width: 58, height: 32, rx: 8, class: ready ? 'd area' : out ? 'b area' : 'f dashed', style: ready || out ? 'fill-opacity:.2' : '' });
        if (!row || ready) slots.add('text', { x: x - 21, y: y + 21, class: ready ? 'd' : 'b', style: 'stroke:none' }, n + 1);
        if (!row || ready) slots.add('text', { x: x + 7, y: y + 21, class: 'middle strong', style: 'stroke:none' }, word);
      });
    });
  }
  const motion = stage.motion((s) => { pass(s); if (done()) motion.rest(); stage.update(); }, { go: false });
  stage.drawn(draw);
  stage.numbers(() => {
    if (!sent) return 'Not sent yet';
    const again = tries.reduce((sum, t) => sum + Math.max(0, t - 1), 0);
    return `${got.filter(Boolean).length} of 4 arrived | [c:lost]: ${lost} | sent again: ${again}`;
  });
  stage.buttons([
    [() => (sent && !done() ? 'Reset' : 'Send'), () => {
      if (sent && !done()) { motion.rest(); reset(); return; }
      send();
      if (stage.calm) pass(0.4); else motion.go();
    }],
    ...(stage.calm ? [['Go on', () => { if (sent) for (let k = 0; k < 8 && !done(); k++) pass(0.1); }]] : []),
    ['Mend all', () => { cut = cut.map(() => false); }],
  ]);
  // A name that stays, as the words on the button change.
  stage.parts.at(-1).all[0].setAttribute('aria-label', 'Send or reset');
  const run = (before, during) => () => {
    motion.rest();
    cut = LINES.map(() => false);
    before?.();
    send();
    for (let k = 0; k < 900 && !done(); k++) { pass(0.05); if (k === 26) during?.(); }
    stage.update();
  };
  const all = () => sent && got.every(Boolean);
  return {
    checks: { arrive: () => all() && known.every(Boolean), around: () => all() && detour && cutUsual(), again: () => all() && lost > 0 && tries.some((t) => t > 1) },
    solve: { arrive: run(), around: run(() => { cut[4] = true; }), again: run(null, () => toggle(4)) },
    film: {
      around: async (film) => { await film.tap(188, 34); await film.press('Send or reset', 5); },
      again: async (film) => {
        if (sent && !done()) { motion.rest(); reset(); }
        if (cut[4]) await film.tap(188, 34);
        await film.press('Send or reset', 0.4); // the first packet is on the line when the finger is there
        await film.tap(188, 34);
        await film.wait(1.5);
        // Until it is sent again the time goes quicker.
        motion.rest();
        for (let k = 0; k < 40 && tries.every((t) => t < 2); k++) { pass(0.15); pass(0.15); stage.update(); await film.wait(0.06); }
        motion.go();
        await film.wait(2.7);
      },
    },
  };
});
