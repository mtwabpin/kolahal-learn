// Packages standing on each other. A change is dropped on one: it gets another path, and so does all that stands on it, level by level. The others stay.
visual('programming-store-ripple', (stage) => {
  const W = 360, H = 296, BW = 88, BH = 40, HOME = [24, 22], PAUSE = 0.35, MONO = 'font-family:var(--mono);font-size:13px;stroke:none;', COLORS = ['a', 'b', 'd', 'e'];
  // Name, version, the version after a change, hash, color, place, and what it needs.
  const ALL = [
    ['git', '2.49', '2.50', 'w5n2', 2, 86, 74, [2, 4]], ['yt-dlp', '25.1', '25.2', 'g8b0', 3, 268, 74, [3]],
    ['curl', '8.13', '8.14', 'c7a9', 0, 110, 138, [4, 5]], ['python', '3.13', '3.14', 'z2k8', 1, 268, 138, [5, 6]],
    ['zlib', '1.3', '1.4', 'x0f4', 0, 54, 204, [7]], ['openssl', '3.5', '3.6', 'h6r1', 3, 180, 204, [7]], ['libffi', '3.4', '3.5', 'j3p7', 2, 306, 204, [7]],
    ['glibc', '2.41', '2.42', 's9v5', 1, 180, 270, []],
  ];
  const LETTERS = '0123456789abcdfghijklmnpqrsvwxyz';
  let hit = -1, step = 0, clock = 0, pull = null; // hit: the package that was changed. step: how many levels above it have their new path
  /** How many arrows lie between [i] and the changed one: the longest way, as each waits for all below it. -1 if it doesn't stand on it. */
  const level = (i, from = hit) => { if (i === from) return 0; const d = ALL[i][7].map((k) => level(k, from)).filter((v) => v >= 0); return d.length ? Math.max(...d) + 1 : -1; };
  const count = (from) => ALL.filter((_, i) => level(i, from) >= 0).length;
  const fresh = (i) => { const l = hit < 0 ? -1 : level(i); return l >= 0 && l < step; };
  const top = () => Math.max(...ALL.map((_, i) => level(i)));
  /** Another hash for [i], depending on what was changed below it. */
  const hash = (i) => [0, 1, 2, 3].map((k) => LETTERS[(ALL[i][3].charCodeAt(k) * 7 + hit * 11 + k * 5 + i * 3) % 32]).join('');
  const svg = stage.svg(W, H, 'Eight packages in four levels, with arrows to those they stand on, and a change to drop on one of them');
  const g = svg.group();
  const text = (x, y, words, c = '', style = null) => g.add('text', { x, y, class: c, style }, words);
  const near = ([x, y]) => (y < 46 ? -1 : ALL.reduce((best, p, i) => { const d = (k) => Math.hypot(ALL[k][5] - x, ALL[k][6] - y); return d(i) < d(best) ? i : best; }, 0));
  function change(i) {
    [hit, clock] = [i, 0];
    step = i < 0 ? 0 : stage.calm ? 9 : 1;
    if (step === 1) run.go();
  }
  const over = () => hit < 0 || step > top();
  const run = stage.motion((s) => {
    clock += s;
    if (clock < PAUSE) return;
    clock = 0;
    step++;
    if (over()) run.rest();
    stage.update();
  }, { go: false, held: false });
  const grip = (i) => [ALL[i][5] + BW / 2 - 3, ALL[i][6] - BH / 2 + 1];
  function arrow(i, k) {
    const [x1, y1, x2, y2] = [ALL[i][5], ALL[i][6], ALL[k][5], ALL[k][6]], on = fresh(i) && fresh(k), c = on ? 'd bold' : 'f';
    const a = [x1 + (x2 - x1) * 0.3, y1 + BH / 2], b = [x2 - (x2 - x1) * 0.25, y2 - BH / 2];
    let from = a, d;
    if (i === 0 && k === 4) { from = [18, 150]; Object.assign(b, [34, y2 - BH / 2]); d = `M${x1 - BW / 2} ${y1 + 8}C16 ${y1 + 24} 12 130 ${b[0] - 3} ${b[1] - 7}`; }
    const l = Math.hypot(b[0] - from[0], b[1] - from[1]), [ux, uy] = [(b[0] - from[0]) / l, (b[1] - from[1]) / l];
    g.add('path', { d: d ?? `M${a[0]} ${a[1]}L${b[0] - ux * 6} ${b[1] - uy * 6}`, class: c });
    g.add('path', { d: `M${b[0]} ${b[1]}L${b[0] - ux * 8 - uy * 4} ${b[1] - uy * 8 + ux * 4}L${b[0] - ux * 8 + uy * 4} ${b[1] - uy * 8 - ux * 4}Z`, class: `${c} solid` });
  }
  function draw() {
    if (pull && !stage.held) { const i = near(pull); pull = null; change(i); }
    g.clear();
    const aim = pull ? near(pull) : -1;
    ALL.forEach((p, i) => p[7].forEach((k) => arrow(i, k)));
    ALL.forEach(([name, was, next, old, hue, x, y], i) => {
      const now = fresh(i), c = COLORS[now ? (hue + 1) % 4 : hue];
      // The old one stays in the store: its edge looks out behind the new one.
      if (now) g.add('rect', { x: x - BW / 2 - 5, y: y - BH / 2 - 5, width: BW, height: BH, rx: 11, class: `${COLORS[hue]} area dashed`, style: 'fill-opacity:.12' });
      g.add('rect', { x: x - BW / 2, y: y - BH / 2, width: BW, height: BH, rx: 11, style: 'fill:var(--card);stroke:none' });
      g.add('rect', { x: x - BW / 2, y: y - BH / 2, width: BW, height: BH, rx: 11, class: `${aim === i ? 'e heavy' : `${c} ${now ? 'heavy' : ''}`} area` });
      text(x, y - 3, now ? hash(i) : old, `${c} middle`, `${MONO}fill:var(--c);font-weight:700`);
      text(x, y + 14, `${name} ${now && i === hit ? next : was}`, 'middle', `stroke:none;fill:var(--text)${now && i === hit ? ';font-weight:700' : ''}`);
    });
    const [x, y] = pull ?? (hit < 0 ? HOME : grip(hit));
    if (hit < 0 && !pull) text(44, 27, 'A new version: pull it onto a package');
    g.add('circle', { cx: x, cy: y, r: 13, class: 'e halo' });
    g.add('circle', { cx: x, cy: y, r: 7.5, class: 'e grip' });
  }
  stage.drawn(draw);
  stage.handle({
    at: () => pull ?? (hit < 0 ? HOME : grip(hit)), to: (x, y) => { pull = [limit(x, 12, W - 12), limit(y, 14, H - 14)]; },
    axes: [{ label: 'The package that gets a new version', min: 0, max: 8, step: 1, get: () => hit + 1, set: (v) => change(v - 1), say: (v) => (v ? ALL[v - 1][0] : 'none') }],
  });
  const made = () => ALL.filter((_, i) => fresh(i)).length;
  stage.numbers(() => `New paths: **${made()}** | as before: **${ALL.length - made()}**`);
  stage.buttons([['Start again', () => change(-1)]]);
  const go = (i) => () => { run.rest(); [hit, step, pull] = [i, 9, null]; stage.update(); };
  const drop = (i) => async (film) => { await film.move(hit < 0 ? HOME : grip(hit), [ALL[i][5], ALL[i][6]], 1.3); await film.wait((Math.max(...ALL.map((_, k) => level(k, i))) + 1) * PAUSE); };
  const done = () => !pull && hit >= 0 && over();
  return {
    checks: { openssl: () => done() && hit === 5, three: () => done() && count(hit) === 3, all: () => done() && count(hit) === 8 },
    solve: { openssl: go(5), three: go(6), all: go(7) },
    film: { openssl: drop(5), three: drop(6), all: drop(7) },
  };
});
