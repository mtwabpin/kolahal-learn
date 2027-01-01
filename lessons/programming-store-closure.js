// Packages with arrows to what they need, on two computers. A package is pulled to the second one, and what it needs is missing there until it is pulled over too.
visual('programming-store-closure', (stage) => {
  const W = 360, H = 318, BW = 82, BH = 40, DOWN = 162, X = [46, 135, 224, 313], Y = [44, 104], MONO = 'font-family:var(--mono);font-size:13px;stroke:none;';
  const ALL = [
    ['git 2.49', 'w5n2', 'd', 0, 0, [1, 4]], ['curl 8.13', 'c7a9', 'a', 1, 0, [3, 4]], ['python 3.13', 'z2k8', 'b', 2, 0, [3, 5]],
    ['openssl 3.5', 'h6r1', 'e', 1, 1, [6]], ['zlib 1.3', 'x0f4', 'a', 0, 1, [6]], ['libffi 3.4', 'j3p7', 'd', 3, 0, [6]], ['glibc 2.41', 's9v5', 'b', 2.5, 1, []],
  ];
  const NAMES = ALL.map(([n]) => n.split(' ')[0]);
  let has = ALL.map(() => false), pull = null;
  const home = (i) => [X[0] + ALL[i][3] * 89, Y[ALL[i][4]]];
  /** All that [i] needs, and what that needs, with itself. */
  const closure = (i, out = new Set()) => { if (!out.has(i)) { out.add(i); ALL[i][5].forEach((k) => closure(k, out)); } return out; };
  const missing = (i) => [...closure(i)].filter((k) => !has[k]);
  const needed = () => new Set(ALL.flatMap((p, i) => (has[i] ? p[5] : [])).filter((k) => !has[k]));
  const svg = stage.svg(W, H, 'Two computers. On the first, seven packages with arrows to what they need. On the second, those that were pulled over');
  const g = svg.group();
  const text = (x, y, words, c = '', style = null) => g.add('text', { x, y, class: c, style }, words);
  function pack(x, y, [name, hash, c]) {
    g.add('rect', { x: x - BW / 2, y: y - BH / 2, width: BW, height: BH, rx: 11, style: 'fill:var(--card);stroke:none' });
    g.add('rect', { x: x - BW / 2, y: y - BH / 2, width: BW, height: BH, rx: 11, class: `${c} area` });
    text(x, y - 3, hash, `${c} middle`, `${MONO}fill:var(--c);font-weight:700`);
    text(x, y + 14, name, 'middle', 'stroke:none;fill:var(--text)');
  }
  /** The arrow from [i] to [k], which it needs, moved down by [dy]. */
  function arrow(i, k, dy, c) {
    const [x1, y1] = home(i), [x2, y2] = home(k);
    let d, tip, dir;
    if (i === 4) { [d, tip, dir] = [`M${x1 + 20} ${y1 + 21}C${x1 + 50} ${y1 + 38} ${x2 - 50} ${y1 + 38} ${x2 - 23} ${y2 + 26}`, [x2 - 16, y2 + 22], [0.87, -0.5]]; } else if (y1 === y2) {
      const s = Math.sign(x2 - x1);
      [d, tip, dir] = [`M${x1 + s * BW / 2} ${y1}H${x2 - s * (BW / 2 + 5)}`, [x2 - s * BW / 2, y2], [s, 0]];
    } else {
      const a = [x1 + (x2 - x1) * 0.35, y1 + BH / 2], b = [x2 - (x2 - x1) * 0.3, y2 - BH / 2], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      dir = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
      [d, tip] = [`M${a[0]} ${a[1]}L${b[0] - dir[0] * 6} ${b[1] - dir[1] * 6}`, b];
    }
    const [ux, uy] = dir, p = (along, side) => `${tip[0] - ux * along - uy * side} ${tip[1] - uy * along + ux * side}`;
    g.add('path', { d, class: c, transform: `translate(0 ${dy})` });
    g.add('path', { d: `M${p(0, 0)}L${p(7.5, 4)}L${p(7.5, -4)}Z`, class: `${c.replace('dashed', '')} solid`, transform: `translate(0 ${dy})` });
  }
  function draw() {
    if (pull && !stage.held) { const { i, y } = pull; pull = null; has[i] = y - home(i)[1] > DOWN / 2; }
    g.clear();
    const gaps = needed();
    for (const [k, name] of ['This computer', 'The second computer'].entries()) {
      g.add('rect', { x: 2, y: k * DOWN + 1, width: 356, height: 152, rx: 14, class: 'f area', style: 'fill-opacity:.1' });
      text(10, k * DOWN + 17, name);
    }
    ALL.forEach((p, i) => p[5].forEach((k) => {
      arrow(i, k, 0, 'f');
      if (has[i]) arrow(i, k, DOWN, has[k] ? 'd bold' : 'c bold');
    }));
    ALL.forEach((p, i) => {
      const [x, y] = home(i);
      pack(x, y, p);
      if (has[i]) pack(x, y + DOWN, p);
      else if (gaps.has(i)) {
        g.add('rect', { x: x - BW / 2, y: y + DOWN - BH / 2, width: BW, height: BH, rx: 11, class: 'c dashed bold', style: 'fill:var(--card)' });
        text(x, y + DOWN + 5, `${NAMES[i]}?`, 'c middle', 'stroke:none;font-weight:600');
      }
    });
    if (pull) pack(pull.x, pull.y, ALL[pull.i]);
    if (!has.some(Boolean)) text(180, DOWN + 80, 'nothing here yet', 'middle');
  }
  stage.drawn(draw);
  ALL.forEach((p, i) => stage.handle({
    at: () => (pull?.i === i ? [pull.x, pull.y] : [home(i)[0], home(i)[1] + (has[i] ? DOWN : 0)]), to: (x, y) => { pull = { i, x: limit(x, 42, W - 42), y: limit(y, 22, H - 22) }; },
    axes: [{ label: `${p[0]}: 1 is on the second computer`, min: 0, max: 1, step: 1, get: () => Number(has[i]), set: (v) => { has[i] = v === 1; } }],
  }));
  const tell = (i) => { const gone = missing(i).length; return `${NAMES[i]} ${has[i] ? (gone ? `lacks **${gone}**` : '**runs**') : 'isn\'t here'}`; };
  stage.numbers(() => `Copied: **${has.filter(Boolean).length}** | ${tell(0)} | ${tell(2)}`);
  stage.buttons([['Start again', () => { has = ALL.map(() => false); }]]);
  const go = (...list) => () => { has = ALL.map((_, i) => list.includes(i)); pull = null; stage.update(); };
  const exact = (...tops) => { const all = new Set(tops.flatMap((i) => [...closure(i)])); return !pull && has.every((h, i) => h === all.has(i)); };
  const over = (...list) => async (film) => { for (const i of list) if (!has[i]) await film.move(home(i), [home(i)[0], home(i)[1] + DOWN], 0.65); };
  return {
    checks: { git: () => exact(0), python: () => exact(0, 2) },
    solve: { git: go(0, 1, 3, 4, 6), python: go(0, 1, 2, 3, 4, 5, 6) },
    film: { git: over(0, 1, 4, 3, 6), python: over(2, 5) },
  };
});
