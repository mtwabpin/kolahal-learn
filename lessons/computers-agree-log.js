// The same list of entries on five machines, as five stacks that are pulled up. What stands on three of them counts. When the leader fails, a machine can lead that gets three votes, and nobody votes for one with a shorter list.
visual('computers-agree-log', (stage) => {
  const INK = 'stroke:none;fill:var(--text)', BASE = 250, H = 25, MOST = 7, N = 5, X = (i) => 36 + 72 * i;
  const has = [5, 4, 3, 2, 1]; // how many entries each has. The first one is the leader, and the others copy from it
  let gone = 0;
  const counts = () => [...has].sort((a, b) => b - a)[2];
  const votes = (i) => has.filter((h, j) => j && h <= has[i]).length;
  const can = (i) => i > 0 && votes(i) >= 3;
  const lost = () => Math.max(0, has[0] - Math.max(...has.slice(1)));
  /** Nobody has an entry that the leader hasn't: it writes each one first. */
  const put = (i, v) => { has[i] = v; if (i) has[0] = Math.max(has[0], v); else for (let j = 1; j < N; j++) has[j] = Math.min(has[j], v); };
  const svg = stage.svg(360, 322, 'Five stacks of numbered entries, one for each machine, and a line up to which the entries count'), g = svg.group();
  const text = (x, y, words, c = 'middle', style = null) => g.add('text', { x, y, class: c, style }, words);
  const top = (i) => BASE - H * has[i] - 17;
  stage.drawn(() => {
    g.clear();
    const c = counts();
    g.add('line', { x1: 4, x2: 356, y1: BASE, y2: BASE, class: 'axis' });
    for (let i = 0; i < N; i++) {
      const off = gone && !i, x = X(i);
      for (let k = 1; k <= has[i]; k++) {
        const y = BASE - H * k, ok = k <= c;
        g.add('rect', { x: x - 26, y: y + 2, width: 52, height: H - 4, rx: 5, class: off ? 'f dashed' : `${ok ? 'd area' : 'b dashed'}` });
        text(x, y + H / 2 + 5, k, `${off ? 'f' : ok ? 'd' : 'b'} middle strong`);
      }
      text(x, BASE + 20, i + 1, 'middle strong');
      const words = !i ? (gone ? 'failed' : 'leads') : gone ? (can(i) ? 'can lead' : 'can\'t lead') : '';
      if (words) text(x, BASE + 40, words, 'middle', off || (gone && !can(i)) ? 'stroke:none;fill:var(--bad);font-weight:600' : `${INK};font-weight:600`);
      if (gone && i) text(x, BASE + 58, `${votes(i)} vote${votes(i) > 1 ? 's' : ''}`);
      g.add('circle', { cx: x, cy: top(i), r: 14, class: `${i ? 'a' : 'e'} halo` });
      g.add('circle', { cx: x, cy: top(i), r: 8, class: `${i ? 'a' : 'e'} grip` });
    }
    g.add('line', { x1: 2, x2: 358, y1: BASE - H * c, y2: BASE - H * c, class: 'd bold' });
  });
  for (let i = 0; i < N; i++) {
    stage.handle({
      at: () => [X(i), top(i)], way: 'upright', to: (x, y) => put(i, limit(Math.round((BASE - 17 - y) / H), 0, MOST)),
      axes: [{ label: i ? `Entries on machine ${i + 1}` : 'Entries of the leader', min: 0, max: MOST, step: 1, get: () => has[i], set: (v) => put(i, v) }],
    });
  }
  stage.numbers(() => `Counts: **${counts() ? (counts() > 1 ? `entries 1 to ${counts()}` : 'entry 1') : 'nothing yet'}**${gone ? ` | lost with the leader: **${lost()}**` : ''}`);
  stage.choice({ label: 'The leader', options: ['Leader runs', 'Leader fails'], get: () => gone, set: (v) => { gone = v; } });
  const go = (f, ...v) => () => { v.forEach((h, i) => { has[i] = h; }); gone = f; stage.update(); };
  return {
    checks: {
      counts: () => !stage.held && counts() === 5,
      lost: () => !stage.held && gone === 1 && lost() > 0,
      two: () => !stage.held && gone === 1 && counts() === 7 && [1, 2, 3, 4].filter(can).length === 2,
    },
    solve: { counts: go(0, 5, 5, 5, 2, 1), lost: go(1, 6, 5, 5, 2, 1), two: go(1, 7, 7, 7, 2, 1) },
  };
});
