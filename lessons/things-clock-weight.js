// A clock with a weight, cut open. A finger winds the drum with a crank, days go by, and the tick can be taken out: then nothing holds the weight back.
visual('things-clock-weight', (stage) => {
  const DROP = 1.2, AROUND = 0.3, KG = 5; // meters the weight can sink, meters of cord for one turn of the drum, which turns once a day
  let strands = 1, turns = 1, hours = 10, free = false, two = 0, rushed = false, goal = null, swing = 0;
  /** The weight hangs on one strand of the cord, or in a pulley on two: then it sinks by half of what the drum gives. */
  const most = () => Math.round(DROP / AROUND * strands), height = () => turns * AROUND / strands;

  const W = 360, H = 326, DX = 102, DY = 76, R = 24, GREAT = 54, SMALL = 27, CX = DX + GREAT + SMALL, TOP = 158, M = 110, FLOOR = TOP + DROP * M + 30, ARM = 40;
  const EX = 292, EY = 66, ER = 25, PL = 196;
  const svg = stage.svg(W, H, 'A clock cut open: a drum with a cord and a weight, wheels, a dial and a pendulum');
  const gear = (g, n, r, cls) => {
    const part = TAU / n, p = (k, a) => `${round(k * Math.cos(a))} ${round(k * Math.sin(a))}`;
    return g.add('path', { class: cls, d: `M${Array.from({ length: n }, (_, i) => [[r - 2.5, -0.3], [r + 2, -0.13], [r + 2, 0.13], [r - 2.5, 0.3]].map(([k, o]) => p(k, (i + o) * part)).join('L')).join('L')}Z` });
  };
  // The case of the clock, and a ruler beside the weight.
  svg.add('rect', { x: 34, y: 6, width: 318, height: 134, rx: 10, class: 'f', style: 'stroke-opacity:.5' });
  svg.add('path', { d: `M8 ${FLOOR}H236`, class: 'axis' });
  const marks = svg.group();
  const great = svg.group(), small = svg.group();
  gear(great, 48, GREAT, 'f area');
  great.add('circle', { r: R + 4, class: 'b area' });
  for (let k = 0; k < 4; k++) great.add('path', { d: `M${(R + 6) * Math.cos(k * TAU / 4)} ${(R + 6) * Math.sin(k * TAU / 4)}L${(GREAT - 5) * Math.cos(k * TAU / 4)} ${(GREAT - 5) * Math.sin(k * TAU / 4)}`, class: 'f' });
  gear(small, 24, SMALL, 'f area');
  // The dial, seen through: an hour hand on the small wheel, which turns twice for one turn of the drum.
  svg.add('circle', { cx: CX, cy: DY, r: 46, class: 'f bold' });
  for (let k = 0; k < 12; k++) { const a = k * TAU / 12, [s, c] = [Math.sin(a), Math.cos(a)]; svg.add('path', { d: `M${CX + 41 * s} ${DY - 41 * c}L${CX + (k % 3 ? 37 : 33) * s} ${DY - (k % 3 ? 37 : 33) * c}`, class: k % 3 ? 'f' : 'f bold' }); }
  const handH = svg.add('path', { class: 'd heavy', style: 'stroke-width:5' }), handM = svg.add('path', { class: 'd bold' });
  svg.add('circle', { cx: CX, cy: DY, r: 4, class: 'd solid' });
  // The last wheel, the anchor and the pendulum: together they are the tick.
  const mid = svg.group({ transform: `translate(240 92)` }), last = svg.group(), pend = svg.group(), anchor = pend.group();
  gear(mid, 28, 31, 'f area');
  last.add('path', { class: 'f area', d: `M${Array.from({ length: 15 }, (_, i) => { const a = i * TAU / 15, b = a - TAU / 15 * 0.55; return `${round(ER * Math.cos(a))} ${round(ER * Math.sin(a))}L${round(17 * Math.cos(b))} ${round(17 * Math.sin(b))}`; }).join('L')}Z` });
  last.add('circle', { r: 3, class: 'f solid' });
  anchor.add('path', { d: 'M-21 21L-21 13Q-12 0 0 0Q12 0 21 13L21 21', class: 'e heavy' });
  pend.add('path', { d: `M0 0V${PL}`, class: 'e bold' });
  pend.add('circle', { cy: PL, r: 17, class: 'e area' });
  pend.add('circle', { r: 3.5, class: 'e solid' });
  const cord = svg.add('path', { class: 'b bold' }), drumLines = great.add('path', { class: 'b', d: [0.35, 0.6, 0.85].map((k) => `M${-R * k - 4} 0A${R * k + 4} ${R * k + 4} 0 1 1 ${-R * k - 4} 0.1`).join('') });
  const load = svg.group(), arm = svg.add('path', { class: 'a heavy' });
  svg.add('circle', { cx: DX, cy: DY, r: 4.5, class: 'a solid' });
  const halo = svg.add('circle', { r: 14, class: 'a halo' }), grip = svg.add('circle', { r: 8, class: 'a grip' });
  const word = svg.add('text', { x: EX - 26, y: FLOOR - 8, class: 'c strong end' });

  const X = DX - R, crank = () => turns * TAU - TAU / 4, place = () => [DX + ARM * Math.cos(crank()), DY + ARM * Math.sin(crank())];
  function draw() {
    const y = FLOOR - 30 - height() * M, x = strands === 1 ? X : X - 13, [px, py] = place();
    svg.set(great.root, { transform: `translate(${DX} ${DY}) rotate(${round(turns * 360)})` });
    svg.set(small.root, { transform: `translate(${CX} ${DY}) rotate(${round(hours * 30 + 7.5)})` });
    svg.set(mid.root, { transform: `translate(240 92) rotate(${round(-hours * 26.1 % 360)})` });
    svg.set(last.root, { transform: `translate(${EX} ${EY}) rotate(${round(hours * 300 % 360 + 4)})` });
    svg.set(pend.root, { transform: `translate(${EX} 32) rotate(${round(free ? 24 : 6 * Math.sin(swing * Math.PI))})` });
    svg.show(anchor, !free);
    pend.root.style.opacity = free ? 0.35 : 1;
    const h = hours * TAU / 12, m = hours * TAU;
    svg.set(handH, { d: `M${CX} ${DY}L${CX + 24 * Math.sin(h)} ${DY - 24 * Math.cos(h)}` });
    svg.set(handM, { d: `M${CX} ${DY}L${CX + 36 * Math.sin(m)} ${DY - 36 * Math.cos(m)}` });
    svg.set(cord, { d: strands === 1 ? `M${X} ${DY}V${y}` : `M${X} ${DY}V${y - 8}A13 13 0 0 1 ${X - 26} ${y - 8}V140` });
    load.clear();
    if (strands === 2) { load.add('circle', { cx: x, cy: y - 8, r: 11, class: 'f area' }); load.add('path', { d: `M${x} ${y - 8}V${y + 2}`, class: 'f bold' }); }
    load.add('rect', { x: x - 17, y, width: 34, height: 30, rx: 5, class: 'b area bold' });
    load.add('text', { x, y: y + 20, class: 'b middle', style: 'font-weight:600' }, `${KG} kg`);
    marks.clear();
    for (let d = 0; d <= most(); d++) {
      const at = FLOOR - 30 - d * AROUND / strands * M;
      marks.add('path', { d: `M112 ${at}h${d % strands ? 7 : 12}`, class: 'd' });
      if (d % strands === 0) marks.add('text', { x: 130, y: at + 4, class: 'd' }, d === most() ? `${d} days left` : d);
    }
    marks.add('path', { d: `M112 ${FLOOR - 30}V${TOP}M${x + 20} ${y}H110`, class: 'd' });
    svg.set(arm, { d: `M${DX} ${DY}L${px} ${py}` });
    for (const e of [halo, grip]) svg.set(e, { cx: px, cy: py });
    svg.set(word, {}, free ? 'no tick' : '');
  }
  // What goes on by itself: the days of a button, the fall of a weight that nothing holds, and the pendulum as long as there is something to drive it.
  const run = stage.motion((s) => {
    if (goal !== null) {
      const by = Math.min(s * (free ? 2.2 : 0.9), turns - goal);
      turns -= by; hours += by * 24;
      if (turns - goal < 1e-6) arrive();
    } else if (turns > 0 && free) { goal = 0; rushed = false; } // wound without the tick: it runs down as soon as the hand lets go
    else if (turns > 0) swing += s;
    else return run.rest();
    stage.update();
  });
  function arrive() { turns = round(goal, 4); hours = Math.round(hours * 1e4) / 1e4; if (free) rushed = true; goal = null; }
  function go(to) {
    if (goal !== null) { hours += (turns - goal) * 24; arrive(); }
    goal = Math.max(0, to);
    if (goal === turns) { goal = null; return; }
    if (stage.calm) { hours += (turns - goal) * 24; arrive(); } else run.go();
  }
  /** A catch on the drum lets it be wound, and not turned back. */
  function wind(v) { if (free && stage.calm) return; if (goal !== null) goal = null; turns = Math.max(turns, v > most() - 0.04 ? most() : limit(v, 0, most())); if (!stage.calm) run.go(); }
  const day = () => { if (free || turns <= 0) return; go(Math.max(0, (goal ?? turns) - 1)); two++; };
  function tick() { free = !free; if (free) { rushed = false; go(0); } else if (!stage.calm) run.go(); }
  function hang(n) { if (n === strands) return; if (goal !== null) { hours += (turns - goal) * 24; arrive(); } strands = n; turns = Math.min(turns, 1); free = false; two = 0; }
  stage.drawn(draw);
  stage.numbers(() => `[a:Drum] ${say(turns, 1)} ${turns === 1 ? 'turn' : 'turns'} | [b:Weight] ${say(height() * 100, 0)} cm up`);
  stage.handle({
    at: place,
    to: (x, y) => { let by = Math.atan2(y - DY, x - DX) - crank(); by -= Math.round(by / TAU) * TAU; if (by > 0) { two = 0; wind(turns + by / TAU); } },
    axes: [{ label: 'Crank of the drum', min: 0, max: 8, step: 0.25, get: () => turns, set: (v) => { two = 0; wind(v); }, say: (v) => `${say(v)} turns` }],
  });
  stage.choice({ label: 'How the weight hangs', options: ['On the cord', 'In a pulley'], get: () => strands - 1, set: (i) => hang(i + 1) });
  stage.buttons([['A day passes', day], [() => (free ? 'Put the tick back' : 'Take the tick out'), tick]]);
  const top = (n) => strands === n && turns === most() && !free;
  const full = (n) => { hang(n); if (free) tick(); goal = null; turns = most(); two = 0; };
  return {
    checks: { wound: () => top(1), days: () => strands === 1 && two >= 2 && turns === 2 && goal === null && !free, rush: () => free && rushed && turns === 0, eight: () => top(2) },
    solve: {
      wound() { full(1); stage.update(); },
      days() { full(1); turns = 2; hours += 48; two = 2; stage.update(); },
      rush() { free = true; goal = null; turns = 0; rushed = true; stage.update(); },
      eight() { free = false; full(2); stage.update(); },
    },
    film: {
      wound: async (f) => { await f.set(0, 2.5); await f.set(0, 4); },
      days: async (f) => { if (turns < 4) await f.set(0, 4); await f.press('A day passes', 1.3); await f.press('A day passes', 1.3); },
      rush: async (f) => { if (turns < 4) await f.set(0, 4); await f.press('Take the tick out', 2.4); },
      eight: async (f) => { await f.set(1, 1); await f.set(0, 4); await f.set(0, 8); },
    },
  };
});
