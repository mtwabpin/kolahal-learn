// 5x = bx + 12 as two strips of equal pieces: a finger stretches all pieces at once until the strips are equally long, and then takes away what both have.
visual('math-rearrange-strips', (stage) => {
  const A = 5, C = 12, LEFT = 16, K = 7.7, HIGH = 44, TOP = 46, LOW = 118, BOTH = [2, 3, 5];
  let b = 2, x = 2, off = 0;
  const X = (u) => LEFT + u * K, gap = () => b * x + C - A * x;
  const svg = stage.svg(360, 238, 'Two strips of pieces that are all x long, the lower one with 12 more');
  const strips = svg.group(), marks = svg.group(), cover = svg.add('path', { class: 'f bold' });
  const end = svg.group({ class: 'e' }), cut = svg.group({ class: 'f' });
  for (const g of [end, cut]) { g.add('circle', { r: 14, class: 'halo' }); g.add('circle', { r: 8, class: 'grip' }); }

  function draw() {
    strips.clear(); marks.clear();
    const piece = (from, wide, y, c, words, gone) => {
      strips.add('rect', { x: X(from) + 1, y, width: wide * K - 2, height: HIGH, rx: Math.min(8, wide * K / 4), class: `${c} ${gone ? 'dashed' : 'area'}`, style: gone ? 'stroke-opacity:.5' : null });
      if (wide * K > 15 && !gone) strips.add('text', { x: X(from + wide / 2), y: y + HIGH / 2 + 5, class: `${c} strong middle` }, words);
    };
    for (let i = 0; i < A; i++) piece(i * x, x, TOP, 'e', 'x', i < off);
    for (let i = 0; i < b; i++) piece(i * x, x, LOW, 'e', 'x', i < off);
    piece(b * x, C, LOW, 'b', '12');
    // How far one end is from the other.
    const [near, far] = [Math.min(A * x, b * x + C), Math.max(A * x, b * x + C)], level = gap() === 0;
    marks.add('path', { d: `M${X(A * x)} ${TOP + HIGH}V${LOW}`, class: `${level ? 'd' : 'c'} bold` });
    if (!level) {
      marks.add('path', { d: `M${X(near)} ${(TOP + HIGH + LOW) / 2}H${X(far)}M${X(b * x + C)} ${TOP + HIGH + 4}V${LOW}`, class: 'c bold' });
      marks.add('text', { x: X(near) + 7, y: (gap() > 0 ? TOP : LOW) + 27, class: 'c' }, `${say(far - near)} short`);
    }
    svg.set(end.root, { transform: `translate(${X(A * x)} ${TOP - 20})` });
    marks.add('path', { d: `M${X(A * x)} ${TOP - 8}V${TOP}`, class: 'e bold' });
    svg.set(cover, { d: `M${X(off * x)} ${TOP - 6}V${LOW + HIGH + 24}` });
    svg.set(cut.root, { transform: `translate(${X(off * x)} ${LOW + HIGH + 30})` });
  }
  stage.drawn(draw);
  const setX = (v) => { x = limit(snap(v, 0.5), 1, 6); }, setOff = (v) => { off = limit(Math.round(v), 0, b); };
  stage.handle({ at: () => [X(A * x), TOP - 20], way: 'sideways', to: (px) => setX((px - LEFT) / K / A), axes: [{ label: 'Length of a piece', min: 1, max: 6, step: 0.5, get: () => x, set: setX }] });
  stage.handle({ at: () => [X(off * x), LOW + HIGH + 30], way: 'sideways', to: (px) => setOff((px - LEFT) / K / x), axes: [{ label: 'Pieces taken from both', min: 0, max: 5, step: 1, get: () => off, set: setOff }] });
  const term = (k) => (k ? `\\e{${k === 1 ? '' : k}x}` : '');
  stage.numbers(() => `$${term(A - off) || '0'} ${gap() ? (gap() > 0 ? '<' : '>') : '='} ${term(b - off)}${b - off ? ' + ' : ''}\\b{12}$ | $\\e{x} = ${say(x)}$`);
  stage.choice({ label: 'Pieces in the lower strip', options: BOTH.map((k) => `$${k}x + 12$`), get: () => BOTH.indexOf(b), set: (i) => { b = BOTH[i]; off = Math.min(off, b); } });
  const set = (...to) => () => { [b, x, off] = to; stage.update(); };
  return {
    checks: {
      equal: () => !stage.held && b === 2 && gap() === 0,
      taken: () => !stage.held && b === 2 && gap() === 0 && off === 2,
      never: () => !stage.held && b === 5 && x === 6,
    },
    solve: { equal: set(2, 4, 0), taken: set(2, 4, 2), never: set(5, 6, 0) },
  };
});
