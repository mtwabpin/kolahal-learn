// Phones that all want to send draw a number of waiting steps, and the smallest goes first. A finger pulls how many steps there are to choose from.
visual('computers-wifi-turns', (stage) => {
  // One step of waiting is 9 µs. A block with the pause before it and the answer after it takes 64 steps, a bit more than half a millisecond.
  const SLOT = 9, BLOCK = 64, MOST = 10, LINES = 4, LINE = 620;
  let some = 3, power = 1, at = 0;
  const range = () => 2 ** power, cache = {};
  /** What happens in the air: in each round the waits that are left, and who sends. Who didn't get its turn keeps the rest of its wait. */
  function run(n, w, rounds) {
    let seed = 12345 + n * 77;
    const lot = () => { seed = (seed * 16807) % 2147483647; return Math.floor(seed / 2147483647 * w); };
    const left = Array.from({ length: n }, lot), all = [];
    let t = 0;
    for (let r = 0; r < rounds; r++) {
      const least = Math.min(...left), who = [...left.keys()].filter((i) => left[i] === least);
      all.push({ left: [...left], least, who, t: t + least });
      t += least + BLOCK;
      for (let i = 0; i < n; i++) left[i] = who.includes(i) ? lot() : left[i] - least;
      // The step in which a block begins counts for everyone: who waits on has at least one step left.
    }
    return { all, t };
  }
  /** How the air is used in the long run: the parts of the time, and the part of the blocks that break. */
  function share(n, w) {
    return cache[`${n} ${w}`] ??= (() => {
      const { all, t } = run(n, w, 6000), good = all.filter((r) => r.who.length === 1).length, sent = all.reduce((s, r) => s + r.who.length, 0);
      return { good: good * BLOCK / t, clash: (all.length - good) * BLOCK / t, idle: all.reduce((s, r) => s + r.least, 0) / t, broken: 1 - good / sent };
    })();
  }
  const best = () => Math.max(...Array.from({ length: MOST }, (_, k) => share(some, 2 ** (k + 1)).good));

  const W = 360, H = 292, L = 22, BASE = 126, reach = () => L + power * 30.5, AIR = 164, TALL = 20;
  const svg = stage.svg(W, H, 'Phones as dots on a line of waiting steps, and below it the blocks in the air, line by line');
  svg.add('path', { d: `M${L} ${BASE}H352`, class: 'grid' });
  const line = svg.add('path', { class: 'e heavy' }), shapes = svg.group(), air = svg.group();
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const end = svg.add('text', { y: BASE + 28, class: 'middle e strong' });
  svg.add('text', { x: 4, y: 16 }, 'steps to wait, each phone a dot');
  const PX = (W - 16) / LINE;
  function draw() {
    shapes.clear(); air.clear();
    const { all } = run(some, range(), 60), now = all[at], w = reach() - L - 14;
    const X = (s) => L + (s + 0.5) / range() * w, stacks = {};
    svg.set(line, { d: `M${L} ${BASE}H${reach()}` });
    const high = Math.max(...now.left.map((v) => now.left.filter((u) => u === v).length)), gap = Math.min(some === 3 ? 21 : 13, 92 / high);
    now.left.forEach((v) => {
      const k = stacks[v] = (stacks[v] ?? 0) + 1, first = v === now.least;
      shapes.add('circle', { cx: X(v), cy: BASE - 4 - (k - 0.5) * gap, r: Math.min(some === 3 ? 9 : 5.5, gap * 0.62), class: `${first ? (now.who.length > 1 ? 'c' : 'd') : 'a'} dot`, style: 'stroke-width:1.5' });
    });
    shapes.add('path', { d: `M${X(now.least)} ${BASE + 3}V${BASE + 9}`, class: `${now.who.length > 1 ? 'c' : 'd'} heavy` });
    for (let k = 0; k < LINES; k++) air.add('rect', { x: 8, y: AIR + k * (TALL + 9), width: W - 16, height: TALL, rx: 4, class: 'f area plain', style: 'fill-opacity:.18' });
    all.forEach((r, i) => {
      // A block that doesn't end in its line goes on in the next.
      for (let a = r.t, rest = BLOCK - 9; rest > 0;) {
        const k = Math.floor(a / LINE), part = Math.min(rest, (k + 1) * LINE - a);
        if (k >= LINES) return;
        const x = 8 + (a - k * LINE) * PX, y = AIR + k * (TALL + 9), good = r.who.length === 1;
        air.add('rect', { x, y, width: part * PX, height: TALL, rx: 3, class: `${good ? 'd' : 'c'} solid plain` });
        if (!good && part * PX > 14) air.add('path', { d: `M${x + part * PX / 2 - 5} ${y + 5}l10 10m0 -10l-10 10`, style: 'stroke:var(--card);stroke-width:2.5' });
        if (i === at) air.add('rect', { x: x - 2, y: y - 3, width: part * PX + 4, height: TALL + 6, rx: 5, class: 'e bold' });
        a += part; rest -= part;
      }
    });
    svg.set(end, { x: limit(reach(), 30, 332) }, range());
    for (const e of [halo, grip]) svg.set(e, { cx: reach(), cy: BASE });
  }
  stage.drawn(draw);
  const set = (v) => { const k = limit(Math.round(v), 1, MOST); if (k !== power) at = 0; power = k; };
  stage.handle({ at: () => [reach(), BASE], way: 'sideways', to: (x) => set((x - L) / 30.5), axes: [{ label: 'Steps to choose from', min: 1, max: MOST, step: 1, get: () => power, set, say: () => `${range()} steps` }] });
  stage.numbers(() => { const s = share(some, range()); return `air: [d:gets through] ${say(s.good * 100, 0)}% | [c:broken] ${say(s.clash * 100, 0)}% | empty ${say(s.idle * 100, 0)}%`; });
  stage.choice({ label: 'Phones', options: ['3 phones', '20 phones'], get: () => Number(some === 20), set: (i) => { some = i ? 20 : 3; at = 0; } });
  /** The next round that can be seen in the strip, and after the last one the first again. */
  stage.buttons([['Next round', () => { const { all } = run(some, range(), 60); at = all[at + 1].t + BLOCK < LINES * LINE ? at + 1 : 0; }]]);
  const put = (n, k) => () => { some = n; power = k; at = 0; stage.update(); }, top = () => !stage.held && share(some, range()).good >= best() - 0.01;
  return {
    checks: { three: () => some === 3 && top(), twenty: () => some === 20 && top(), empty: () => !stage.held && some === 3 && share(3, range()).idle > 0.5 },
    solve: { three: put(3, 5), twenty: put(20, 8), empty: put(3, 9) },
    test: { share },
  };
});
