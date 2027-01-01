// The numbers above a change: a file of 24 lines with two changes, drawn as a strip. Each change with the unchanged lines around it is a hunk with its header,
// counted as Git does. The lower change is pulled along the file, and when the two come close, they share one hunk.
visual('programming-diff-hunks', (stage) => {
  const W = 360, LINES = 24, FIRST = 4, TOP = 8, ROW = 10.2, LEFT = 30, WIDE = 104, MOST = 5;
  let added = 2, place = 19, context = 3; // lines put in after old line 4; the old line that is changed below; unchanged lines around a change
  const H = TOP + (LINES + MOST) * ROW + 10, LONG = [60, 84, 40, 72, 30, 90, 56, 78, 46, 66, 88, 36, 70, 52, 80, 44, 92, 58, 34, 76, 62, 86, 48, 68];
  /**
   * The hunks of a diff. Changes are [old line, old lines taken out, new lines put in], where the line is the first one that isn't kept. Two changes share a hunk when at most
   * twice the context lies between them.
   */
  function hunks(changes, around, lines) {
    const groups = [];
    for (const c of changes) { const last = groups.at(-1)?.at(-1); if (last && c[0] - (last[0] + last[1]) <= 2 * around) groups.at(-1).push(c); else groups.push([c]); }
    let shift = 0;
    return groups.map((list) => {
      const end = list.at(-1), from = Math.max(1, list[0][0] - around), to = Math.min(lines, end[0] + end[1] - 1 + around), more = list.reduce((sum, c) => sum + c[2] - c[1], 0);
      const old = to - from + 1, fresh = old + more, h = { from, to, old, fresh, oldStart: old ? from : from - 1, newStart: fresh ? from + shift : from + shift - 1 };
      shift += more;
      return h;
    });
  }
  const header = (h) => `@@ -${h.oldStart}${h.old === 1 ? '' : `,${h.old}`} +${h.newStart}${h.fresh === 1 ? '' : `,${h.fresh}`} @@`;
  const now = () => hunks([...(added ? [[FIRST + 1, 0, added]] : []), [place, 1, 1]], context, LINES);
  /** Where old line [n] stands in the strip: the new lines are above it, and the changed line takes two rows. */
  const Y = (n) => TOP + (n - 1 + (n > FIRST ? added : 0) + (n > place ? 1 : 0)) * ROW;
  const svg = stage.svg(W, H, 'A file as a strip of lines with two changes, a frame around each with its neighbors, and the header of each frame'), g = svg.group();
  stage.drawn(() => {
    g.clear();
    const list = now(), bar = (y, n, color) => g.add('rect', { x: LEFT + 8, y: y + 2, width: LONG[(n + 23) % 24] * 0.95, height: ROW - 4, rx: 3, class: `${color} solid plain`, style: color === 'f' ? 'fill-opacity:.45' : null });
    // The frames, then the lines in them.
    const boxes = list.map((h) => { const to = Y(h.to) + ROW + (h.to === place ? ROW : 0) + (h.to === FIRST ? added * ROW : 0); return [h.from === FIRST + 1 && added && list[0] === h ? TOP + FIRST * ROW : Y(h.from), to]; });
    boxes.forEach(([a, b]) => g.add('rect', { x: LEFT, y: a - 1, width: WIDE, height: b - a + 2, rx: 7, class: 'b area bold' }));
    for (let n = 1; n <= LINES; n++) {
      bar(Y(n), n, n === place ? 'c' : 'f');
      if (n === place) bar(Y(n) + ROW, n + 5, 'd');
    }
    for (let k = 0; k < added; k++) bar(TOP + (FIRST + k) * ROW, k * 3 + 2, 'd');
    g.add('text', { x: LEFT - 6, y: Y(1) + 10, class: 'end' }, '1');
    g.add('text', { x: LEFT - 6, y: Y(LINES) + 10, class: 'end' }, String(LINES));
    // The headers, beside their frames, but never on each other.
    const mids = boxes.map(([a, b]) => limit((a + b) / 2, 30, H - 40));
    if (mids.length > 1 && mids[1] - mids[0] < 74) { const m = limit((mids[0] + mids[1]) / 2, 67, H - 77); mids[0] = m - 37; mids[1] = m + 37; }
    list.forEach((h, k) => {
      const y = mids[k], X = LEFT + WIDE + 14, mono = 'font-family:var(--mono);font-size:15px;font-weight:600;white-space:pre;stroke:none';
      g.add('path', { d: `M${LEFT + WIDE} ${(boxes[k][0] + boxes[k][1]) / 2}L${X - 3} ${y - 8}`, class: 'b' });
      const t = g.add('text', { x: X, y: y - 3, style: `${mono};fill:var(--muted)` }), [, minus, plus] = header(h).split(' ');
      for (const [s, color] of [['@@ ', 'muted'], [`${minus} `, 'bad'], [`${plus} `, 'good'], ['@@', 'muted']]) { const e = document.createElementNS('http://www.w3.org/2000/svg', 'tspan'); e.textContent = s; e.setAttribute('style', `fill:var(--${color})`); t.append(e); }
      const words = (from, count) => (count ? (count === 1 ? `line ${from}` : `lines ${from} to ${from + count - 1}`) : 'no line');
      g.add('text', { x: X, y: y + 17, class: 'c' }, `old: ${words(h.oldStart, h.old)}`);
      g.add('text', { x: X, y: y + 35, class: 'd' }, `new: ${words(h.newStart, h.fresh)}`);
    });
    const gy = Y(place) + ROW;
    g.add('circle', { cx: LEFT + WIDE - 2, cy: gy, r: 14, class: 'e halo' });
    g.add('circle', { cx: LEFT + WIDE - 2, cy: gy, r: 8, class: 'e grip' });
  });
  const LOW = FIRST + 3, move = (v) => { place = limit(Math.round(v), LOW, LINES - 1); };
  stage.handle({
    at: () => [LEFT + WIDE - 2, Y(place) + ROW], way: 'upright', to: (x, y) => move((y - ROW - TOP) / ROW + 1 - added),
    axes: [{ label: 'The changed line', min: LOW, max: LINES - 1, step: 1, get: () => place, set: move }],
  });
  stage.stepper({ label: 'Lines put in above', color: 'd', min: 0, max: MOST - 1, get: () => added, set: (v) => { added = v; } });
  stage.stepper({ label: 'Context', color: 'b', min: 0, max: 5, get: () => context, set: (v) => { context = v; } });
  const set = (a, p, c) => () => { [added, place, context] = [a, p, c]; stage.update(); };
  return {
    checks: {
      lower: () => !stage.held && now().length === 2 && now()[1].newStart - now()[1].oldStart === 4,
      joined: () => !stage.held && now().length === 1 && added > 0 && context === 3,
      apart: () => !stage.held && now().length === 2 && context < 3 && place - FIRST - 1 <= 6,
    },
    solve: { lower: set(4, 19, 3), joined: set(4, 11, 3), apart: set(4, 11, 2) },
  };
});
