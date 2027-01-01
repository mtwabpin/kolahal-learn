// A film comes in pieces of 4 seconds, each of them ready in four qualities. A finger pulls a dip into the speed of the line, and the player takes what still comes in time.
visual('programming-video-ladder', (stage) => {
  const RUNGS = [0.5, 1, 2, 4], PIECE = 4, END = 80, FULL = 20, LINE = 6, WIDE = 22, STEP = 0.1; // Mbit/s, seconds
  let at = 40, low = 3, ladder = 0; // the middle of the dip, the speed in it, and how the player chooses
  const speed = (t) => (Math.abs(t - at) < WIDE / 2 ? low : LINE);
  /** Which quality comes next, by how many seconds of film are waiting: the fuller the store, the better. */
  const choose = (store) => (ladder ? RUNGS[store < 6 ? 0 : store < 10 ? 1 : store < 14 ? 2 : 3] : RUNGS[3]);
  let made = '', now;
  /** Goes through the time in small steps: what comes in, what is shown, and where the picture stands. */
  function work() {
    if (made === `${at} ${low} ${ladder}`) return now;
    made = `${at} ${low} ${ladder}`;
    const pieces = [], stores = [], stops = [];
    let store = 0, shown = 0, playing = false, piece = null;
    for (let k = 0; k <= END / STEP; k++) {
      const t = k * STEP;
      if (!piece && store <= FULL - PIECE) piece = { rate: choose(store), left: 0, from: t };
      if (piece && !piece.left) piece.left = piece.rate * PIECE;
      if (piece) {
        piece.left -= speed(t) * STEP;
        if (piece.left <= 1e-6) { pieces.push(piece.rate); store += PIECE; piece = null; }
      }
      if (!playing && store >= PIECE) playing = true;
      if (playing && store < STEP / 2) { playing = false; stops.push([t, t]); }
      if (!playing && stops.length) stops.at(-1)[1] = t;
      if (playing) { store = Math.max(0, store - STEP); shown += STEP; }
      stores.push({ t, store, shown, playing });
    }
    now = { pieces, stores, stops, still: stops.reduce((s, [a, b]) => s + b - a, 0) };
    return now;
  }
  const W = 360, H = 318, L = 8, R = 352, X = (t) => L + t / END * (R - L), ROOF = 24, FLOOR = 106, Y = (v) => FLOOR - v / LINE * (FLOOR - ROOF), Q = 206, QH = 17, S = 298, SH = 58;
  const svg = stage.svg(W, H, 'Above, the speed of the line over 80 seconds. In the middle, the quality of the picture at each moment. Below, how many seconds of film are stored');
  const shapes = svg.group(), put = (words, y, c = '') => svg.add('text', { x: L, y, class: c }, words);
  put('the line, Mbit/s', 14, 'a');
  put('what you see', 126, 'd');
  put('film in store', 232, 'b');
  const stop = svg.add('text', { x: R, y: 126, class: 'c end strong' }), halo = svg.add('circle', { r: 14, class: 'a halo' }), grip = svg.add('circle', { r: 8, class: 'a grip' }), word = svg.add('text', { class: 'a strong' });
  for (const [t, c] of [[0, ''], [40, 'middle'], [80, 'end']]) svg.add('text', { x: X(t), y: 314, class: c }, t ? `${t} s` : '0');
  const handle = () => [X(at), Y(low)];
  function draw() {
    const { stores, stops, pieces, still } = work();
    shapes.clear();
    const from = Math.max(0, at - WIDE / 2), to = Math.min(END, at + WIDE / 2);
    const top = `M${X(0)} ${Y(LINE)}H${X(from)}V${Y(low)}H${X(to)}V${Y(LINE)}H${X(END)}`;
    shapes.add('path', { d: `${top}V${FLOOR}H${X(0)}Z`, class: 'a area plain' });
    shapes.add('path', { d: top, class: 'a bold' });
    shapes.add('path', { d: `M${L} ${FLOOR}H${R}M${L} ${Q}H${R}M${L} ${S}H${R}`, class: 'axis' });
    // The quality of each moment: one step high for the lowest, four for the best.
    const runs = [];
    for (const { t, shown, playing } of stores) {
      const k = playing ? RUNGS.indexOf(pieces[Math.min(pieces.length - 1, Math.floor((shown - 1e-6) / PIECE))]) + 1 : 0;
      if (runs.at(-1)?.k === k) runs.at(-1).to = t; else runs.push({ k, from: t, to: t });
    }
    for (const r of runs) if (r.k) shapes.add('rect', { x: X(r.from), y: Q - r.k * QH, width: X(r.to + STEP) - X(r.from), height: r.k * QH, class: 'd solid plain', style: `fill-opacity:${0.3 + 0.17 * r.k}` });
    for (let k = 1; k < 4; k++) shapes.add('path', { d: `M${L} ${Q - k * QH}H${R}`, style: 'stroke:var(--card);stroke-width:1.5' });
    const line = stores.filter((_, i) => i % 4 === 0).map(({ t, store }) => `${X(t).toFixed(1)} ${(S - store / FULL * SH).toFixed(1)}`).join('L');
    shapes.add('path', { d: `M${X(0)} ${S}L${line}V${S}Z`, class: 'b area plain' });
    shapes.add('path', { d: `M${line}`, class: 'b bold' });
    for (const [a, b] of stops) {
      shapes.add('rect', { x: X(a), y: Q - 4 * QH, width: Math.max(2, X(b) - X(a)), height: 4 * QH, class: 'c area plain' });
      shapes.add('rect', { x: X(a), y: S - 5, width: Math.max(2, X(b) - X(a)), height: 5, class: 'c solid plain' });
    }
    svg.set(stop, {}, still > 0.05 ? `stands still: ${Math.round(still)} s` : '');
    const [x, y] = handle(), right = at < 58;
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
    svg.set(word, { x: x + (right ? 20 : -20), y: y + (low > 2.2 ? 20 : -9), class: `a strong ${right ? '' : 'end'}` }, say(low));
  }
  stage.drawn(draw);
  const setAt = (v) => { at = limit(Math.round(v), 20, 66); }, setLow = (v) => { low = limit(snap(v, 0.2), 0.2, LINE); };
  stage.handle({
    at: handle, to: (x, y) => { setAt((x - L) / (R - L) * END); setLow((FLOOR - y) / (FLOOR - ROOF) * LINE); },
    axes: [{ label: 'When the line gets slow', min: 20, max: 66, step: 1, get: () => at, set: setAt, say: (v) => `around ${v} s` }, { label: 'Its speed then', min: 0.2, max: LINE, step: 0.2, get: () => low, set: setLow, say: (v) => `${say(v)} Mbit/s` }],
  });
  stage.choice({ label: 'The film', options: ['One quality', 'Four qualities'], get: () => ladder, set: (i) => { ladder = i; } });
  const go = (a, v, k) => () => { [at, low, ladder] = [a, v, k]; stage.update(); }, still = () => work().still > 0.5;
  return {
    checks: { stop: () => !stage.held && !ladder && still(), ladder: () => !stage.held && ladder === 1 && Math.abs(low - 1) < 0.01 && !work().stops.length, under: () => !stage.held && ladder === 1 && still() },
    solve: { stop: go(40, 1, 0), ladder: go(40, 1, 1), under: go(40, 0.2, 1) },
    test: { work, go },
  };
});
