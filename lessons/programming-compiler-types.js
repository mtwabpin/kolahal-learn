// What fits together: a line of code as blocks in blocks. A piece is pulled into the gap of h, and its type goes outward until something doesn't fit.
visual('programming-compiler-types', (stage) => {
  const W = 360, H = 328, INK = 'stroke:none;fill:var(--text)', MONO = `font-family:var(--mono);font-variant-ligatures:none;white-space:pre;${INK}`;
  const PIECES = [{ code: '2', type: 'whole' }, { code: '2.5', type: 'decimal' }, { code: '"2"', type: 'text' }, { code: 'int("2")', type: 'whole' }];
  const HUES = { whole: 'a', decimal: 'd', text: 'b', none: 'f' }, NAMES = { whole: 'whole number', decimal: 'decimal number', text: 'text' };
  const TRAY = [34, 108, 190, 296], WIDE = [44, 58, 58, 104], LOW = 288, HOLE = [286, 139];
  let piece = 0, pull = null; // pull: the piece under the finger, { n, x, y }
  /**
   * The checker: what comes out of two types and a sign, as the compilers of Java and Kotlin have it for *. 'bad' is where it doesn't fit,
   * and what is made of a bad part is 'none': nothing can be said about it.
   */
  function join(a, b) {
    if ([a, b].some((t) => t === 'bad' || t === 'none')) return 'none';
    if (a === 'text' || b === 'text') return 'bad';
    return a === 'decimal' || b === 'decimal' ? 'decimal' : 'whole';
  }
  const check = () => { const h = PIECES[piece].type, inner = join('whole', 'whole'), middle = join(inner, h); return { h, inner, middle, outer: join('whole', middle) }; };

  const svg = stage.svg(W, H, 'Two lines of code, the second one as blocks inside blocks, a message, and four pieces to put into the gap of h');
  const g = svg.group(), over = svg.group();
  const text = (x, y, s, c = '', style = null) => g.add('text', { x, y, class: c, style }, s);
  const near = () => pull && Math.abs(pull.x - HOLE[0]) < 75 && Math.abs(pull.y - HOLE[1]) < 60;
  function draw() {
    if (pull && !stage.held) { if (near()) piece = pull.n; pull = null; }
    const now = check(), bad = now.middle === 'bad';
    g.clear();
    over.clear();
    const big = `${MONO};font-size:16px`;
    text(8, 17, '1');
    text(26, 17, `h = ${PIECES[piece].code}`, '', big);
    text(8, 39, '2');
    const line = text(26, 39, 't = 15 + 60 * 60 * h', '', big), char = line.getComputedTextLength() / 20 || 9.6;
    if (bad) g.add('path', { d: `M${26 + char * 17} 46h${char}m${char} 0h${char}`, class: 'c heavy' });
    const block = (x, y, w, h, type, words = true) => {
      g.add('rect', { x, y, width: w, height: h, rx: 9, class: type === 'bad' ? 'c area heavy' : `${HUES[type]} area ${type === 'none' ? 'dashed' : 'bold'}`, style: 'fill-opacity:.12' });
      if (words) text(x + 9, y + 17, type === 'bad' ? '* doesn\'t fit' : type === 'none' ? 'can\'t be said' : NAMES[type], type === 'bad' ? 'c strong' : '', type === 'bad' ? null : INK);
    };
    block(6, 58, 348, 118, now.outer);
    block(72, 84, 276, 86, now.middle);
    block(80, 110, 124, 54, now.inner);
    const row = 153, code = `${MONO};font-size:17px`;
    for (const [x, s] of [[30, '15'], [56, '+'], [106, '60'], [141, '*'], [176, '60'], [217, '*']]) text(x, row, s, 'middle', code);
    block(231, 110, 110, 54, now.h);
    if (near()) g.add('rect', { x: 228, y: 107, width: 116, height: 60, rx: 11, class: 'e heavy' });
    text(HOLE[0], row, PIECES[piece].code, 'middle', code);
    // What the compiler says.
    g.add('rect', { x: 6, y: 186, width: 348, height: 52, rx: 9, class: `${bad ? 'c' : 'd'} area plain`, style: 'fill-opacity:.14' });
    text(16, 207, bad ? 'Line 2: * needs two numbers, and h is a text.' : `Everything fits. t is a ${NAMES[now.outer]}.`, '', `${INK};font-weight:600`);
    text(16, 227, bad ? 'h gets this text in line 1.' : 'The program can be made.', '', INK);
    text(8, 258, 'Pull one of these into the gap of h');
    PIECES.forEach((p, n) => {
      const [x, y] = pull?.n === n ? [pull.x, pull.y] : [TRAY[n], LOW], w = WIDE[n], hue = HUES[p.type];
      over.add('rect', { x: x - w / 2, y: y - 19, width: w, height: 38, rx: 9, class: 'plain', style: 'fill:var(--card)' });
      over.add('rect', { x: x - w / 2, y: y - 19, width: w, height: 38, rx: 9, class: `${hue} area bold` });
      over.add('text', { x, y: y + 6, class: 'middle', style: code }, p.code);
      if (pull?.n !== n) over.add('text', { x, y: LOW + 35, class: 'middle' }, n === 3 ? 'text to number' : p.type);
    });
  }
  stage.drawn(draw);
  PIECES.forEach((p, n) => stage.handle({
    at: () => (pull?.n === n ? [pull.x, pull.y] : [TRAY[n], LOW]), to: (x, y) => { pull = { n, x: limit(x, 20, 340), y: limit(y, 60, 300) }; },
    axes: [{ label: `Put ${p.code} into the gap`, min: 0, max: 1, step: 1, get: () => (piece === n ? 1 : 0), set: (v) => { if (v > 0.5) piece = n; }, say: (v) => (v ? 'in the gap' : 'not in the gap') }],
  }));
  const go = (n) => () => { piece = n; pull = null; stage.update(); };
  const film = (n) => async (f) => { await f.move([TRAY[n], LOW], HOLE, 1.3); await f.wait(0.8); };
  const is = (n) => () => !pull && piece === n;
  return {
    checks: { text: is(2), decimal: is(1), turned: is(3) },
    solve: { text: go(2), decimal: go(1), turned: go(3) },
    film: { text: film(2), decimal: film(1), turned: film(3) },
  };
});
