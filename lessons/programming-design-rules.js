// Every row that somebody could send is a place in a grid: which reader, how many stars. Each rule takes places away. A row that is let go there is refused.
visual('programming-design-rules', (stage) => {
  const W = 360, H = 318, N = 8, X = (r) => 66 + r * 38, Y = (s) => 208 - s * 25, HOME = [180, 286], NAMES = { 1: 'Ana', 2: 'Ben', 3: 'Cem', 4: 'Dina', 5: 'Eli' }, INK = 'stroke:none;fill:var(--text)';
  const RULES = [['Stars', (r, s) => s < 1 || s > 5], ['Reader', (r) => !NAMES[r]], ['Once', (r, s, others) => others.some((o) => o[0] === r)]];
  let rows = [[2, 4], [4, 5]], on = [false, false, false], pull = null, said = '', refused = false, added = false; // rows: [reader, stars]
  const broken = (r, s, others = rows) => RULES.findIndex(([, no], k) => on[k] && no(r, s, others));
  const places = () => { let n = 0; for (let r = 0; r < N; r++) for (let s = 0; s < N; s++) if (broken(r, s) < 0) n++; return n; };
  const near = (x, y) => [Math.round((x - 66) / 38), Math.round((208 - y) / 25)], inside = ([r, s]) => r >= 0 && r < N && s >= 0 && s < N;
  /** Sends a row, as INSERT does. */
  function send(r, s) {
    const k = broken(r, s), row = `(${r}, ${s})`;
    if (k >= 0) { refused = true; said = `[c:${row} is refused: ${['CHECK', 'FOREIGN KEY', 'UNIQUE'][k]}]`; return; }
    rows.push([r, s]);
    added = on.every(Boolean);
    said = `${row} is in the table`;
  }
  /** A rule is switched. It can't be there beside a row that breaks it, so such rows go. */
  function rule(k) {
    on[k] = !on[k];
    const before = rows.length, kept = [];
    for (const [r, s] of rows) if (broken(r, s, kept) < 0) kept.push([r, s]);
    rows = kept;
    refused = added = false;
    said = before > rows.length ? `taken out first: ${before - rows.length} ${before - rows.length === 1 ? 'row that breaks' : 'rows that break'} this rule` : '';
  }
  const svg = stage.svg(W, H, 'A grid of all rows that could be sent: readers 0 to 7 to the right, 0 to 7 stars upward, and a row to be dropped in it'), g = svg.group();
  stage.drawn(() => {
    if (pull && !stage.held) { const at = near(...pull); pull = null; if (inside(at)) send(...at); }
    g.clear();
    let free = '', shut = '';
    for (let r = 0; r < N; r++) for (let s = 0; s < N; s++) {
      const x = X(r), y = Y(s);
      if (rows.some((o) => o[0] === r && o[1] === s)) continue;
      if (broken(r, s) < 0) free += `M${x - 4} ${y}a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z`; else shut += `M${x - 3} ${y - 3}l6 6m0 -6l-6 6`;
    }
    g.add('path', { d: shut, class: 'f', style: 'stroke-opacity:.45' });
    g.add('path', { d: free, class: 'd area' });
    for (const [r, s] of rows) g.add('circle', { cx: X(r), cy: Y(s), r: 8, class: `${RULES[0][1](r, s) || RULES[1][1](r) ? 'c' : 'a'} dot` });
    for (let k = 0; k < N; k++) { g.add('text', { x: 40, y: Y(k) + 5, class: 'end' }, k); g.add('text', { x: X(k), y: 234, class: 'middle' }, k); if (NAMES[k]) g.add('text', { x: X(k), y: 251, class: 'middle', style: INK }, NAMES[k]); }
    g.add('text', { x: 4, y: 14 }, 'stars');
    g.add('text', { x: 4, y: 234 }, 'reader');
    const [x, y] = pull ?? HOME, at = pull && near(x, y);
    if (at && inside(at)) g.add('circle', { cx: X(at[0]), cy: Y(at[1]), r: 12, class: `${broken(...at) < 0 ? 'd' : 'c'} bold` });
    if (!pull) g.add('text', { x: HOME[0] + 24, y: HOME[1] + 5, style: INK }, 'a new row');
    g.add('circle', { cx: x, cy: y, r: 15, class: 'e halo' });
    g.add('circle', { cx: x, cy: y, r: 8, class: 'e grip' });
  });
  let key = [0, 0];
  stage.handle({
    at: () => pull ?? HOME, to: (x, y) => { pull = [limit(x, 50, W - 14), limit(y, 14, H - 14)]; },
    axes: [
      { label: 'Reader of the new row', min: 0, max: 7, step: 1, get: () => key[0], set: (v) => { key[0] = Math.round(v); } },
      { label: 'Stars of the new row, which then is sent', min: 0, max: 7, step: 1, get: () => key[1], set: (v) => { key[1] = Math.round(v); send(...key); } },
    ],
  });
  stage.numbers(() => `places for a new row: **${places()}** | ${said || `rows: **${rows.length}**`}`);
  // Without Reset, a grid whose readers have all rated would have no open place left.
  const reset = () => { rows = [[2, 4], [4, 5]]; refused = added = false; said = ''; };
  stage.buttons([...RULES.map(([name], k) => [() => `${name}: ${on[k] ? 'on' : 'off'}`, () => rule(k)]), ['Reset rows', reset]]);
  const sense = ([r, s]) => s >= 1 && s <= 5 && !!NAMES[r], all = () => { for (let k = 0; k < 3; k++) if (!on[k]) rule(k); };
  const drop = async (film, r, s) => { await film.move(HOME, [X(r), Y(s)], 1); await film.wait(0.8); };
  return {
    checks: { nonsense: () => rows.some((r) => !sense(r)), rules: () => on.every(Boolean), good: () => on.every(Boolean) && refused && added },
    solve: { nonsense: () => { send(3, 7); stage.update(); }, rules: () => { all(); stage.update(); }, good: () => { all(); send(3, 7); send(3, 4); stage.update(); } },
    film: {
      nonsense: (film) => drop(film, 3, 7),
      rules: async (film) => { for (let k = 0; k < 3; k++) if (!on[k]) { await film.press(`${RULES[k][0]}: off`, 0.3); await film.wait(0.7); } },
      good: async (film) => { for (let k = 0; k < 3; k++) if (!on[k]) await film.press(`${RULES[k][0]}: off`, 0.2); await drop(film, 3, 7); await drop(film, 3, 4); },
    },
  };
});
