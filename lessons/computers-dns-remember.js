// One hour at a resolver: people ask for the same name, and an answer is kept for a time that a finger pulls. Each copy begins with a question that reached the site's server, and no use makes it longer.
visual('computers-dns-remember', (stage) => {
  const OTHERS = [2, 4, 7, 9, 12, 14, 18, 21, 23, 27, 30, 32, 37, 40, 43, 46, 49, 53, 57], FIRST = OTHERS[0];
  let keep = 5, you = 34; // keep: how many minutes an answer may be kept. you: when you ask, in minutes
  /** What happens to each question, in order: { at, mine, asks, left }. left: for how long the answer may still be kept. */
  function hour() {
    let until = -1;
    return [...OTHERS.map((at) => ({ at })), { at: you, mine: true }].sort((a, b) => a.at - b.at || (a.mine ? 1 : -1)).map((q) => {
      const asks = q.at >= until;
      if (asks) until = q.at + keep;
      return { ...q, asks, left: until - q.at };
    });
  }
  const count = () => hour().filter((q) => q.asks).length, mine = () => hour().find((q) => q.mine);

  const L = 18, R = 346, X = (m) => L + (R - L) * m / 62, xAt = (x) => (x - L) / (R - L) * 62, PEOPLE = 62, MEMORY = 142, SERVER = 232;
  const svg = stage.svg(360, 272, 'The questions of one hour, what the resolver remembers, and which questions reach the server'), shapes = svg.group(), over = svg.group();
  function draw() {
    shapes.clear(); over.clear();
    const all = hour();
    shapes.add('rect', { x: L - 8, y: MEMORY - 18, width: R - L + 16, height: 36, rx: 9, class: 'b area plain', style: 'fill-opacity:.07' });
    shapes.add('path', { d: `M${L} ${SERVER + 14}H${R}`, class: 'axis' });
    for (let m = 0; m <= 60; m += 10) { shapes.add('path', { d: `M${X(m)} ${SERVER + 14}v5`, class: 'axis' }); shapes.add('text', { x: X(m), y: SERVER + 33, class: 'middle' }, m === 60 ? '60 min' : m); }
    all.filter((q) => q.asks).forEach((q, i) => {
      const end = Math.min(62.5, q.at + keep);
      shapes.add('rect', { x: X(q.at), y: MEMORY - 12, width: Math.max(2, X(end) - X(q.at) - 1), height: 24, rx: 4, class: 'b area', style: i ? '' : 'stroke-width:2.5' });
      shapes.add('path', { d: `M${X(q.at)} ${MEMORY + 12}V${SERVER - 6}`, class: 'd' });
      shapes.add('circle', { cx: X(q.at), cy: SERVER, r: 6, class: 'd dot' });
    });
    for (const q of all) {
      const x = X(q.at), c = q.mine ? 'e' : q.asks ? 'd' : 'b';
      shapes.add('path', { d: `M${x} ${PEOPLE + (q.mine ? 10 : 6)}V${MEMORY - (q.asks ? 0 : 12)}`, class: c, style: `stroke-opacity:${q.mine ? 1 : 0.5}` });
      if (!q.mine) shapes.add('circle', { cx: x, cy: PEOPLE, r: 4.5, class: `${c} dot` });
    }
    // The names of the three rows, on a patch, as lines run behind them.
    for (const [y, c, text, w] of [[18, '', 'people ask', 66], [108, 'b', 'the resolver remembers', 142], [204, 'd', 'the site\'s server is asked', 154]]) {
      over.add('rect', { x: 0, y: y - 14, width: w, height: 19, class: 'plain', style: 'fill:var(--card)' });
      over.add('text', { x: 4, y, class: c }, text);
    }
    const x = X(you);
    over.add('text', { x: limit(x, 20, 340), y: PEOPLE - 20, class: 'middle strong e' }, 'you');
    over.add('circle', { cx: x, cy: PEOPLE, r: 14, class: 'e halo' });
    over.add('circle', { cx: x, cy: PEOPLE, r: 8, class: 'e grip' });
    const e = X(FIRST + keep);
    over.add('circle', { cx: e, cy: MEMORY, r: 14, class: 'b halo' });
    over.add('circle', { cx: e, cy: MEMORY, r: 8, class: 'b grip' });
  }
  stage.drawn(draw);
  const setKeep = (m) => { keep = limit(Math.round(m), 1, 60); }, setYou = (m) => { you = limit(Math.round(m), 3, 60); };
  stage.handle({ at: () => [X(FIRST + keep), MEMORY], way: 'sideways', to: (x) => setKeep(xAt(x) - FIRST), axes: [{ label: 'How long an answer is kept', min: 1, max: 60, step: 1, get: () => keep, set: setKeep, say: (v) => `${v} minutes` }] });
  stage.handle({ at: () => [X(you), PEOPLE], way: 'sideways', to: (x) => setYou(xAt(x)), axes: [{ label: 'When you ask', min: 3, max: 60, step: 1, get: () => you, set: setYou, say: (v) => `minute ${v}` }] });
  stage.numbers(() => {
    const q = mine();
    return `[b:kept for ${keep} min] | ${OTHERS.length + 1} questions, the server gets [d:${count()}] | [e:you]: ${q.asks ? 'the server was asked' : `from memory, ${q.left} min left`}`;
  });
  const put = (k, y) => () => { keep = k; you = y ?? you; stage.update(); };
  return {
    checks: { three: () => !stage.held && count() === 3, left: () => !stage.held && keep >= 10 && !mine().asks && mine().left <= 2, short: () => !stage.held && count() >= 15 },
    solve: { three: put(22, 34), left: put(22, 23), short: put(2) },
  };
});
