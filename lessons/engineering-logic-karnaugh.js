// A Karnaugh map: the truth table of four inputs, laid out so that neighbors differ in one input only. Cells are tapped into groups,
// and under the map each group is a gate that gets smaller as the group gets larger.
visual('engineering-logic-karnaugh', (stage) => {
  const GRAY = [0, 1, 3, 2], ONES = [0, 2, 6, 8], NAMES = 'ABCD'; // the numbers 0 to 9 in four bits. 10 to 15 never come
  const free = (m) => m > 9, one = (m) => ONES.includes(m), cell = (r, c) => GRAY[r] * 4 + GRAY[c];
  let chosen = [], kept = [], last = 6;
  /** Rows and columns of a group, if it is a block of 1, 2 or 4 by 1, 2 or 4 that may go on over the edge. */
  function block(list) {
    const rows = [0, 1, 2, 3].filter((r) => [0, 1, 2, 3].some((c) => list.includes(cell(r, c)))), cols = [0, 1, 2, 3].filter((c) => [0, 1, 2, 3].some((r) => list.includes(cell(r, c))));
    const fine = (l) => [1, 4].includes(l.length) || (l.length === 2 && [1, 3].includes(l[1] - l[0]));
    return list.length && list.length === rows.length * cols.length && fine(rows) && fine(cols) && list.some(one) ? { rows, cols } : null;
  }
  /** What all cells of a group have in common: [['C', 1], ['D', 0]]. */
  const term = (list) => [...NAMES].map((n, i) => [n, [...new Set(list.map((m) => m >> (3 - i) & 1))]]).filter(([, v]) => v.length === 1).map(([n, v]) => [n, v[0]]);
  const left = () => ONES.filter((m) => !kept.some((g) => g.includes(m))), letters = () => [...kept, ...left().map((m) => [m])].reduce((n, g) => n + term(g).length, 0);
  const same = (g, list) => g.length === list.length && list.every((m) => g.includes(m));

  const W = 360, H = 325, X = (c) => 46 + c * 50, Y = (r) => 40 + r * 44, COLORS = ['a', 'c', 'd', 'b'];
  const svg = stage.svg(W, H, 'A map of 16 cells for four inputs, a digit of seven bars, and a circuit of gates');
  stage.view.root.setAttribute('role', 'group');
  ['00', '01', '11', '10'].forEach((t, i) => { svg.add('text', { x: X(i) + 25, y: 33, class: 'middle' }, t); svg.add('text', { x: 40, y: Y(i) + 27, class: 'end' }, t); });
  svg.add('text', { x: 40, y: 33, class: 'strong end' }, 'AB');
  svg.add('text', { x: 146, y: 14, class: 'strong middle' }, 'CD');
  const cells = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
    const m = cell(r, c);
    svg.add('rect', { x: X(c), y: Y(r), width: 50, height: 44, class: 'grid' });
    svg.add('text', { x: X(c) + 4, y: Y(r) + 13, style: 'font-size:11px' }, m);
    svg.add('text', { x: X(c) + 27, y: Y(r) + 31, class: one(m) ? 'strong middle' : 'middle', style: one(m) ? 'font-size:20px' : '' }, one(m) ? 1 : free(m) ? 'x' : 0);
    const key = svg.add('rect', { x: X(c), y: Y(r), width: 50, height: 44, class: 'plain', role: 'button', tabindex: 0, 'aria-label': `Cell ${m}`, style: 'pointer-events:all;cursor:pointer' });
    key.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(m); stage.update(); } });
    cells.push({ m, r, c });
  }
  const marks = svg.group(), gates = svg.group();
  const at = (m) => { const { r, c } = cells.find((x) => x.m === m); return [X(c) + 25, Y(r) + 22]; };
  // The digit: bars a to g, and which digits light them.
  const BARS = { a: 'M286 52H322', b: 'M326 56V88', c: 'M326 96V128', d: 'M286 132H322', e: 'M282 96V128', f: 'M282 56V88', g: 'M286 92H322' };
  const LIT = ['abcdef', 'bc', 'abdeg', 'abcdg', 'bcfg', 'acdfg', 'acdefg', 'abc', 'abcdefg', 'abcdfg'];
  const bars = Object.entries(BARS).map(([k, d]) => [k, svg.add('path', { d, style: 'stroke-width:7' })]);
  const said = svg.add('text', { x: 304, y: 158, class: 'middle' });
  svg.add('text', { x: 304, y: 180, class: 'middle e' }, 'this bar');

  /** A term as text, with a line over each letter that has to be 0. */
  function words(g, x, y, t, className) {
    const e = g.add('text', { x, y, class: className });
    for (const [n, v] of t) { const s = g.add('tspan', { style: v ? '' : 'text-decoration:overline' }, n); e.append(s, ' '); }
    return e;
  }
  function tap(m) {
    last = m;
    if (one(m) || free(m)) chosen = chosen.includes(m) ? chosen.filter((k) => k !== m) : [...chosen, m];
  }
  stage.tap((x, y) => {
    const c = Math.floor((x - 46) / 50), r = Math.floor((y - 40) / 44);
    if (c >= 0 && c < 4 && r >= 0 && r < 4) { tap(cell(r, c)); stage.update(); }
  });
  function outline(list, color, inset) {
    const b = block(list);
    if (!b) { for (const m of list) { const [x, y] = at(m); marks.add('rect', { x: x - 21, y: y - 18, width: 42, height: 36, rx: 10, class: `${color} bold`, style: 'stroke-dasharray:3 5' }); } return; }
    // A group that goes on over the edge is drawn in its parts.
    const runs = (l) => (l.length === 2 && l[1] - l[0] === 3 ? [[0, 0], [3, 3]] : [[l[0], l.at(-1)]]);
    for (const [r1, r2] of runs(b.rows)) for (const [c1, c2] of runs(b.cols)) marks.add('rect', { x: X(c1) + inset, y: Y(r1) + inset, width: (c2 - c1 + 1) * 50 - 2 * inset, height: (r2 - r1 + 1) * 44 - 2 * inset, rx: 12, class: `${color} area bold`, style: 'fill-opacity:.2' });
  }
  stage.drawn(() => {
    marks.clear();
    gates.clear();
    kept.forEach((g, i) => outline(g, COLORS[i], 3 + 2 * i));
    if (chosen.length) outline(chosen, 'e', 6);
    for (const [k, e] of bars) { const on = last < 10 && LIT[last].includes(k); svg.set(e, { class: k === 'e' ? 'e' : on ? '' : 'grid', style: `stroke-width:7;stroke-opacity:${on ? 1 : 0.25}` }); }
    svg.set(said, {}, last < 10 ? `digit ${last}` : `${last}: no digit`);
    const rows = [...kept.map((g, i) => [g, COLORS[i]]), ...left().map((m) => [[m], 'f'])], high = Math.min(26, 100 / rows.length), mid = 273;
    rows.forEach(([g, c], i) => {
      const y = mid + (i - (rows.length - 1) / 2) * high, t = term(g), wide = 18 + t.length * 17;
      gates.add('path', { d: `M${150} ${y}H190L214 ${round(mid + (y - mid) * 0.45, 1)}H226`, class: c });
      gates.add('rect', { x: 150 - wide, y: y - high / 2 + 1.5, width: wide, height: high - 3, rx: 6, class: `${c} bold`, style: 'fill:var(--card)' });
      words(gates, 150 - wide / 2, y + 5, t, `${c} strong middle`);
    });
    gates.add('text', { x: 20, y: 277, class: '' }, 'AND');
    gates.add('rect', { x: 226, y: mid - 24, width: 46, height: 48, rx: 10, class: 'e bold', style: 'fill:var(--card)' });
    gates.add('text', { x: 249, y: mid + 5, class: 'middle strong' }, 'OR');
    gates.add('path', { d: `M272 ${mid}H316`, class: 'e bold' });
    gates.add('path', { d: `M322 ${mid - 16}V${mid + 16}`, class: 'e', style: 'stroke-width:7' });
  });
  const tex_ = (t) => (t.length ? `$${t.map(([n, v]) => (v ? n : `\\bar{${n}}`)).join(' \\cdot ')}$` : '1');
  stage.numbers(() => `${chosen.length ? `[e:Chosen]: ${block(chosen) ? tex_(term(chosen)) : 'not a group'}` : `${4 - left().length} of 4 ones covered`} | ${letters()} letters in all`);
  stage.buttons([['Keep this group', () => { if (!block(chosen)) return; const rest = kept.filter((g) => !g.every((m) => chosen.includes(m))); if (rest.length < 4) { kept = [...rest, chosen]; chosen = []; } }], ['Take one back', () => { if (chosen.length) chosen = []; else kept.pop(); }]]);
  const COLUMN = [2, 6, 14, 10], CORNERS = [0, 2, 8, 10];
  return {
    checks: { pair: () => same(chosen, [2, 6]) || kept.some((g) => same(g, [2, 6])), four: () => kept.some((g) => same(g, COLUMN)), all: () => kept.length === 2 && !left().length && letters() === 4 },
    solve: { pair: () => { chosen = [2, 6]; stage.update(); }, four: () => { [kept, chosen] = [[COLUMN], []]; stage.update(); }, all: () => { [kept, chosen] = [[COLUMN, CORNERS], []]; stage.update(); } },
    film: {
      pair: async (film) => { for (const m of [2, 6]) await film.tap(...at(m)); },
      four: async (film) => { for (const m of [14, 10]) await film.tap(...at(m)); await film.press('Keep this group'); },
      all: async (film) => { for (const m of CORNERS) await film.tap(...at(m)); await film.press('Keep this group'); },
    },
  };
});
