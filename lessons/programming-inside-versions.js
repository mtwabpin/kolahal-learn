// Two accounts through time. Each transfer makes a new version of both rows. A report reads one row at its start and the other at its end, with and without old versions.
visual('programming-inside-versions', (stage) => {
  const W = 360, H = 262, INK = 'stroke:none;fill:var(--text)', CHANGE = [4, 8], ROWS = [['Ana', [100, 70, 50], 56], ['Ben', [20, 50, 70], 122]], TALL = 36, RUN = 208, NEAR = 2;
  let from = 5, to = 7, keep = 0; // the report runs from..to, in minutes. keep: 1 when old versions are kept
  const X = (t) => 20 + 32 * t, which = (t) => CHANGE.filter((c) => c <= t).length;
  const seen = () => [ROWS[0][1][which(from)], ROWS[1][1][which(keep ? from : to)]], sum = () => seen()[0] + seen()[1];
  /** Old versions that ended after the report began, so they have to stay until it is over. */
  const held = () => (keep ? 2 * CHANGE.filter((c) => c > from && c <= to).length : 0);
  const svg = stage.svg(W, H, 'The versions of two accounts along time, two transfers, and a report with a start and an end');
  const eyes = [svg.arrow('e bold'), svg.arrow('e bold')], g = svg.group(), over = svg.group(); // the arrow to Ana goes behind the row of Ben
  const text = (x, y, words, c = '', style = null) => g.add('text', { x, y, class: c, style }, words);
  stage.drawn(() => {
    g.clear();
    over.clear();
    CHANGE.forEach((c) => { g.add('line', { x1: X(c), x2: X(c), y1: 22, y2: 236, class: 'f dashed' }); text(X(c), 16, c === 4 ? '30 to Ben' : '20 to Ben', 'middle'); });
    ROWS.forEach(([name, values, y], r) => {
      text(20, y - 6, name, '', INK);
      const read = which(r && !keep ? to : from);
      values.forEach((v, k) => {
        const a = k ? CHANGE[k - 1] : 0, b = CHANGE[k] ?? 10.2, now = which(to), old = k < now, gone = old && (!keep || b <= from), later = k > now;
        g.add('rect', { x: X(a) + 2, y, width: 32 * (b - a) - 4, height: TALL, rx: 7, style: 'fill:var(--card);stroke:none' });
        g.add('rect', { x: X(a) + 2, y, width: 32 * (b - a) - 4, height: TALL, rx: 7, class: k === read ? 'e area bold' : gone || later ? 'f dashed' : old ? 'b area' : 'a area' });
        text((X(a) + X(b)) / 2, y + 23, v, 'middle strong', gone && k !== read || later ? 'stroke:none;opacity:.7' : INK);
      });
    });
    g.add('rect', { x: X(from), y: RUN - 16, width: X(to) - X(from), height: 32, rx: 6, class: 'e area' });
    text((X(from) + X(to)) / 2, RUN + 5, 'report', 'middle', INK);
    for (let t = 0; t <= 10; t += 2) text(X(t), 254, t === 10 ? '10 min' : t, 'middle');
    const eye = (i, x, y) => {
      const at = x, goal = keep ? from : x;
      // Ana is read first, Ben at the end: with versions both as they were at the start.
      eyes[i].to(X(at), RUN - 20, X(goal) + (i && keep ? 5 : 0), y + TALL + 3, 10);
    };
    eye(0, from, ROWS[0][2]);
    eye(1, to, ROWS[1][2]);
    for (const t of [from, to]) { over.add('circle', { cx: X(t), cy: RUN, r: 13, class: 'e halo' }); over.add('circle', { cx: X(t), cy: RUN, r: 7, class: 'e grip' }); }
  });
  const begin = (t) => { from = limit(snap(t, 0.5), 0.5, to - NEAR); }, finish = (t) => { to = limit(snap(t, 0.5), from + NEAR, 10); };
  for (const [label, get, set] of [['Start of the report, when it reads Ana', () => from, begin], ['End of the report, when it reads Ben', () => to, finish]]) {
    stage.handle({ at: () => [X(get()), RUN], way: 'sideways', to: (x) => set((x - 20) / 32), axes: [{ label, min: 0.5, max: 10, step: 0.5, get, set, say: (v) => `minute ${say(v)}` }] });
  }
  stage.numbers(() => `Report: ${seen().join(' + ')} = **${sum()}** | ${keep ? `old versions kept: **${held()}**` : 'there are **120**'}`);
  stage.choice({ label: 'What happens to an old value', options: ['Write over it', 'Keep old versions'], get: () => keep, set: (v) => { keep = v; } });
  const go = (a, b, k) => () => { [from, to, keep] = [a, b, k]; stage.update(); };
  return {
    checks: { wrong: () => !keep && sum() === 170, right: () => keep === 1 && from < 4 && to >= 8, fewer: () => keep === 1 && held() === 2 && to >= 8 },
    solve: { wrong: go(2, 9, 0), right: go(2, 9, 1), fewer: go(5, 9, 1) },
  };
});
