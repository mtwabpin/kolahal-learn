// A pipeline of five pieces runs five lines. One that needs the result of a line before it has to wait, and the order of the lines decides how often.
visual('computers-fast-hazard', (stage) => {
  const W = 360, ROW = 52, TOP = 24, H = TOP + 5 * ROW + 6, GRIP = 20, TEXT = 42, LEFT = 120, CELL = 15.6, INK = 'stroke:none;fill:var(--text)';
  const LINES = [
    { makes: 'a', text: 'load a', load: true, needs: [] }, { makes: 'x', text: 'x = a + 1', needs: [0] },
    { makes: 'b', text: 'load b', load: true, needs: [] }, { makes: 'y', text: 'y = b + 1', needs: [2] },
    { makes: 'z', text: 'z = x + y', needs: [1, 3] },
  ];
  const PIECES = ['F', 'R', 'C', 'M', 'W'], COLORS = ['a', 'b', 'd', 'e', 'f'];
  let order = [0, 1, 2, 3, 4], short = 0, held = -1, heldY = 0, stopped = ''; // short: 1 with the shortcut. stopped: why a line can't go further

  // ---- The processor ----

  /**
   * The cycle, from 1, in which each line calculates. A line can do so one cycle after the line before it. With the shortcut a result goes directly to the next
   * calculation, and what is loaded after the piece M. Without it a line can read (R) only in the cycle in which the result is written (W).
   */
  function calculates(list = order, direct = short) {
    const at = [];
    let before = 2;
    for (const i of list) { at[i] = Math.max(before + 1, ...LINES[i].needs.map((n) => at[n] + (direct ? (LINES[n].load ? 2 : 1) : 3))); before = at[i]; }
    return at;
  }
  const cycles = () => calculates()[order[4]] + 2, empty = () => cycles() - 9; // nine with no wait: five lines, and four more until the last one is through
  const allowed = (list) => list.every((i, k) => LINES[i].needs.every((n) => list.indexOf(n) < k));
  /** Moves line i to place k, as far as the lines that it needs and that need it let it. */
  function move(i, k) {
    stopped = '';
    while (order.indexOf(i) !== k) {
      const from = order.indexOf(i), to = from + Math.sign(k - from), other = order[to], next = [...order];
      [next[from], next[to]] = [other, i];
      if (!allowed(next)) { const [first, later] = to < from ? [other, i] : [i, other]; stopped = `${LINES[later].makes} needs ${LINES[first].makes}, so it stays behind it`; break; }
      order = next;
    }
  }

  // ---- The picture ----

  const Y = (k) => TOP + k * ROW, X = (cycle) => LEFT + (cycle - 1) * CELL;
  const svg = stage.svg(W, H, 'Five lines of a program, and for each the cycles in which it goes through the five pieces of the processor');
  const links = Array.from({ length: 4 }, () => svg.arrow('e bold')), g = svg.group(), rows = svg.group(), lifted = svg.group(); // the arrows go behind the pieces, so that every letter can be read
  stage.drawn(() => {
    g.clear();
    rows.clear();
    lifted.clear();
    const at = calculates(), last = cycles();
    g.add('text', { x: LEFT - 8, y: 15, class: 'end' }, 'cycle');
    for (let c = 1; c <= last; c++) if (c % 2 || last < 10) g.add('text', { x: X(c) + CELL / 2, y: 15, class: `middle ${c === last ? 'strong' : ''}` }, c);
    let link = 0;
    order.forEach((i, k) => {
      const y = held === i ? heldY : Y(k), mid = Y(k) + ROW / 2, c = at[i], before = k ? at[order[k - 1]] : 2;
      // F until the line before it has left R, and R until it can calculate.
      const starts = [k ? (k > 1 ? at[order[k - 2]] : 2) : 1, before, c, c + 1, c + 2];
      if (k === 1) starts[0] = 2;
      const row = held === i ? lifted : rows; // the one in the hand goes over the others
      if (held === i) for (const look of [{ style: 'fill:var(--card);stroke:none' }, { class: 'e area' }]) row.add('rect', { x: 2, y: y + 4, width: LEFT - 8, height: ROW - 8, rx: 10, ...look });
      row.add('circle', { cx: GRIP, cy: y + ROW / 2, r: 14, class: 'e halo' });
      row.add('circle', { cx: GRIP, cy: y + ROW / 2, r: 8, class: 'e grip' });
      row.add('text', { x: TEXT, y: y + ROW / 2 + 5, style: INK }, LINES[i].text);
      PIECES.forEach((name, s) => {
        const end = s < 4 ? starts[s + 1] : starts[4] + 1;
        for (let t = starts[s]; t < end; t++) {
          const waits = t < end - 1;
          g.add('rect', { x: X(t) + 0.6, y: mid - 11, width: CELL - 1.2, height: 22, rx: 4, style: 'fill:var(--card);stroke:none' });
          g.add('rect', { x: X(t) + 0.6, y: mid - 11, width: CELL - 1.2, height: 22, rx: 4, class: waits ? 'c dashed' : `${COLORS[s]} area` });
          g.add('text', { x: X(t) + CELL / 2, y: mid + 5, class: waits ? 'c middle' : 'middle', style: waits ? 'stroke:none' : INK }, waits ? '·' : name);
        }
      });
      for (const n of LINES[i].needs) {
        const from = at[n] + (short ? (LINES[n].load ? 1 : 0) : 2), yFrom = Y(order.indexOf(n)) + ROW / 2, to = short ? c : c - 1;
        links[link++].to(X(from) + (short ? CELL : CELL / 2), yFrom + 12, X(to) + CELL / 2, mid - 12, 8);
      }
    });
    for (; link < 4; link++) links[link].show(false);
  });
  const settle = stage.draw;
  stage.draw = () => { if (!stage.held) { held = -1; stopped = ''; } settle(); };
  LINES.forEach(({ text }, i) => stage.handle({
    at: () => [GRIP, (held === i ? heldY : Y(order.indexOf(i))) + ROW / 2], way: 'upright',
    to: (x, y) => { held = i; heldY = limit(y - ROW / 2, Y(0) - 6, Y(4) + 4); move(i, limit(Math.round((heldY - TOP) / ROW), 0, 4)); },
    axes: [{ label: `Place of the line ${text}`, min: 1, max: 5, step: 1, get: () => order.indexOf(i) + 1, set: (v) => move(i, v - 1) }],
  }));
  stage.numbers(() => stopped || `**${cycles()} cycles** | ${empty() ? `${empty()} of them lost to waiting` : 'none lost to waiting'}`);
  stage.choice({ label: 'The way of a result', options: ['Write, then read', 'Shortcut'], get: () => short, set: (v) => { short = v; } });
  const go = (list, s) => () => { order = list; short = s; stage.update(); };
  const swap = (film, k, to) => film.move([GRIP, Y(k) + ROW / 2], [GRIP, Y(to) + ROW / 2], 1);
  return {
    checks: { short: () => !stage.held && short === 1, nine: () => !stage.held && short === 1 && cycles() === 9, slow: () => !stage.held && short === 0 && cycles() === 12 },
    solve: { short: go([0, 1, 2, 3, 4], 1), nine: go([0, 2, 1, 3, 4], 1), slow: go([0, 2, 1, 3, 4], 0) },
    film: {
      short: async (film) => { await film.press('Shortcut', 0.8); },
      // The film leaves out the second task, so the third one may still have to change the order.
      slow: async (film) => { await film.press('Write, then read', 0.8); await swap(film, 2, 1); await film.wait(0.5); },
      nine: async (film) => { if (!short) await film.press('Shortcut', 0.8); if (cycles() > 9) await swap(film, 2, 1); await film.wait(0.5); },
    },
  };
});
