// A log of two transfers, line by line, and a power cut that is pulled through it. What counts after the next start: only transfers with their COMMIT, or every line.
visual('programming-inside-log', (stage) => {
  const W = 360, H = 272, INK = 'stroke:none;fill:var(--text)', TOP = 32, PITCH = 38, FIRST = { Ana: 100, Ben: 20, Cem: 50 };
  // The lines hold the new value, and the transfer they belong to.
  const LOG = [[1, 'Ana', 70], [2, 'Cem', 40], [1, 'Ben', 50], [1], [2, 'Ana', 80], [2]];
  let cut = 6, every = 0, pull = null;
  const kept = () => LOG.slice(0, cut), whole = (n) => kept().some(([t, name]) => t === n && !name);
  const counts = ([t]) => !!every || whole(t);
  const money = () => { const m = { ...FIRST }; for (const line of kept()) if (line[1] && counts(line)) m[line[1]] = line[2]; return m; };
  const sum = () => Object.values(money()).reduce((a, b) => a + b, 0);
  const edge = (k) => TOP + PITCH * k - 3;
  const svg = stage.svg(W, H, 'A log with six lines of two transfers, a line where the power goes out, and the three accounts after the next start');
  const g = svg.group();
  const text = (x, y, words, c = '', style = null) => g.add('text', { x, y, class: c, style }, words);
  stage.drawn(() => {
    if (pull !== null && !stage.held) pull = null;
    g.clear();
    text(10, 18, 'Log, from top to bottom');
    LOG.forEach((line, i) => {
      const [t, name, to] = line, y = TOP + PITCH * i, there = i < cut, on = there && counts(line), c = t === 1 ? 'a' : 'b';
      g.add('rect', { x: 10, y, width: 188, height: 32, rx: 7, class: !there ? 'f dashed' : on ? `${c} area bold` : `${c} dashed`, style: there ? null : 'stroke-opacity:.5' });
      if (there) {
        text(24, y + 21, t, `strong ${c}`);
        text(46, y + 21, name ? `${name} has ${to}` : 'COMMIT', '', name ? INK : `${INK};font-weight:600`);
        if (!on) text(190, y + 21, 'skipped', 'end');
      }
    });
    text(234, 18, 'After the start');
    const m = money();
    Object.keys(FIRST).forEach((name, i) => {
      const y = 32 + 52 * i, now = m[name] !== FIRST[name];
      g.add('rect', { x: 234, y, width: 116, height: 42, rx: 9, class: now ? 'd area bold' : 'f area' });
      text(246, y + 26, name, '', INK);
      text(338, y + 27, m[name], 'strong end', INK);
    });
    const wrong = sum() !== 170;
    g.add('line', { x1: 234, x2: 350, y1: 192, y2: 192, class: 'f' });
    text(246, 216, 'Together', '', INK);
    text(338, 216, sum(), `strong end ${wrong ? 'c' : ''}`, wrong ? null : INK);
    text(338, 238, wrong ? `${say(sum() - 170)} euros` : 'as before', `end ${wrong ? 'c' : ''}`);
    const y = pull ?? edge(cut);
    g.add('path', { d: `M4 ${y}${Array.from({ length: 16 }, (_, k) => `l6 ${k % 2 ? 5 : -5}l6 ${k % 2 ? -5 : 5}`).join('')}H206`, class: 'c bold' });
    g.add('circle', { cx: 212, cy: y, r: 13, class: 'c halo' });
    g.add('circle', { cx: 212, cy: y, r: 7, class: 'c grip' });
  });
  stage.handle({
    at: () => [212, pull ?? edge(cut)], way: 'upright', to: (x, y) => { pull = limit(y, edge(0), edge(6)); cut = limit(Math.round((pull - edge(0)) / PITCH), 0, 6); },
    axes: [{ label: 'Lines in the log when the power goes out', min: 0, max: 6, step: 1, get: () => cut, set: (v) => { [cut, pull] = [Math.round(v), null]; } }],
  });
  stage.numbers(() => `Power cut after **${cut}** ${cut === 1 ? 'line' : 'lines'}`);
  stage.choice({ label: 'What counts', options: ['Only with COMMIT', 'Every line'], get: () => every, set: (v) => { every = v; } });
  const go = (c, e) => () => { [cut, every, pull] = [c, e, null]; stage.update(); };
  return {
    checks: { none: () => !every && cut === 3, first: () => !every && cut === 4, lost: () => every === 1 && sum() === 140 },
    solve: { none: go(3, 0), first: go(4, 0), lost: go(1, 1) },
  };
});
