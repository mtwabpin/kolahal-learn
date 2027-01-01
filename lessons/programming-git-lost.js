// The label main is pulled to any commit, and every move goes into a list. What no label leads to is pale: still there, until it is cleaned up.
visual('programming-git-lost', (stage) => {
  const INK = 'stroke:none;fill:var(--text)', MONO = `${INK};font-family:var(--mono);font-size:12px`;
  /** A commit: a circle with its short name under it, or over it with [up]. link() is the arrow to the one before it. */
  function commit(g, x, y, name, c, seen = 1, up = false) {
    const d = g.group({ style: `opacity:${seen}` });
    d.add('circle', { cx: x, cy: y, r: 11, style: 'fill:var(--card);stroke:none' });
    d.add('circle', { cx: x, cy: y, r: 11, class: `${c} area bold` });
    d.add('text', { x, y: up ? y - 18 : y + 26, class: 'middle', style: MONO }, name.slice(0, 7));
  }
  function link(g, [x1, y1], [x2, y2], c = 'f bold') {
    const l = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / l, uy = (y2 - y1) / l;
    g.arrow(c).to(x1 + ux * 13, y1 + uy * 13, x2 - ux * 14, y2 - uy * 14, 9);
  }
  /** A label in a pill, with its middle at x, y. */
  function tag(g, x, y, words, c) {
    const w = words.length * 7.3 + 16;
    g.add('rect', { x: x - w / 2, y: y - 12, width: w, height: 24, rx: 12, style: 'fill:var(--card);stroke:none' });
    g.add('rect', { x: x - w / 2, y: y - 12, width: w, height: 24, rx: 12, class: c === 'e' ? 'e solid' : `${c} area bold` });
    g.add('text', { x, y: y + 4.5, class: c === 'e' ? 'middle on' : 'middle', style: c === 'e' ? 'font-family:var(--mono);font-size:12px' : MONO }, words);
  }
  const OLD = [['d36b2ad', 'Start'], ['15c8733', 'Menu'], ['3263996', 'Sound'], ['a0c9720', 'Levels']];
  const TIMER = ['7c0d9e3', '12fe118', 'd6ded2c', '5c48a1e']; // the commit "Timer", made after each of the four
  const X = (k) => 42 + 68 * k, Y = 104, LOW = 164;
  let main, extra, gone, log, pull = null, said, cleaned; // main: 0 to 3, or 4 for Timer. extra: the commit before Timer, or null
  function start() {
    [main, extra, gone, said, cleaned] = [3, null, [], '', false];
    log = [['a0c9720', 'commit: Levels'], ['3263996', 'commit: Sound'], ['15c8733', 'commit: Menu'], ['d36b2ad', 'commit (initial): Start']];
  }
  start();
  const name = (k) => (k === 4 ? TIMER[extra] : OLD[k][0]), place = (k) => (k === 4 ? [X(extra + 1), LOW] : [X(k), Y]);
  const there = () => [0, 1, 2, 3, ...(extra === null ? [] : [4])].filter((k) => !gone.includes(k)), reached = (k) => (k === 4 ? main === 4 : k <= (main === 4 ? extra : main));
  function reset(k) { if (k === main) return; main = k; said = ''; log.unshift([name(k), `reset: moving to ${name(k)}`]); }
  function save() {
    if (extra !== null) { said = 'room for one here'; return; }
    extra = main;
    main = 4;
    said = '';
    log.unshift([name(4), 'commit: Timer']);
  }
  function clean() {
    const lost = there().filter((k) => !reached(k));
    for (const k of lost) if (k === 4) extra = null; else gone.push(k);
    [log, said, cleaned] = [[], lost.length ? `gone for good: **${lost.length}**` : 'nothing was lost', lost.length > 0];
  }
  const grip = () => pull ?? [place(main)[0], main === 4 ? LOW + 48 : Y - 48];
  const svg = stage.svg(360, 328, 'A chain of commits with the labels main and HEAD, and under it the list of where HEAD was'), g = svg.group();
  stage.drawn(() => {
    if (pull && !stage.held) {
      const [x, y] = pull, far = (k) => { const [a, b] = place(k); return Math.hypot(a - x, b - y); };
      pull = null;
      reset(there().reduce((best, k) => (far(k) < far(best) ? k : best), main));
    }
    g.clear();
    for (const k of there()) {
      const c = reached(k) ? 'a' : 'f dashed', before = k === 4 ? extra : k - 1;
      if (before >= 0) link(g, place(k), place(before), reached(k) ? 'f bold' : 'f dashed');
      commit(g, ...place(k), name(k), c, reached(k) ? 1 : 0.75, k < 4);
    }
    const [x, y] = grip(), low = !pull && main === 4, d = low ? 1 : -1;
    if (!pull) g.arrow('a bold').to(x, y - 12 * d, x, low ? LOW + 29 : Y - 29, 7);
    g.add('rect', { x: x - 30, y: y - 17, width: 60, height: 34, rx: 17, class: 'e halo' });
    tag(g, x, y, 'main', 'a');
    tag(g, x, y + 30 * d, 'HEAD', 'e');
    if (!log.length) g.add('text', { x: 10, y: 270 }, 'The list is empty');
    log.slice(0, 4).forEach(([n, what], i) => {
      const k = there().find((q) => name(q) === n), lost = k !== undefined && !reached(k);
      g.add('text', { x: 10, y: 268 + 18 * i, style: lost ? 'stroke:none;fill:var(--bad);font-weight:700;font-family:var(--mono);font-size:12px' : MONO }, `${n} HEAD@{${i}}: ${what}`);
    });
  });
  stage.handle({
    at: grip, to: (x, y) => { pull = [limit(x, 30, 330), limit(y, 40, 200)]; },
    axes: [{ label: 'main', min: 0, max: 4, step: 1, get: () => main, set: (v) => { if (there().includes(v)) reset(v); }, say: (v) => (there().includes(v) ? `at ${name(v)}` : 'no commit') }],
  });
  stage.numbers(() => { const lost = there().filter((k) => !reached(k)).length; return `Without a label: **${lost}**${said ? ` | ${said}` : ''}`; });
  stage.buttons([['Commit', save], ['Clean up', clean], ['Start again', start]]);
  const from = (...steps) => () => { pull = null; start(); for (const s of steps) s(); stage.update(); };
  const a = () => reset(1), b = () => reset(3);
  return {
    checks: { back: () => main === 1 && there().includes(3) && there().filter((k) => !reached(k)).length === 2, found: () => main === 3 && extra !== null, gone: () => cleaned },
    solve: { back: from(a), found: from(a, save, b), gone: from(a, save, b, clean) },
    film: {
      back: (film) => film.move(grip(), [X(1), Y - 48], 1.3),
      found: async (film) => { await film.press('Commit', 0.9); await film.move(grip(), [X(3), Y - 10], 1.3); },
      gone: (film) => film.press('Clean up', 0.6),
    },
  };
});
