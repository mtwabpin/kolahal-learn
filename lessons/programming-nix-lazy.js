// A set of nine attributes, none of them worked out. A hook is pulled onto one: it asks for what it needs, and the values come back. All others stay closed.
visual('programming-nix-lazy', (stage) => {
  const W = 360, H = 286, HOME = [180, 22], BW = 108, BH = 48, PAUSE = 0.28;
  const MONO = 'font-family:var(--mono);font-variant-ligatures:none;stroke:none;fill:var(--text);font-size:13px;white-space:pre';
  const X = [60, 180, 300], Y = [94, 174, 254];
  // Name, its expression, what it needs in the order it is asked for, and how the value is worked out of theirs.
  const ALL = [
    ['git', 'curl + 5', [3], (v) => v[3] + 5], ['game', 'driver + 1', [4], (v) => v[4] + 1], ['python', 'zlib * 4', [7], (v) => v[7] * 4],
    ['curl', 'zlib + ssl', [7, 6], (v) => v[7] + v[6]], ['driver', 'throw "oops"', [], null], ['vim', '8', [], () => 8],
    ['ssl', '2', [], () => 2], ['zlib', '1', [], () => 1], ['docs', '7', [], () => 7],
  ];
  const FAIL = 'error';
  let asked = -1, names = false, step = 0, clock = 0, pull = null; // asked: the attribute with the hook. names: whether all names were asked for. step: how many events of plan() are shown
  /** What happens when [i] is asked for, in order: [attribute, value or null while it waits]. */
  function plan(i, known = {}) {
    if (i in known) return [];
    const out = [[i, null]];
    for (const k of ALL[i][2]) {
      out.push(...plan(k, known));
      if (known[k] === FAIL) { known[i] = FAIL; return [...out, [i, FAIL]]; }
    }
    known[i] = ALL[i][3] ? ALL[i][3](known) : FAIL;
    return [...out, [i, known[i]]];
  }
  const events = () => (asked < 0 ? [] : plan(asked)), state = () => new Map(events().slice(0, step));
  const over = () => step >= events().length;
  const spot = (i) => [X[i % 3], Y[Math.floor(i / 3)]], hook = (i) => [spot(i)[0], spot(i)[1] - BH / 2 - 11];
  const svg = stage.svg(W, H, 'Nine attributes of a set in three rows, with arrows to what each one needs, and a hook that asks for one of them');
  const g = svg.group();
  const text = (x, y, words, c = '', style = 'stroke:none;fill:var(--text)') => g.add('text', { x, y, class: c, style }, words);
  const near = ([x, y]) => (y < 46 ? -1 : ALL.reduce((best, _, i) => { const d = (k) => Math.hypot(spot(k)[0] - x, spot(k)[1] - 14 - y); return d(i) < d(best) ? i : best; }, 0));
  function ask(i) {
    [asked, names, clock] = [i, false, 0];
    step = stage.calm || i < 0 ? 99 : 1;
    if (step === 1) run.go();
  }
  const run = stage.motion((s) => {
    clock += s;
    if (clock < PAUSE) return;
    clock = 0;
    step++;
    if (over()) run.rest();
    stage.update();
  }, { go: false, held: false });
  function draw() {
    if (pull && !stage.held) { const i = near(pull); pull = null; ask(i); }
    g.clear();
    const now = state(), aim = pull ? near(pull) : -1;
    const [hx, hy] = pull ?? (asked < 0 ? HOME : hook(asked));
    g.add('path', { d: `M180 2C180 ${hy * 0.5} ${hx} ${hy * 0.4} ${hx} ${hy}`, class: 'e', style: 'stroke-opacity:.7' });
    ALL.forEach(([, , needs], i) => needs.forEach((k) => {
      const [x1, y1] = spot(i), [x2, y2] = spot(k), used = now.has(i) && now.has(k), bad = now.get(k) === FAIL, c = used ? (bad ? 'c bold' : 'd bold') : 'f';
      const a = [x1 + (x2 - x1) * 0.3, y1 + BH / 2], b = [x2 - (x2 - x1) * 0.3, y2 - BH / 2 - 2], l = Math.hypot(b[0] - a[0], b[1] - a[1]), [ux, uy] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
      g.add('path', { d: `M${a[0]} ${a[1]}L${b[0] - ux * 7} ${b[1] - uy * 7}`, class: c });
      g.add('path', { d: `M${b[0]} ${b[1]}L${b[0] - ux * 9 - uy * 4.5} ${b[1] - uy * 9 + ux * 4.5}L${b[0] - ux * 9 + uy * 4.5} ${b[1] - uy * 9 - ux * 4.5}Z`, class: `${c} solid` });
    }));
    ALL.forEach(([name, code], i) => {
      const [x, y] = spot(i), v = now.get(i), c = !now.has(i) ? 'f' : v === FAIL ? 'c' : v === null ? 'b' : 'd';
      g.add('rect', { x: x - BW / 2, y: y - BH / 2, width: BW, height: BH, rx: 9, style: 'fill:var(--card);stroke:none' });
      g.add('rect', { x: x - BW / 2, y: y - BH / 2, width: BW, height: BH, rx: 9, class: `${aim === i ? 'e bold' : c} ${now.has(i) ? 'area bold' : 'dashed'}` });
      if (names) g.add('rect', { x: x - BW / 2 + 5, y: y - BH / 2 + 4, width: BW - 10, height: 20, rx: 6, class: 'a area plain' });
      text(x, y - 5, name, 'middle', 'stroke:none;fill:var(--text);font-size:14px;font-weight:600');
      if (typeof v === 'number') text(x, y + 16, `= ${v}`, 'middle', `${MONO};font-weight:700;font-size:15px`);
      else text(x, y + 15, code, 'middle', now.has(i) ? MONO : `${MONO};fill:var(--muted)`);
    });
    if (asked < 0 && !pull) text(198, 20, 'I want …', '', null);
    g.add('circle', { cx: hx, cy: hy, r: 13, class: 'e halo' });
    g.add('circle', { cx: hx, cy: hy, r: 7.5, class: 'e grip' });
  }
  stage.drawn(draw);
  stage.handle({
    at: () => pull ?? (asked < 0 ? HOME : hook(asked)), to: (x, y) => { pull = [limit(x, 12, W - 12), limit(y, 14, H - 30)]; },
    axes: [{ label: 'The attribute that is asked for', min: 0, max: 9, step: 1, get: () => asked + 1, set: (v) => ask(v - 1), say: (v) => (v ? ALL[v - 1][0] : 'none') }],
  });
  const count = () => [...state().values()].filter((v) => typeof v === 'number').length;
  stage.numbers(() => {
    if (names) return '**9** names | worked out: **0** of 9';
    const v = asked < 0 ? undefined : state().get(asked);
    return v === FAIL ? '[c:error: oops]' : `Worked out: **${count()}** of 9${typeof v === 'number' ? ` | ${ALL[asked][0]} is **${v}**` : ''}`;
  });
  stage.buttons([['Only the names', () => { ask(-1); names = true; }], ['Start again', () => ask(-1)]]);
  const go = (i, n) => () => { run.rest(); [asked, names, step, pull] = [i, n, 99, null]; stage.update(); };
  const pullTo = (i) => async (film) => { await film.move(asked < 0 ? HOME : hook(asked), hook(i).map((v, k) => v + k * 8), 1.3); await film.wait(2.6); };
  return {
    checks: { git: () => asked === 0 && over() && !pull, game: () => asked === 1 && over() && !pull, names: () => names },
    solve: { git: go(0, false), game: go(1, false), names: go(-1, true) },
    film: { git: pullTo(0), game: pullTo(1), names: (film) => film.press('Only the names', 0.4) },
  };
});
