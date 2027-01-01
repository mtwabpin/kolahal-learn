// Put it together: five pieces in a row, three of them to swap, and three spectra of an unknown. The marks are what the molecule that was built would show.
visual('chemistry-spectra-puzzle', (stage) => {
  // By the order of the three pieces in the middle. Marks: m/z of the main pieces, wavenumbers of C=O and C-O, and [ppm, number of H] from the left CH₃ on.
  const MOLECULES = {
    'CO O CH₂': { name: 'ethyl acetate', mass: [43, 88], infrared: [1740, 1190], hydrogens: [[2.0, 3], [4.1, 2], [1.2, 3]] },
    'O CO CH₂': { name: 'methyl propanoate', mass: [57, 88], infrared: [1740, 1190], hydrogens: [[3.7, 3], [2.3, 2], [1.1, 3]] },
    'CO CH₂ O': { name: 'methoxyacetone', mass: [45, 88], infrared: [1715, 1120], hydrogens: [[2.1, 3], [4.0, 2], [3.4, 3]] },
  };
  // Schematic, not measured. Mass: the whole molecule and the pieces above 20 from the two cuts beside the C=O; the piece that keeps the C=O and loses the O is the tallest, the others are drawn equally low. Infrared: [wavenumber, width, depth], by the general tables and alike for both esters.
  const ESTER = [[2960, 45, 0.5], [1740, 25, 0.9], [1190, 30, 0.9]], UNKNOWN = [
    { like: 'CO O CH₂', mass: { 43: 100, 45: 15, 73: 15, 88: 15 }, infrared: ESTER, split: [1, 4, 3] },
    { like: 'O CO CH₂', mass: { 29: 15, 31: 15, 57: 100, 59: 15, 88: 15 }, infrared: ESTER, split: [1, 4, 3] },
  ];
  const COLORS = { CO: 'c', O: 'a', 'CH₂': 'b', 'CH₃': 'd' }, X = (i) => 40 + i * 70, Y = 24;
  let row = ['O', 'CH₂', 'CO'], unknown = 0, drag = null, was = false;
  const built = () => MOLECULES[row.join(' ')] ?? MOLECULES[[...row].reverse().join(' ')], close = (a, b, by) => a.every((v, i) => Math.abs(v - b[i]) <= by);
  const truth = () => MOLECULES[UNKNOWN[unknown].like];
  const fits = () => { const a = built(), b = truth(), list = (m) => m.hydrogens.map(([v, n]) => v + n / 100).sort(); return [a.mass[0] === b.mass[0], close(a.infrared, b.infrared, 60) && Math.abs(a.infrared[0] - b.infrared[0]) < 10, close(list(a), list(b), 0.15)]; };
  const drop = (i, x) => { const k = limit(Math.round((x - X(1)) / 70), 0, 2); if (k !== i) [row[i], row[k]] = [row[k], row[i]]; };

  const svg = stage.svg(360, 330, 'A molecule from five pieces, and the schematic mass, infrared and hydrogen spectra of an unknown with marks for the molecule');
  const STRIPS = [['Mass', 62, 116], ['Infrared', 151, 205], ['Hydrogens', 240, 302]];
  const mass = (m) => 24 + (m - 20) / 75 * 322, wave = (v) => 24 + (v > 2000 ? (3500 - v) / 1500 * 0.4 : 0.4 + (2000 - v) / 1200 * 0.6) * 322, ppm = (v) => 24 + (5 - v) / 5 * 322;
  for (const [, , base] of STRIPS) svg.add('line', { x1: 18, x2: 350, y1: base, y2: base, class: 'axis' });
  const ticks = (list, at, y) => list.forEach((v) => svg.add('text', { x: at(v), y, class: 'middle', style: 'font-size:12px' }, v));
  ticks([20, 40, 60, 80], mass, 129); ticks([3000, 2000, 1500, 1000], wave, 218); ticks([5, 4, 3, 2, 1, 0], ppm, 315);
  const words = STRIPS.map(([name, top]) => [svg.add('text', { x: 18, y: top - 4 }, name), svg.add('text', { x: 350, y: top - 4, class: 'end strong' })]);
  const measured = svg.group(), marks = svg.group(), picture = svg.group();
  function spectra() {
    measured.clear();
    const u = UNKNOWN[unknown], gray = 'stroke:var(--text);fill:none';
    for (const [m, h] of Object.entries(u.mass)) measured.add('line', { x1: mass(m), x2: mass(m), y1: 116, y2: 116 - h * 0.4, class: 'bold', style: gray });
    let d = '';
    for (let k = 0; k <= 320; k++) { const x = 24 + k, t = (x - 24) / 322, v = t < 0.4 ? 3500 - t / 0.4 * 1500 : 2000 - (t - 0.4) / 0.6 * 1200; d += `${k ? 'L' : 'M'}${x} ${(162 + 42 * (1 - u.infrared.reduce((p, [c, w, a]) => p * (1 - a * Math.exp(-(((v - c) / w) ** 2))), 1))).toFixed(1)}`; }
    measured.add('path', { d, class: 'bold', style: gray });
    const lines = truth().hydrogens.flatMap(([v, n], i) => { const k = u.split[i], parts = k === 1 ? [1] : k === 3 ? [1, 2, 1] : [1, 3, 3, 1], all = parts.reduce((a, b) => a + b); return parts.map((p, j) => [ppm(v) + (j - (k - 1) / 2) * 4.2, n * p / all]); });
    d = '';
    for (let x = 24; x <= 346; x += 0.5) d += `${d ? 'L' : 'M'}${x} ${(302 - lines.reduce((h, [c, a]) => h + a * 14 * Math.exp(-(((x - c) / 1.2) ** 2)), 0)).toFixed(1)}`;
    measured.add('path', { d, class: 'bold', style: `${gray};stroke-width:1.8` });
  }
  spectra();
  function draw() {
    if (stage.held) was = true; else if (was) { was = false; if (drag) { drop(drag.i, drag.x); drag = null; } }
    marks.clear(); picture.clear();
    const m = built(), left = MOLECULES[row.join(' ')] ? m.hydrogens : [...m.hydrogens].reverse();
    const mark = (x, top, base, c) => { marks.add('line', { x1: x, x2: x, y1: top, y2: base, class: `${c} bold`, style: 'stroke-dasharray:3 4' }); marks.add('path', { d: `M${x} ${top + 9}l-7 -12h14Z`, class: `${c} solid` }); };
    m.mass.forEach((v) => mark(mass(v), 64, 116, 'e'));
    m.infrared.forEach((v, i) => mark(wave(v), 154, 205, i ? 'a' : 'c'));
    // From left to right: the CH₃, the CH₂ wherever it is, the other CH₃.
    left.forEach(([v, n]) => mark(ppm(v), 245, 302, n === 2 ? 'b' : 'd'));
    fits().forEach((ok, i) => { svg.set(words[i][1], { class: `${ok ? 'd' : 'c'} strong end` }, ok ? 'fits' : 'doesn\'t fit'); });
    picture.add('line', { x1: X(0), x2: X(4), y1: Y, y2: Y, class: 'f heavy' });
    const tile = (x, text, c, free) => {
      picture.add('rect', { x: x - 27, y: Y - 18, width: 54, height: 36, rx: 12, style: 'fill:var(--card);stroke:none' });
      picture.add('rect', { x: x - 27, y: Y - 18, width: 54, height: 36, rx: 12, class: `${c} dot`, style: free ? null : 'fill-opacity:.7' });
      picture.add('text', { x, y: Y + 5, class: 'strong middle on' }, text === 'CO' ? 'C=O' : text);
    };
    for (const i of [0, 4]) tile(X(i), 'CH₃', 'd', false);
    row.forEach((p, i) => { if (drag?.i !== i) tile(X(i + 1), p, COLORS[p], true); });
    if (drag) tile(drag.x, row[drag.i], COLORS[row[drag.i]], true);
  }
  stage.drawn(draw);
  row.forEach((_, i) => stage.handle({
    at: () => [drag?.i === i ? drag.x : X(i + 1), Y], way: 'sideways', to: (x) => { if (!drag || drag.i === i) drag = { i, x: limit(x, X(1) - 20, X(3) + 20) }; },
    axes: [{ label: `Piece ${i + 2}: move it to place`, min: 2, max: 4, step: 1, get: () => i + 2, set: (v) => drop(i, X(Math.round(v) - 1)), say: () => row[i] }],
  }));
  stage.numbers(() => `you have built **${built().name}**`);
  stage.choice({ label: 'The spectra', options: ['Unknown 1', 'Unknown 2'], get: () => unknown, set: (v) => { unknown = v; spectra(); } });
  const is = (u) => () => !stage.held && unknown === u && built() === MOLECULES[UNKNOWN[u].like], set = (u) => () => { unknown = u; spectra(); row = UNKNOWN[u].like.split(' '); drag = null; stage.update(); };
  const move = async (film, piece, to) => { const from = row.indexOf(piece); if (from !== to) await film.move([X(from + 1), Y], [X(to + 1), Y], 1.2); };
  return {
    checks: { first: is(0), second: is(1) }, solve: { first: set(0), second: set(1) },
    film: { first: async (film) => { await move(film, 'O', 1); }, second: async (film) => { await film.set(3, 1); await move(film, 'CO', 1); } },
  };
});
