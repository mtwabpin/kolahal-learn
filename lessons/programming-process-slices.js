// One processor and three programs: it works on each of them for a moment in turn. The end of the first turn is pulled, and all turns get as long as that one.
visual('programming-process-slices', (stage) => {
  const W = 360, H = 292, LEFT = 14, SPAN = 120, U = (W - 2 * LEFT) / SPAN, CHANGE = 1, INK = 'stroke:none;fill:var(--text)'; // times in ms; CHANGE: what it takes to go to the next program
  const PROGRAMS = [['Music', 'a'], ['Browser', 'b'], ['Photos', 'd']], MOST = 30;
  let turn = 24, head = stage.calm ? SPAN : 0; // head: how far the strip of time is filled

  // ---- The times ----

  const pause = () => 2 * turn + 3 * CHANGE; // how long a program stands still between two of its turns
  const lost = () => 100 * CHANGE / (turn + CHANGE);
  /** The turns until [end]: who has the processor, from when and until when. */
  function turns(end) {
    const out = [];
    for (let t = 0, k = 0; t < end; t += turn + CHANGE, k++) out.push({ who: k % 3, from: t, to: Math.min(t + turn, end) });
    return out;
  }

  // ---- The picture ----

  const X = (t) => LEFT + t * U, LANES = [158, 204, 250], STRIP = 42;
  const svg = stage.svg(W, H, 'A strip of time, filled with the turns of three programs, and a row for each program with its turns and pauses');
  const g = svg.group();
  const bars = (list, y, tall) => list.map(({ from, to }) => `M${X(from).toFixed(1)} ${y}H${X(to).toFixed(1)}V${y + tall}H${X(from).toFixed(1)}Z`).join('');
  stage.drawn(() => {
    g.clear();
    const all = turns(head), last = all.at(-1), busy = last && head - last.from < turn;
    const now = head >= SPAN ? null : busy || !last ? PROGRAMS[last?.who ?? 0] : ['changing', 'c'];
    g.add('text', { x: LEFT, y: 24, style: INK }, 'On the processor:');
    if (now) {
      g.add('rect', { x: 132, y: 6, width: 96, height: 28, rx: 14, class: `${now[1]} area` });
      g.add('text', { x: 180, y: 25, class: 'strong middle', style: INK }, now[0]);
    } else g.add('text', { x: 132, y: 24, style: INK }, 'one after the other');
    g.add('rect', { x: LEFT, y: STRIP, width: SPAN * U, height: 40, class: 'f dashed' });
    if (head > turn) g.add('rect', { x: LEFT, y: STRIP, width: (head - 0) * U, height: 40, class: 'c solid plain' });
    PROGRAMS.forEach(([name, c], i) => {
      const own = all.filter((t) => t.who === i), y = LANES[i];
      // The card's color under the turns, so that only the changes between them stay red.
      g.add('path', { d: bars(own, STRIP, 40), style: 'fill:var(--card);stroke:none' });
      g.add('path', { d: bars(own, STRIP, 40), class: `${c} area plain`, style: 'fill-opacity:.65' });
      g.add('text', { x: LEFT, y: y - 6, class: c }, name);
      g.add('path', { d: `M${LEFT} ${y + 8}H${W - LEFT}`, class: 'grid' });
      g.add('path', { d: bars(own, y, 16), class: `${c} solid plain` });
    });
    // The first pause of Music.
    if (head > turn) {
      const a = X(turn), b = X(Math.min(head, turn + pause())), y = LANES[0] + 19;
      g.add('path', { d: `M${a} ${y}v5H${b}v-5`, class: 'f' });
      g.add('text', { x: Math.max((a + b) / 2, 116), y: y + 19, class: 'middle', style: INK }, `pause ${pause()} ms`);
    }
    g.add('text', { x: LEFT, y: 286 }, '0');
    g.add('text', { x: W - LEFT, y: 286, class: 'end' }, `${SPAN} ms`);
    g.add('path', { d: `M${X(turn)} ${STRIP - 4}V104`, class: 'e bold' });
    g.add('circle', { cx: X(turn), cy: 104, r: 14, class: 'e halo' });
    g.add('circle', { cx: X(turn), cy: 104, r: 8, class: 'e grip' });
    g.add('text', { x: X(turn) + 20, y: 109, class: 'e' }, `one turn: ${turn} ms`);
  });
  const motion = stage.motion((seconds) => {
    head = Math.min(SPAN, head + seconds * 42);
    if (head >= SPAN) motion.rest();
    stage.draw();
  }, { held: false });
  const set = (v) => { turn = limit(Math.round(v), 1, MOST); head = SPAN; };
  stage.handle({
    at: () => [X(turn), 104], way: 'sideways', to: (x) => set((x - LEFT) / U),
    axes: [{ label: 'Length of a turn in milliseconds', min: 1, max: MOST, step: 1, get: () => turn, set }],
  });
  stage.numbers(() => `Each program pauses **${pause()} ms** | lost to changing ${is(lost(), 0)}%`);
  stage.buttons([['Run it slowly', () => { if (!stage.calm) { head = 0; motion.go(); } }]]);
  const go = (v) => () => { set(v); stage.update(); };
  return {
    checks: { short: () => turn === 1, long: () => turn === MOST, both: () => pause() <= 30 && lost() < 10 },
    solve: { short: go(1), long: go(MOST), both: go(12) },
    film: {
      short: async (film) => { await film.set(0, 1); await film.wait(0.3); },
      long: async (film) => { await film.set(0, MOST); },
      both: async (film) => { await film.set(0, 12); },
    },
  };
});
