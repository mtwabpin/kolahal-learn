// A server that could do more than it has to, and stands still for a moment. People try again when no answer comes. A finger sets how long it stands still, and everything after that is worked out.
visual('computers-failing-retries', (stage) => {
  const COME = 7, CAN = 10, PATIENCE = 2, STOP = 3, END = 30, TRIES = [3, 0, 3]; // new requests and work in a second, how long one waits for an answer, when it stops, and how often one tries again
  const W = 360, H = 318, LEFT = 34, RIGHT = 348, UP = [26, 136], LOW = [196, 288], X = (t) => LEFT + t / END * (RIGHT - LEFT), ONE = (UP[1] - UP[0]) / 30, GRIP = 166;
  let stall = 1, mode = 0; // seconds, and: three more tries, none, or as many as a tenth of all
  /** The whole story, request by request: what is sent in each second, and what becomes of the server's work. */
  function story() {
    const bins = Array.from({ length: END }, () => ({ first: 0, again: 0, used: 0, wasted: 0 })), coming = [], line = [];
    for (let i = 0; i < COME * END; i++) coming.push({ t: (i + 0.5) / COME, left: TRIES[mode] });
    let free = 0, allowed = 1, sent = coming.length;
    // Requests by time. One that fails is put back with the time of its next try.
    while (coming.length) {
      coming.sort((a, b) => a.t - b.t);
      const q = coming.shift();
      if (q.t >= END) continue;
      if (q.again) { if (mode === 2 && allowed < 1) continue; if (mode === 2) allowed--; } else allowed = Math.min(3, allowed + 0.1);
      bins[Math.floor(q.t)][q.again ? 'again' : 'first']++;
      // The server takes them in the order they come, also those for which nobody waits any more.
      let from = Math.max(free, q.t);
      if (from >= STOP && from < STOP + stall) from = STOP + stall;
      const done = from + 1 / CAN;
      free = done;
      const late = done - q.t > PATIENCE;
      if (done < END) bins[Math.floor(done)][late ? 'wasted' : 'used']++;
      if (late && q.left) coming.push({ t: q.t + PATIENCE, left: q.left - 1, again: true });
    }
    return bins;
  }
  let now = story();
  const well = () => now.slice(-4).reduce((s, b) => s + b.used, 0) >= 4 * COME - 2;
  const svg = stage.svg(W, H, 'Above, the requests that come in each second, new ones and repeated ones. Below, the answers in each second, in time and too late');
  const block = svg.add('rect', { y: UP[0], height: LOW[1] - UP[0], class: 'f area plain' });
  for (const [[, y], k] of [[UP, 3], [LOW, 1]]) for (let v = 10; v <= 10 * k; v += 10) {
    svg.add('path', { d: `M${LEFT} ${y - v * ONE * (k === 1 ? 2 : 1)}H${RIGHT}`, class: v === 10 ? 'e dashed' : 'grid' });
    svg.add('text', { x: LEFT - 6, y: y - v * ONE * (k === 1 ? 2 : 1) + 5, class: `end${v === 10 ? ' e' : ''}` }, v);
  }
  const g = svg.group();
  svg.add('path', { d: `M${LEFT} ${UP[1]}H${RIGHT}M${LEFT} ${LOW[1]}H${RIGHT}`, class: 'axis' });
  for (const t of [0, 10, 20, 30]) svg.add('text', { x: X(t), y: LOW[1] + 18, class: t === 30 ? 'end' : 'middle' }, `${t} s`);
  svg.add('text', { x: LEFT, y: 14, class: 'strong' }, 'Requests in a second');
  svg.add('text', { x: RIGHT, y: 190, class: 'strong end' }, 'Answers in a second');
  const halo = svg.add('circle', { cy: GRIP, r: 14, class: 'e halo' }), grip = svg.add('circle', { cy: GRIP, r: 8, class: 'e grip' }), words = svg.add('text', { y: GRIP + 5, class: 'e strong' });
  stage.drawn(() => {
    g.clear();
    const wide = (RIGHT - LEFT) / END;
    const bar = (t, y, h, c, style) => { if (h > 0) g.add('rect', { x: X(t) + 1, y: y - h, width: wide - 2, height: h, class: `${c} solid plain`, style }); };
    now.forEach((b, t) => {
      bar(t, UP[1], b.first * ONE, 'a');
      bar(t, UP[1] - b.first * ONE, b.again * ONE, 'c');
      bar(t, LOW[1], b.used * ONE * 2, 'd');
      bar(t, LOW[1] - b.used * ONE * 2, b.wasted * ONE * 2, 'f', 'fill-opacity:.55');
    });
    svg.set(block, { x: X(STOP), width: stall * wide });
    const x = X(STOP + stall);
    for (const e of [halo, grip]) svg.set(e, { cx: x });
    svg.set(words, { x: x + 21 }, `stands still for ${say(stall)} s`);
  });
  const set = (v) => { stall = limit(Math.round(v * 2) / 2, 0.5, 6.5); now = story(); };
  stage.handle({
    at: () => [X(STOP + stall), GRIP], way: 'sideways', to: (x) => set((x - LEFT) / (RIGHT - LEFT) * END - STOP),
    axes: [{ label: 'How long the server stands still', min: 0.5, max: 6.5, step: 0.5, get: () => stall, set, say: (v) => `${say(v)} seconds` }],
  });
  stage.numbers(() => '[a:new] | [c:tried again] | [d:in time] | [f:too late]');
  stage.choice({ label: 'What people do without an answer', options: ['3 more tries', 'None', '1 in 10 may'], get: () => mode, set: (m) => { mode = m; now = story(); } });
  const go = (m, s) => () => { mode = m; set(s); stage.update(); };
  const still = (f) => () => !stage.held && f();
  return {
    checks: { stuck: still(() => mode === 0 && !well()), none: still(() => mode === 1 && stall >= 2.5 && well()), some: still(() => mode === 2 && stall >= 2.5 && well()) },
    solve: { stuck: go(0, 4), none: go(1, 4), some: go(2, 4) },
    film: { stuck: async (film) => { await film.set(0, 4); await film.wait(0.6); }, none: async (film) => { if (stall < 2.5) await film.set(0, 4); await film.press('None', 0.8); }, some: async (film) => { if (stall < 2.5) await film.set(0, 4); await film.press('1 in 10 may', 0.8); } },
  };
});
